import {randomBytes,timingSafeEqual,scrypt,createHmac} from 'node:crypto'
import {readFile} from 'node:fs/promises'

const hosted=process.env.VERCEL==='1'
const sessions=new Map(),attempts=new Map()
const lifetime=8*3600
const maxAttempts=5,windowMs=15*60*1000
let checking=0
const maxConcurrent=2
const derive=(value,salt)=>new Promise((resolve,reject)=>{
 scrypt(value,Buffer.from(salt,'hex'),32,{N:131072,r:8,p:1,maxmem:192*1024*1024},(err,key)=>err?reject(err):resolve(key))
})
setInterval(()=>{
 for(const [id,expires] of sessions)if(expires<=Date.now())sessions.delete(id)
 for(const [addr,entry] of attempts)if(entry.until<=Date.now())attempts.delete(addr)
},60000).unref()

export async function authorize(req,res,end,password,path='/loi-chuc',check=false){
 const [,salt,expected,sessionKey]=password.split(':')
 const sign=payload=>createHmac('sha256',Buffer.from(sessionKey,'hex')).update(path+':'+payload).digest('hex')
 const sid=/(?:^|;\s*)wish_session=([a-f0-9]{64}(?:\.\d{13}\.[a-f0-9]{64})?)(?:;|$)/.exec(req.headers.cookie||'')?.[1]
 const render=async(status,message='')=>{
  let html=await readFile(new URL('login.html',import.meta.url),'utf8')
  if(path==='/admin')html=html.replaceAll('/loi-chuc',path).replace('Mở sổ lời chúc','Đăng nhập').replace(/Sổ lời chúc/gi,'Quản trị thiệp')
  res.setHeader('Content-Type','text/html; charset=utf-8')
  end(status,html.replace('<!--error-->',message?'<p role="alert">'+message+'</p>':''))
  return false
 }
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method==='GET'||check){
  if(hosted&&sid){
   const [nonce,expiry,signature]=sid.split('.')
   if(Number(expiry)>Date.now()&&timingSafeEqual(Buffer.from(signature),Buffer.from(sign(nonce+'.'+expiry))))return true
  }else if(sessions.get(path+sid)>Date.now())return true
  if(check){end(401);return false}
  return render(200)
 }
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/x-www-form-urlencoded')||
   (req.headers['sec-fetch-site']&&!['none','same-origin'].includes(req.headers['sec-fetch-site']))||
   (req.headers.origin&&req.headers.origin!=='https://'+req.headers.host&&req.headers.origin!=='http://'+req.headers.host)){
  end(403);return false
 }
 const redirect=id=>{
  const secure=hosted||req.socket?.encrypted||req.headers['x-forwarded-proto']==='https'||!['127.0.0.1','localhost','[::1]'].includes(new URL('http://'+req.headers.host).hostname)
  res.setHeader('Set-Cookie','wish_session='+id+'; Path='+path+'; HttpOnly; SameSite=Strict; Max-Age='+(id?lifetime:0)+(secure?'; Secure':''))
  res.setHeader('Location',path)
  end(303)
  return false
 }
 let raw=req.body
 if(raw===undefined){
  raw=''
  req.setEncoding('utf8')
  for await(const part of req){raw+=part;if(raw.length>4096){end(413);return false}}
 }
 const form=new URLSearchParams(raw)
 if(form.has('logout')){sessions.delete(path+sid);return redirect('')}
 const addr=hosted?(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'').split(',')[0].trim()||req.socket.remoteAddress:req.socket.remoteAddress
 const now=Date.now()
 let attempt=attempts.get(addr)
 if(!attempt||attempt.until<=now)attempt={count:0,until:now+windowMs}
 if(attempt.count>=maxAttempts){
  const wait=Math.max(1,Math.ceil((attempt.until-now)/1000))
  res.setHeader('Retry-After',String(wait))
  return render(429,'Đã thử quá nhiều lần. Vui lòng thử lại sau '+Math.ceil(wait/60)+' phút.')
 }
 if(checking>=maxConcurrent){
  res.setHeader('Retry-After','3')
  return render(429,'Máy chủ đang bận. Vui lòng thử lại sau vài giây.')
 }
 attempt.count++
 attempts.set(addr,attempt)
 const candidate=form.get('password')||''
 checking++
 try{
  if(!candidate||candidate.length>256||!timingSafeEqual(await derive(candidate,salt),Buffer.from(expected,'hex'))){
   return render(401,'Mật khẩu chưa đúng. Bạn nhập lại nhé.')
  }
 }finally{checking--}
 attempts.delete(addr)
 sessions.delete(path+sid)
 const id=randomBytes(32).toString('hex')
 if(hosted){
  const payload=id+'.'+(Date.now()+lifetime*1000)
  return redirect(payload+'.'+sign(payload))
 }
 sessions.set(path+id,Date.now()+lifetime*1000)
 return redirect(id)
}
