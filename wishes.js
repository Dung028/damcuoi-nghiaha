import {authorize} from './auth.js'
import {readFile,appendFile,writeFile} from 'node:fs/promises'
import {randomBytes,randomUUID,createHash} from 'node:crypto'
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
if(password && password.length<11)throw Error('WISH_PASSWORD must have at least 11 characters')
const local=file('phan-hoi.jsonl')
// Exclude the entire RSVP, including its note, from all guestbook views.
const removedResponses=new Set(['3123bdbc84fd9565677bb6b219ae4ba8f53e2c66c43b97378030ed94dcc308c9'])
function keepResponse(row){
 if(!row.note)return true
 const key=JSON.stringify([Date.parse(row.time),row.name.trim(),row.note.trim()])
 return !removedResponses.has(createHash('sha256').update(key).digest('hex'))
}
async function database(payload){
 const response=await fetch(endpoint,{headers:{apikey:key,'x-wish-token':token,'Content-Type':'application/json'},method:'POST',body:JSON.stringify(payload),signal:AbortSignal.timeout(6500),redirect:'error'})
 if(!response.ok)throw Error('Supabase '+response.status)
 const result=await response.json()
 return result
}
// The RPC paginates before filtering. Preserve the 51st lookahead row and
// translate visible offsets so later pages never repeat a response.
async function visiblePage(offset){
 let raw=0,skip=offset
 const page=[]
 while(page.length<51){
  const batch=await database({page_offset:raw})
  if(!Array.isArray(batch))throw Error('Unable to read guestbook')
  for(const row of batch){
   if(!keepResponse(row))continue
   if(skip){skip--;continue}
   page.push(row)
   if(page.length===51)return page
  }
  if(batch.length<51)break
  raw+=batch.length
 }
 return page
}
async function localRows(){
 try{return (await readFile(local,'utf8')).split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line)).filter(keepResponse)}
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
  const list=await visiblePage(offset)
  if(!Array.isArray(list))throw Error('Unable to read guestbook')
  return [list,true]
 }
 if(remote&&!archive){
  try{
   await sync()
   const list=await visiblePage(offset)
   if(Array.isArray(list))return [list,true]
  }catch{}
 }
 return [(await localRows()).reverse().slice(offset,offset+51),false]
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const date=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'})
export async function publicWishes(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Robots-Tag','noindex')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method!=='GET'){res.statusCode=405;return res.end()}
 const offset=Number(new URL(req.url,'http://localhost').searchParams.get('offset'))
 if(!Number.isSafeInteger(offset)||offset<0||offset>5000000){res.statusCode=400;return res.end()}
 const items=[]
 let next=offset
 try{
  for(let page=0;page<4 && next!==null;page++){
   const batch=remote?await visiblePage(next):hosted?null:(await localRows()).reverse().slice(next,next+51)
   if(!Array.isArray(batch))throw Error('No guestbook')
   for(const row of batch.slice(0,50)){
    next++
    if(typeof row.note!=='string'||!row.note.trim()||typeof row.name!=='string')continue
    if(items.length===6)return res.end(JSON.stringify({items,next:next-1}))
    items.push({name:row.name.trim(),note:row.note.trim()})
   }
   if(batch.length<=50)next=null
  }
  res.end(JSON.stringify({items,next}))
 }catch{res.statusCode=503;res.end('{"error":"unavailable"}')}
}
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

export {password,rows}
