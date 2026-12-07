// Makes the app icon and splash sources in assets/ from public/icon.svg; then `npx capacitor-assets generate`
// turns them into every Android (and iOS) size.
import fs from 'node:fs'
import sharp from 'sharp'

const svg = fs.readFileSync('public/icon.svg', 'utf8')
const defsEnd = svg.indexOf('</defs>') + '</defs>'.length
const head = svg.slice(0, defsEnd)
const noorStart = svg.indexOf('<g transform="translate(46 22) scale(2.1)">')
const bgPart = svg.slice(defsEnd, noorStart)              // sky gradient and hills
const noor = svg.slice(noorStart + '<g transform="translate(46 22) scale(2.1)">'.length, svg.lastIndexOf('</svg>'))
// noor ends with its own closing </g> for the transform group
const withNoor = (t) => `<g transform="${t}">${noor}`

const out = (name, s, size) => sharp(Buffer.from(s), { density: 300 }).resize(size, size).png().toFile(`assets/${name}`)
await out('icon-only.png', svg, 1024)
await out('icon-background.png', `${head}${bgPart}</svg>`, 1024)
// adaptive icon: Noor kept inside the middle safe zone, the launcher crops the rest
await out('icon-foreground.png', `${head}${withNoor('translate(113 96) scale(1.43)')}</svg>`, 1024)
const splash = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${head.slice(head.indexOf('>') + 1)}<rect width="512" height="512" fill="${bg}"/>${withNoor('translate(181 176) scale(0.75)')}</svg>`
await out('splash.png', splash('#FFF8EC'), 2732)
await out('splash-dark.png', splash('#FFF8EC'), 2732)
console.log('assets ready')
