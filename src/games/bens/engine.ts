// @ts-nocheck
/* Ben's Herd Mentality: Ben's artifact page, ported. The world, the herd and the screens are
   his; the questions, the matching and the daily save are Herd Mentality's (game.ts). */
import { check, suggestion } from '../mentality/match'
import { puzzleNumber } from '../mentality/mentality'
import { benQuestions, MAX_COWS, MAX_SCORE, replay, saveAnswer, savedFor, step, STEP } from './game'

const FONTS = 'https://fonts.googleapis.com/css2?family=Dosis:wght@600;700;800&family=Londrina+Solid:wght@400;900&family=Silkscreen:wght@700&display=swap'

const BLOBS = {
  a: 'M38 6c22-8 50 2 56 26 5 20-10 28-8 44 2 14-16 22-34 18C30 90 8 82 5 58 2 36 16 14 38 6Z',
  b: 'M12 40C8 18 30 4 52 8c20 4 22 20 38 26 16 6 10 32-8 40-16 7-22-8-40 0C26 82 16 62 12 40Z',
  c: 'M20 20C40 0 80 6 90 30c8 20-6 30-4 46 2 16-20 22-32 12-12-10-30-4-42-20C2 54 6 34 20 20Z',
}

export const MARKUP = `
<div class="game" id="game">
  <div class="sky" aria-hidden="true"></div>
  <div class="layer clouds clouds--far" id="cloudsFar" aria-hidden="true"></div>
  <div class="layer clouds clouds--near" id="cloudsNear" aria-hidden="true"></div>
  <div class="layer hill hill--far" id="hillFar" aria-hidden="true"></div>
  <div class="layer hill hill--mid" id="hillMid" aria-hidden="true"></div>
  <div class="layer hill hill--near" id="hillNear" aria-hidden="true"></div>
  <div class="herd" id="herd"></div>
  <div class="layer front" id="front" aria-hidden="true"></div>
  <main class="ui" id="ui"></main>
</div>`

/**
 * Start the game in `root` (a shadow root already holding MARKUP and the styles).
 * `opts`: { art, herdArt, day, isPast, homeHref, todayHref, onHome, onToday }. Returns a function that stops it.
 */
export function mountBens(root, opts) {
  const { art: ART, herdArt: HERD, day } = opts
  const timers = new Set()
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn() }, ms); timers.add(id); return id }
  const off = []

  if (!document.getElementById('bens-herd-fonts')) {
    const link = document.createElement('link')
    link.id = 'bens-herd-fonts'; link.rel = 'stylesheet'; link.href = FONTS
    document.head.appendChild(link)
  }

  const QUESTIONS = benQuestions(day)
  const ROUNDS = QUESTIONS.length
  const host = root.host

  /* ---------- state: rebuilt from the day's saved answers ---------- */
  let answers = (savedFor(day)?.answers ?? []).slice(0, ROUNDS)
  let play = replay(QUESTIONS, answers)
  let travelled = answers.length
  // screen: intro | play | reveal | end. `round` is the question on screen.
  let screen = answers.length >= ROUNDS ? 'end' : 'intro'
  let round = Math.min(answers.length, ROUNDS - 1)

  const game = root.getElementById('game')
  const ui = root.getElementById('ui')
  const herdEl = root.getElementById('herd')
  const frontEl = root.getElementById('front')
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
  }
  const num = (n) => Math.round(n).toLocaleString('en-GB')
  const fmtMult = (m) => String(Math.round(m * 100) / 100)
  const fmtPct = (p) => (p < 1 ? '<1%' : Math.round(p) + '%')
  const spot = (cls, blob) => `<svg class="spot ${cls}" viewBox="0 0 100 100" aria-hidden="true"><path d="${BLOBS[blob]}"/></svg>`
  const SPOTS = spot('spot--a', 'a') + spot('spot--b', 'b') + spot('spot--c', 'c') + spot('spot--d', 'b') + spot('spot--e', 'a')
  const PEEK = `<img class="peek" src="${ART}hat-cow.png" alt="" draggable="false">`
  const COW_HEAD = `<img src="${HERD}cow-head.png" alt="" draggable="false">`
  const PINK_HEAD = `<img src="${HERD}pink-cow-head.png" alt="" draggable="false">`
  const HOME = `<a class="pill pill--home" href="${opts.homeHref}" data-home aria-label="All games">‹</a>`
  const dateLabel = new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

  /* ---------- scenery: tiling hills, tufts, daisies and clouds drawn from the colour tokens ---------- */
  const token = (name) => getComputedStyle(host).getPropertyValue(name).trim()
  function bg(el, w, h, body) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`
    root.getElementById(el).style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  }
  const TUFT = 'M0 14c1-6 2-9 4-13 1 4 2 8 2 13zm5 0c0-8 2-12 4-15 2 5 2 10 2 15zm6 0c1-5 3-8 6-10-1 4-2 7-3 10z'
  const tufts = (list, colour) => list.map((p) => `<path transform="translate(${p[0]} ${p[1]}) scale(${p[2] || 1})" fill="${colour}" d="${TUFT}"/>`).join('')
  function daisies(list) {
    return list.map((p) => {
      let petals = ''
      for (let i = 0; i < 5; i++) {
        const a = ((i * 72 - 90) * Math.PI) / 180
        petals += `<circle cx="${(Math.cos(a) * 4.2).toFixed(1)}" cy="${(Math.sin(a) * 4.2).toFixed(1)}" r="3.3"/>`
      }
      return `<g transform="translate(${p[0]} ${p[1]})" fill="#fff" opacity=".85">${petals}<circle r="2.4" fill="#DDEB6A"/></g>`
    }).join('')
  }
  function cloud(id, x, y, s, shade) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="${id}">` +
      '<circle cx="46" cy="50" r="26"/><circle cx="84" cy="36" r="34"/><circle cx="126" cy="44" r="29"/><circle cx="158" cy="56" r="20"/><rect x="22" y="48" width="156" height="30" rx="15"/></clipPath>' +
      `<g clip-path="url(#${id})"><rect width="200" height="90" fill="#fff"/><path d="M0 66c28-9 46 5 74 0s46-9 74-2 36 0 52-3v40H0z" fill="${shade}"/></g></g>`
  }
  function buildWorld() {
    const far = token('--hill-far'), mid = token('--hill-mid'), near = token('--hill-near'), tuft = token('--tuft'), shade = token('--cloud-shade')
    bg('hillFar', 700, 310, `<path fill="${far}" d="M0 70C120 70 150 20 260 20S400 62 470 62 560 40 610 40 670 70 700 70V310H0Z"/>` +
      tufts([[40, 112, 1.1], [150, 62, 0.9], [300, 72, 1], [420, 122, 1.2], [520, 92, 0.9], [640, 132, 1.1], [230, 172, 1.2]], tuft))
    bg('hillMid', 560, 236, `<path fill="${mid}" d="M0 50C90 50 120 18 200 18S330 58 400 58 500 50 560 50V236H0Z"/>` +
      tufts([[30, 92, 1.2], [140, 52, 1], [262, 82, 1.1], [380, 112, 1.3], [482, 92, 1], [92, 150, 1.3], [322, 168, 1.2], [520, 158, 1.1]], far))
    bg('hillNear', 640, 150, `<path fill="${near}" d="M0 30C100 30 140 8 240 8S400 34 470 34 580 30 640 30V150H0Z"/>` +
      tufts([[20, 60, 1.3], [130, 38, 1.1], [250, 70, 1.4], [370, 58, 1.2], [500, 74, 1.3], [590, 50, 1.1], [80, 108, 1.4], [320, 116, 1.3], [450, 110, 1.5], [612, 118, 1.3]], mid) +
      daisies([[62, 86], [202, 52], [300, 98], [422, 44], [542, 104], [162, 128], [482, 136]]))
    bg('front', 420, 34, tufts([[12, 8, 1.8], [150, 10, 1.6], [262, 6, 1.9], [352, 11, 1.6]], far))
    bg('cloudsFar', 760, 120, cloud('c1', 30, 8, 0.6, shade) + cloud('c2', 330, 40, 0.42, shade) + cloud('c3', 560, 0, 0.55, shade))
    bg('cloudsNear', 980, 170, cloud('c4', 40, 30, 1, shade) + cloud('c5', 430, 78, 0.72, shade) + cloud('c6', 700, 0, 0.9, shade))
  }

  /* ---------- the herd ---------- */
  const ROWS = [
    { w: 104, b: 6, xs: [43, 17, 68] },
    { w: 86, b: 44, xs: [31, 56, 7, 80] },
    { w: 70, b: 80, xs: [44, 21, 66, 87] },
    { w: 58, b: 110, xs: [33, 55, 12, 76] },
    { w: 48, b: 136, xs: [44, 24, 63, 82] },
    { w: 40, b: 158, xs: [34, 53, 16, 70, 88] },
  ]
  const cows = []
  let pinkEl, walkTimer
  function fit() {
    const W = game.clientWidth, H = game.clientHeight
    game.style.setProperty('--s', Math.max(1, Math.min(1.4, W / 350, (H - 400) / 260)).toFixed(3))
    game.style.setProperty('--lift', Math.round(Math.max(0, Math.min(150, (H - 690) * 0.45))) + 'px')
  }
  function makeCow(cls, src, moo, label) {
    const b = document.createElement('button')
    b.type = 'button'; b.className = 'cow ' + cls
    b.setAttribute('aria-label', label + '. Tap for a moo.')
    b.innerHTML = `<span class="cow__body"><img src="${src}" alt="" draggable="false"></span><span class="moo">${moo}</span>`
    b.addEventListener('click', () => { hop(b, 0); say(b) })
    b.addEventListener('animationend', (e) => { if (e.target === b) b.classList.remove('is-joining') })
    return b
  }
  function buildHerd() {
    const slots = []
    ROWS.forEach((row, r) => row.xs.forEach((x) => slots.push({ r, x, w: row.w, b: row.b, key: r * 0.8 + Math.abs(x - 44) / 30 })))
    slots.sort((a, b) => a.key - b.key)
    slots.slice(0, MAX_COWS).forEach((s, i) => {
      const el = makeCow(i % 3 === 2 ? 'cow--flip' : '', `${HERD}cow-${(i % 6) + 1}.png`, 'MOOO', i === 0 ? 'Your cow' : 'One of your herd')
      el.style.left = `calc(${s.x}% - ${s.w / 2}px)`; el.style.bottom = s.b + 'px'; el.style.width = s.w + 'px'
      el.style.zIndex = String(40 - s.r * 5)
      el.style.setProperty('--d', (-(i * 0.47) % 3.4).toFixed(2) + 's')
      el.style.setProperty('--w', (-(i * 0.11) % 0.36).toFixed(2) + 's')
      el.style.setProperty('--p', ((i * 0.17) % 1.1).toFixed(2) + 's')
      el.hidden = i > 0
      herdEl.appendChild(el); cows.push(el)
    })
    pinkEl = makeCow('pinkcow', `${HERD}pink-cow.png`, 'HMPH', 'The Pink Cow')
    pinkEl.tabIndex = -1; pinkEl.setAttribute('aria-hidden', 'true')
    herdEl.appendChild(pinkEl)
  }
  function hop(el, delay) {
    el.style.setProperty('--h', delay + 's')
    el.classList.remove('is-hop'); void el.offsetWidth; el.classList.add('is-hop')
    clearTimeout(el._hop); el._hop = later(() => el.classList.remove('is-hop'), 700 + delay * 1000)
  }
  function say(el, delay) {
    later(() => {
      el.classList.add('is-mooing')
      clearTimeout(el._moo); el._moo = later(() => el.classList.remove('is-mooing'), 1100)
    }, delay || 0)
  }
  /** Show the herd as the state says. `from` = how many cows were already there, so only the new ones run in. */
  function syncHerd(from) {
    cows.forEach((el, i) => {
      const show = i < play.cows
      if (show && el.hidden) {
        el.hidden = false
        if (from != null && !calm) { el.style.setProperty('--j', ((i - from) * 0.12).toFixed(2) + 's'); el.classList.add('is-joining') }
      } else if (!show) { el.hidden = true; el.classList.remove('is-joining') }
    })
    pinkEl.classList.toggle('is-here', play.cow)
    pinkEl.tabIndex = play.cow ? 0 : -1
    pinkEl.setAttribute('aria-hidden', play.cow ? 'false' : 'true')
    herdEl.classList.toggle('is-party', screen === 'end')
  }
  function travel() {
    travelled += 1
    game.style.setProperty('--travel', travelled)
    if (calm) return
    herdEl.classList.add('is-walking')
    clearTimeout(walkTimer)
    walkTimer = later(() => herdEl.classList.remove('is-walking'), 1800)
  }
  function flash(el, cls, ms) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); later(() => el.classList.remove(cls), ms) }
  function fidget() {
    if (calm || document.hidden || screen === 'end' || herdEl.classList.contains('is-walking')) return
    const el = cows[Math.floor(Math.random() * play.cows)]
    hop(el, 0)
    if (Math.random() < 0.35) say(el, 120)
  }
  const fidgeting = setInterval(fidget, 3600)
  /** What the field does when an answer lands. */
  function playScene(h, before) {
    if (h.rank === 1 || h.rank === 2) {
      for (let i = 0; i < before.cows; i++) hop(cows[i], (i * 0.05) % 0.3)
      if (h.rank === 1 && !calm) { say(cows[0], 150); if (before.cows > 1) say(cows[Math.min(before.cows - 1, 3)], 420) }
    }
    if (play.cow && !calm) {
      later(() => {
        flash(herdEl, 'is-thud', 500); flash(frontEl, 'is-thud', 500); flash(herdEl, 'is-spooked', 750)
        if (before.cow) flash(pinkEl, 'is-stomp', 650)
        say(pinkEl, 150)
      }, before.cow ? 80 : 480)
    }
    later(travel, calm ? 0 : 750)
  }

  /* ---------- screens ---------- */
  function hud() {
    const lastReveal = screen === 'reveal' && round === ROUNDS - 1
    const bonus = play.herd > 0 && !lastReveal
      ? `<span class="chip" title="What your next herd answer is multiplied by" aria-label="Herd bonus times ${fmtMult(Math.pow(STEP, play.herd))}">x${fmtMult(Math.pow(STEP, play.herd))}</span>` : ''
    return `<div class="hud">${HOME}<span class="pill">Round ${round + 1}/${ROUNDS}</span>${bonus}` +
      `<span class="pill pill--score"><span id="score">${num(play.score)}</span> pts</span></div>`
  }
  function countUp(from, to) {
    const el = root.getElementById('score')
    if (!el || from === to || calm) return
    const t0 = performance.now()
    el.textContent = num(from)
    ;(function tick(now) {
      const k = Math.min(1, (now - t0) / 800)
      el.textContent = num(from + (to - from) * (1 - Math.pow(1 - k, 3)))
      if (k < 1 && el.isConnected) requestAnimationFrame(tick)
    })(t0)
  }

  function infoHud() {
    const past = opts.isPast ? `<a class="pill pill--today" href="${opts.todayHref}" data-today>Today</a>` : ''
    return `<div class="hud">${HOME}<span class="pill">#${puzzleNumber(day)} · ${esc(dateLabel)}</span>${past}</div>`
  }

  function renderIntro() {
    const resume = answers.length
    ui.innerHTML = infoHud() +
      `<div class="qwrap">${PEEK}<section class="card hero">${SPOTS}` +
        '<h1 class="hero__name"><span class="l1">Herd</span><span class="l2">Mentality</span></h1>' +
        '<div class="daily">DAILY</div>' +
        '<p class="hero__line">Whatever you do, don\'t stand out</p>' +
      '</section></div>' +
      '<section class="sheet sheet--pink"><ul class="rules">' +
        `<li class="rule"><span class="dot dot--paper">100</span><p>${ROUNDS} questions. Type what you reckon most people said. Match the herd, bag 100 points.</p></li>` +
        '<li class="rule"><span class="dot dot--blue">x1.5</span><p>Keep matching. Every herd answer after your first is worth 1.5× the last.</p></li>' +
        `<li class="rule"><span class="dot dot--soft">${PINK_HEAD}</span><p>Second favourite gets half. Anything else and the Pink Cow halves your next round.</p></li>` +
      '</ul></section>' +
      `<button class="btn" type="button" id="play">${resume ? `Carry on · question ${resume + 1} of ${ROUNDS}` : 'Let\'s play'}</button>`
    root.getElementById('play').addEventListener('click', () => {
      screen = 'play'; round = answers.length; render(); travel(); focusAnswer()
    })
  }

  function renderPlay() {
    const q = QUESTIONS[round]
    ui.innerHTML = hud() +
      `<div class="qwrap">${PEEK}<section class="card">${SPOTS}` +
        `<p class="qnum">Question ${round + 1}</p>` +
        `<h2 class="qtext">${esc(q.q)}</h2></section></div>` +
      '<form class="form" id="form" autocomplete="off">' +
        '<input class="answer" id="answer" name="answer" type="text" placeholder="Answer" aria-label="Your answer" aria-describedby="hint" maxlength="60" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="go">' +
        '<p class="hint" id="hint" aria-live="polite"></p>' +
        '<button class="btn" type="submit" id="submit" disabled>Submit answer</button>' +
      '</form>'
    const input = root.getElementById('answer'), submit = root.getElementById('submit'), hint = root.getElementById('hint')
    // "Do you mean …?" as you type. On enter, a half-typed or misspelt answer is swapped for
    // the answer it nearly is (another press sends it), and gibberish is never sent.
    let note = null, keep = null, hintTimer
    function showHint(text) {
      hint.innerHTML = text ? `<button type="button" class="meant">Do you mean <b>“${esc(text)}”</b>?</button>` : ''
      const b = hint.querySelector('button')
      if (b) {
        b.addEventListener('mousedown', (e) => e.preventDefault())
        b.addEventListener('click', () => { input.value = text; hint.innerHTML = ''; submit.disabled = false; input.focus() })
      }
    }
    function shake() { input.classList.remove('is-shaking'); void input.offsetWidth; input.classList.add('is-shaking') }
    input.addEventListener('input', () => {
      submit.disabled = !input.value.trim()
      if (note && note !== input.value) { note = null; input.classList.remove('is-unfinished'); hint.innerHTML = '' }
      clearTimeout(hintTimer)
      hintTimer = later(() => { if (!note && input.isConnected) showHint(suggestion(q.prompt, input.value)) }, 250)
    })
    input.addEventListener('animationend', () => input.classList.remove('is-shaking'))
    root.getElementById('form').addEventListener('submit', (e) => {
      e.preventDefault()
      const typed = input.value.trim()
      if (!typed) return
      const c = input.value === keep ? { kind: 'ok' } : check(q.prompt, typed)
      if (c.kind === 'ok') { input.blur(); answer(typed); return }
      clearTimeout(hintTimer)
      shake()
      input.focus()
      if (c.kind === 'gibberish' || c.kind === 'vague' || c.kind === 'unknown') {
        note = input.value
        input.classList.add('is-unfinished')
        hint.innerHTML = c.kind === 'vague'
          ? `<span class="warn">Which one? Be more specific than “${esc(typed)}”.</span>`
          : c.kind === 'unknown'
            ? `<span class="warn">“${esc(typed)}” isn’t an answer we know for this one. Try another.</span>`
            : '<span class="warn">We can’t tell what that is. Check the spelling and try again.</span>'
        return
      }
      if (c.kind === 'misspelt') keep = input.value
      hint.innerHTML = `<span class="fixed">Changed from “${esc(input.value)}”. Press <b>Submit</b> to send.</span>`
      input.value = c.answer
      note = c.answer
      submit.disabled = false
    })
  }
  function focusAnswer() {
    const input = root.getElementById('answer')
    if (input) { try { input.focus({ preventScroll: true }) } catch { input.focus() } }
  }

  function answer(typed) {
    const before = { cows: play.cows, cow: play.cow, score: play.score }
    play = step(play, QUESTIONS[round], typed)
    answers = saveAnswer(day, typed).answers.slice(0, ROUNDS)
    screen = 'reveal'
    render(before.cows)
    countUp(before.score, play.score)
    playScene(play.history[round], before)
    const next = root.getElementById('next')
    if (next) { try { next.focus({ preventScroll: true }) } catch { next.focus() } }
    ui.scrollTop = 0
  }

  function renderReveal() {
    const q = QUESTIONS[round], h = play.history[round]
    const last = round === ROUNDS - 1
    const top = q.answers[0], mine = h.idx >= 0 ? q.answers[h.idx] : null
    let cls, title, sub
    if (h.rank === 1) {
      cls = ''; title = 'You\'re with the herd!'
      sub = `${fmtPct(top.pct)} said ${esc(top.name)} too.` + (h.held ? ' The Pink Cow halved it, then wandered off.' : '')
    } else if (h.rank === 2) {
      cls = ' verdict--second'; title = 'So close!'
      sub = `${esc(mine.name)} was the second favourite. Half points.` + (h.held ? ' The Pink Cow took her cut and left.' : '')
    } else {
      cls = ' verdict--pink'; title = 'Uh-oh. Pink Cow!'
      sub = (mine ? `Only ${fmtPct(mine.pct)} said ${esc(mine.name)}.` : `Nobody else said “${esc(h.typed)}”. Bold.`) +
        (last ? ' Lucky there\'s no next round for her to ruin.' : ' She halves your next round.')
    }
    let math
    if (!h.base) math = `The herd said ${esc(top.name)}.`
    else if (h.mult === 1 && !h.held) math = h.rank === 1 ? '100 for matching the herd.' : '50 for second place.'
    else math = (h.rank === 1 ? '100' : '50') + (h.mult > 1 ? ` × ${fmtMult(h.mult)} herd bonus` : '') + (h.held ? ' × ½ Pink Cow' : '') + ` = ${num(h.points)}.`
    const rows = q.answers.slice(0, 4).map((a, i) => ({ a, i }))
    if (h.idx >= 4) rows.push({ a: mine, i: h.idx })
    let list = rows.map((row, n) => {
      const you = row.i === h.idx
      const c = 'row' + (row.i === 0 ? ' is-herd' : row.i === 1 ? ' is-second' : '') + (you ? ' is-you' : '') + (you && h.rank > 2 ? ' is-miss' : '')
      return `<li class="${c}"><div class="row__top"><span class="row__name">${esc(row.a.name)}</span>` +
        (row.i === 0 ? '<span class="tag">The herd</span>' : row.i === 1 ? '<span class="tag tag--half">Half</span>' : '') +
        (you ? '<span class="tag tag--you">You</span>' : '') +
        `<span class="row__pct">${fmtPct(row.a.pct)}</span></div>` +
        `<div class="row__track"><div class="row__fill" style="width:${Math.max(2, (row.a.pct / top.pct) * 100)}%;animation-delay:${n * 70}ms"></div></div></li>`
    }).join('')
    if (h.idx < 0) {
      list += `<li class="row is-you is-miss"><div class="row__top"><span class="row__name">${esc(h.typed)}</span><span class="tag tag--you">You</span><span class="row__pct">&lt;1%</span></div>` +
        '<div class="row__track"><div class="row__fill" style="width:2%"></div></div></li>'
    }
    ui.innerHTML = hud() +
      `<section class="verdict${cls}" role="status"><div class="verdict__text"><h2>${title}</h2><p>${sub}</p></div>` +
        `<div class="burst" aria-label="${num(h.points)} points"><span>+${num(h.points)}</span></div></section>` +
      `<section class="sheet"><p class="sheet__q">${esc(q.q)}</p>` +
        `<ol class="rows">${list}</ol><p class="fine">${math}</p></section>` +
      `<button class="btn" type="button" id="next">${last ? 'See my score' : 'Next question'}</button>`
    root.getElementById('next').addEventListener('click', () => {
      if (last) { screen = 'end'; render() }
      else { round += 1; screen = 'play'; render(); focusAnswer() }
      ui.scrollTop = 0
    })
  }

  function shareText() {
    const marks = play.history.map((h) => (h.rank === 1 ? '🐄' : h.rank === 2 ? '🥈' : '💗')).join(' ')
    return `Ben's Herd Mentality #${puzzleNumber(day)}\n${marks}\n${num(play.score)} points, herd of ${play.cows}\n${location.origin}${location.pathname}`
  }

  function renderEnd() {
    const s = play.score
    let title, line
    if (s >= MAX_SCORE * 0.75) { title = 'Head of the herd'; line = 'You think exactly like everyone else. Best compliment we\'ve got.' }
    else if (s >= MAX_SCORE * 0.38) { title = 'Solid herd member'; line = 'Mostly moo-ving with the crowd. We\'d share a field with you.' }
    else if (s >= MAX_SCORE * 0.15) { title = 'Bit of a wanderer'; line = 'Some answers with the herd, some off behind the hedge.' }
    else { title = 'Gloriously unique'; line = 'Terrible for points. Brilliant at parties.' }
    line += ` You finished with a herd of ${play.cows}` + (play.cow ? ', plus one Pink Cow who won\'t leave.' : '.')
    const marks = play.history.map((h, i) => {
      const kind = h.rank === 1 ? 'herd' : h.rank === 2 ? 'second' : 'pink'
      const what = h.rank === 1 ? 'matched the herd' : h.rank === 2 ? 'second favourite' : 'Pink Cow'
      return `<li class="token token--${kind}" aria-label="Question ${i + 1}: ${what}, ${num(h.points)} points">` +
        `<span class="dot">${kind === 'herd' ? COW_HEAD : kind === 'second' ? '½' : PINK_HEAD}</span>` +
        `<span class="token__pts">+${num(h.points)}</span></li>`
    }).join('')
    ui.innerHTML = infoHud() +
      `<section class="card final">${SPOTS}` +
        '<p class="final__label">Your score</p>' +
        `<p class="final__score">${num(s)}</p>` +
        `<p class="final__max">out of a possible ${num(MAX_SCORE)}</p>` +
        `<h2 class="final__title">${title}</h2>` +
        `<p class="final__line">${line}</p>` +
        `<ol class="tokens">${marks}</ol>` +
      '</section>' +
      `<div class="pair"><button class="btn btn--blue" type="button" id="share">Share result</button><a class="btn" href="${opts.homeHref}" data-home>All games</a></div>` +
      '<textarea class="sharebox" id="sharebox" rows="4" readonly aria-label="Your result, ready to paste" hidden></textarea>' +
      `<p class="note">${opts.isPast ? 'A past game. Today\'s questions are waiting.' : 'Six fresh questions tomorrow.'}</p>`
    const share = root.getElementById('share'), box = root.getElementById('sharebox')
    share.addEventListener('click', async () => {
      const text = shareText()
      const fallback = () => { box.hidden = false; box.value = text; box.focus(); box.select(); share.textContent = 'Copy below' }
      if (navigator.share) {
        try { await navigator.share({ text }); return } catch (e) { if (e && e.name === 'AbortError') return }
      }
      try { await navigator.clipboard.writeText(text); share.textContent = 'Copied' } catch { fallback() }
    })
  }

  function render(from) {
    if (screen === 'play') renderPlay()
    else if (screen === 'reveal') renderReveal()
    else if (screen === 'end') renderEnd()
    else renderIntro()
    syncHerd(from)
  }

  /* Links inside switch route without a page load. */
  const onClick = (e) => {
    const a = e.target.closest && e.target.closest('a[data-home], a[data-today]')
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (a.hasAttribute('data-home')) opts.onHome()
    else opts.onToday()
  }
  ui.addEventListener('click', onClick)

  buildWorld()
  buildHerd()
  fit()
  window.addEventListener('resize', fit)
  off.push(() => window.removeEventListener('resize', fit))
  game.style.setProperty('--travel', travelled)
  render()

  return () => {
    clearInterval(fidgeting)
    timers.forEach(clearTimeout)
    off.forEach((f) => f())
    ui.removeEventListener('click', onClick)
  }
}

