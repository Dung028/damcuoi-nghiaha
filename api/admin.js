import {password,rows} from '../wishes.js'
import {authorize} from '../auth.js'
import {validate,defaults} from '../public/settings.js'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'

const hosted=process.env.VERCEL==='1'
const file=new URL('../settings.local.json',import.meta.url)
async function store(payload){
 if(!hosted){
  let state={revision:0,content:{}}
  try{state=JSON.parse(readFileSync(file,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
  if(payload.changes){
   if(payload.expected!==state.revision)return {conflict:true}
   state={revision:state.revision+1,content:payload.changes}
   const tmp=new URL('../settings.local.tmp',import.meta.url)
   writeFileSync(tmp,JSON.stringify(state))
   renameSync(tmp,file)
  }
  return state
 }
 const url=new URL('/rest/v1/rpc/nghia_ha_settings_api',process.env.NEXT_PUBLIC_SUPABASE_URL.trim())
 const response=await fetch(url,{method:'POST',headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.trim(),'x-wish-token':process.env.WISH_SERVER_TOKEN.trim(),'Content-Type':'application/json'},body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(6000)})
 if(!response.ok)throw Error('Database unavailable')
 return response.json()
}
export default async function admin(req,res){
 const end=(status,body='')=>{res.statusCode=status;res.end(body)}
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Referrer-Policy','same-origin')
 res.setHeader('X-Robots-Tag','noindex')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'")
 const query=new URL(req.url,'http://localhost').searchParams
 const json=(status,value)=>{res.setHeader('Content-Type','application/json; charset=utf-8');end(status,JSON.stringify(value))}
 try{
  if(req.method==='GET'&&query.has('content')){
   const state=await store({})
   return json(200,{revision:state.revision,content:validate({...defaults,...state.content})})
  }
  if(!password)return end(503)
  if(req.method==='PUT'){
   if(!req.headers['content-type']?.startsWith('application/json')||!req.headers.origin||new URL(req.headers.origin).host!==req.headers.host||req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return end(403)
   if(!await authorize(req,res,end,password,'/admin',true))return
   let data=req.body
   if(data===undefined){
    data=''
    req.setEncoding('utf8')
    for await(const chunk of req){data+=chunk;if(data.length>1140000)return end(413)}
   }
   if(typeof data==='string')data=JSON.parse(data)
   if(!Number.isSafeInteger(data?.revision))return end(400)
   if(![0,1].every(i=>typeof data.content?.['qr'+i]==='string'))return json(400,{error:'Hãy tải lại trang quản trị để cập nhật hộp quà.'})
   let changes
   try{changes=validate(data.content)}catch(e){return json(400,{error:e.message})}
   const state=await store({changes,expected:data.revision})
   return state.conflict?json(409,{error:'Có bản mới hơn. Hãy tải lại trang trước khi sửa.'}):json(200,state)
  }
  if(!await authorize(req,res,end,password,'/admin'))return
  if(query.has('responses')){
   const page=Number(query.get('responses'))
   if(!Number.isSafeInteger(page)||page<1||page>100000)return end(400)
   const [list,online]=await rows((page-1)*50,false)
   const items=list.slice(0,50).map(({name,party,count,note,time})=>({name,party,count,note,time}))
   return json(200,{items,online,more:list.length>50})
  }
  if(query.has('setup')){
   res.setHeader('Content-Type','text/plain; charset=utf-8')
   return end(200,readFileSync(new URL('../admin.sql',import.meta.url),'utf8'))
  }
  res.setHeader('Content-Type','text/html; charset=utf-8')
  end(200,readFileSync(new URL('../admin.html',import.meta.url),'utf8'))
 }catch(e){json(e instanceof SyntaxError?400:503,{error:'Chưa kết nối được kho nội dung thiệp.'})}
}
