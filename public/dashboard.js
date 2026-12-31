const $=s=>document.querySelector(s)
const links=[...document.querySelectorAll('aside nav a')]
const positions=new Map()
let current,page=1,busy=false
const labels={trai:'Nhà trai',gai:'Nhà gái',khong:'Không tham dự',chuc:'Gửi lời chúc'}
const date=new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'})
async function loadPage(n){
 if(busy)return
 busy=true
 $('#info').textContent='Đang tải…'
 $('#prev').disabled=$('#next').disabled=$('#reload').disabled=true
 try{
  const r=await fetch('/admin?responses='+n)
  if(!r.ok)throw Error('Không tải được hồi đáp. Hãy thử lại.')
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.')
  const {items,online,more}=await r.json()
  const cards=items.map(row=>{
   const card=document.createElement('article')
   const meta=document.createElement('small'),name=document.createElement('h2'),note=document.createElement('p')
   name.textContent=row.name
   meta.textContent=[labels[row.party],row.count?row.count+' người':'',date.format(new Date(row.time))].filter(Boolean).join(' · ')
   note.textContent=row.note
   card.append(name,meta)
   if(row.note)card.append(note)
   return card
  })
  $('#responses').replaceChildren(...cards)
  $('#info').textContent=items.length?(online?'Supabase':'Bản trên máy')+' · '+items.length+' hồi đáp trên trang này':'Chưa có hồi đáp'
  page=n
  $('#page').textContent='Trang '+page
  $('#prev').disabled=page===1
  $('#next').disabled=!more
 }catch(e){
  $('#responses').replaceChildren()
  $('#info').textContent=e.message
  $('#page').textContent=''
 }finally{busy=false;$('#reload').disabled=false}
}
$('#prev').onclick=()=>loadPage(page-1).then(()=>scrollTo(0,0))
$('#next').onclick=()=>loadPage(page+1).then(()=>scrollTo(0,0))
$('#reload').onclick=()=>loadPage(page)
function embed(frame){
 frame.onload=()=>{
  const doc=frame.contentDocument
  const style=doc.createElement('style')
  style.textContent='html,body{min-height:0!important;background:transparent!important;display:block!important;margin:0!important}main{margin:0 auto!important;width:100%!important;box-sizing:border-box!important;padding:clamp(14px,3vw,30px)!important;border-radius:18px!important;border:1px solid #ead4d2!important;box-shadow:none!important;background:#fffdfb!important}main>h1,main>a[href="/danh-sach.html"],nav>a[href="/tao-thiep.html"]{display:none!important}input,select,textarea{max-width:100%;box-sizing:border-box}main>label{text-align:left}'
  doc.head.append(style)
  const observer=new ResizeObserver(()=>{
   if(doc.body.offsetHeight)frame.style.height=Math.ceil(doc.body.getBoundingClientRect().height)+4+'px'
  })
  observer.observe(doc.body)
 }
 frame.src=frame.dataset.src
}
function openTab(){
 const active=links.find(a=>a.hash===location.hash)||links[0]
 if(current===active)return
 if(current)positions.set(current,scrollY)
 current=active
 for(const link of links){
  $(link.hash).hidden=link!==active
  if(link===active)link.setAttribute('aria-current','page')
  else link.removeAttribute('aria-current')
 }
 const frame=$(active.hash).querySelector('iframe')
 if(frame&&!frame.src)embed(frame)
 if(active.hash==='#hoi-dap')loadPage(page)
 scrollTo(0,positions.get(active)||0)
}
history.scrollRestoration='manual'
links.forEach(link=>link.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault()
 if(location.hash!==link.hash)history.pushState(null,'',link.hash)
 openTab()
})
window.addEventListener('popstate',openTab)
openTab()
