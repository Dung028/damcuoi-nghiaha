import {record,guestbook} from './wishes.js'
﻿import http from 'node:http'
import {fileURLToPath} from 'node:url'
import {createReadStream} from 'node:fs'
import {readFile,stat} from 'node:fs/promises'
import {extname} from 'node:path'
const base = new URL('./public/',import.meta.url)
const mime={'.mp3':'audio/mpeg','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp','.ics':'text/calendar; charset=utf-8'}
const port=Number(process.env.PORT||3217)
http.createServer(async(req,res)=>{
 const end=(code,msg='')=>{res.writeHead(code);res.end(msg)}
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 try{
 const path=new URL(req.url,'http://localhost').pathname
 if((path==='/loi-chuc'||path==='/loi-chuc/'))return await guestbook(req,res,end)
 if(req.method==='POST' && path==='/rsvp'){
 if(req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return end(403)
 let raw=''
 req.setEncoding('utf8')
 for await(const chunk of req){raw+=chunk;if(raw.length>5000)return end(413)}
 const {name,party,count,note}=JSON.parse(raw)
 if(typeof name!=='string'||!name.trim()||name.length>90||!['trai','gai','khong','chuc'].includes(party)||!Number.isInteger(count)||count<1||count>10||typeof note!=='string'||note.length>600)return end(400)
 if(party==='chuc'&&!note.trim())return end(400)
 await record({time:new Date(),name:name.trim(),party,count:['khong','chuc'].includes(party)?0:count,note:note.trim()})
 return end(201)
 }
 if(!['GET','HEAD'].includes(req.method))return end(405)
 const file=path==='/'?'index.html':path.slice(1)
 const type=mime[extname(file)]
 if(!type||!/^[a-zA-Z0-9_./-]+$/.test(file)||file.includes('..')||file.startsWith('/'))return end(404)
 const target=fileURLToPath(new URL(file,base))
 res.setHeader('Content-Type',type)
 if(/woff2|webp/.test(type))res.setHeader('Cache-Control','public, max-age=86400')
 if(type!=='audio/mpeg')return end(200,await readFile(target))
 const {size}=await stat(target)
 res.setHeader('Accept-Ranges','bytes')
 const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
 let start=0,last=size-1
 if(range){
  if(range[1]){
   start=Number(range[1])
   if(range[2])last=Math.min(last,Number(range[2]))
  }else start=Math.max(0,size-Number(range[2]))
  if(start>last){res.setHeader('Content-Range','bytes */'+size);return end(416)}
  res.setHeader('Content-Range','bytes '+start+'-'+last+'/'+size)
 }
 res.setHeader('Content-Length',last-start+1)
 res.writeHead(range?206:200)
 if(req.method==='HEAD')return res.end()
 const stream=createReadStream(target,{start,end:last})
 res.on('close',()=>stream.destroy())
 stream.on('error',()=>res.destroy()).pipe(res)
 }catch(e){end(e.code==='ENOENT'?404:e instanceof SyntaxError?400:500)}
}).listen(port,process.env.HOST||'127.0.0.1',()=>console.log('http://localhost:'+port))

