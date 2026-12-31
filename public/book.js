const eye=document.getElementById('eye')
if(eye)eye.onclick=()=>{
 const field=document.getElementById('password')
 const show=field.type==='password'
 field.type=show?'text':'password'
 eye.setAttribute('aria-pressed',String(show))
 eye.setAttribute('aria-label',show?'Ẩn mật khẩu':'Hiện mật khẩu')
}
window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})

if(location.pathname==='/admin'&&location.hash==='#hop-qua'&&document.getElementById('password'))document.querySelector('form').action='/admin#hop-qua'
