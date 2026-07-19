import request from 'supertest'
import { afterEach, describe, expect, it } from 'vitest'
import { createApp } from './app.js'

const open: Array<{close:()=>void}> = []
afterEach(() => open.splice(0).forEach(db => db.close()))
const setup = () => { const built = createApp(':memory:'); open.push(built.db); return built.app }
const register = (app: ReturnType<typeof setup>, username = 'berk_test') => request(app).post('/api/auth/register').set('X-Frosti-Request','1').send({ username, password:'guvenli123', remember:true })
describe('kimlik ve kullanıcı verisi API', () => {
  it('sağlık kontrolü veritabanı bağlantısını doğrular', async()=>{const response=await request(setup()).get('/api/health');expect(response.status).toBe(200);expect(response.body.status).toBe('ok')})
  it('kayıt olur, parolayı yanıtlamaz ve oturumu cookie ile korur', async () => {
    const app=setup(); const response=await register(app); expect(response.status).toBe(201); expect(response.body.user.username).toBe('berk_test'); expect(response.headers['set-cookie'][0]).toContain('HttpOnly')
  })
  it('aynı kullanıcı adını büyük-küçük harften bağımsız reddeder', async () => {
    const app=setup(); await register(app); expect((await register(app,'BERK_TEST')).status).toBe(409)
  })
  it('yanlış şifreyi reddeder ve doğru şifreyle giriş yapar', async () => {
    const app=setup(); await register(app); expect((await request(app).post('/api/auth/login').set('X-Frosti-Request','1').send({username:'berk_test',password:'yanlis123'})).status).toBe(401); expect((await request(app).post('/api/auth/login').set('X-Frosti-Request','1').send({username:'berk_test',password:'guvenli123'})).status).toBe(200)
  })
  it('yetkisiz kişisel veri erişimini engeller', async () => { expect((await request(setup()).get('/api/me/library')).status).toBe(401) })
  it('normal kullanıcıyı yönetim API uçlarından uzak tutar',async()=>{const app=setup();const registered=await register(app);const cookie=registered.headers['set-cookie'][0].split(';')[0];expect((await request(app).get('/api/admin/overview').set('Cookie',cookie)).status).toBe(403)})
  it('favori ve puanı kullanıcı oturumuna kaydeder', async () => {
    const app=setup(); const registered=await register(app); const cookie=registered.headers['set-cookie'][0].split(';')[0]
    expect((await request(app).put('/api/me/favorites/1-karamelli').set('Cookie',cookie).set('X-Frosti-Request','1')).status).toBe(204)
    expect((await request(app).put('/api/me/ratings/1-karamelli').set('Cookie',cookie).set('X-Frosti-Request','1').send({score:93,review:'Çok iyi'})).status).toBe(204)
    const library=await request(app).get('/api/me/library').set('Cookie',cookie); expect(library.body.favorites).toHaveLength(1); expect(library.body.ratings[0].score).toBe(93)
  })
  it('1–100 dışındaki puanı reddeder', async () => {
    const app=setup(); const registered=await register(app); const cookie=registered.headers['set-cookie'][0].split(';')[0]
    expect((await request(app).put('/api/me/ratings/x').set('Cookie',cookie).set('X-Frosti-Request','1').send({score:101})).status).toBe(400)
  })
  it('yorum, değişiklik notu ve raporu kalıcı tutar',async()=>{const app=setup();const registered=await register(app);const cookie=registered.headers['set-cookie'][0].split(';')[0];expect((await request(app).put('/api/me/reviews/3-limonlu').set('Cookie',cookie).set('X-Frosti-Request','1').send({score:88,comment:'Dengeli ve ferah.',changeNotes:'Şekeri 10 g azalttım.'})).status).toBe(204);const list=await request(app).get('/api/reviews/3-limonlu');expect(list.body.reviews[0].changeNotes).toContain('10 g');expect((await request(app).post(`/api/reviews/${list.body.reviews[0].id}/report`).set('Cookie',cookie).set('X-Frosti-Request','1')).status).toBe(204)})
  it('10 soruluk lezzet anketini hesaba kaydeder ve tamamlandı bilgisini döndürür', async () => {
    const app=setup(); const registered=await register(app); const cookie=registered.headers['set-cookie'][0].split(';')[0]
    const answers=Object.fromEntries(Array.from({length:10},(_,i)=>[`q${i+1}`,'choice']))
    expect((await request(app).put('/api/me/taste-profile').set('Cookie',cookie).set('X-Frosti-Request','1').send({answers,profile:{tags:['Meyve'],programs:['Sorbet'],summary:'Ferah meyve profili.'}})).status).toBe(204)
    const profile=await request(app).get('/api/me/taste-profile').set('Cookie',cookie)
    expect(profile.body.completed).toBe(true); expect(profile.body.profile.programs).toEqual(['Sorbet'])
    const me=await request(app).get('/api/auth/me').set('Cookie',cookie); expect(me.body.user.surveyCompleted).toBe(true)
  })
  it('yönetici yeni tarif ekler ve katalog uç noktası tarifi yayınlar',async()=>{
    const built=createApp(':memory:');open.push(built.db);const registered=await register(built.app,'admin_test');const cookie=registered.headers['set-cookie'][0].split(';')[0]
    built.db.prepare("UPDATE users SET role='admin' WHERE username_key='admin_test'").run()
    const created=await request(built.app).post('/api/admin/recipes').set('Cookie',cookie).set('X-Frosti-Request','1').send({name:'Test Vişneli',programName:'Sorbet',berkScore:84,description:'Vişne aromalı test tarifi açıklaması.',ingredients:['400 g vişne','80 g toz şeker'],instructions:['Malzemeleri karıştır.','Sorbet programını çalıştır.'],tips:[],defaultServings:4})
    expect(created.status).toBe(201)
    const catalog=await request(built.app).get('/api/recipe-catalog');expect(catalog.body.custom[0].content.name).toBe('Test Vişneli');expect(catalog.body.custom[0].content.berkScore).toBe(84)
  })
})
