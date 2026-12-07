// Builds hooks/scene.ts: the two backdrop scenes of the cosmos-boot mod.
//   INTRO: the 7-second start-up animation over the starry sky.
//   SKY:   the calm starry sky that stays afterwards.
// Run: node scripts/build-scene.mjs   (from the mod folder)
// Also writes scripts/preview-intro.svg and scripts/preview-sky.svg to look at.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const W = 1600
const H = 1000
const CX = 800
const CY = 500

// Timeline of the intro, in seconds from the moment the scene is shown.
export const T = {
  starsIn: 1.2, // stars fade in over 0 to 1.2 s
  logoAt: 1.0, // logo grows in from 1.0 s
  ringsAt: 1.3,
  codeAt: 1.5, // first code line starts typing
  lineGap: 0.24, // next line starts this much later
  fadeAt: 5.0, // everything of the intro fades out from 5.0 s
  fadeFor: 2.0, // until 7.0 s
}
export const INTRO_MS = (T.fadeAt + T.fadeFor) * 1000

// A fixed pseudo-random sequence, so every build draws the same sky.
let seed = 20261207
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const r1 = n => Math.round(n * 10) / 10
const r2 = n => Math.round(n * 100) / 100

// Only the five entities the engine allows.
const esc = s =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

// ---- stars ----------------------------------------------------------------
const starColors = ['#ffffff', '#ffffff', '#ffffff', '#cfe0ff', '#ffe9c8', '#d9d2ff']
let stars = ''
for (let i = 0; i < 240; i++) {
  const x = r1(rand() * W)
  const y = r1(rand() * H)
  const big = rand() < 0.08
  const r = big ? r2(1.4 + rand() * 0.9) : r2(0.4 + rand() * 0.8)
  const fill = starColors[Math.floor(rand() * starColors.length)]
  const tw = 1 + Math.floor(rand() * 4)
  const delay = r1(-rand() * 9)
  stars += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" class="tw${tw}" style="animation-delay:${delay}s"/>`
}

// ---- planets: each on its own slow circular orbit around the centre --------
// period in seconds per full orbit, start angle in degrees.
const planets = [
  { id: 'p1', orbit: 330, size: 22, start: 140, period: 160, grad: 'gp1' },
  { id: 'p2', orbit: 520, size: 40, start: 60, period: 260, grad: 'gp2', ring: true },
  { id: 'p3', orbit: 690, size: 15, start: 160, period: 380, grad: 'gp3', moon: true },
]
let orbits = ''
let planetSvg = ''
for (const p of planets) {
  orbits += `<circle cx="${CX}" cy="${CY}" r="${p.orbit}" fill="none" stroke="#8fb4ff" stroke-opacity="0.07" stroke-width="1"/>`
  // The planet sits to the right of the centre, then the start angle turns it
  // into place; the outer group spins it around the centre.
  const px = CX + p.orbit
  let body = `<circle cx="${px}" cy="${CY}" r="${p.size}" fill="url(#${p.grad})"/>`
  if (p.ring) {
    body =
      `<ellipse cx="${px}" cy="${CY}" rx="${p.size * 1.9}" ry="${p.size * 0.5}" fill="none" stroke="#e8c9a0" stroke-opacity="0.55" stroke-width="5" transform="rotate(-18 ${px} ${CY})"/>` +
      body +
      `<path d="M ${px - p.size * 1.9} ${CY} A ${p.size * 1.9} ${p.size * 0.5} 0 0 0 ${px + p.size * 1.9} ${CY}" fill="none" stroke="#e8c9a0" stroke-opacity="0.75" stroke-width="5" transform="rotate(-18 ${px} ${CY})"/>`
  }
  if (p.moon) {
    body += `<g class="moon" style="transform-origin:${px}px ${CY}px"><circle cx="${px + 34}" cy="${CY}" r="4" fill="#cfd3e0"/></g>`
  }
  planetSvg += `<g class="orbit" style="animation-duration:${p.period}s;animation-delay:SKIPs"><g transform="rotate(${p.start} ${CX} ${CY})">${body}</g></g>`
}

// ---- the logo: an original twelve-ray spark in Claude's coral --------------
const rays = [1, 0.72, 0.9, 0.68, 0.95, 0.74, 1, 0.7, 0.88, 0.66, 0.97, 0.75]
let rayPaths = ''
rays.forEach((len, i) => {
  const angle = i * 30 + 7
  const L = r1(92 * len)
  rayPaths += `<rect x="${CX - 8}" y="${r1(CY - L)}" width="16" height="${L}" rx="8" transform="rotate(${angle} ${CX} ${CY})"/>`
})

// ---- HUD rings around the logo --------------------------------------------
let ticks = ''
for (let i = 0; i < 72; i++) {
  const long = i % 6 === 0
  const a = (i * 5 * Math.PI) / 180
  const r0 = long ? 222 : 228
  const rA = 236
  ticks += `<line x1="${r1(CX + r0 * Math.cos(a))}" y1="${r1(CY + r0 * Math.sin(a))}" x2="${r1(CX + rA * Math.cos(a))}" y2="${r1(CY + rA * Math.sin(a))}"/>`
}

// ---- the code that types itself, line by line -----------------------------
const code = [
  '$ claude --boot universe',
  'const sky = cosmos.stars({ count: 240 })',
  'orbit.attach(planets, { speed: 0.002 })',
  'hud.calibrate({ rings: 3, sync: true })',
  'await core.wake("claude")',
  '',
  '[ OK ] neural lattice ....... 100%',
  '[ OK ] context window ....... ready',
  '[ OK ] tool bus ............. online',
  '[ OK ] safety systems ....... armed',
  '',
  'render(chat).fadeIn({ ms: 2000 })',
  '> ready',
]
const codeX = 96
const codeY = 318
const lineH = 27
let clips = ''
let lines = ''
let t = T.codeAt
code.forEach((text, i) => {
  if (text === '') {
    t += T.lineGap * 0.5
    return
  }
  const y = codeY + i * lineH
  const chars = text.length
  const typeFor = r2(Math.min(0.5, 0.012 * chars + 0.08))
  const width = r1(chars * 10.3 + 6)
  clips += `<clipPath id="c${i}"><rect class="type" x="${codeX}" y="${y - 20}" width="${width}" height="26" style="animation-duration:${typeFor}s;animation-delay:${r2(t)}s;animation-timing-function:steps(${chars})"/></clipPath>`
  const ok = text.startsWith('[ OK ]')
  const prompt = text.startsWith('$') || text.startsWith('>')
  const body = ok
    ? `<tspan fill="#5ef2a6">[ OK ]</tspan><tspan fill="#9fd8ff">${esc(text.slice(6))}</tspan>`
    : `<tspan fill="${prompt ? '#ffb38f' : '#9fd8ff'}">${esc(text)}</tspan>`
  lines += `<text x="${codeX}" y="${y}" clip-path="url(#c${i})">${body}</text>`
  t += T.lineGap
})
const codeEnd = r2(t)

// Right-hand readouts with bars that fill.
const readouts = [
  ['STELLAR DRIFT', '0.002 c', 0.34],
  ['CORE TEMP', '2.7 K', 0.62],
  ['SIGNAL', '99.8 %', 0.96],
  ['CONTEXT', 'READY', 0.81],
]
let readSvg = ''
readouts.forEach(([label, value, fill], i) => {
  const y = 360 + i * 62
  const d = r2(2.0 + i * 0.35)
  readSvg +=
    `<g class="a" style="animation-delay:${d}s">` +
    `<text x="1180" y="${y}" class="lbl">${esc(label)}</text>` +
    `<text x="1500" y="${y}" class="val" text-anchor="end">${esc(value)}</text>` +
    `<rect x="1180" y="${y + 10}" width="320" height="4" fill="#9fd8ff" fill-opacity="0.15"/>` +
    `<rect class="bar" x="1180" y="${y + 10}" width="${r1(320 * fill)}" height="4" fill="#9fd8ff" style="animation-delay:${r2(d + 0.2)}s"/>` +
    `</g>`
})

// ---- styles ---------------------------------------------------------------
const css = (intro, skip) => `
.bg{fill:url(#space)}
.tw1{animation:tw 5s ease-in-out infinite}
.tw2{animation:tw 7s ease-in-out infinite}
.tw3{animation:tw 9s ease-in-out infinite}
.tw4{opacity:0.85}
.orbit{transform-box:view-box;transform-origin:${CX}px ${CY}px;animation-name:spin;animation-timing-function:linear;animation-iteration-count:infinite}
.moon{transform-box:view-box;animation:spin 24s linear infinite}
.giant{animation:drift 90s ease-in-out infinite alternate}
@keyframes tw{0%,100%{opacity:0.35}50%{opacity:1}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes drift{from{transform:translate(0px,0px)}to{transform:translate(-40px,18px)}}
${
  intro
    ? `
.stars{animation:in ${T.starsIn}s ease-out both}
.intro{opacity:0;animation:out ${T.fadeFor}s ease-in-out ${T.fadeAt}s both}
.a{opacity:0;animation:in 0.6s ease-out both}
.logo{transform-box:view-box;transform-origin:${CX}px ${CY}px;opacity:0;animation:logo 1.6s cubic-bezier(0.2,0.8,0.2,1) ${T.logoAt}s both}
.glow{opacity:0;animation:glow 2.4s ease-out ${T.logoAt}s both}
.ring{transform-box:view-box;transform-origin:${CX}px ${CY}px}
.r1{animation:spin 24s linear infinite}
.r2{animation:spin 36s linear infinite reverse}
.r3{animation:spin 60s linear infinite}
.type{transform-box:fill-box;transform-origin:0px 0px;animation-name:typing;animation-fill-mode:both}
.bar{transform-box:fill-box;transform-origin:0px 0px;animation:typing 1.2s ease-out both}
.cursor{animation:blink 1s steps(1) infinite}
text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:17px}
.lbl{fill:#7fa8c9;font-size:13px;letter-spacing:2px}
.val{fill:#e6f3ff;font-size:15px}
.title{fill:#f2d0c1;font-size:20px;letter-spacing:9px}
.sub{fill:#7fa8c9;font-size:12px;letter-spacing:5px}
.hud{stroke:#9fd8ff;fill:none}
@keyframes in{from{opacity:0}to{opacity:1}}
@keyframes out{from{opacity:1}to{opacity:0}}
@keyframes logo{from{opacity:0;transform:scale(0.2) rotate(-120deg)}to{opacity:1;transform:scale(1) rotate(0deg)}}
@keyframes glow{0%{opacity:0}40%{opacity:1}100%{opacity:0.7}}
@keyframes typing{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes blink{0%{opacity:1}50%{opacity:0}}`
    : ''
}`

const defs = `
<radialGradient id="space" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="#0d1230"/><stop offset="0.55" stop-color="#070a1c"/><stop offset="1" stop-color="#02030a"/></radialGradient>
<radialGradient id="neb1" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6a3fb5" stop-opacity="0.32"/><stop offset="1" stop-color="#6a3fb5" stop-opacity="0"/></radialGradient>
<radialGradient id="neb2" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#1f8fa8" stop-opacity="0.22"/><stop offset="1" stop-color="#1f8fa8" stop-opacity="0"/></radialGradient>
<radialGradient id="neb3" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#d97757" stop-opacity="0.14"/><stop offset="1" stop-color="#d97757" stop-opacity="0"/></radialGradient>
<radialGradient id="gp1" cx="25%" cy="50%" r="80%"><stop offset="0" stop-color="#9fe6ff"/><stop offset="0.5" stop-color="#2d7fb8"/><stop offset="1" stop-color="#0b1a33"/></radialGradient>
<radialGradient id="gp2" cx="25%" cy="50%" r="80%"><stop offset="0" stop-color="#ffd9a8"/><stop offset="0.5" stop-color="#c47a45"/><stop offset="1" stop-color="#2a140b"/></radialGradient>
<radialGradient id="gp3" cx="25%" cy="50%" r="80%"><stop offset="0" stop-color="#e3c8ff"/><stop offset="0.5" stop-color="#7a4fc4"/><stop offset="1" stop-color="#170b2a"/></radialGradient>
<radialGradient id="giant" cx="30%" cy="30%" r="80%"><stop offset="0" stop-color="#3b5b8f"/><stop offset="0.6" stop-color="#16223f"/><stop offset="1" stop-color="#05070f"/></radialGradient>
<radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffb38f" stop-opacity="0.55"/><stop offset="0.4" stop-color="#d97757" stop-opacity="0.18"/><stop offset="1" stop-color="#d97757" stop-opacity="0"/></radialGradient>`

const sky = `
<rect class="bg" x="0" y="0" width="${W}" height="${H}"/>
<ellipse cx="420" cy="260" rx="560" ry="300" fill="url(#neb1)"/>
<ellipse cx="1240" cy="780" rx="620" ry="320" fill="url(#neb2)"/>
<ellipse cx="${CX}" cy="${CY}" rx="520" ry="380" fill="url(#neb3)"/>
<g class="stars">${stars}</g>
<g class="giant"><circle cx="1530" cy="70" r="190" fill="url(#giant)"/><path d="M 1340 70 A 190 190 0 0 0 1720 70" fill="none" stroke="#7aa2e0" stroke-opacity="0.18" stroke-width="2"/></g>
<g>${orbits}</g>
${planetSvg}`

const intro = `
<g class="intro">
<circle class="glow" cx="${CX}" cy="${CY}" r="260" fill="url(#sun)"/>
<g class="a" style="animation-delay:${T.ringsAt}s">
<g class="ring r1"><circle class="hud" cx="${CX}" cy="${CY}" r="150" stroke-width="1.5" stroke-opacity="0.7" stroke-dasharray="60 14 6 14"/></g>
<g class="ring r2"><circle class="hud" cx="${CX}" cy="${CY}" r="186" stroke-width="3" stroke-opacity="0.35" stroke-dasharray="180 40 20 40"/></g>
<g class="ring r3 hud" stroke-opacity="0.5" stroke-width="1.2">${ticks}</g>
<path class="hud" d="M ${CX - 260} ${CY} L ${CX - 245} ${CY} M ${CX + 245} ${CY} L ${CX + 260} ${CY} M ${CX} ${CY - 260} L ${CX} ${CY - 245} M ${CX} ${CY + 245} L ${CX} ${CY + 260}" stroke-width="2" stroke-opacity="0.8"/>
</g>
<g class="logo" fill="#d97757">${rayPaths}</g>
<g class="a" style="animation-delay:2.6s">
<text x="${CX}" y="${CY + 300}" class="title" text-anchor="middle">CLAUDE</text>
<text x="${CX}" y="${CY + 326}" class="sub" text-anchor="middle">SYSTEMS ONLINE</text>
</g>
<g class="a" style="animation-delay:${T.codeAt - 0.3}s">
<path class="hud" d="M ${codeX - 22} ${codeY - 44} L ${codeX - 22} ${codeY - 30} M ${codeX - 22} ${codeY - 44} L ${codeX - 8} ${codeY - 44} M ${codeX - 22} ${codeY + code.length * lineH} L ${codeX - 22} ${codeY + code.length * lineH - 14} M ${codeX - 22} ${codeY + code.length * lineH} L ${codeX - 8} ${codeY + code.length * lineH}" stroke-width="2" stroke-opacity="0.7"/>
<text x="${codeX}" y="${codeY - 36}" class="lbl">BOOT SEQUENCE // CORE.LOG</text>
</g>
${lines}
<rect class="cursor a" x="${codeX + 8 * 10.3}" y="${codeY + (code.length - 1) * lineH - 15}" width="9" height="18" fill="#ffb38f" style="animation-delay:${codeEnd}s"/>
<g class="a" style="animation-delay:1.8s">
<text x="1180" y="318" class="lbl">TELEMETRY // DEEP FIELD</text>
<path class="hud" d="M 1158 274 L 1158 288 M 1158 274 L 1172 274" stroke-width="2" stroke-opacity="0.7"/>
</g>
${readSvg}
</g>`

const svg = (withIntro, skip) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
  `<style>${css(withIntro, skip)}</style>` +
  `<defs>${defs}${withIntro ? clips : ''}</defs>` +
  sky.replace(/SKIPs/g, `${skip}s`) +
  (withIntro ? intro : '') +
  `</svg>`

// The sky that follows the intro starts its orbits where the intro left them.
const INTRO = svg(true, 0)
const SKY = svg(false, -(T.fadeAt + T.fadeFor + 0.5))

const out =
  `// Generated by scripts/build-scene.mjs; edit that file and run it again.\n` +
  `export const INTRO_MS = ${INTRO_MS}\n` +
  `export const INTRO = ${JSON.stringify(INTRO)}\n` +
  `export const SKY = ${JSON.stringify(SKY)}\n`
writeFileSync(join(here, '..', 'hooks', 'scene.ts'), out)
writeFileSync(join(here, 'preview-intro.svg'), INTRO)
writeFileSync(join(here, 'preview-sky.svg'), SKY)
console.log(`INTRO ${INTRO.length} chars, SKY ${SKY.length} chars, code typed by ${codeEnd}s`)
