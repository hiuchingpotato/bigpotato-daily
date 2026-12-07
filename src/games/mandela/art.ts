/**
 * Each picture round uses the original image (public/mandela/img, from Wikipedia and
 * Wikimedia Commons) for the real side, and the same image with one detail changed for the
 * misremembered side. Changes are drawn as SVG over or under the original, so both sides
 * load the same file. Internal demo only: these are other people's images and logos.
 */

const IMG = `${import.meta.env.BASE_URL}mandela/img/`

let uid = 0
const nextId = () => `me${++uid}`

function frame(bg: string, vb: string, body: string, defs = ''): string {
  return (
    `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" style="background:${bg}" role="img" aria-hidden="true">` +
    (defs ? `<defs>${defs}</defs>` : '') +
    body +
    `</svg>`
  )
}

const image = (file: string, w: number, h: number, extra = '') => `<image href="${IMG}${file}" width="${w}" height="${h}" ${extra}/>`

const KK_RING = 'M99.1 35.38a63.73 35.89 0 0 1-4.58 50.68 63.73 35.89 0 0 1-90-2.58A63.73 35.89 0 0 1 9.07 32.8a63.73 35.89 0 0 1 90 2.57L51.8 59.43Z'
const KK_LETTERS = 'M88.02.76 74.57 32.32l.19-29.49-8.24 1.05v76.59l8.18-2.1v-31.5l17.57 24.6 8.18-3.58-20.39-28.4 16.4-36.91L88.03.76zm-33.5 6.01-11.67 4.16L29.1 43.72v-25.5l-8.06 4.65v55.25l8.19 3.68V58.27l17.56 24.6 10.13-.93L34.6 50.89 54.5 6.77zm60.18 10.36-2.13.43-7.16 10.14.14 2.56 1.95-.56-.02 3.19c-.02 2.12-.05 5.81.35 8.18.4 2.38 1.22 3.42 2.27 4.08 1.05.67 2.33.95 3.6.76a6.65 6.65 0 0 0 3.47-1.7c.9-.86 1.42-1.9 1.67-3.02.26-1.13.24-2.33.23-3.53-.1.2-.2.41-.7.82a5.92 5.92 0 0 1-2.15 1.16c-.7.12-1.15-.24-1.35-2.26-.2-2.03-.14-5.7-.07-9.4l4.22-1.08-.2-4.98-4.07 1-.05-5.79zm-17.7 7a5.33 5.33 0 0 0-1.18.1c-1.14.22-2.35.8-3.6 1.68a22.63 22.63 0 0 0-3.25 2.84c-.73.79-.9 1.19-1.06 1.6v6.26c1.83-1.72 3.66-3.44 5-4.47 1.32-1.03 2.15-1.36 2.69-1.32.53.04.78.45.74 1.02-.03.58-.34 1.32-1.58 2.45-1.24 1.13-3.41 2.65-4.87 4.39a9.69 9.69 0 0 0-2.32 5.46 5.47 5.47 0 0 0 1.5 4.37 6.28 6.28 0 0 0 4.24 1.75 6.7 6.7 0 0 0 3.52-1.23c.82-.53 1.25-.9 1.67-1.29.94.4 1.88.78 2.69.85.8.06 1.5-.21 2.17-.81a7.51 7.51 0 0 0 1.82-2.7c.47-1.14.75-2.49.85-3.21.1-.72.03-.81-.05-.9-.65.5-1.3 1.02-1.72.94-.43-.08-.65-.74-.72-2.6-.08-1.86-.01-4.91-.07-7.2-.06-2.28-.25-3.8-1-4.98a6.93 6.93 0 0 0-3.23-2.5 6.22 6.22 0 0 0-2.25-.5zm-36.07 5.74-2.14.43-7.16 10.14.15 2.56 1.94-.56-.02 3.19c-.01 2.12-.04 5.81.35 8.18.4 2.38 1.22 3.42 2.27 4.08 1.05.67 2.33.95 3.61.76a6.65 6.65 0 0 0 3.46-1.7c.9-.86 1.42-1.9 1.68-3.02.25-1.13.23-2.33.22-3.53-.1.2-.2.41-.7.82a5.92 5.92 0 0 1-2.15 1.16c-.7.12-1.15-.24-1.35-2.26-.2-2.03-.13-5.7-.07-9.4l4.22-1.08-.19-4.98-4.08 1-.04-5.79zm-13.8 3.3a3.37 4.03 10 0 0-1.85.67 3.37 4.03 10 0 0-1.22 5.56 3.37 4.03 10 0 0 4.63 1.11 3.37 4.03 10 0 0 1.23-5.56l-2.93 2.22 2.93-2.22a3.37 4.03 10 0 0-2.78-1.79zm49.45 5.8c.03.87.05 1.73.04 2.58 0 .86-.05 1.72-.29 2.3-.24.58-.68.9-1.1.97a1.2 1.2 0 0 1-1.12-.4c-.26-.3-.38-.74-.33-1.3.05-.54.27-1.2.76-1.92.5-.7 1.27-1.47 2.04-2.23zM50.45 41.3l-6.75 3.9.06 17 6.69-1.56V41.3z'

export function kitkat(hyphen: boolean): string {
  const id = nextId()
  const ring = `<path fill="#fff" stroke="#b12" stroke-linecap="round" stroke-linejoin="round" stroke-miterlimit="2.5" stroke-width="6.19" d="${KK_RING}" paint-order="markers stroke fill" transform="matrix(.95731354 -.28905152 .25529895 .96686217 0 0)"/>`
  const letters = (extra = '') => `<path fill="#b12" d="${KK_LETTERS}" ${extra}/>`
  const vb = '-6 -26 141.53 136.97'
  if (!hyphen) return frame('#fff', vb, ring + letters())
  const squeeze = (dx: number) => `translate(${dx} 0) translate(64.7 0) scale(.9 1) translate(-64.7 0)`
  return frame(
    '#fff',
    vb,
    `${ring}
     <g transform="${squeeze(-2.6)}">${letters(`clip-path="url(#${id}l)"`)}</g>
     <g transform="${squeeze(2.6)}">${letters(`clip-path="url(#${id}r)"`)}</g>
     <path d="M61.4 43 L69.6 41.6 L69.6 47.4 L61.4 48.8 Z" fill="#b12"/>`,
    `<clipPath id="${id}l"><rect x="0" y="0" width="66.2" height="85"/></clipPath>
     <clipPath id="${id}r"><rect x="66.2" y="0" width="70" height="85"/></clipPath>`,
  )
}

export function monopoly(monocle: boolean): string {
  return frame('#fff', monocle ? '70 0 380 360' : '670 0 380 360', image('monopoly-pair.jpg', 1200, 434))
}

export function pikachu(blackTip: boolean): string {
  return frame(
    '#fff',
    blackTip ? '40 30 350 355' : '432 30 350 355',
    image('pikachu-pair.jpg', 784, 391) + '<rect x="0" y="0" width="54" height="50" fill="#fff"/><rect x="690" y="0" width="94" height="44" fill="#fff"/>',
  )
}

export function fruitOfTheLoom(horn: boolean): string {
  const ink = '#242021'
  const hornArt = horn
    ? `<g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">
         <path d="M60 150 Q20 120 30 86 Q46 64 66 84 Q60 108 82 116 Q160 150 300 140 L640 150 Q700 300 640 432 Q380 470 170 410 Q60 370 40 260 Q34 196 60 150Z" fill="#c88a45" stroke-width="7"/>
         <path d="M82 116 Q60 200 90 300 Q120 380 200 404 M130 132 Q110 260 270 420 M200 140 Q200 300 370 440 M280 142 Q300 300 470 446" fill="none" stroke-width="6"/>
         <path d="M48 230 h22 M52 262 h24 M66 300 h26 M90 340 h28 M150 372 h30 M168 388 h26 M230 400 h34 M300 420 h40 M420 436 h36" stroke-width="5"/>
         <path d="M38 96 Q46 86 54 96" fill="none" stroke-width="5"/>
       </g>`
    : ''
  return frame('#fff', '0 0 878 596', hornArt + image('fruit.svg', 878, 596))
}

export function c3po(silverLeg: boolean): string {
  const id = nextId()
  const gold = silverLeg
    ? ''
    : `<g mask="url(#${id}m)">${image('c3po.jpg', 710, 482, `filter="url(#${id}f)"`)}</g>`
  return frame(
    '#d8c7a0',
    '96 92 280 390',
    image('c3po.jpg', 710, 482) + gold,
    `<filter id="${id}f" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.31 0.6 0.11 0 0.04  0.265 0.52 0.097 0 0  0.17 0.33 0.06 0 -0.02  0 0 0 1 0"/></filter>
     <filter id="${id}b"><feGaussianBlur stdDeviation="0.9"/></filter>
     <mask id="${id}m"><path d="M207 372 L236 370 L234 395 L229 412 L229 450 L235 462 L235 480 L217 481 L214 460 L211 430 L207 400Z" fill="#fff" filter="url(#${id}b)"/></mask>`,
  )
}

export function henry(turkey: boolean): string {
  const id = nextId()
  const leg = turkey
    ? `<g filter="url(#${id}p)">
         <path d="M156 840 L128 868" stroke="#b9a47e" stroke-width="13" stroke-linecap="round"/>
         <path d="M156 840 L128 868" stroke="#d8c8a2" stroke-width="6" stroke-linecap="round"/>
         <circle cx="119" cy="866" r="9" fill="#cdb98f"/>
         <circle cx="128" cy="878" r="9" fill="#bfa97d"/>
         <path d="M240 812 C 262 778, 300 730, 336 734 C 364 738, 368 776, 350 798 C 326 824, 284 830, 244 834 Z" fill="url(#${id}g)"/>
         <g clip-path="url(#${id}t)" style="mix-blend-mode:multiply"><rect x="230" y="720" width="150" height="130" filter="url(#${id}n)" opacity=".55"/></g>
         <path d="M276 770 C 296 748, 322 740, 344 748" fill="none" stroke="#e3a466" stroke-width="5" opacity=".55" stroke-linecap="round"/>
         <path d="M262 818 C 290 812, 318 806, 340 794" fill="none" stroke="#2e1406" stroke-width="4" opacity=".5" stroke-linecap="round"/>
       </g>
       <g clip-path="url(#${id}h)">${image('henry.jpg', 653, 900)}</g>`
    : ''
  return frame(
    '#1d1a17',
    '0 0 653 900',
    image('henry.jpg', 653, 900) + leg,
    `<radialGradient id="${id}g" cx=".62" cy=".3" r=".8"><stop offset="0" stop-color="#c47a3c"/><stop offset=".55" stop-color="#8a4a1f"/><stop offset="1" stop-color="#3f1d0b"/></radialGradient>
     <filter id="${id}p"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="5"/><feGaussianBlur stdDeviation="0.5"/></filter>
     <filter id="${id}n" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="0.18" numOctaves="3" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.22  0 0 0 0 0.08  0 0 0 1.6 -0.5"/></filter>
     <clipPath id="${id}t"><path d="M240 812 C 262 778, 300 730, 336 734 C 364 738, 368 776, 350 798 C 326 824, 284 830, 244 834 Z"/></clipPath>
     <clipPath id="${id}h"><path d="M142 816 L166 790 L230 768 L250 790 L252 838 L232 850 L186 854 L160 842Z"/></clipPath>`,
  )
}

export function looney(toons: boolean): string {
  const id = nextId()
  const S = 105.85
  const o = (tx: number, ty: number, sx: number, sy: number) =>
    `<g transform="translate(${tx} ${ty}) scale(${sx} ${sy}) translate(-43.5 -44.3)"><g clip-path="url(#${id}o)">${image('looney.svg', S, 106.06)}</g></g>`
  const swap = toons
    ? `<rect x="33.8" y="53" width="38.8" height="16.6" rx="2" fill="#000"/>
       <g transform="translate(14.6 0.4)"><g clip-path="url(#${id}n)">${image('looney.svg', S, 106.06)}</g></g>
       ${o(39.4, 61.2, 0.88, 0.98)}
       ${o(52.4, 61.2, 0.92, 0.98)}`
    : ''
  return frame(
    '#fff',
    `0 0 ${S} 106.06`,
    image('looney.svg', S, 106.06) + swap,
    `<clipPath id="${id}o"><ellipse cx="43.5" cy="44.3" rx="7.3" ry="8.7"/></clipPath>
     <clipPath id="${id}n"><rect x="45" y="52.4" width="14.4" height="17.4" rx="2"/></clipPath>`,
  )
}

export function george(tail: boolean): string {
  const t = tail
    ? `<path d="M140 186 C 160 196, 184 196, 194 178 C 204 160, 192 146, 180 150 C 170 154, 172 168, 184 166" fill="none" stroke="#2b2420" stroke-width="9" stroke-linecap="round"/>
       <path d="M140 186 C 160 196, 184 196, 194 178 C 204 160, 192 146, 180 150 C 170 154, 172 168, 184 166" fill="none" stroke="#a5653a" stroke-width="5.5" stroke-linecap="round"/>`
    : ''
  return frame('#fff', '0 0 220 278', t + image('george.png', 220, 278))
}

export function skechers(withT: boolean): string {
  if (!withT) return frame('#fff', '-8 -20 166 55', image('skechers.svg', 150, 15))
  const id = nextId()
  const shift = 13
  const t0 = 59.6
  const c = t0 + 6.4
  return frame(
    '#fff',
    `-8 -20 ${166 + shift} 55`,
    `<g clip-path="url(#${id}l)">${image('skechers.svg', 150, 15)}</g>
     <g transform="translate(${shift} 0)" clip-path="url(#${id}r)">${image('skechers.svg', 150, 15)}</g>
     <path d="M${t0 + 0.7} 1 H${t0 + 13.2} L${t0 + 12.2} 3.3 H${c + 1.95} L${c + 1.95 - 4.7} 14.2 H${c - 1.95 - 4.7} L${c - 1.95} 3.3 H${t0 - 0.3}Z" fill="#0063BA"/>`,
    `<clipPath id="${id}l"><path d="M-10 -5 H61 L52.7 20 H-10Z"/></clipPath>
     <clipPath id="${id}r"><path d="M61 -5 H170 V20 H52.7Z"/></clipPath>`,
  )
}
