const body=document.body,motion=matchMedia('(prefers-reduced-motion: reduce)')
const grid=$('#grid'),cards=[...grid.children]
let paused=motion.matches,slide=0,down,dragged=false,autoAt=0
const dust=$('#dust'),pause=$('#pause')
function sprinkle(n,burst=false){
 if(paused)return
 for(let i=0;i<n;i++){
 const p=document.createElement('i')
 if(i%4===0||burst)p.className='petal'
 p.style.left=Math.random()*100+'%'
 p.style.animationDuration=(burst?2+Math.random()*3:10+Math.random()*16)+'s'
 if(burst){p.style.animationIterationCount='1';p.onanimationend=()=>p.remove()}
 else p.style.animationDelay=-Math.random()*23+'s'
 dust.append(p)
 }
}
document.addEventListener('celebrate',()=>sprinkle(34,true))
function setPause(){
 body.classList.toggle('hold',paused)
 pause.textContent=paused?'▷':'Ⅱ'
 pause.setAttribute('aria-label',paused?'Tiếp tục chuyển động':'Tạm dừng chuyển động')
 if(paused)document.querySelectorAll('.reveal').forEach(e=>e.classList.add('seen'))
}
pause.onclick=()=>{paused=!paused;setPause();if(!dust.children.length)sprinkle(16)}
pause.hidden=motion.matches
sprinkle(16)
if(guest)$('#kinh').textContent=guest
const observer=new IntersectionObserver(entries=>{
 for(const item of entries)if(item.isIntersecting){
 item.target.classList.add('seen')
 observer.unobserve(item.target)
 }
},{threshold:.08})
document.querySelectorAll('#le>:not(.nh-watermark),#lich>:not(.nh-watermark),.print,.places,#album h2,.note,.kiss,footer>:not(.nh-watermark)').forEach((el,i)=>{
 el.classList.add('reveal')
 el.style.setProperty('--delay',i%3*.08+'s')
 observer.observe(el)
})
setPause()
function paint(){
 cards.forEach((c,i)=>{
 let x=(i-slide+22)%15-7
 const d=Math.abs(x)
 c.style.setProperty('--x',x)
 c.style.setProperty('--z',-155*d+'px')
 c.style.setProperty('--yaw',-x*9+'deg')
 c.style.setProperty('--rot',x*5+'deg')
 c.style.setProperty('--alpha',d>2?0:d===0?1:d===1?.8:.46)
 c.style.zIndex=10-d
 c.inert=d>2
 })
 $('#frame').textContent=String(slide+1).padStart(2,'0')+' / 15'
}
function move(n,automatic=false){
 slide=(slide+n+cards.length)%cards.length
 paint()
 autoAt=Date.now()+(automatic?3500:7500)
}
let albumTimer
new IntersectionObserver(([entry])=>{
 clearInterval(albumTimer)
 if(!entry.isIntersecting)return
 autoAt=Date.now()+3500
 albumTimer=setInterval(()=>{
  if(document.hidden||paused||dialog.open||down!==undefined||grid.matches(':has(:focus-visible)')){
   autoAt=Date.now()+3500
   return
  }
  if(Date.now()>=autoAt)move(1,true)
 },250)
},{threshold:0}).observe(grid)
dialog.addEventListener('close',()=>{autoAt=Date.now()+7500})
$('#back').onclick=()=>move(-1)
$('#forward').onclick=()=>move(1)
cards.forEach((card,i)=>{
 card.ondragstart=()=>false
 card.onclick=()=>{
 if(dragged)return
 if(slide===i)show(i)
 else move(i-slide)
 }
})
grid.onpointerdown=e=>{
 dragged=false
 down=e.clientX
 e.target.setPointerCapture(e.pointerId)
}
grid.onpointercancel=()=>down=undefined
grid.onpointerup=e=>{
 if(down!==undefined&&Math.abs(e.clientX-down)>32){dragged=true;move(e.clientX<down?1:-1);setTimeout(()=>dragged=false,250)}
 down=undefined
}
paint()
// Native scroll timelines keep decorative movement off the JS scroll path.
if(!CSS.supports('animation-timeline: scroll()')){
 const progress=$('#progress')
 addEventListener('scroll',()=>{
  progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'
 },{passive:true})
}

const days=$('#days')
for(const d of ['T2','T3','T4','T5','T6','T7','CN']){
 const label=document.createElement('strong')
 label.textContent=d
 days.append(label)
}
for(let i=1;i<=31;i++){
 const marked=i===16||i===17
 const d=document.createElement(marked?'button':'span')
 if(i===1)d.style.gridColumn='5'
 d.textContent=i
 if(marked){
 d.dataset.when=i
 d.setAttribute('aria-label',i+' tháng 1 năm 2027')
 d.setAttribute('aria-pressed',i===17)
 }
 days.append(d)
}
const slots={
 sat:{day:16,side:'gai',times:['10:00','15:00','16:00','17:00','18:00']},
 early:{day:17,side:'gai',times:['07:00']},
 main:{day:17,side:'trai',times:['11:00']}
}
let customSchedule
function pick(slot,time=slots[slot].times[0],scroll=true){
 const {day,side,times}=slots[slot]
 const bride=side==='gai'
 document.querySelectorAll('[data-when]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.when)===day))
 document.querySelectorAll('[data-slot]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.slot===slot))
 $('#event-info .label').textContent=bride?'Lịch cưới tại nhà gái':'Lễ thành hôn tại nhà trai'
 $('.bigTime').textContent=time
 $('#hours').hidden=times.length===1
 $('#hours').replaceChildren(...times.map(hour=>{
   const button=document.createElement('button')
   button.textContent=hour
   button.setAttribute('aria-pressed',time===hour)
   button.onclick=()=>pick(slot,hour,false)
   return button
 }))
 $('#event-info h3').textContent=day===16?'Thứ Bảy, 16.01.2027':'Chủ nhật, 17.01.2027'
 $('#event-info p').textContent=bride?'Thôn Kênh, xã Thanh Nghị, huyện Thanh Liêm, tỉnh Hà Nam':'Số 22 ngõ 42 đường Đỗ Nhân An, thị trấn An Bài, huyện Quỳnh Phụ, tỉnh Thái Bình'
 $('#event-info .map').href=$('#'+side+' .map').href
 $('#event-info [download]').href=bride?'nha-gai-'+day+'-'+time.slice(0,2)+'.ics?v=3':'le-cuoi.ics?v=4'
 if(customSchedule)customSchedule({slot,side,time,day})
 $('#event-info .outline').onclick=()=>selectSide(side)
 weddingTime=Date.parse('2027-01-'+day+'T'+time+':00+07:00')
 tick()
 if(scroll&&innerWidth<=800) $('.schedule').scrollIntoView({block:'nearest'})
}
document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>pick(b.dataset.slot))
document.querySelectorAll('[data-when]').forEach(b=>b.onclick=()=>pick(b.dataset.when==='16'?'sat':'main'))
pick(params.get('nha')==='gai'?'sat':'main',undefined,false)
