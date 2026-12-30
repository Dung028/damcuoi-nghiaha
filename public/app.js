const $=s=>document.querySelector(s)
const form=$('form'), fields=form.elements
const params=new URLSearchParams(location.search)
const guest=params.get('khach')?.trim().slice(0,90)
$('.invite').textContent=loiMoi.sentence(guest || '',params.get('xung'))
if(guest){
 $('#guest').textContent='Kính mời '+guest
 $('#guest').hidden=false
 fields.namedItem('name').value=guest
}
function selectSide(side){
 for(const tab of document.querySelectorAll('[data-tab]')){
  const active=tab.dataset.tab===side
  tab.setAttribute('aria-pressed',active)
  $('#'+tab.dataset.tab).hidden=!active
 }
 fields.party.value=side
 fields.party.dispatchEvent(new Event('change'))
}
fields.party.onchange=()=>{
 const wishOnly=fields.party.value==='chuc'
 const skip=wishOnly||fields.party.value==='khong'
 fields.note.required=wishOnly
 $('label[for="wish"] span').hidden=wishOnly
 $('form [type=submit]').firstChild.textContent=wishOnly?'Gửi lời chúc ':'Gửi hồi đáp '
 $('#people').hidden=fields.count.disabled=skip
}
for(const tab of document.querySelectorAll('[data-tab]')) tab.onclick=()=>selectSide(tab.dataset.tab)
selectSide(params.get('nha')==='gai'?'gai':'trai')
let weddingTime=Date.parse('2027-01-17T11:30:00+07:00')
function tick(){
 const left=Math.floor((weddingTime-Date.now())/1000)
 $('#clock').hidden=left<=0
 if(left<=0)return
 const digits=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60]; if(!$('#clock').children.length)$('#clock').innerHTML=['Ngày','Giờ','Phút','Giây'].map(label=>'<div><b></b>'+label+'</div>').join('')
 digits.forEach((n,i)=>{
  const b=$('#clock').children[i].firstChild, v=String(n).padStart(2,'0')
  if(v!==b.textContent){ b.textContent=v;b.classList.remove('flip');requestAnimationFrame(()=>b.classList.add('flip')) }
 })
}
tick();setInterval(tick,1000)
const photos=[15,4,11,6,9,3,14,7,8,1,12,5,10,2,13]
const dialog=$('dialog')
let current=0
function show(i){
 current=(i+photos.length)%photos.length
 $('#full').src='img/'+photos[current]+'.webp'
 $('output').value=(current+1)+' / '+photos.length
 if(!dialog.open)dialog.showModal()
}
for(const [i,n] of photos.entries()){
 const button=document.createElement('button')
 button.hidden=false
 button.innerHTML='<img loading="lazy" alt="Mở ảnh cưới '+(i+1)+'" src="img/'+n+'.webp">'
 button.onclick=()=>show(i)
 $('#grid').append(button)
}
$('#close').onclick=()=>dialog.close()
$('#next').onclick=()=>show(current+1)
$('#prev').onclick=()=>show(current-1)
dialog.onkeydown=e=>{if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)}
let start
dialog.ontouchstart=e=>start=e.touches[0].clientX
dialog.ontouchend=e=>{const dx=start-e.changedTouches[0].clientX;if(Math.abs(dx)>55)show(current+Math.sign(dx))}
form.onsubmit=async e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 data.count=Number(data.count||1)
 const status=$('#status')
 if(data.party==='chuc'&&!data.note.trim()){status.textContent='Bạn hãy viết lời chúc trước khi gửi nhé.';fields.note.focus();return}
 if(!data.name.trim()){status.textContent='Vui lòng nhập tên của bạn.';return}
 $('form [type=submit]').disabled=true
 status.textContent='Đang gửi…'
 try{
  const r=await fetch('/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(r.status!==201)throw Error()
  form.hidden=true
  document.dispatchEvent(new Event('celebrate'))
  status.textContent=data.note.trim()?'Nghĩa và Hà đã nhận lời chúc của bạn. Cảm ơn bạn thật nhiều!':'Nghĩa và Hà đã nhận được hồi đáp. Cảm ơn bạn!'
 }catch{
  status.textContent='Chưa gửi được hồi đáp. Vui lòng thử lại khi có kết nối với máy chủ.'
  $('form [type=submit]').disabled=false
 }
}



function syncCount(){
 const n=fields.count.valueAsNumber
 $('#less').disabled=n<=1
 $('#plus').disabled=n>=10
}
$('#less').onclick=()=>{fields.count.stepDown();syncCount()}
$('#plus').onclick=()=>{fields.count.stepUp();syncCount()}
fields.count.addEventListener('input',syncCount)
syncCount()
