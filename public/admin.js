import './dashboard.js'
import {groups,validate,defaults} from './settings.js'
const form=document.querySelector('#edit'),status=form.querySelector('output'),button=form.querySelector('button')
let revision,dirty=false
function render(content,locked=false){
 for(const [name,items] of groups){
  const section=document.createElement('details')
  section.open=!form.querySelector('details')
  const title=document.createElement('summary')
  title.textContent=name
  section.append(title)
  for(const [key,label,initial,type] of items){
   const row=document.createElement('label')
   row.textContent=label
   const input=document.createElement(typeof type==='number'?'textarea':'input')
   input.name=key
   if(type==='time'||type==='url')input.type=type
   if(type==='digits')input.inputMode='numeric'
   if(typeof type==='number')input.rows=type>300?4:2
   input.maxLength=typeof type==='number'?type:type==='url'?1000:110
   input.required=!!initial&&type!=='url'
   input.value=content[key]
   input.disabled=locked
   input.oninvalid=()=>section.open=true
   row.append(input)
   section.append(row)
  }
  document.querySelector('#groups').append(section)
 }
}
try{
 const response=await fetch('/admin?content')
 if(!response.ok)throw Error()
 const data=await response.json()
 revision=data.revision
 render(data.content)
 status.value=location.hostname==='localhost'||location.hostname==='127.0.0.1'?'Bản trên máy':'Đã tải nội dung'
 button.disabled=false
}catch{
 render(defaults,true)
 status.value='Chỉ xem · Chưa kết nối'
 document.querySelector('#setup').hidden=false
 document.querySelector('#copy').onclick=async e=>{
  const button=e.currentTarget
  try{
   const response=await fetch('/admin?setup')
   if(!response.ok||!response.headers.get('Content-Type')?.startsWith('text/plain'))throw Error()
   await navigator.clipboard.writeText(await response.text())
   button.textContent='Đã sao chép SQL'
  }catch{button.textContent='Mở admin.sql để sao chép thủ công'}
 }
}
form.oninput=()=>{dirty=true;status.value='Chưa lưu'}
window.onbeforeunload=e=>{if(dirty)e.preventDefault()}
form.onsubmit=async e=>{
 e.preventDefault()
 if(button.disabled)return
 try{
  const content=validate(Object.fromEntries(new FormData(form)))
  button.disabled=true
  status.value='Đang lưu…'
  const payload=JSON.stringify({content,revision})
  const r=await fetch('/admin',{method:'PUT',headers:{'Content-Type':'application/json'},body:payload})
  if([401,403].includes(r.status))throw Error('Hãy đăng nhập lại ở tab khác rồi lưu lại.')
  const result=await r.json()
  if(!r.ok)throw Error(result.error)
  revision=result.revision
  dirty=JSON.stringify(content)!==JSON.stringify(validate(Object.fromEntries(new FormData(form))))
  status.value=dirty?'Còn thay đổi chưa lưu':'Đã lưu · Mở lại thiệp để xem'
 }catch(err){status.value=err.message||'Chưa lưu được. Hãy thử lại.'}
 finally{button.disabled=false}
}
