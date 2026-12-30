;(()=>{
  const section=document.getElementById('mung-cuoi')
  // Enable only after both approved payment images are available.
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
  })).then(()=>{section.hidden=false}).catch(()=>{section.hidden=true})
})()
