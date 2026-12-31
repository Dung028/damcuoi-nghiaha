(()=>{
  const book=document.getElementById('so-loi-chuc')
  const list=document.getElementById('wish-list')
  const info=document.getElementById('wish-info')
  const more=document.getElementById('wish-more')
  let next=0,request=0
  async function load(reset=false){
    const id=++request
    more.disabled=true
    try{
      const response=await fetch('/api/so-loi-chuc?offset='+(reset?0:next),{cache:'no-store'})
      if(!response.ok)throw Error()
      const page=await response.json()
      if(id!==request)return
      if(reset)list.replaceChildren()
      for(const item of page.items){
        const card=document.createElement('article')
        const text=document.createElement('p')
        const name=document.createElement('strong')
        text.textContent=item.note
        name.textContent=item.name
        card.append(text,name)
        list.append(card)
      }
      next=page.next
      book.hidden=!list.children.length && next===null
      info.textContent=''
      more.hidden=next===null
      more.textContent='Xem thêm lời chúc'
      more.onclick=()=>load()
    }catch{
      if(id!==request)return
      info.textContent='Chưa tải được lời chúc.'
      book.hidden=false
      more.hidden=false
      more.textContent='Thử lại'
      more.onclick=()=>load(reset)
    }finally{if(id===request)more.disabled=false}
  }
  document.addEventListener('celebrate',()=>load(true))
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){
      observer.disconnect()
      if(!request)load(true)
    }
  },{rootMargin:'650px'})
  observer.observe(document.getElementById('xac-nhan'))
})()
