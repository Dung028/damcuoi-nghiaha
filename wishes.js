import {authorize} from './auth.js'
import {readFile,appendFile,writeFile} from 'node:fs/promises'
import {randomBytes,randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'

const file=name=>new URL(name,import.meta.url)
const hosted=process.env.VERCEL==='1'
if(!hosted)try{process.loadEnvFile(fileURLToPath(file('.env')))}catch(e){if(e.code!=='ENOENT')throw e}
const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
const token=process.env.WISH_SERVER_TOKEN?.trim()
const remote=Boolean(url&&key&&token)
if(remote&&!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url))throw Error('Check project URL')
const endpoint=remote?new URL('/rest/v1/rpc/nghia_ha_guestbook',url):null
let password=process.env.WISH_PASSWORD?.trim()
if(!hosted&&!password){
 const path=file('mat-khau.txt')
 try{await writeFile(path,randomBytes(15).toString('base64url'),{flag:'wx',mode:0o600})}catch(e){if(e.code!=='EEXIST')throw e}
 password=(await readFile(path,'utf8')).trim()
}
if(password && password.length<12)throw Error('WISH_PASSWORD must have at least 12 characters')
const local=file('phan-hoi.jsonl')
async function database(payload){
 const response=await fetch(endpoint,{headers:{apikey:key,'x-wish-token':token,'Content-Type':'application/json'},method:'POST',body:JSON.stringify(payload),signal:AbortSignal.timeout(6500),redirect:'error'})
 if(!response.ok)throw Error('Supabase '+response.status)
 return response.json()
}
async function localRows(){
 try{return (await readFile(local,'utf8')).split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line))}
 catch(e){if(e.code==='ENOENT')return [];throw e}
}
let syncing
function sync(){
 if(!syncing)syncing=(async()=>{
  for(const entry of await localRows()){
   if(entry.submission_id)await database({entry})
  }
 })().finally(()=>{syncing=null})
 return syncing
}
export async function record(row){
 const entry={...row,submission_id:randomUUID()}
 if(hosted){
  if(!remote||await database({entry})!==true)throw Error('Unable to save RSVP')
  return
 }
 if(remote){
  try{if(await database({entry})===true){sync().catch(()=>{});return}}catch{}
 }
 await appendFile(local,JSON.stringify(entry)+'\n',{mode:0o600})
}
async function rows(offset,archive){
 if(hosted){
  const list=await database({page_offset:offset})
  if(!Array.isArray(list))throw Error('Unable to read guestbook')
  return [list,true]
 }
 if(remote&&!archive){
  try{
   await sync()
   const list=await database({page_offset:offset})
   if(Array.isArray(list))return [list,true]
  }catch{}
 }
 return [(await localRows()).reverse().slice(offset,offset+51),false]
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const date=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'})
export async function guestbook(req,res,end){
 res.setHeader('Referrer-Policy','same-origin')
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Robots-Tag','noindex, nofollow')
 res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self'; frame-ancestors 'none'; script-src 'self'; form-action 'self'; base-uri 'none'")
 if(!password||(hosted&&!remote))return end(503)
 if(!await authorize(req,res,end,password))return
 const params=new URL(req.url,'http://localhost').searchParams
 const archive=remote&&params.has('local')
 const page=Math.min(100000,Math.max(1,parseInt(params.get('p'),10)||1))
 const [list,online]=await rows((page-1)*50,archive)
 const link=n=>'?p='+n+(archive?'&amp;local=1':'')
 const cards=list.slice(0,50).map(r=>{
  const info={trai:'Nhà trai',gai:'Nhà gái',khong:'Không tham dự',chuc:'Chỉ gửi lời chúc'}[r.party]
  return `<article><time>${date.format(new Date(r.time))}</time><h2>${escape(r.name)}</h2><small>${info}${r.count?' · '+Number(r.count)+' người':''}</small>${r.note?'<p>'+escape(r.note)+'</p>':''}</article>`
 }).join('')
 const nav=(page>1?'<a href="'+link(page-1)+'">← Mới hơn</a>':'')+(list.length>50?'<a href="'+link(page+1)+'">Cũ hơn →</a>':'')
 res.setHeader('Content-Type','text/html; charset=utf-8')
 const html=await readFile(file('guestbook.html'),'utf8')
 end(200,html.replace('<!--source-->',hosted?'Supabase':remote?(archive?'Bản lưu trên máy · <a href="?p=1">Xem Supabase</a>':online?'Supabase · <a href="?local=1">Xem bản lưu trên máy</a>':'Chưa kết nối Supabase · Đang lưu trên máy'):'Đang lưu trên máy').replace('<!--nav-->',nav).replace('<!--cards-->',()=>cards||'<div class="empty"><img src="/img/flower.webp" alt=""><h2>Chưa có hồi đáp</h2><p>Lời chúc và xác nhận tham dự của khách sẽ hiện ở đây.</p></div>'))
}
