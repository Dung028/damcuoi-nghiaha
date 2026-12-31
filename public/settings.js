export const groups=[
 ['Lời mời',[
 ['title','Tiêu đề lời ngỏ','Mình về chung nhà'],
 ['intro','Lời ngỏ','Từ nay, mỗi lần nói “về nhà”, chúng mình sẽ cùng nghĩ đến một nơi. Và trong ngày đầu tiên của hành trình ấy, chúng mình mong được nhìn thấy những gương mặt thân quen giữa hai bên gia đình.',400],
 ['sign','Lời hẹn','Hẹn gặp bạn trong ngày vui của chúng mình!'],
 ['invite','Tiêu đề lời mời','Trân trọng kính mời'],
 ['parents1','Phụ mẫu nhà trai','Mẹ Nguyễn Thị Nhịp',180],
 ['parents2','Phụ mẫu nhà gái','Bố Lê Hoài Sơn\nMẹ Trần Thị Quý',180],
 ['meal','Lời mời dùng cơm','Mời bạn cùng ngồi lại bên mâm cơm,\nchung vui với hai gia đình.',240]
 ]],
 ['Nhà trai',[
 ['locale','Địa điểm ngắn ở đầu thiệp','Tư gia nhà trai · Quỳnh Phụ, Thái Bình'],
 ['trai','Địa chỉ đầy đủ','Số 22 ngõ 42 đường Đỗ Nhân An, thị trấn An Bài, huyện Quỳnh Phụ, tỉnh Thái Bình',260],
 ['traiMap','Link Google Maps (để trống để tìm theo địa chỉ)','https://www.google.com/maps/search/?api=1&query=20.642044,106.424968','url'],
 ['traiParty','Lựa chọn khi xác nhận','Tiệc nhà trai · Thái Bình'],
 ['main','Giờ ngày 17/01','11:00','time']
 ]],
 ['Nhà gái',[
 ['gai','Địa chỉ đầy đủ','Thôn Kênh, xã Thanh Nghị, huyện Thanh Liêm, tỉnh Hà Nam',260],
 ['gaiMap','Link Google Maps (để trống để tìm theo địa chỉ)','https://www.google.com/maps/search/?api=1&query=20.4194486,105.9121538','url'],
 ['gaiParty','Lựa chọn khi xác nhận','Tiệc nhà gái · Hà Nam'],
 ['sat','Giờ ngày 16/01 (HH:MM, cách nhau bằng dấu phẩy)','10:00, 15:00, 16:00, 17:00, 18:00','times'],
 ['early','Giờ ngày 17/01','07:00','time']
 ]],
 ...['Ngọc Hà','Tuấn Nghĩa'].map((name,i)=>['Tài khoản · '+name,[
 ['bank'+i,'Ngân hàng',''],['owner'+i,'Tên chủ tài khoản',''],['number'+i,'Số tài khoản','','digits']
 ]]),
 ['Album và lời kết',[
 ['album','Tiêu đề album','Hai đứa mình'],
 ['rsvp','Lời nhắn xác nhận','Nhắn cho Nghĩa và Hà biết nhé.'],
 ['book','Tiêu đề sổ lời chúc','Sổ lời chúc'],
 ['gift','Tiêu đề hộp quà','Quà mừng cưới'],
 ['thanks','Lời nhắn trên hộp quà','Cảm ơn bạn đã dành tình yêu thương cho hai đứa mình.',240],
 ['end','Lời cuối thiệp','Cảm ơn bạn đã dành thời gian đọc tấm thiệp này. Nghĩa và Hà mong được gặp bạn, cùng nâng ly và lưu lại một tấm hình thật đẹp trong ngày cưới.',500]
 ]]
]
export const fields=groups.flatMap(g=>g[1])
export const defaults={...Object.fromEntries(fields.map(([k,,v])=>[k,v])),qr0:"",qr1:""}
export function validate(data){
 const result={}
 for(const [key,label,initial,type] of fields){
  const value=data?.[key]?.trim?.()
  const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/
  if(typeof value!=='string'||(!value&&initial&&type!=='url')||value.length>(typeof type==='number'?type:type==='url'?1000:110)||
    type==='time'&&!time.test(value)||type==='times'&&!value.split(',').every(v=>time.test(v.trim()))||
    type==='digits'&&value&&!/^\d{4,34}$/.test(value)||
    type==='url'&&value&&!/^https:\/\/(?:(?:www\.|maps\.)?google\.(?:com|com\.vn)|maps\.app\.goo\.gl|goo\.gl)\/\S+$/i.test(value))throw Error('Kiểm tra lại mục '+label)
  result[key]=value
 }
 for(const i of [0,1]){
  const qr=data['qr'+i]??''
  if(typeof qr!=='string'||qr.length>540000||qr&&(!qr.startsWith('data:image/png;base64,iVBORw0KGgo')||!/^[A-Za-z0-9+/]+={0,2}$/.test(qr.slice(22))))throw Error('Ảnh QR không hợp lệ.')
  result['qr'+i]=qr
  const count=['owner','bank','number'].filter(k=>result[k+i]).length
  if(count&&count!==3)throw Error('Điền đủ ngân hàng, chủ tài khoản và số tài khoản của '+(i?'Tuấn Nghĩa':'Ngọc Hà')+' hoặc để trống cả ba.')
 }
 return result
}
