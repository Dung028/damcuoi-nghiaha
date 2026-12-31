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
  // Show the payment cards only when both images have loaded.
  const images={}
  const cards=[...section.querySelectorAll('[data-qr]')]
  if(!cards.every(card=>images[card.dataset.qr]))return
  Promise.all(cards.map(async card=>{
    const img=card.querySelector('img')
    const link=card.querySelector('a')
    img.src=images[card.dataset.qr]
    await img.decode()
    link.href=img.src
    link.download=link.download.replace(/png$/,img.src.split('.').pop())
  })).then(()=>{
    section.querySelector('.gift-pair').hidden=false
    section.querySelector('details > small').hidden=false
    note.hidden=true
  }).catch(()=>{note.hidden=false})
})()
