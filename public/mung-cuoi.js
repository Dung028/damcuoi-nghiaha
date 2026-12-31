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
  const accounts={
    'ngoc-ha':{bank:'',owner:'',number:'',qr:''},
    'tuan-nghia':{bank:'',owner:'',number:'',qr:''}
  }
  for(const card of section.querySelectorAll('[data-qr]')){
    const {bank,owner,number,qr}=accounts[card.dataset.qr]
    const account=section.querySelector('#account-template').content.firstElementChild.cloneNode(true)
    card.append(account)
    const field=account.querySelector('.number')
    const button=account.querySelector('button')
    const status=account.querySelector('.copy-status')
    button.setAttribute('aria-label','Sao chép STK của '+card.querySelector('h3').textContent)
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
    if(!qr)continue
    const img=card.querySelector('img')
    const link=card.querySelector('a')
    img.onload=()=>{
      img.hidden=link.hidden=false
      link.href=img.src
      link.download=link.download.replace(/png$/,img.src.split('.').pop())
      section.querySelector('details > small').hidden=false
    }
    img.src=qr
  }
})()
