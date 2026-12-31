import {randomBytes,timingSafeEqual,createHash,createHmac} from 'node:crypto'
import {readFile} from 'node:fs/promises'

const hosted=process.env.VERCEL==='1'
const sessions=new Map(),attempts=new Map()
const lifetime=8*3600
const hash=value=>createHash('sha256').update(value).digest()
setInterval(()=>{
 for(const [id,expires] of sessions)if(expires<=Date.now())sessions.delete(id)
 for(const [addr,entry] of attempts)if(entry.until<=Date.now())attempts.delete(addr)
},60000).unref()

export async function authorize(req,res,end,password,path='/loi-chuc',check=false){
 const sign=payload=>createHmac('sha256',password).update(path+':'+payload).digest('hex')
 const sid=/(?:^|;\s*)wish_session=([a-f0-9]{64}(?:\.\d{13}\.[a-f0-9]{64})?)(?:;|$)/.exec(req.headers.cookie||'')?.[1]
 const render=async(status,message='')=>{
  let html=await readFile(new URL('login.html',import.meta.url),'utf8')
  if(path==='/admin')html=html.replaceAll('/loi-chuc',path).replace('Mở sổ lời chúc','Đăng nhập').replace(/Sổ lời chúc/gi,'Quản trị thiệp')
  res.setHeader('Content-Type','text/html; charset=utf-8')
  end(status,html.replace('<!--error-->',message?'<p role="alert">'+message+'</p>':''))
  return false
 }
 if(req.method==='GET'||check){
  if(hosted&&sid){
   const [nonce,expiry,signature]=sid.split('.')
   if(Number(expiry)>Date.now()&&timingSafeEqual(Buffer.from(signature),Buffer.from(sign(nonce+'.'+expiry))))return true
  }else if(sessions.get(sid)>Date.now())return true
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
 if(form.has('logout')){sessions.delete(sid);return redirect('')}
 const addr=hosted?req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||req.socket.remoteAddress:req.socket.remoteAddress
 let attempt=attempts.get(addr)
 if(!attempt||attempt.until<=Date.now())attempt={count:0,until:Date.now()+60000}
 if(attempt.count>=8)return render(429,'Bạn thử lại sau một phút nhé.')
 if(!timingSafeEqual(hash(form.get('password')||''),hash(password))){
  attempt.count++
  attempts.set(addr,attempt)
  return render(401,'Mật khẩu chưa đúng. Bạn nhập lại nhé.')
 }
 attempts.delete(addr)
 sessions.delete(sid)
 const id=randomBytes(32).toString('hex')
 if(hosted){
  const payload=id+'.'+(Date.now()+lifetime*1000)
  return redirect(payload+'.'+sign(payload))
 }
 sessions.set(id,Date.now()+lifetime*1000)
 return redirect(id)
}
