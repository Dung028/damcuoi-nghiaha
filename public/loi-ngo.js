const loiNgo=(()=>{
  const original='Từ nay, mỗi lần nói “về nhà”, chúng mình sẽ cùng nghĩ đến một nơi. Và trong ngày đầu tiên của hành trình ấy, chúng mình mong được nhìn thấy những gương mặt thân quen giữa hai bên gia đình.'
  const target=document.getElementById('loi-ngo')
  if(target){
    target.textContent=new URLSearchParams(location.search).get('ngo')?.trim().slice(0,400)||original
    return
  }
  const editor=document.getElementById('editor')
  editor.innerHTML=`<summary>Sửa lời ngỏ “Mình về chung nhà”</summary>
    <textarea rows="6" maxlength="400" aria-label="Lời ngỏ"></textarea>
    <small>Tối đa 400 ký tự. Lời mới chỉ áp dụng cho các link tạo tại đây. Hãy sao chép hoặc xuất lại link sau khi sửa.</small>
    <input type="button" value="Khôi phục lời gốc">
    <strong>Xem trước</strong><span class="sample"></span>`
  const input=editor.querySelector('textarea')
  const text=()=>input.value.trim()||original
  function refresh(){
    editor.querySelector('.sample').textContent=text()
    editor.dispatchEvent(new Event('edit'))
  }
  input.value=original
  editor.querySelector('input').onclick=()=>{input.value=original;refresh()}
  input.oninput=refresh
  refresh()
  return url=>{if(text()!==original)url.searchParams.set('ngo',text())}
})()
