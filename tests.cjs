const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {prepare,sha}=require('./cache.cjs')
const {accepts,adapt,magnetModels}=require('./drivers.cjs')
const devices=require('./devices.json')
const files=require('./files.json')
const home=require('./home.cjs')

test('USB names, IDs and families must agree',()=>{
  const keyboard={vendorId:14126,productId:4158,name:'HERO 68 HE'}
  assert.ok(accepts('hero',keyboard))
  for(const [name,vendorId,productId] of devices.hero)assert.ok(accepts('hero',{name,vendorId,productId}))
  for(const name of magnetModels)assert.ok(accepts('hea',{name,vendorId:7333,productId:1025}))
  for(const d of [{...keyboard,name:'Mouse'},{...keyboard,productId:1},{...keyboard,name:'8K Wireless Receiver'},{}])
    assert.equal(accepts('hero',d),false)
  assert.equal(accepts('hea',keyboard),false)
  assert.equal(accepts('home',keyboard),false)
})
test('each package has a restricted set of relative paths and hashes',()=>{
  for(const family of Object.values(files)){
    for(const [name,hash] of Object.entries(family)){
      assert.match(name,/^[a-zA-Z0-9_-][\w/.-]+$/)
      assert.ok(!name.includes('..') && !name.endsWith('.exe'))
      assert.match(hash,/^[0-9a-f]{64}$/)
    }
  }
})
test('an incomplete cache fails offline without network access',async()=>{
  await assert.rejects(prepare('unknown','.',true),/Unknown driver/)
  const old=global.fetch
  let count=0
  try {
    global.fetch=()=>{count++;throw Error('unexpected network')}
    await assert.rejects(prepare('hero','./empty',false),/Missing/)
    assert.equal(count,0)
  }finally{global.fetch=old}
})
test('unexpected network responses are refused before installation',async()=>{
  const old=global.fetch
  try {
    global.fetch=async()=>new Response('invalid driver')
    await assert.rejects(prepare('hea','./empty',true),/SHA-256 mismatch/)
  }finally{global.fetch=old}
})
test('both localized launchers and escaped errors',()=>{
  assert.ok(home(true,{hea:false,hero:true},'<x>').includes('&lt;x&gt;'))
  assert.ok(home(false,{hea:true,hero:true}).includes('Open offline'))
  assert.ok(home(true,{hea:false,hero:false}).includes('Загрузить и открыть'))
})
if(process.env.DRIVER_TEST_CACHE){
  for(const family of ['hero','hea'])for(const ru of [true,false])
    test('local driver '+family+' '+(ru?'RU':'EN'),async()=>{
      const raw=await prepare(family,process.env.DRIVER_TEST_CACHE,false)
      for(const [file,bytes] of raw)assert.equal(sha(bytes),files[family][file])
      const pages=adapt(raw,family,ru)
      for(const [,name] of pages.get('index.html').toString().matchAll(/(?:href|src)="\/([^"]+)"/g))assert.ok(pages.has(name))
      if(family==='hero')for(const [name,,,id] of devices.hero){
        const code=pages.get('app-CPb3bToC.js').toString()
        assert.ok(code.includes('uuid:'+id)&&code.includes('product_name_text:"'+name+'"'))
      }
      if(family==='hea')for(const name of magnetModels)assert.ok(pages.get('assets/index-CpkLahIS.js').includes(name))
    })
}
