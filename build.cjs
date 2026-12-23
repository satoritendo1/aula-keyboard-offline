// Windows x64. Standard Node APIs and the tar.exe shipped with Windows.
const fs = require('node:fs')
const path = require('node:path')
const {execFileSync} = require('node:child_process')
const {createHash} = require('node:crypto')
const project = require('./package.json')
const version = '45.8.2'
const source = 'https://github.com/electron/electron/releases/download/v'+version+'/electron-v'+version+'-win32-x64.zip'
const expected = '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
const hash = file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const out = path.resolve(__dirname,'dist')
const tar = path.join(process.env.SystemRoot,'System32','tar.exe')
const runtime = ['cache.cjs','main.cjs','home.cjs','drivers.cjs','files.json','devices.json','hea-ru.json','hero-ru.json']
function build(){
  fs.mkdirSync(out,{recursive:true})
  const archive=process.env.ELECTRON_ZIP || path.join(out,'electron.zip')
  if(!fs.existsSync(archive)){
    execFileSync(path.join(process.env.SystemRoot,'System32','curl.exe'),
      ['--fail','--location','--proto','=https','--retry','2','--output',archive,source],{stdio:'inherit'})
  }
  if(hash(archive)!==expected)throw Error('Unexpected Electron SHA-256. Check the runtime archive.')
  const sums=[]
  for(const language of ['en','ru']){
    const name='AulaKeyboardOffline-'+project.version+'-win-x64-'+language.toUpperCase()
    const staging=fs.mkdtempSync(path.join(out,'build-'))
    const folder=path.join(staging,'AulaKeyboardOffline')
    fs.mkdirSync(folder)
    execFileSync(tar,['-xf',archive,'--exclude','resources/default_app.asar','-C',folder])
    fs.renameSync(path.join(folder,'electron.exe'),path.join(folder,'AulaKeyboardOffline.exe'))
    const dir=path.join(folder,'resources','app')
    fs.mkdirSync(dir,{recursive:true})
    for(const file of runtime) fs.copyFileSync(path.join(__dirname,file),path.join(dir,file))
    fs.writeFileSync(path.join(dir,'package.json'),JSON.stringify({...project,language},null,2)+'\n')
    const file=path.join(out,name+'.zip')
    execFileSync(tar,['-a','-cf',file,'-C',staging,'AulaKeyboardOffline'])
    sums.push(hash(file)+'  '+path.basename(file))
    console.log(sums.at(-1))
  }
  fs.writeFileSync(path.join(out,'SHA256SUMS.txt'),sums.join('\n')+'\n')
}
build()

