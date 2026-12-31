import {defaults} from './settings.js'
const $=s=>document.querySelector(s)
const content=await window.invitationSettings
if(content?.main){
 const nodes={
  title:'#le h2',intro:'#loi-ngo',sign:'#le .sign',invite:'#kinh',
  parents1:'.family-row:first-child p',parents2:'.family-row:last-child p',
  meal:'#tiec .welcome',locale:'#dau .locale',album:'#album h2',rsvp:'#xac-nhan .welcome',
  book:'#wish-title',gift:'#gift-title',thanks:'#gift-title + p',end:'#cam-on p'
 }
 for(const [key,selector] of Object.entries(nodes)){
  if(content[key]===defaults[key]||key==='intro'&&params.get('ngo')?.trim())continue
  const target=key==='invite'?$(selector).previousElementSibling:$(selector)
  target.textContent=content[key]
  target.style.whiteSpace='pre-line'
 }
 for(const side of ['trai','gai']){
  const link=$('#'+side+' .map')
  if(content[side]!==defaults[side])link.previousElementSibling.textContent=content[side]
  link.href=content[side+'Map']||'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(content[side])
  $('#party option[value="'+side+'"]').textContent=content[side+'Party']
 }
 for(const [key,selector] of Object.entries({main:'#trai strong',sat:'#gai .meal-hour strong',early:'#gai .meal-hour + .meal-hour strong'})){
  const times=content[key].split(',').map(v=>v.trim())
  slots[key].times=times
  $(selector).textContent=$('[data-slot="'+key+'"]').lastChild.textContent=times.join(' · ')
 }
 $('#dau .date span:last-child').textContent=content.main
 let calendar
 customSchedule=({slot,day,side,time})=>{
  $('#event-info p').textContent=content[side]
  const start=new Date('2027-01-'+day+'T'+time+':00+07:00')
  const stamp=date=>date.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const address=content[side].replace(/([\\,;])/g,'\\$1').replace(/\r?\n/g,'\\n')
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Nghia Ha//Wedding//VI','BEGIN:VEVENT',
   'UID:'+slot+'-'+stamp(start)+'@nghia-ha.local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),
   'SUMMARY:Đám cưới Tuấn Nghĩa và Ngọc Hà','LOCATION:'+address,...(content[side+'Map']===defaults[side+'Map']?['GEO:'+new URL(defaults[side+'Map']).searchParams.get('query').replace(',',';')]:[]),'END:VEVENT','END:VCALENDAR','']
  if(calendar)URL.revokeObjectURL(calendar)
  calendar=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}))
  const link=$('#event-info [download]')
  link.href=calendar
  link.download='Nghia-Ha-'+slot+'.ics'
 }
 const selected=$('[data-slot][aria-pressed="true"]').dataset.slot
 const time=$('.bigTime').textContent
 pick(selected,slots[selected].times.includes(time)?time:undefined,false)
}
