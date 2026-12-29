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
document.querySelectorAll('#le>*,#lich>*,.print,.places,#album h2,.note,.kiss,footer>*').forEach((el,i)=>{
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
 c.inert=!grid.classList.contains('all')&&d>2
 })
 document.querySelectorAll('[data-chapter]').forEach((b,i)=>b.setAttribute('aria-pressed',i===(slide<5?0:slide<11?1:2)))
 $('#frame').textContent=String(slide+1).padStart(2,'0')+' / 15'
}
function move(n){slide=(slide+n+15)%15;paint();autoAt=Date.now()+7500}
$('#back').onclick=()=>move(-1)
$('#forward').onclick=()=>move(1)
cards.forEach((card,i)=>{
 card.ondragstart=()=>false
 card.onclick=()=>{
 if(dragged)return
 if(grid.classList.contains('all')||slide===i)show(i)
 else move(i-slide)
 }
})
grid.onpointerdown=e=>{
 dragged=false
 if(grid.classList.contains('all'))return
 down=e.clientX
 e.target.setPointerCapture(e.pointerId)
}
grid.onpointercancel=()=>down=undefined
grid.onpointerup=e=>{
 if(down!==undefined&&Math.abs(e.clientX-down)>32){dragged=true;move(e.clientX<down?1:-1);setTimeout(()=>dragged=false,250)}
 down=undefined
}
$('#more').onclick=()=>{
 const all=grid.classList.toggle('all')
 $('.filmbar').hidden=all
 $('#more').textContent=all?'Thu gọn album':'Xem toàn bộ 15 ảnh'
 paint()
 if(!all)$('#album').scrollIntoView()
}
paint()
// Native scroll timelines keep decorative movement off the JS scroll path.
if(!CSS.supports('animation-timeline: scroll()')){
 const progress=$('#progress')
 addEventListener('scroll',()=>{
  progress.style.transform='scaleX('+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+')'
 },{passive:true})
}

document.querySelectorAll('[data-chapter]').forEach((btn,i)=>{
 btn.onclick=()=>{
 if(grid.classList.contains('all'))$('#more').click()
 move([0,5,11][i]-slide)
 }
})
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
 const lunar=i<8?i+23:i-7
 d.innerHTML=i+'<sub>'+lunar+(i===1?'/11':i===8?'/12':'')+'</sub>'
 if(marked){
 d.dataset.when=i
 d.setAttribute('aria-label',i+' tháng 1, ngày '+lunar+' tháng Chạp')
 d.setAttribute('aria-pressed',i===17)
 }
 days.append(d)
}
function pick(n){
 document.querySelectorAll('[data-when]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.when===n))
 $('#sat').hidden=n!=='16'
 $('#sun').hidden=n==='16'
 if(innerWidth<=800) $('.schedule').scrollIntoView({block:'nearest'})
}
document.querySelectorAll('[data-when]').forEach(b=>b.onclick=()=>pick(b.dataset.when))
$('#sunday').onclick=()=>pick('17')
