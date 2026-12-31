import './dashboard.js'
import {groups,validate,defaults} from './settings.js?v=2'
import {attachQR} from './qr-upload.js'
const edit=document.querySelector('#edit'),gifts=document.querySelector('#gifts')
const forms=[edit,gifts],dirty=new Set()
let revision,saved=defaults,busy=false,pending=0
const status=form=>form.querySelector('footer output')
function buttons(){
 for(const form of forms)form.querySelector('footer button').disabled=revision===undefined||busy||(form===gifts&&pending>0)
}
function changed(form){
 dirty.add(form)
 status(form).value=revision===undefined?'Chỉ xem thử · Chưa kết nối':'Chưa lưu'
}
function render(locked){
 for(const [name,items] of groups){
  const gift=items[0][0].startsWith('bank')
  const section=document.createElement(gift?'article':'details')
  if(gift){
   const i=items[0][0].slice(-1)
   const title=document.createElement('h2'),role=document.createElement('small')
   role.textContent=i==='0'?'Cô dâu':'Chú rể'
   title.append(role,name.split(' · ')[1])
   section.append(title)
   attachQR(section,i,saved['qr'+i],delta=>{pending+=delta;buttons()},()=>changed(gifts))
  }else{
   section.open=!edit.querySelector('details')
   const title=document.createElement('summary')
   title.textContent=name
   section.append(title)
  }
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
   input.value=saved[key]
   input.disabled=locked
   input.oninvalid=()=>section.open=true
   row.append(input)
   if(key==='gift'||key==='thanks')document.querySelector('#gift-text').append(row)
   else section.append(row)
  }
  document.querySelector(gift?'#accounts':'#groups').append(section)
 }
}
try{
 const response=await fetch('/admin?content')
 if(!response.ok)throw Error()
 const data=await response.json()
 saved=validate(data.content)
 revision=data.revision
 for(const form of forms)status(form).value=['localhost','127.0.0.1'].includes(location.hostname)?'Bản trên máy':'Đã tải nội dung'
}catch{
 for(const form of forms)status(form).value='Chỉ xem · Chưa kết nối'
 document.querySelector('#gift-offline').hidden=false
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
render(revision===undefined)
buttons()
window.onbeforeunload=e=>{if(dirty.size)e.preventDefault()}
for(const form of forms){
 form.oninput=e=>{if(e.target.type!=='file')changed(form)}
 form.onsubmit=async e=>{
  e.preventDefault()
  if(form.querySelector('footer button').disabled)return
  try{
   const content=validate({...saved,...Object.fromEntries(new FormData(form))})
   busy=true
   buttons()
   form.inert=true
   status(form).value='Đang lưu…'
   const r=await fetch('/admin',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({content,revision})})
   if([401,403].includes(r.status))throw Error('Hãy đăng nhập lại ở tab khác rồi lưu lại.')
   const result=await r.json()
   if(!r.ok)throw Error(result.error||'Chưa lưu được. Hãy thử lại.')
   saved=content
   revision=result.revision
   dirty.delete(form)
   status(form).value='Đã lưu · Mở lại thiệp để xem'
  }catch(err){status(form).value=err.message||'Chưa lưu được. Hãy thử lại.'}
  finally{busy=false;form.inert=false;buttons()}
 }
}