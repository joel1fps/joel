import { readdir, readFile, mkdir, copyFile, writeFile, access } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { createHash } from 'node:crypto'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = path.join(root, 'hero_site_250_organizados')
const output = path.join(root, 'public/hero')

let sourceExists = true
try {
  await access(source)
} catch {
  sourceExists = false
}

if (!sourceExists) {
  try {
    await access(path.join(output, 'manifest.json'))
    console.log('Pasta hero_site_250_organizados ausente, mas public/hero já está preparado.')
    process.exit(0)
  } catch {
    throw new Error('Pasta hero_site_250_organizados não encontrada e public/hero ainda não foi gerado.')
  }
}

const manifest = JSON.parse(await readFile(path.join(source, 'manifest.json'), 'utf8'))
const files = (await readdir(path.join(source, 'frames'))).filter(name => /^frame_\d+\.webp$/i.test(name)).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
if (!files.length || files.length !== manifest.frames.length) throw new Error('Quantidade de frames inconsistente.')
const ordered = [...manifest.frames].sort((a, b) => a.frame - b.frame)
const hashes = new Map()
const frames = []
await mkdir(path.join(output, 'frames'), { recursive: true })
for (const [i, name] of files.entries()) {
  const entry = ordered[i]
  if (entry.frame !== i + 1 || entry.file !== `frames/${name}`) throw new Error(`Sequência inválida: ${name}`)
  const bytes = await readFile(path.join(source, 'frames', name))
  const hash = createHash('sha256').update(bytes).digest('hex')
  let image = hashes.get(hash)
  if (!image) {
    image = `frames/${name}`
    hashes.set(hash, image)
    await copyFile(path.join(source, 'frames', name), path.join(output, image))
  }
  frames.push({ frame: entry.frame, image })
}
await writeFile(path.join(output, 'manifest.json'), JSON.stringify({ width: manifest.width, height: manifest.height, frames }))
console.log(`${frames.length} posições, ${hashes.size} imagens distintas. Originais preservados.`)

