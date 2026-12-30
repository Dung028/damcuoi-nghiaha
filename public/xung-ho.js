const loiMoi = (() => {
  const choices = {
    con: 'hai con chúng tôi', chau: 'hai cháu', caccon: 'hai con',
    em: 'hai em', anhchi: 'anh chị', minh: 'chúng mình',
    toi: 'chúng tôi', anh: 'anh', chi: 'chị', motem: 'em'
  }
  function suggest(name) {
    const text = name.normalize('NFC').toLowerCase().trim()
      .replace(/^(?:cả gia đình|gia đình|gđ|vợ chồng|hai vợ chồng)\s+/, '')
      .replace(/^(?:các|hai)\s+/, '')
    const first = text.split(/[\s,.:&/–-]+/)[0]
    if (['bố','mẹ','ba','má','cha','thầy','u'].includes(first) || /^cô (?:giáo|thầy)(?: |$)/.test(text)) return 'caccon'
    if (['ông','bà','cụ','bác','cô','chú','dì','dượng','cậu','mợ','thím','o'].includes(first)) return 'chau'
    if (['anh','chị'].includes(first)) return 'em'
    if (first === 'em') return 'anhchi'
    if (first === 'bạn') return 'minh'
    return 'toi'
  }
  function sentence(name, mode) {
    const key = Object.hasOwn(choices, mode) ? mode : suggest(name)
    return 'Đến dự lễ thành hôn của ' + choices[key]
  }
  return { choices, sentence }
})()
