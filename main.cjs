const {app, BrowserWindow, session, protocol, Menu, dialog, screen} = require('electron')
const path = require('node:path')
const fs = require('node:fs')
const {prepare} = require('./cache.cjs')
const manifest = require('./files.json')
const {accepts,adapt} = require('./drivers.cjs')
const home = require('./home.cjs')
const version = require('./package.json')
const title = 'AULA Keyboard Offline'
let ru = version.language==='ru'
app.setName(title)
app.setAppUserModelId('Community.AulaKeyboardOffline')
protocol.registerSchemesAsPrivileged([{scheme:'aula',privileges:{
  standard:true, secure:true, supportFetchAPI:true, corsEnabled:true
}}])
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',
  png:'image/png',webp:'image/webp',svg:'image/svg+xml',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf'}
function type(name,b) {
  const sig=b.toString('ascii',0,4)
  if (b[0]===137&&b[1]===80) return mime.png
  if (b[0]===255&&b[1]===216) return 'image/jpeg'
  return ({wOF2:mime.woff2,wOFF:mime.woff,'<svg':mime.svg,RIFF:mime.webp})[sig] ||
     mime[name.split('.').pop()] || 'application/octet-stream'
}

const start='aula://home/'
const base=family=>'aula://'+family+'/'
const isLocal=(url,family)=>url===base(family).slice(0,-1)||url?.startsWith(base(family))
let win, busy=false, family='home', current, error=''
const getCache=()=>path.join(app.getPath('userData'),'drivers-v1')
function ready(id) {
  return Object.values(manifest[id]).every(digest=>fs.existsSync(path.join(getCache(),digest)))
}
function configure(s) {
  s.protocol.handle('aula',request=>{
    const uri=new URL(request.url)
    if (uri.host!==family) return new Response(null,{status:403})
    let name=uri.pathname.slice(1)
    if(!name||!path.extname(name))name='index.html'
    const data=family==='home' ? Buffer.from(home(ru,{hero:ready('hero'),hea:ready('hea')},error)) : current?.get(name)
    if(!data) return new Response(null,{status:404})
    const localService=family==='hero'?' ws://localhost:5170':''
    const policy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' blob:"+localService+"; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'self' blob:"
    return new Response(data,{headers:{'content-type':type(name,data),'content-security-policy':policy,
      'cache-control':'no-store','x-content-type-options':'nosniff'}})
  })
  s.webRequest.onBeforeRequest((details,next)=>{
    const url=details.url
    const ok=isLocal(url,family)||url.startsWith('data:')||url.startsWith('blob:'+base(family))||
      (family==='hero'&&url==='ws://localhost:5170/')
    next({cancel:!ok})
  })
  const allowed=(perm,url)=>family!=='home'&&perm==='hid'&&isLocal(url,family)
  s.setPermissionCheckHandler((wc,p,origin)=>allowed(p,origin))
  s.setPermissionRequestHandler((wc,p,cb)=>cb(allowed(p,wc?.getURL())))
  s.setDevicePermissionHandler(d=>allowed(d.deviceType,d.origin)&&accepts(family,d.device))
  s.on('select-hid-device',(e,details,callback)=>{
    e.preventDefault()
    const devices=details.deviceList.filter(d=>accepts(family,d))
    callback(devices.length===1 ? devices[0].deviceId : undefined)
    if(devices.length!==1)dialog.showMessageBox(win,{type:'info',title,message:ru?
      'Подключите по USB одну клавиатуру из выбранной серии. Проверьте название модели и закройте другие конфигураторы.':
      'Connect one supported USB keyboard. Check the family and close other configurators.'})
  })
}

async function back(message=''){
  family='home'
  error=message
  current=null
  await win.loadURL(start)
}

async function openFamily(id) {
  if(busy||family!=='home')return
  if(id==='language'){ru=!ru;return back()}
  if(!Object.hasOwn(manifest,id))return
  busy=true
  const wc=win.webContents
  const online=!ready(id)
  const update=(value,total)=>{
    if(win.isDestroyed()||wc.getURL()!==start||family!=='home')return
    const status=(ru?'Проверка файлов':'Checking files')+'  '+value+' / '+total
    wc.executeJavaScript("document.body.classList.add('lock');document.querySelector('#busy').hidden=false;document.querySelector('#status').textContent="+JSON.stringify(status)+";document.querySelector('progress').value="+value/total).catch(()=>{})
  }
  try {
    update(0,Object.keys(manifest[id]).length)
    const files=await prepare(id,getCache(),online,(i,n)=>{if(i%4===0||i===n)update(i,n)})
    current=adapt(files,id,ru)
    family=id
    await win.loadURL(base(id))
  } catch(err) {
    const reason=ru?'Не удалось открыть модуль. ':'Cannot open driver. '
    const hint=online?(ru?'Проверьте интернет или новую версию приложения. ':'Check your connection or look for a newer release. '):
      (ru?'Кэш повреждён. Для повторной загрузки нажмите кнопку ещё раз. ':'Cache damaged. Select the driver again to download it. ')
    if(!online) {
      const digest=manifest[id][err.message.split(' — ')[0]]
      if(digest)await fs.rename(path.join(getCache(),digest),path.join(getCache(),digest+'.invalid-'+Date.now())).catch(()=>{})
    }
    if(!win.isDestroyed())await back(reason+hint+err.message)
  } finally {busy=false}
}
function run(){
  Menu.setApplicationMenu(null)
  const isolated = session.fromPartition('persist:drivers-'+(ru?'ru':'en'))
  configure(isolated)
  const ws=screen.getPrimaryDisplay().workAreaSize
  win=new BrowserWindow({width:Math.min(1170,ws.width),height:Math.min(820,ws.height),title,
    backgroundColor:'#10161c',show:false,webPreferences:{session:isolated,contextIsolation:true,sandbox:true,
      nodeIntegration:false,webSecurity:true,devTools:false}})
  const wc=win.webContents
  wc.setWindowOpenHandler(()=>({action:'deny'}))
  wc.on('will-navigate',(event,url)=>{
    if(family==='home'){
      event.preventDefault()
      if(wc.getURL()===start && url.startsWith(start))openFamily(url.slice(start.length))
    }else if(!isLocal(url,family))event.preventDefault()
  })
  win.on('page-title-updated',e=>e.preventDefault())
  function fit(){
    const [w,h]=win.getContentSize()
    if(w>0&&h>0)wc.setZoomFactor(family==='home'?1:Math.min(1.45,Math.max(.3,Math.min(w/1920,h/960))))
  }
  win.on('resize',fit)
  wc.on('dom-ready',fit)
  win.once('ready-to-show',()=>win.show())
  wc.on('before-input-event',(event,key)=>{
    if(key.type!=='keyDown'||busy||key.isAutoRepeat)return
    if(key.key==='F2')back()
    if(key.key==='F5')wc.reload()
    if(key.key==='F11')win.setFullScreen(!win.isFullScreen())
  })
  win.maximize()
  back()
}
if(!app.requestSingleInstanceLock())app.quit()
else{
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.show();win.focus()}})
  app.on('window-all-closed',()=>app.quit())
  app.whenReady().then(run).catch(err=>{dialog.showErrorBox(title,err.message);app.quit()})
}

