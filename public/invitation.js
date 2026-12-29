(() => {
 const card=document.getElementById('welcome-card')
 const root=document.documentElement
 const main=document.querySelector('main')
 const open=document.getElementById('open-invite')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const recipient=new URLSearchParams(location.search).get('khach')?.trim().slice(0,90)||'Quý khách'
 const name=document.getElementById('to-guest')
 name.textContent=recipient
 if(recipient.length>18)name.classList.add('long')
 history.scrollRestoration='manual'
 if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 window.scrollTo({top:0,behavior:'instant'})
 root.classList.add('show-paper')
 main.inert=true
 document.getElementById('pause').inert=true
 card.hidden=false
 card.tabIndex=-1;card.style.outline="none";card.focus({preventScroll:true})

 const audio=document.getElementById('waltz')
 const sound=document.getElementById('sound-toggle')
 const reader=document.getElementById('reader')
 const toggle=document.getElementById('reading-toggle')
 audio.volume=.48
 const coverSound=sound.cloneNode(true)
 coverSound.id='cover-sound'
 card.append(coverSound)
 const prompt=document.createElement('span')
 prompt.textContent='Bật nhạc'
 prompt.hidden=true
 coverSound.append(prompt)
 const track=audio
 const storageKey='nghia-ha:giao-huong:trim13'
 let saved
 try{saved=JSON.parse(sessionStorage.getItem(storageKey))}catch{}
 let wantsMusic=saved?.enabled!==false
 const resumeAt=Number(saved?.time)||0
 function restoreTime(){
  if(resumeAt>0 && resumeAt<track.duration)track.currentTime=resumeAt
 }
 if(track.readyState>=1)restoreTime()
 else track.addEventListener('loadedmetadata',restoreTime,{once:true})
 function rememberMusic(){
  const time=track.readyState>=1?track.currentTime:resumeAt
  try{sessionStorage.setItem(storageKey,JSON.stringify({enabled:wantsMusic,time}))}catch{}
 }
 window.addEventListener('pagehide',rememberMusic)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)rememberMusic()
  else if(wantsMusic)play()
 })
 window.addEventListener('pageshow',e=>{if(e.persisted && wantsMusic)play()})
 let lastSave=-1
 track.addEventListener('timeupdate',()=>{
  const second=Math.floor(track.currentTime)
  if(second!==lastSave){lastSave=second;rememberMusic()}
 })
 track.autoplay=wantsMusic
 let blocked=false
 function updateSound(){
  prompt.hidden=!(blocked && wantsMusic && audio.paused)
  for(const button of [sound,coverSound]){
   const label=audio.paused?'Bật nhạc':'Tắt nhạc'
   button.setAttribute('aria-pressed',String(!audio.paused))
   button.setAttribute('aria-label',label)
   button.title=label
  }
 }
 function play(){
  if(!wantsMusic || !audio.paused)return
  audio.play().catch(error=>{
   if(error.name==='NotAllowedError')blocked=true
   updateSound()
  })
 }
 audio.onplaying=audio.onpause=updateSound
 sound.onclick=coverSound.onclick=()=>{
  wantsMusic=audio.paused
  rememberMusic()
  audio.autoplay=wantsMusic
  if(wantsMusic)play()
  else audio.pause()
  updateSound()
 }
 function unlock(e){
  if(!sound.contains(e.target)&&!coverSound.contains(e.target))play()
 }
 const events=['pointerdown','pointerup','click','touchend','keydown']
 for(const event of events)document.addEventListener(event,unlock,{capture:true,passive:true})
 audio.addEventListener('playing',()=>{
  blocked=false
  updateSound()
  for(const event of events)document.removeEventListener(event,unlock,true)
 },{once:true})
 updateSound()
 play()
 let hold=0,frame=0,position=0,last=0,begin=0
 function stop(){
  clearTimeout(hold)
  hold=0
  cancelAnimationFrame(frame)
  frame=0
  root.classList.remove("reading")
  main.style.transform=""
  main.style.willChange=""
  toggle.textContent='Tự cuộn'
  toggle.setAttribute('aria-pressed','false')
 }
 function tick(now){
  const max=main.offsetHeight-innerHeight
  const y=scrollY
  if(Math.abs(y-position)>3 || y>=max)return stop()
  const elapsed=Math.max(0,Math.min(32,now-last))
  last=now
  const ramp=Math.min(1,Math.max(0,(now-begin)/650))
  const speed=Math.min(42,innerHeight/23)*(.32+.68*ramp*(2-ramp))
  position=Math.min(max,position+elapsed*speed/1000)
  // Commit whole pixels only when needed. Keep the fractional motion on the compositor.
  const target=Math.floor(position)
  if(Math.abs(target-y)>.01)window.scrollTo({top:target,behavior:'instant'})
  main.style.transform='translate3d(0,'+(target-position)+'px,0)'
  if(position>=max)return stop()
  frame=requestAnimationFrame(tick)
 }
 function start(delay=0){
  if(frame || hold)return
  if(scrollY>=root.scrollHeight-innerHeight-1)window.scrollTo({top:0,behavior:'instant'})
  root.classList.add("reading")
  main.style.willChange="transform"
  position=scrollY
  last=performance.now()
  begin=last
  toggle.textContent='Dừng cuộn'
  toggle.setAttribute('aria-pressed','true')
  if(delay){
   hold=setTimeout(()=>{
    hold=0
    if(document.hidden || Math.abs(scrollY-position)>1)return stop()
    begin=last=performance.now()
    frame=requestAnimationFrame(tick)
   },delay)
  }else frame=requestAnimationFrame(tick)
 }
 toggle.onclick=()=>frame||hold?stop():start()
 function manual(e){
  if((frame || hold) && !reader.contains(e.target) && !card.contains(e.target))stop()
 }
 for(const type of ['wheel','touchstart','pointerdown','focusin'])document.addEventListener(type,manual,{passive:true,capture:true})
 document.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Tab','Escape'].includes(e.key))manual(e)})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function enter(){
  if(card.classList.contains('leaving'))return


  window.scrollTo({top:0,behavior:'instant'})
  play()
  card.classList.add('leaving')
  setTimeout(()=>{
   card.hidden=true
   main.inert=false
   document.getElementById('pause').inert=false
   root.classList.remove('show-paper')
   const heading=document.querySelector('h1')
   heading.tabIndex=-1
   heading.focus({preventScroll:true})
   reader.hidden=false
   if(!reduce && !document.hidden)start(3000)
   heading.addEventListener('blur',()=>heading.removeAttribute('tabindex'),{once:true})
  },reduce?0:650)
 }
 card.querySelector('.iv-front').onclick=enter
 open.onclick=enter
 if(!reduce){
  const rain=card.querySelector('.lotus-rain')
  for(let i=0;i<22;i++){
   const petal=document.createElement('i')
   const side=i%2
   const distance=2+(i*7%41)
   petal.style.left=(side?100-distance:distance)+'%'
   petal.style.width=(9+i%6*2)+'px'
   petal.style.animationDuration=(9+i%7)+'s'
   petal.style.animationDelay=-(i*3.71)+'s'
   petal.style.setProperty('--drift',(side?-1:1)*(15+i%5*8)+'px')
   petal.style.setProperty('--spin',(3+i%5*.54)+'s')
   rain.append(petal)
  }
 }
 card.addEventListener('keydown',e=>{if(e.key==='Escape')enter();if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open.click()}})
})()


