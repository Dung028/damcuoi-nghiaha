const el=id=>document.getElementById(id)
const groups={couple:'Cô dâu và chú rể',parents:'Bố mẹ'}
const modes={'':'Tự động',...loiMoi.choices}
const rows=[], size=25
let page=0,dirty=false
function options(select,choices,first){
  if(first)select.add(new Option(first,'keep'))
  for(const [value,label] of Object.entries(choices))select.add(new Option(label,value))
}
options(el('groups'),groups,'Giữ nhóm từng khách')
options(el('modes'),modes,'Giữ cách xưng hô')
el('groups').onchange=()=>{if(el('groups').value!=='keep')el('modes').value=''}
function invite(row){
  const name=row.name.trim(),mode=row.mode||(row.group==='parents'?'chau':'')
  const url=new URL('/',location.origin)
  url.searchParams.set('khach',name)
  if(mode)url.searchParams.set('xung',mode)
  loiNgo(url)
  return {sentence:loiMoi.sentence(name,mode),link:name?url.href:''}
}
function show(text){el('msg').textContent=text}
function render(){
  const pages=Math.max(1,Math.ceil(rows.length/size))
  page=Math.min(page,pages-1)
  el('count').textContent=rows.length+' khách'
  el('page').textContent='Trang '+(page+1)+' / '+pages
  el('prev').disabled=!page
  el('next').disabled=page===pages-1
  el('save').disabled=el('apply').disabled=!rows.length
  el('list').replaceChildren()
  rows.slice(page*size,(page+1)*size).forEach((row,i)=>{
    const pos=page*size+i, card=document.createElement('article')
    card.innerHTML='<b></b><input aria-label="Tên khách" placeholder="Tên khách" maxlength="90"><select aria-label="Khách của ai"></select><select aria-label="Xưng hô"></select><div><a target="_blank" rel="noopener">Xem</a><button>Sao chép link</button><button>Xóa</button></div><span></span>'
    const [num,name,group,mode,actions,sentence]=card.children
    const [preview,copy,remove]=actions.children
    num.textContent=pos+1
    name.value=row.name
    options(group,groups)
    options(mode,modes)
    group.value=row.group
    mode.value=row.mode
    function refresh(){
      const data=invite(row)
      sentence.textContent=data.sentence
      if(data.link)preview.href=data.link
      else preview.removeAttribute('href')
      copy.disabled=!data.link
      copy.textContent='Sao chép link'
    }
    name.oninput=group.onchange=mode.onchange=event=>{
      if(event.target===group)mode.value=''
      Object.assign(row,{name:name.value,group:group.value,mode:mode.value})
      dirty=true
      refresh()
    }
    copy.onclick=async()=>{
      try{await navigator.clipboard.writeText(preview.href);copy.textContent='Đã chép'}
      catch{prompt('Sao chép link thiệp',preview.href)}
    }
    remove.onclick=()=>{
      if(row.name&&!confirm('Xóa khách “'+row.name+'” khỏi danh sách?'))return
      rows.splice(pos,1)
      dirty=true
      render()
    }
    refresh()
    el('list').append(card)
  })
}
el('editor').addEventListener('edit',()=>{dirty=true;render()})
el('prev').onclick=()=>{page--;render();el('list').scrollIntoView()}
el('next').onclick=()=>{page++;render();el('list').scrollIntoView()}
el('add').onclick=()=>{
  rows.push({name:'',group:'couple',mode:''})
  page=Math.floor((rows.length-1)/size)
  render()
  document.querySelector('article:last-child input').focus()
}
el('apply').onclick=()=>{
  const group=el('groups').value,mode=el('modes').value
  if(group==='keep'&&mode==='keep')return show('Hãy chọn nhóm hoặc cách xưng hô trước.')
  if(!confirm('Áp dụng lựa chọn cho cả '+rows.length+' khách trên tất cả các trang?'))return
  for(const row of rows){
    if(group!=='keep')row.group=group
    if(mode!=='keep')row.mode=mode
  }
  dirty=true
  render()
  show('Đã cập nhật '+rows.length+' khách.')
}
const normalize=text=>text.normalize('NFC').toLowerCase().replace(/\s+/g,' ').trim()
function lookup(choices,text,def,n){
  if(!text)return def
  const key=Object.keys(choices).find(k=>normalize(choices[k])===normalize(text))
  if(key===undefined)throw Error('Dòng '+n+' có giá trị “'+text+'” không hợp lệ. Hãy chọn lại trong file mẫu.')
  return key
}
el('load').onclick=()=>el('file').click()
el('file').onchange=async event=>{
  const file=event.target.files[0]
  if(!file)return
  event.target.value=''
  el('load').disabled=true
  show('Đang đọc danh sách…')
  try{
    const book=new ExcelJS.Workbook()
    await book.xlsx.load(await file.arrayBuffer())
    const sheet=book.worksheets[0], pending=[]
    sheet.eachRow((line,n)=>{
      const [name,g,m]=[1,2,3].map(col=>line.getCell(col).text.trim())
      if(!name&&!g&&!m)return
      if(n===1&&['tên khách','tên khách mời','họ và tên','tên','khách mời','họ tên'].includes(normalize(name)))return
      if(!name||name.length>90)throw Error('Dòng '+n+' cần tên khách từ 1 đến 90 ký tự.')
      pending.push({name,group:lookup(groups,g,'couple',n),mode:lookup(modes,m,'',n)})
    })
    if(!pending.length)throw Error('Không có tên khách trong trang tính đầu tiên.')
    page=Math.floor(rows.length/size)
    for(const row of pending)rows.push(row)
    dirty=true
    render()
    show('Đã thêm '+pending.length+' khách. Các ô nhóm để trống dùng nhóm cô dâu và chú rể.')
  }catch(error){
    show('Chưa thêm khách. '+(/^(Dòng |Không có)/.test(error.message)?error.message:'Hãy dùng tệp .xlsx theo mẫu.'))
  }finally{el('load').disabled=false}
}
async function download(sample){
  const data=sample?[]:rows
  const missing=data.findIndex(row=>!row.name.trim())
  if(missing>=0){
    page=Math.floor(missing/size)
    render()
    el('list').children[missing%size].querySelector('input').focus()
    return show('Hãy điền tên khách ở dòng '+(missing+1)+' trước khi xuất.')
  }
  const main=document.querySelector('main')
  main.inert=true
  show('Đang tạo file Excel…')
  try{
    const book=new ExcelJS.Workbook()
    const sheet=book.addWorksheet('Khách mời',{views:[{state:'frozen',ySplit:1}]})
    const headers=['Tên khách','Khách của ai?','Xưng hô','Lời mời','Link thiệp']
    sheet.columns=headers.slice(0,sample?3:5).map((header,i)=>({header,width:[38,26,26,56,60][i]}))
    const head=sheet.getRow(1)
    head.height=28
    head.eachCell(cell=>{
      cell.font={bold:true,color:{argb:'FFFFFFFF'}}
      cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF783A50'}}
      cell.alignment={vertical:'middle',indent:1}
    })
    for(const row of data){
      const {sentence,link}=invite(row)
      const line=sheet.addRow([row.name.trim(),groups[row.group],modes[row.mode],sentence,{text:link,hyperlink:link}])
      line.height=22
      line.getCell(5).font={underline:true,color:{argb:'FF265E97'}}
    }
    for(const [col,choices] of [['B',groups],['C',modes]]){
      sheet.dataValidations.add(col+'2:'+col+Math.max(data.length+1,5001),{
        type:'list',allowBlank:true,formulae:['"'+Object.values(choices).join(',')+'"'],
        showErrorMessage:true,error:'Hãy chọn giá trị trong danh sách.'
      })
    }
    const blob=new Blob([await book.xlsx.writeBuffer()],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob)
    a.download=sample?'Mau-khach-moi.xlsx':'Thiep-Ngoc-Ha-Tuan-Nghia.xlsx'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    if(!sample)dirty=false
    show(sample?'Điền tên từ dòng 2, chọn nhóm và xưng hô rồi nhập lại file.':'Đã tạo file cho '+data.length+' khách.')
  }catch{show('Không tạo được file Excel. Hãy kiểm tra thư viện Excel và thử lại.')}
  finally{main.inert=false}
}
el('sample').onclick=()=>download(true)
el('save').onclick=()=>download(false)
window.addEventListener('beforeunload',event=>{
  if(dirty&&rows.length){event.preventDefault();event.returnValue=true}
})
render()
