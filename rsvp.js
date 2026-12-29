import {record} from './wishes.js'

export async function submit(req){
 if(req.method!=='POST')return 405
 if(req.headers['content-type']?.split(';')[0]!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return 403
 let data=req.body
 if(data===undefined){
  let raw=''
  req.setEncoding('utf8')
  for await(const chunk of req){raw+=chunk;if(raw.length>5000)return 413}
  data=raw
 }
 if(typeof data==='string'){
  try{data=JSON.parse(data)}catch{return 400}
 }
 if(!data||typeof data!=='object')return 400
 const {name,party,count,note}=data
 if(typeof name!=='string'||!name.trim()||name.length>90||!['trai','gai','khong','chuc'].includes(party)||!Number.isInteger(count)||count<1||count>10||typeof note!=='string'||note.length>600)return 400
 if(party==='chuc'&&!note.trim())return 400
 await record({time:new Date(),name:name.trim(),party,count:['khong','chuc'].includes(party)?0:count,note:note.trim()})
 return 201
}
