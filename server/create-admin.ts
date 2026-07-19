import bcrypt from 'bcryptjs'
import { resolve } from 'node:path'
import { openDatabase } from './db.js'

const username=process.env.ADMIN_USERNAME?.trim(); const password=process.env.ADMIN_PASSWORD
if(!username||!password||password.length<8){console.error('ADMIN_USERNAME ve en az 8 karakterlik ADMIN_PASSWORD ortam değişkenleri gerekli.');process.exit(1)}
const db=openDatabase(process.env.DATABASE_PATH??resolve('data','frosti.sqlite'))
const key=username.toLocaleLowerCase('tr-TR'); const hash=await bcrypt.hash(password,12)
const existing=db.prepare('SELECT id FROM users WHERE username_key=?').get(key) as {id:number}|undefined
if(existing){db.prepare("UPDATE users SET password_hash=?,role='admin' WHERE id=?").run(hash,existing.id);console.log(`${username} hesabı yönetici olarak güncellendi.`)}
else{db.prepare("INSERT INTO users(username,username_key,password_hash,display_name,role) VALUES(?,?,?,?,'admin')").run(username,key,hash,username);console.log(`${username} yönetici hesabı oluşturuldu.`)}
db.close()
