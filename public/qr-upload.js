async function prepare(file){
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024)throw Error('Chọn ảnh PNG, JPG hoặc WebP tối đa 10 MB.')
 const bitmap=await createImageBitmap(file).catch(()=>{throw Error('Không đọc được ảnh này.')})
 try{
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  for(const limit of [1400,1100,900,720,600]){
   const scale=Math.min(1,limit/Math.max(bitmap.width,bitmap.height))
   canvas.width=Math.round(bitmap.width*scale)
   canvas.height=Math.round(bitmap.height*scale)
   ctx.fillStyle='#fff'
   ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.imageSmoothingQuality='high'
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
   const png=canvas.toDataURL('image/png')
   if(png.length<=540000&&png.startsWith('data:image/png;base64,'))return png
  }
  throw Error('Ảnh quá nặng. Hãy cắt gọn phần mã QR rồi thử lại.')
 }finally{bitmap.close()}
}
export function attachQR(section,i,initial,pending,change){
 const wrap=document.createElement('div')
 wrap.innerHTML='<div class="qr-preview"><img hidden alt="Xem trước mã QR"><span>Chưa có mã QR</span></div><button type="button" class="choose">Chọn ảnh QR</button><input hidden type="file" accept="image/png,image/jpeg,image/webp"><small>PNG, JPG hoặc WebP · Tối đa 10 MB</small><br><button type="button">Gỡ ảnh</button><output role="status"></output><input type="hidden">'
 section.append(wrap)
 const img=wrap.querySelector('img'),remove=wrap.querySelector('button:not(.choose)'),file=wrap.querySelector('input[type=file]'),value=wrap.querySelector('input[type=hidden]'),msg=wrap.querySelector('output')
 const choose=wrap.querySelector('.choose')
 choose.onclick=()=>file.click()
 value.name='qr'+i
 function show(src){
  choose.textContent=src?'Thay ảnh QR':'Chọn ảnh QR'
  value.value=src
  remove.hidden=img.hidden=!src
  if(src)img.src=src
  else img.removeAttribute('src')
 }
 show(initial)
 remove.onclick=()=>{show('');change();msg.value=''}
 file.onchange=async()=>{
  const selected=file.files[0]
  if(!selected)return
  choose.disabled=file.disabled=remove.disabled=true
  pending(1)
  msg.value='Đang xử lý ảnh…'
  try{
   show(await prepare(selected))
   change()
   msg.value='Hãy quét thử ảnh trên trước khi lưu.'
  }catch(e){msg.value=e.message}
  finally{file.value='';choose.disabled=file.disabled=remove.disabled=false;pending(-1)}
 }
}
