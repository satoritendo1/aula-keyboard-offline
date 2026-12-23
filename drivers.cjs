const devices = require('./devices.json')
const heroRU = require('./hero-ru.json')
const heaRU = require('./hea-ru.json')

// Keep the two USB protocols separate, including models with similar names.
const normalize = name => (name || '').toUpperCase().replace(/^AULA\s*/,'').replace(/[ _-]/g,'')
const magnetModels = ['WIN 60 HE PRO','WIN 60 HE MAX','WIN 68 HE PRO','WIN 68 HE MAX',
  'WIN 68 HE ULTRA','HERO 68 HE PRO','HERO 68 HE ULTRA']
function accepts(family,device) {
  if (!device?.name) return false
  const match = (vid,pid) => device.vendorId === vid && device.productId === pid
  const name = normalize(device.name)
  if (family==='hero') return devices.hero.some(([label,vid,pid])=>match(vid,pid) && name===normalize(label))
  if (family==='hea') return magnetModels.some(model=>normalize(model)===name) &&
    devices.hea.some(([vid,pid])=>match(vid,pid))
  return false
}

function edit(files,name,replacements) {
  let text=files.get(name).toString('utf8')
  for (const [pattern,sub] of replacements) {
    const next=text.replace(pattern,()=>sub)
    if (next===text && pattern!==sub) throw Error('Driver patch did not match '+name)
    text=next
  }
  files.set(name,Buffer.from(text))
}

function adapt(files,family,ru) {
  const jit=[/__INTLIFY_JIT_COMPILATION__=!1/g,'__INTLIFY_JIT_COMPILATION__=!0']
  const update=ru?'Проверка обновлений недоступна офлайн':'Update check unavailable offline'
  const music=ru?'Для музыки запустите HEROMusicServe от AULA отдельно.':'Start AULA HEROMusicServe separately for music effects.'
  let js,css
  if(family==='hero'){
    js='app-CPb3bToC.js'
    css='app-D2Wsam_C.css'
    const changes=[jit,['let n3=iI(', 'Object.assign(KQe,'+JSON.stringify(heroRU)+');let n3=iI('],
      [/await navigator\.hid\.getDevices\(\)/g,'(await navigator.hid.getDevices()).filter(d=>d.collections.some(c=>c.outputReports.some(r=>r.reportId===9)))']]
    if(ru) changes.push(['current_locale:"en-us"','current_locale:"ru-ru"'])
    edit(files,js,changes)
    edit(files,'chunk-BYpESAhD.js',[
      [/var De=\{VITE_APP_API_TIMEOUT:[\s\S]*?\};const Tn=/,'var De={VITE_APP_API_TIMEOUT:"5000",VITE_APP_BASE_API:"aula://hero/"};const Tn='],
      [/async fetch\(e,t,n\)\{let r="\/api\/v1\/firmware[\s\S]*?return!1\}/,'async fetch(){this.update_info=[];return false}']])
    edit(files,'chunk-XspVCFTb.js',[['n(d(l)("no_need_update"))',JSON.stringify(update)]])
    edit(files,'chunk-D3IYX2LY.js',[['De(pe,pe.split("/").pop()),m()','alert('+JSON.stringify(music)+')']])
    edit(files,'chunk-BjX61lYz.js',[
      ['this.current_theme=t.current_theme},unmounted','this.current_theme=t.current_theme,this.tryConnect()},unmounted'],
      ['methods:{async on_setting()', 'methods:{async tryConnect(){try{const all=await navigator.hid.getDevices();if(all.filter(d=>d.collections.some(c=>c.outputReports.some(r=>r.reportId===9))).length===1)await this.on_setting()}catch{}},async on_setting()'],
      ['await t.update_device(),t.current_device=t.online_devices[0];','await t.update_device();if(t.online_devices.length!==1)return;t.current_device=t.online_devices[0];']])
    for(const id of ['AULA_2836','AULA_2837','AULA_2865']){
      files.set('src/assets/keyboard/thumbs/'+id+'.png',files.get('src/assets/keyboard/'+id+'.png'))
    }
  }else if(family==='hea'){
    js='assets/index-CpkLahIS.js'
    css='assets/index-BPnNoBlP.css'
    const strings = ru ? {...heaRU,alreadyLatestVersion:update} : {alreadyLatestVersion:update,connectingTheKeyboard:'Connect keyboard'}
    edit(files,js,[jit,
      ['fae=Object.freeze(', 'offlineLabels=Object.assign(cae.messages,'+JSON.stringify(strings)+'),fae=Object.freeze('],
      ['locale:sN(cN,gae(pae)).value||hae.value[0]||"zh_CN"','locale:"en_US"'],
      ['},"English",2)]','},"'+(ru?'Русский':'English')+'",2)]'],
      [/br\.get\("\/keyboard\/getUpdate\.php",\{params:\{BoardID:a\.value,KeyboardName:i\.value\}\}\)/g,'Promise.resolve({status:204})'],
      ['window.open("https://app.aulacn.com/ag/XsEngineSetup.exe","_blank")','alert('+JSON.stringify(ru?'Для этого режима требуется программа AULA XsEngine.':'This mode requires AULA XsEngine.')+')'],
      ['getAxisImage:m=>"../assets/axis/"+m+".png"','getAxisImage:()=>"/assets/check-CziJA3KU.png"']])
  }else throw Error('Unknown driver')
  const style=family==='hero'?'html,body{margin:0;width:100%;height:100%}body{display:flex;justify-content:center;align-items:center}':'.axis-preview{display:none!important}'
  files.set('index.html',Buffer.from('<!DOCTYPE html><html id="root"><head><meta charset="utf-8"><title>AULA Keyboard Offline</title><link rel="stylesheet" href="/'+css+'"><style>'+style+'</style></head><body><div id="app"></div><script type="module" src="/'+js+'"></script></body></html>'))
  return files
}
module.exports={accepts,adapt,magnetModels}

