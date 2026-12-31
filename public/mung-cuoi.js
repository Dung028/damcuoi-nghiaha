;(()=>{
  const section=document.getElementById('mung-cuoi')
  const note=section.querySelector('#gift-note')
  const wish=note.querySelector('a')
  wish.onclick=event=>{
    event.preventDefault()
    const field=document.getElementById('wish')
    field.focus({preventScroll:true})
    field.scrollIntoView({block:'center'})
  }
  document.addEventListener('celebrate',()=>{wish.hidden=true})
  // Public receiving details. Keep account numbers as strings, including leading zeros.
  const settings=fetch('/admin?content').then(r=>r.ok?r.json():null).then(data=>data?.content||{}).catch(()=>({}))
  window.invitationSettings=settings
  for(const card of section.querySelectorAll('[data-qr]')){
    const i=card.dataset.qr==='ngoc-ha'?0:1
    const account=section.querySelector('#account-template').content.firstElementChild.cloneNode(true)
    card.append(account)
    const field=account.querySelector('.number')
    const button=account.querySelector('button')
    const status=account.querySelector('.copy-status')
    button.setAttribute('aria-label','Sao chép STK của '+card.querySelector('h3').textContent)
    settings.then(data=>{
      const bank=data['bank'+i],owner=data['owner'+i],number=data['number'+i]
      const qr=data['qr'+i]
      if(qr){
        const img=card.querySelector('img'),link=card.querySelector('a')
        img.onload=()=>{
          img.hidden=link.hidden=false
          link.href=qr
          section.querySelector('details > small').hidden=false
          if(!number)account.hidden=true
        }
        img.src=qr
      }
      if(!qr&&!number&&(data.qr0||data.qr1||data.number0||data.number1)){
        card.hidden=true
        card.parentElement.style.gridTemplateColumns='minmax(0,340px)'
        card.parentElement.style.justifyContent='center'
      }
      if(bank&&owner&&number){
        section.querySelector('details > small').hidden=false
        account.querySelector('.bank').textContent=bank
        account.querySelector('.owner').textContent=owner
        field.textContent=number
        button.disabled=false
        button.onclick=async()=>{
          try{
            await navigator.clipboard.writeText(number)
            status.textContent='Đã sao chép số tài khoản.'
          }catch{
            const range=document.createRange()
            range.selectNodeContents(field)
            const selection=window.getSelection()
            selection.removeAllRanges()
            selection.addRange(range)
            status.textContent='Hãy sao chép số đã chọn.'
          }
        }
      }
    })
  }
})()
