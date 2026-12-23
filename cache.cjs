// Verify the exact upstream bytes on every start, including the offline path.
const fs = require('node:fs/promises')
const path = require('node:path')
const {createHash, randomUUID} = require('node:crypto')
const manifest = require('./files.json')
const sources = {hero: 'https://hero.aulastar.com/', hea: 'https://hea.aulacn.com/'}
const sha = b => createHash('sha256').update(b).digest('hex')
const maxSize = 8 * 1024 * 1024

async function download(url, expected) {
  const res = await fetch(url, {redirect:'error', signal: AbortSignal.timeout(65000)})
  if (!res.ok) throw Error('HTTP ' + res.status)
  let total = 0
  const chunks = []
  for await (const bytes of res.body) {
    total += bytes.length
    if (total > maxSize) throw Error('Oversized file')
    chunks.push(bytes)
  }
  const data = Buffer.concat(chunks)
  if (sha(data) !== expected) throw Error('SHA-256 mismatch')
  return data
}

async function prepare(family, directory, online, progress = () => {}) {
  if (!Object.hasOwn(sources, family)) throw Error('Unknown driver')
  const entries = Object.entries(manifest[family])
  const files = new Map()
  let firstError, index = 0
  async function worker() {
    while (index < entries.length && !firstError) {
      const [name, hash] = entries[index++]
      const file = path.join(directory,hash)
      try {
        let bytes
        try {
          if ((await fs.stat(file)).size <= maxSize) bytes = await fs.readFile(file)
        } catch (err) { if (err.code !== 'ENOENT') throw err }
        if (!bytes || sha(bytes) !== hash) {
          if (!online) throw Error('Missing or changed file')
          if (!/^[\w./-]+$/.test(name) || name.startsWith('/') || name.includes('..')) throw Error('Unsafe filename')
          const url = sources[family] + name
          for (let attempt=0; attempt<3; attempt++) {
            try { bytes=await download(url,hash); break }
            catch(err) {
              if (attempt===2 || /mismatch|404|Oversized/.test(err.message)) throw err
              await new Promise(resolve=>setTimeout(resolve,800*(attempt+1)))
            }
          }
          await fs.mkdir(directory,{recursive:true})
          const temp = file + '.' + randomUUID()
          await fs.writeFile(temp,bytes,{flag:'wx'})
          await fs.rename(temp,file)
        }
        files.set(name,bytes)
        progress(files.size,entries.length)
      } catch(err) { firstError ??= Error(name + ' — ' + err.message) }
    }
  }
  await Promise.all(Array.from({length:5},worker))
  if (firstError) throw firstError
  return files
}
module.exports = {prepare, sources, sha}
