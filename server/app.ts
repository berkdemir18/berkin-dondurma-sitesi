import bcrypt from 'bcryptjs'
import cookieParser from 'cookie-parser'
import express, { type Request, type Response, type NextFunction } from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'
import { createHash, randomBytes } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { z } from 'zod'
import { openDatabase } from './db.js'

const usernameSchema = z.string().trim().min(3).max(20).regex(/^[\p{L}\p{N}_]+$/u)
const passwordSchema = z.string().min(8).max(128)
const authSchema = z.object({ username: usernameSchema, password: passwordSchema, remember: z.boolean().optional() })
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')
const usernameKey = (username: string) => username.toLocaleLowerCase('tr-TR')
const surveySchema = z.object({
  answers: z.record(z.string(), z.union([z.string(),z.array(z.string())])).refine(value => Object.keys(value).length >= 10),
  profile: z.object({ tags: z.array(z.string()).max(20), programs: z.array(z.string()).max(10), summary: z.string().max(400) }),
})

export function createApp(databasePath = process.env.DATABASE_PATH ?? resolve('data', 'frosti.sqlite')) {
  const db = openDatabase(databasePath)
  const app = express()
  app.use(helmet({ contentSecurityPolicy: false }))
  app.use(cookieParser())

  const authLimit = rateLimit({ windowMs: 15 * 60_000, limit: 20, standardHeaders: true, legacyHeaders: false })
  const sessionCookie = (res: Response, token: string, remember = false) => res.cookie('frosti_session', token, {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: remember ? 30 * 24 * 60 * 60_000 : undefined,
  })
  const createSession = (res: Response, userId: number, remember = false) => {
    const token = randomBytes(32).toString('base64url')
    const days = remember ? 30 : 1
    db.prepare('INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)').run(userId, hashToken(token), new Date(Date.now() + days * 86_400_000).toISOString())
    sessionCookie(res, token, remember)
  }
  const auth = (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies.frosti_session
    if (!token) return res.status(401).json({ error: 'Giriş yapmanız gerekiyor.' })
    const row = db.prepare(`SELECT users.id, users.username, users.display_name AS displayName, users.avatar, users.bio,
      users.favorite_program AS favoriteProgram, users.created_at AS createdAt, users.role
      FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ? AND sessions.expires_at > ?`).get(hashToken(token), new Date().toISOString()) as Record<string, unknown> | undefined
    if (!row) return res.status(401).json({ error: 'Oturumunuz sona ermiş.' })
    res.locals.user = row
    next()
  }
  const admin = (req: Request, res: Response, next: NextFunction) => auth(req,res,()=>res.locals.user.role==='admin'?next():res.status(403).json({error:'Bu işlem yönetici yetkisi gerektiriyor.'}))
  const csrf = (req: Request, res: Response, next: NextFunction) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && req.get('X-Frosti-Request') !== '1') return res.status(403).json({ error: 'Geçersiz istek.' })
    next()
  }
  const uploadDirectory=process.env.UPLOAD_PATH??resolve('data','uploads')
  mkdirSync(uploadDirectory,{recursive:true})
  app.use('/uploads',express.static(uploadDirectory,{fallthrough:false,maxAge:'7d'}))
  app.post('/api/me/uploads',auth,csrf,express.raw({type:['image/jpeg','image/png','image/webp'],limit:'6mb'}),(req,res)=>{
    if(!Buffer.isBuffer(req.body)||req.body.length<100)return res.status(400).json({error:'Geçerli bir fotoğraf seçmelisin.'})
    const extensions:Record<string,string>={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}
    const extension=extensions[String(req.headers['content-type'])]??extname(String(req.headers['x-file-name']||'')).toLowerCase()
    if(!['.jpg','.jpeg','.png','.webp'].includes(extension))return res.status(415).json({error:'Yalnızca JPG, PNG veya WebP yüklenebilir.'})
    const fileName=`${Date.now()}-${randomBytes(8).toString('hex')}${extension}`
    writeFileSync(resolve(uploadDirectory,fileName),req.body)
    res.status(201).json({url:`/uploads/${fileName}`})
  })
  app.use(express.json({ limit: '256kb' }))
  app.use('/api', csrf)

  app.post('/api/auth/register', authLimit, async (req, res) => {
    const parsed = authSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Kullanıcı adı 3–20 güvenli karakter, şifre en az 8 karakter olmalı.' })
    const { username, password, remember } = parsed.data
    try {
      const passwordHash = await bcrypt.hash(password, 12)
      const result = db.prepare('INSERT INTO users (username, username_key, password_hash, display_name) VALUES (?, ?, ?, ?)').run(username, usernameKey(username), passwordHash, username)
      const userId = Number(result.lastInsertRowid)
      createSession(res, userId, remember)
      return res.status(201).json({ user: { id: userId, username, displayName: username, avatar: 'vanilya', surveyCompleted: false, role:'user' } })
    } catch (error) {
      if (String(error).includes('UNIQUE')) return res.status(409).json({ error: 'Bu kullanıcı adı zaten alınmış.' })
      return res.status(500).json({ error: 'Kayıt şu anda tamamlanamadı.' })
    }
  })

  app.post('/api/auth/login', authLimit, async (req, res) => {
    const parsed = authSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Kullanıcı adı veya şifre biçimi geçersiz.' })
    const user = db.prepare('SELECT * FROM users WHERE username_key = ?').get(usernameKey(parsed.data.username)) as Record<string, unknown> | undefined
    if (!user || !await bcrypt.compare(parsed.data.password, String(user.password_hash))) return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' })
    db.prepare('UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?').run(Number(user.id))
    createSession(res, Number(user.id), parsed.data.remember)
    const surveyCompleted = Boolean(db.prepare('SELECT 1 FROM taste_profiles WHERE user_id = ?').get(Number(user.id)))
    return res.json({ user: { id: user.id, username: user.username, displayName: user.display_name, avatar: user.avatar, surveyCompleted, role:user.role } })
  })
  app.post('/api/auth/logout', (req, res) => {
    const token = req.cookies.frosti_session
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(token))
    res.clearCookie('frosti_session', { path: '/' }).status(204).end()
  })
  app.get('/api/auth/me', (req, res) => {
    const token = req.cookies.frosti_session
    if (!token) return res.json({ user: null })
    const user = db.prepare(`SELECT users.id, users.username, users.display_name AS displayName, users.avatar, users.role,
      EXISTS(SELECT 1 FROM taste_profiles WHERE taste_profiles.user_id = users.id) AS surveyCompleted
      FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ? AND sessions.expires_at > ?`).get(hashToken(token), new Date().toISOString())
    return res.json({ user: user ? { ...(user as object), surveyCompleted: Boolean((user as Record<string, unknown>).surveyCompleted) } : null })
  })

  app.get('/api/me/taste-profile', auth, (_req, res) => {
    const row = db.prepare('SELECT answers_json AS answersJson, profile_json AS profileJson, completed_at AS completedAt FROM taste_profiles WHERE user_id = ?').get(Number(res.locals.user.id)) as Record<string, string> | undefined
    if (!row) return res.json({ completed: false })
    return res.json({ completed: true, answers: JSON.parse(row.answersJson), profile: JSON.parse(row.profileJson), completedAt: row.completedAt })
  })
  app.patch('/api/me/profile',auth,(req,res)=>{const parsed=z.object({displayName:z.string().trim().min(2).max(40),bio:z.string().trim().max(300),favoriteProgram:z.string().trim().max(40).nullable()}).safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Profil alanlarını kontrol et.'});db.prepare('UPDATE users SET display_name=?,bio=?,favorite_program=? WHERE id=?').run(parsed.data.displayName,parsed.data.bio,parsed.data.favoriteProgram,Number(res.locals.user.id));res.status(204).end()})
  app.put('/api/me/taste-profile', auth, (req, res) => {
    const parsed = surveySchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Anketin 10 sorusunu da yanıtlamalısın.' })
    db.prepare(`INSERT INTO taste_profiles (user_id, answers_json, profile_json) VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET answers_json = excluded.answers_json, profile_json = excluded.profile_json, updated_at = CURRENT_TIMESTAMP`)
      .run(Number(res.locals.user.id), JSON.stringify(parsed.data.answers), JSON.stringify(parsed.data.profile))
    res.status(204).end()
  })
  app.put('/api/me/recent/:recipeId', auth, (req, res) => {
    db.prepare(`INSERT INTO recent_views (user_id, recipe_id) VALUES (?, ?)
      ON CONFLICT(user_id, recipe_id) DO UPDATE SET viewed_at = CURRENT_TIMESTAMP`).run(Number(res.locals.user.id), String(req.params.recipeId))
    res.status(204).end()
  })

  app.get('/api/me/library', auth, (_req, res) => {
    const id = Number(res.locals.user.id)
    const favorites = db.prepare('SELECT recipe_id AS recipeId FROM favorites WHERE user_id = ?').all(id)
    const tried = db.prepare('SELECT recipe_id AS recipeId, tried_at AS triedAt, personal_note AS personalNote FROM tried_recipes WHERE user_id = ?').all(id)
    const ratings = db.prepare('SELECT recipe_id AS recipeId, score, review, updated_at AS updatedAt FROM ratings WHERE user_id = ?').all(id)
    const recent = db.prepare('SELECT recipe_id AS recipeId, viewed_at AS viewedAt FROM recent_views WHERE user_id = ? ORDER BY viewed_at DESC LIMIT 12').all(id)
    res.json({ favorites, tried, ratings, recent })
  })
  app.put('/api/me/favorites/:recipeId', auth, (req, res) => {
    db.prepare('INSERT OR IGNORE INTO favorites (user_id, recipe_id) VALUES (?, ?)').run(Number(res.locals.user.id), String(req.params.recipeId)); res.status(204).end()
  })
  app.delete('/api/me/favorites/:recipeId', auth, (req, res) => {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?').run(Number(res.locals.user.id), String(req.params.recipeId)); res.status(204).end()
  })
  app.put('/api/me/tried/:recipeId', auth, (req, res) => {
    const note = z.string().max(2000).catch('').parse(req.body?.personalNote)
    db.prepare(`INSERT INTO tried_recipes (user_id, recipe_id, personal_note) VALUES (?, ?, ?)
      ON CONFLICT(user_id, recipe_id) DO UPDATE SET personal_note = excluded.personal_note`).run(Number(res.locals.user.id), String(req.params.recipeId), note)
    res.status(204).end()
  })
  app.delete('/api/me/tried/:recipeId', auth, (req, res) => {
    db.prepare('DELETE FROM tried_recipes WHERE user_id = ? AND recipe_id = ?').run(Number(res.locals.user.id), String(req.params.recipeId)); res.status(204).end()
  })
  app.put('/api/me/ratings/:recipeId', auth, (req, res) => {
    const parsed = z.object({ score: z.number().int().min(1).max(100), review: z.string().trim().max(600).default('') }).safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ error: 'Puan 1–100 arasında olmalı.' })
    db.prepare(`INSERT INTO ratings (user_id, recipe_id, score, review) VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, recipe_id) DO UPDATE SET score = excluded.score, review = excluded.review, updated_at = CURRENT_TIMESTAMP`)
      .run(Number(res.locals.user.id), String(req.params.recipeId), parsed.data.score, parsed.data.review)
    res.status(204).end()
  })
  app.delete('/api/me/ratings/:recipeId', auth, (req, res) => {
    db.prepare('DELETE FROM ratings WHERE user_id = ? AND recipe_id = ?').run(Number(res.locals.user.id), String(req.params.recipeId)); res.status(204).end()
  })
  app.get('/api/ratings/:recipeId', (req, res) => {
    const summary = db.prepare('SELECT ROUND(AVG(score), 1) AS communityScore, COUNT(*) AS ratingCount FROM ratings WHERE recipe_id = ?').get(String(req.params.recipeId))
    res.json(summary)
  })
  app.get('/api/health', (_req,res)=>res.json({status:'ok',database:'connected',time:new Date().toISOString()}))
  app.get('/api/recipe-catalog',(_req,res)=>{const overrides=(db.prepare('SELECT recipe_id AS recipeId,verification_status AS verificationStatus,verification_note AS verificationNote,content_json AS contentJson FROM recipe_overrides').all() as Array<Record<string,string>>).map(row=>({...row,content:JSON.parse(row.contentJson)}));const custom=(db.prepare('SELECT id,content_json AS contentJson FROM custom_recipes ORDER BY created_at').all() as Array<Record<string,string>>).map(row=>({id:row.id,content:JSON.parse(row.contentJson)}));res.json({overrides,custom})})
  app.get('/api/recipe-overrides/:recipeId',(req,res)=>{const row=db.prepare('SELECT verification_status AS verificationStatus,verification_note AS verificationNote,content_json AS contentJson,updated_at AS updatedAt FROM recipe_overrides WHERE recipe_id=?').get(String(req.params.recipeId)) as Record<string,string>|undefined;res.json(row?{...row,content:JSON.parse(row.contentJson)}:null)})
  app.get('/api/reviews/:recipeId', (req,res)=>{
    const rows=db.prepare(`SELECT recipe_reviews.id,recipe_reviews.score,recipe_reviews.comment,recipe_reviews.change_notes AS changeNotes,recipe_reviews.photo_url AS photoUrl,recipe_reviews.created_at AS createdAt,users.username,users.display_name AS displayName,users.avatar FROM recipe_reviews JOIN users ON users.id=recipe_reviews.user_id WHERE recipe_id=? AND status='published' ORDER BY recipe_reviews.created_at DESC LIMIT 100`).all(String(req.params.recipeId));res.json({reviews:rows})
  })
  app.put('/api/me/reviews/:recipeId',auth,(req,res)=>{
    const parsed=z.object({score:z.number().int().min(1).max(100),comment:z.string().trim().min(3).max(1200),changeNotes:z.string().trim().max(1200).default(''),photoUrl:z.string().max(1000).refine(value=>/^https?:\/\//.test(value)||value.startsWith('/uploads/')).nullable().optional()}).safeParse(req.body)
    if(!parsed.success)return res.status(400).json({error:'Yorum en az 3 karakter; puan 1–100 arasında olmalı.'})
    db.prepare(`INSERT INTO recipe_reviews(user_id,recipe_id,score,comment,change_notes,photo_url) VALUES(?,?,?,?,?,?) ON CONFLICT(user_id,recipe_id) DO UPDATE SET score=excluded.score,comment=excluded.comment,change_notes=excluded.change_notes,photo_url=excluded.photo_url,status='published',updated_at=CURRENT_TIMESTAMP`).run(Number(res.locals.user.id),String(req.params.recipeId),parsed.data.score,parsed.data.comment,parsed.data.changeNotes,parsed.data.photoUrl??null);res.status(204).end()
  })
  app.delete('/api/me/reviews/:recipeId',auth,(req,res)=>{db.prepare('DELETE FROM recipe_reviews WHERE user_id=? AND recipe_id=?').run(Number(res.locals.user.id),String(req.params.recipeId));res.status(204).end()})
  app.post('/api/reviews/:reviewId/report',auth,(req,res)=>{db.prepare('UPDATE recipe_reviews SET report_count=report_count+1,status=CASE WHEN report_count>=2 THEN \'pending\' ELSE status END WHERE id=?').run(Number(req.params.reviewId));res.status(204).end()})
  app.get('/api/admin/overview',admin,(_req,res)=>{res.json({users:(db.prepare('SELECT COUNT(*) AS count FROM users').get() as any).count,reviews:(db.prepare('SELECT COUNT(*) AS count FROM recipe_reviews').get() as any).count,pending:(db.prepare("SELECT COUNT(*) AS count FROM recipe_reviews WHERE status='pending'").get() as any).count,overrides:db.prepare('SELECT * FROM recipe_overrides ORDER BY updated_at DESC').all(),moderation:db.prepare("SELECT recipe_reviews.*,users.username FROM recipe_reviews JOIN users ON users.id=recipe_reviews.user_id WHERE status!='published' OR report_count>0 ORDER BY report_count DESC").all()})})
  app.put('/api/admin/recipes/:recipeId',admin,(req,res)=>{const parsed=z.object({verificationStatus:z.enum(['tested','needs-test','updating']),verificationNote:z.string().max(600),content:z.record(z.string(),z.unknown()).default({})}).safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Geçersiz tarif güncellemesi.'});db.prepare(`INSERT INTO recipe_overrides(recipe_id,verification_status,verification_note,content_json,updated_by) VALUES(?,?,?,?,?) ON CONFLICT(recipe_id) DO UPDATE SET verification_status=excluded.verification_status,verification_note=excluded.verification_note,content_json=excluded.content_json,updated_by=excluded.updated_by,updated_at=CURRENT_TIMESTAMP`).run(String(req.params.recipeId),parsed.data.verificationStatus,parsed.data.verificationNote,JSON.stringify(parsed.data.content),Number(res.locals.user.id));db.prepare('INSERT INTO audit_logs(admin_user_id,action,target_type,target_id,detail_json) VALUES(?,?,?,?,?)').run(Number(res.locals.user.id),'recipe.update','recipe',String(req.params.recipeId),JSON.stringify(parsed.data));res.status(204).end()})
  app.post('/api/admin/recipes',admin,(req,res)=>{const parsed=z.object({name:z.string().trim().min(2).max(100),programName:z.string().trim().min(2).max(40),berkScore:z.number().int().min(0).max(100).nullable(),description:z.string().trim().min(10).max(600),ingredients:z.array(z.string().trim().min(2).max(180)).min(1).max(40),instructions:z.array(z.string().trim().min(3).max(600)).min(1).max(30),tips:z.array(z.string().trim().max(300)).max(12).default([]),preparationTime:z.string().trim().max(60).default('15 dk'),defaultServings:z.number().int().min(1).max(24).default(4),image:z.string().max(1000).nullable().optional()}).safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Tarif adı, açıklaması, malzemeleri ve adımları eksiksiz olmalı.'});const id=`custom-${Date.now()}-${randomBytes(4).toString('hex')}`;db.prepare('INSERT INTO custom_recipes(id,content_json,created_by) VALUES(?,?,?)').run(id,JSON.stringify(parsed.data),Number(res.locals.user.id));db.prepare('INSERT INTO audit_logs(admin_user_id,action,target_type,target_id,detail_json) VALUES(?,?,?,?,?)').run(Number(res.locals.user.id),'recipe.create','recipe',id,JSON.stringify(parsed.data));res.status(201).json({id})})
  app.delete('/api/admin/recipes/:recipeId',admin,(req,res)=>{db.prepare('DELETE FROM recipe_overrides WHERE recipe_id=?').run(String(req.params.recipeId));db.prepare('INSERT INTO audit_logs(admin_user_id,action,target_type,target_id) VALUES(?,?,?,?)').run(Number(res.locals.user.id),'recipe.override.delete','recipe',String(req.params.recipeId));res.status(204).end()})
  app.patch('/api/admin/reviews/:reviewId',admin,(req,res)=>{const parsed=z.object({status:z.enum(['published','hidden','pending'])}).safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Geçersiz moderasyon durumu.'});db.prepare('UPDATE recipe_reviews SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(parsed.data.status,Number(req.params.reviewId));res.status(204).end()})
  app.get('/api/profiles/:username', (req, res) => {
    const user = db.prepare(`SELECT id, username, display_name AS displayName, avatar, bio, favorite_program AS favoriteProgram, created_at AS createdAt FROM users WHERE username_key = ?`).get(usernameKey(String(req.params.username))) as Record<string, unknown> | undefined
    if (!user) return res.status(404).json({ error: 'Profil bulunamadı.' })
    const userId = Number(user.id)
    const stats = db.prepare(`SELECT
      (SELECT COUNT(*) FROM favorites WHERE user_id = ?) AS favoriteCount,
      (SELECT COUNT(*) FROM tried_recipes WHERE user_id = ?) AS triedCount,
      (SELECT COUNT(*) FROM ratings WHERE user_id = ?) AS ratingCount,
      (SELECT ROUND(AVG(score), 1) FROM ratings WHERE user_id = ?) AS averageScore`).get(userId, userId, userId, userId)
    res.json({ user, stats })
  })

  return { app, db }
}
