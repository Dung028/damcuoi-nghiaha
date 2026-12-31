window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()})

if(location.pathname==='/admin'&&location.hash==='#hop-qua'&&document.getElementById('password'))document.querySelector('form').action='/admin#hop-qua'
