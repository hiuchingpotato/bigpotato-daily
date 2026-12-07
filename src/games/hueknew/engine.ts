// @ts-nocheck
import { PUZZLES } from './puzzles'
/*
 * Hue Knew's game logic, as written for the Hue Knew artifact (plain DOM, no React),
 * mounted into the game's root element. Changes from the artifact: queries are scoped
 * to the root, past puzzles are ?puzzle=N (or ?day=D) instead of #puzzle-N, there are
 * four puzzles a day that unlock each day (the artifact had one a day, all unlocked as a
 * demo), the grid shows just the open day's four, the artifact
 * viewer hooks are gone, and its key listener is removed by the returned cleanup.
 */

/** Start the game in `root` (already holding the markup). Returns a function that stops it. */
export function mountHueKnew(root, ART) {
  'use strict';
  const undo = [];
  const listen = (target, type, fn) => { target.addEventListener(type, fn); undo.push(() => target.removeEventListener(type, fn)); };


  const $ = (s, el = root) => el.querySelector(s);
  const FIRST = new Date(2026, 11, 2);   // day 1 = Wed 2 Dec 2026
  const MAX = 5;
  /* Big Potato Daily: four puzzles a day, unlocking each day. Puzzle numbers run on
     across days (day 1 is 1-4, day 2 is 5-8...), and that's how progress is saved. */
  const PER_DAY = 4;

  /* a: answer shown · alt: other answers we accept · cat/clue: clues 1 and 2 · c: [colour, share] */

  const RANK = ['', 'First guess. Show-off.', 'Bang on', 'Nicely spotted', 'Got there', 'Phew, last guess'];
  const MISS = ['Not that one', 'Nope', 'Not quite', 'Keep looking', 'Try again'];
  const EMOJI = { red: '🟥', orange: '🟧', yellow: '🟨', cream: '🟨', green: '🟩', turquoise: '🟦', blue: '🟦',
                  purple: '🟪', pink: '🟪', brown: '🟫', black: '⬛', white: '⬜', grey: '⬜', 'light grey': '⬜' };
  const ICON = {
    x: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    tick: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    copy: '<svg class="i" viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/></svg>',
    next: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- storage (per viewer; the game works without it) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  let G = store.get('hk1:g', null) || {};
  if (!Array.isArray(G.played)) G.played = [];

  /* ---------- dates ---------- */
  const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const todayNo = () => Math.max(1, Math.round((dayStart(new Date()) - FIRST) / 864e5) + 1);
  const dateOf = no => new Date(2026, 11, 1 + no);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmtLong = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const fmtShort = d => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const pick = a => a[Math.random() * a.length | 0];
  const say = t => { $('#live').textContent = t; };

  /* ---------- colours ---------- */
  function colourName(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d) {
      if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    if (l > .9) return 'white';
    if (l < .12) return 'black';
    if (s < .18) return l > .6 ? 'light grey' : 'grey';
    if ((h < 45 || h >= 345) && l < .32) return 'brown';
    if ((h >= 330 || h < 15) && l > .62) return 'pink';
    if (h < 15 || h >= 345) return 'red';
    if (h < 42) return 'orange';
    if (h < 70) return l > .82 ? 'cream' : 'yellow';
    if (h < 165) return 'green';
    if (h < 195) return 'turquoise';
    if (h < 255) return 'blue';
    if (h < 290) return 'purple';
    return 'pink';
  }
  const stripes = c => c.map(([hex, w], k) => `<i style="background:${hex};--w:${w};--k:${k}"></i>`).join('');

  /* ---------- answers ---------- */
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/^\s*the\s+/, '').replace(/[^a-z0-9]+/g, '');

  function lev(a, b) {
    if (a === b) return 0;
    if (Math.abs(a.length - b.length) > 3) return 9;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = row;
    }
    return prev[b.length];
  }
  const tol = n => n >= 9 ? 2 : n >= 5 ? 1 : 0;

  /* 'yes' = right (allowing a typo or two on longer names), 'close' = one more slip than that, 'no' */
  function judge(guess, pz) {
    const g = norm(guess);
    let close = false;
    for (const k of [pz.a, ...pz.alt].map(norm)) {
      if (g === k) return 'yes';
      const d = lev(g, k);
      if (d <= tol(k.length)) return 'yes';
      if (k.length >= 5 && d === tol(k.length) + 1) close = true;
    }
    return close ? 'close' : 'no';
  }

  /* letter boxes for clues 3 and 4; punctuation and & stay visible */
  function letterInfo(ans) {
    const words = ans.split(' ');
    const lens = words.map(w => w.split('-').map(p => p.replace(/[^a-z0-9]/gi, '').length).filter(Boolean).join('-')).filter(Boolean);
    return { words, enumText: `(${lens.join(', ')})`, count: words.filter(w => /[a-z0-9]/i.test(w)).length };
  }
  function lettersHTML(ans, showFirst) {
    const { words, enumText } = letterInfo(ans);
    const html = words.map(w => {
      let first = true;
      return '<span class="word">' + [...w].map(ch => {
        if (!/[a-z0-9]/i.test(ch)) return `<b class="p">${esc(ch)}</b>`;
        const show = showFirst && first;
        first = false;
        return show ? `<b class="f">${esc(ch)}</b>` : '<b></b>';
      }).join('') + '</span>';
    }).join('');
    return `<div class="letters">${html}${showFirst ? '' : `<span class="enum">${enumText}</span>`}</div>`;
  }
  function lettersLabel(ans, showFirst) {
    const { words, enumText } = letterInfo(ans);
    if (!showFirst) return `Letter count ${enumText.replace(/[()]/g, '')}`;
    const firsts = words.map(w => (w.match(/[a-z0-9]/i) || [''])[0].toUpperCase()).filter(Boolean);
    return `Starts with ${firsts.join(', ')}`;
  }

  /* ---------- puzzle state ---------- */
  let cur = null, st = null, fresh = { tried: -1, clue: -1 };

  const dayOfPuzzle = no => Math.ceil(no / PER_DAY);
  const firstOf = day => (day - 1) * PER_DAY + 1;
  const lastUnlocked = () => todayNo() * PER_DAY;
  const dayPuzzles = day => Array.from({ length: PER_DAY }, (_, k) => firstOf(day) + k);
  const puzzleOf = no => ({ ...PUZZLES[(no - 1) % PUZZLES.length], no, day: dayOfPuzzle(no), k: no - firstOf(dayOfPuzzle(no)) + 1, date: dateOf(dayOfPuzzle(no)) });
  function loadState(no) {
    const s = store.get('hk1:p' + no, null) || {};
    const g = Array.isArray(s.g) ? s.g.filter(x => x && typeof x === 'object').slice(0, MAX) : [];
    return { g, done: !!s.done, won: !!s.won };
  }
  const save = () => store.set('hk1:p' + cur.no, st);
  const misses = s => s.g.filter(x => !x.ok).length;
  /* The first of a day's four that isn't finished (or the first, once all are). */
  const firstOpenOf = day => dayPuzzles(day).find(n => !loadState(n).done) ?? firstOf(day);

  function openPuzzle(no, draft) {
    cur = puzzleOf(no);
    st = loadState(no);
    fresh = { tried: -1, clue: -1 };
    const tn = todayNo();
    $('#pz-label').innerHTML = `Day ${cur.day} · ${cur.k} of ${PER_DAY} · <span class="d-long">${fmtLong(cur.date)}</span><span class="d-short">${fmtShort(cur.date)}</span>`;
    $('#btn-today').hidden = cur.day === tn;
    renderSwatch();
    renderPlay();
    renderGrid();
    renderStreak();
    $('#guess').value = typeof draft === 'string' ? draft : '';
    try {
      const want = location.pathname + (cur.day === tn ? '' : '?puzzle=' + no);
      if (location.pathname + location.search !== want) history.replaceState(null, '', want);
    } catch { /* framed pages may refuse */ }
  }

  /* ---------- rendering ---------- */
  function renderSwatch() {
    const total = cur.c.reduce((t, [, w]) => t + w, 0);
    const sw = $('#swatch');
    sw.innerHTML = stripes(cur.c);
    sw.setAttribute('aria-label', `${cur.c.length} colours: ` +
      cur.c.map(([hex, w]) => `${colourName(hex)}, about ${Math.round(w / total * 100)} percent`).join('; '));
    $('#hexes').innerHTML = cur.c.map(([hex]) => `<li class="hex"><i style="background:${hex}"></i>${hex}</li>`).join('');
  }

  function cluesData() {
    const one = letterInfo(cur.a).count < 2;
    return [
      { k: 'Category', v: esc(cur.cat) },
      { k: 'Hint', v: esc(cur.clue) },
      { k: 'Letters', v: lettersHTML(cur.a, false), label: lettersLabel(cur.a, false) },
      { k: one ? 'First letter' : 'First letters', v: lettersHTML(cur.a, true), label: lettersLabel(cur.a, true) },
    ];
  }

  function renderPlay() {
    const m = misses(st);
    // guesses
    $('#ask').hidden = st.done;
    $('#pips').innerHTML = Array.from({ length: MAX }, (_, i) => {
      const x = st.g[i];
      return `<span class="pip ${x ? (x.ok ? 'ok' : 'x') : ''}">${x ? (x.ok ? ICON.tick : ICON.x) : ''}</span>`;
    }).join('');
    const left = MAX - st.g.length;
    $('#left-text').textContent = `${left} guess${left === 1 ? '' : 'es'} left`;
    $('#btn-skip').textContent = left === 1 ? 'Give up' : 'Skip to next clue';
    $('#tried').innerHTML = st.g.map((x, i) => x.ok ? '' :
      `<li class="${x.t ? '' : 'skip'} ${i === fresh.tried ? 'new' : ''}">${x.t ? ICON.x + esc(x.t) : 'Skipped'}</li>`).join('');

    // clues
    const data = cluesData();
    $('#clues').innerHTML = data.map((c, i) => {
      const open = st.done || m > i;
      const lock = `Unlocks after ${i + 1} wrong guess${i ? 'es' : ''}`;
      return `<li class="clue ${open ? '' : 'locked'} ${i === fresh.clue ? 'new' : ''}">
        <span class="n">${i + 1}</span><span class="k">${c.k}</span>
        <div class="v"${open && c.label ? ` aria-label="${esc(c.label)}"` : ''}>${open ? c.v : lock}</div></li>`;
    }).join('');
    $('#clues-sub').textContent = st.done ? 'All clues shown' : 'One unlocks with each wrong guess';

    // result
    const res = $('#result');
    res.hidden = !st.done;
    res.innerHTML = st.done ? resultHTML() : '';
    if (st.done) wireResult();
  }

  function stats() {
    let played = 0, won = 0;
    const dist = [0, 0, 0, 0, 0, 0];   // index 1–5 = solved on that guess, 0 = missed
    for (let no = 1; no <= lastUnlocked(); no++) {
      const s = no === cur.no ? st : loadState(no);
      if (!s.done) continue;
      played++;
      if (s.won) { won++; dist[Math.min(MAX, s.g.length)]++; } else dist[0]++;
    }
    return { played, won, dist };
  }

  function shareText() {
    const n = st.won ? st.g.length : 'X';
    const pal = cur.c.map(([hex]) => EMOJI[colourName(hex)] || '⬜').join('');
    const marks = st.g.map(x => x.ok ? '✅' : '❌').join('');
    return `Hue Knew · Day ${cur.day} #${cur.k} · ${n}/${MAX}\n${pal}\n${marks}`;
  }

  /* The next unfinished puzzle of the same day, or 0 once all four are done. */
  function nextOpen() {
    const day = dayPuzzles(cur.day);
    const at = day.indexOf(cur.no);
    for (let k = 1; k < PER_DAY; k++) {
      const no = day[(at + k) % PER_DAY];
      if (!loadState(no).done) return no;
    }
    return 0;
  }

  function resultHTML() {
    const n = st.g.length;
    const s = stats();
    const max = Math.max(1, ...s.dist);
    const rows = [1, 2, 3, 4, 5, 0].map(k => {
      const me = st.won ? k === n : k === 0;
      return `<div class="dist-row ${me ? 'me' : ''}"><span>${k || 'X'}</span><span class="dist-bar" style="--p:${(s.dist[k] / max * 100).toFixed(1)}%">${s.dist[k]}</span></div>`;
    }).join('');
    const next = nextOpen();
    return `
      <div class="res-head">
        ${st.won ? `<span class="badge"><img src="${ART}tato-complete.png" alt=""></span>`
                 : `<span class="badge lost">${ICON.x}</span>`}
        <div>
          <h3 id="res-title">${st.won ? RANK[n] : 'Colour us surprised'}</h3>
          <p>${st.won ? `Solved on guess ${n} of ${MAX}` : `Out of guesses on puzzle ${cur.k} of ${PER_DAY}`}</p>
        </div>
      </div>
      <div class="answer">
        <span class="k">${st.won ? 'You got it' : 'It was'}</span>
        <strong>${esc(cur.a)}</strong>
        <p>${esc(cur.fact)}</p>
      </div>
      <div class="stats">
        <div class="stat"><b>${s.played}</b><span>Played</span></div>
        <div class="stat"><b>${s.played ? Math.round(s.won / s.played * 100) : 0}%</b><span>Solved</span></div>
        <div class="stat"><b>${streak()}</b><span>Day streak</span></div>
      </div>
      <div class="dist" aria-label="Solved on each guess">${rows}</div>
      <label class="sr" for="share-text">Your result to share</label>
      <textarea class="share-text" id="share-text" readonly rows="3">${esc(shareText())}</textarea>
      <div class="row-btns">
        <button class="big-btn" id="btn-copy" type="button">${ICON.copy}Copy result</button>
        <button class="big-btn hot" id="btn-next" type="button" data-no="${next}">${next ? `${ICON.next}Next puzzle` : `All ${PER_DAY} done`}</button>
      </div>`;
  }

  function wireResult() {
    $('#btn-copy').addEventListener('click', () => {
      const text = shareText();
      const fallback = () => {
        const ta = $('#share-text');
        ta.focus(); ta.select();
        toast('Selected. Copy it from the box', '', 1900);
      };
      try {
        navigator.clipboard.writeText(text).then(() => toast('Copied. Paste it anywhere', 'good'), fallback);
      } catch { fallback(); }
    });
    $('#btn-next').addEventListener('click', e => {
      const no = +e.currentTarget.dataset.no;
      if (no) { openPuzzle(no); scrollTop(); } else $('#all').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* The open day's four puzzles: only what's out that day. */
  function renderGrid() {
    const tn = todayNo();
    $('#all-title').textContent = cur.day === tn ? `Today's ${PER_DAY}` : `Day ${cur.day} · ${fmtShort(cur.date)}`;
    $('#grid').innerHTML = dayPuzzles(cur.day).map((no) => {
      const p = puzzleOf(no), s = no === cur.no ? st : loadState(no);
      const status = s.done
        ? (s.won ? `<span class="ts won" aria-label="solved in ${s.g.length}">${s.g.length}/${MAX}</span>` : '<span class="ts lost" aria-label="missed">X</span>')
        : s.g.length ? '<span class="ts go-on" aria-label="in progress">…</span>' : '';
      const name = s.done ? `<span class="ta">${esc(p.a)}</span>` : '';
      return `<button type="button" class="tile ${no === cur.no ? 'open' : ''}" data-no="${no}"
        aria-label="Puzzle ${p.k} of ${PER_DAY}, ${fmtLong(p.date)}">
        <span class="mini" aria-hidden="true">${stripes(p.c)}</span>
        <span class="t-top"><span class="tn">#${p.k}</span>${status}</span>${name}</button>`;
    }).join('');
  }

  function streak() {
    const set = new Set(G.played);
    const d = dayStart(new Date());
    if (!set.has(iso(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (set.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  const renderStreak = () => { $('#streak-n').textContent = streak(); };

  /* ---------- playing ---------- */
  function bump() {
    const f = $('#ask-form');
    f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
  }

  function guess(text) {
    if (!cur || st.done) return;
    const t = text.trim().replace(/\s+/g, ' ');
    if (!norm(t)) { bump(); return; }
    if (st.g.some(x => x.t && norm(x.t) === norm(t))) { toast('Already tried that', 'err'); bump(); return; }
    const verdict = judge(t, cur);
    if (verdict === 'close') { toast('So close. Check the spelling', ''); say('Very close. Check the spelling.'); bump(); return; }
    $('#guess').value = '';
    if (verdict === 'yes') {
      st.g.push({ t, ok: true });
      st.done = st.won = true;
      finish();
    } else miss(t);
  }

  function miss(t) {
    st.g.push({ t: t || null, ok: false });
    const m = misses(st);
    if (m >= MAX) { st.done = true; finish(); return; }
    save();
    fresh = { tried: st.g.length - 1, clue: m - 1 };
    renderPlay();
    renderGrid();
    const c = cluesData()[m - 1];
    toast(t ? pick(MISS) : 'Skipped', 'err', 1200);
    say(`${t ? 'Wrong' : 'Skipped'}. Clue ${m} unlocked: ${c.label || c.v}. ${MAX - st.g.length} guesses left.`);
    if (!t) bump();
  }

  function finish() {
    save();
    // A day counts for the streak once all four of today's puzzles are finished.
    if (cur.day === todayNo() && dayPuzzles(cur.day).every(n => (n === cur.no ? st : loadState(n)).done)) {
      const d = iso(new Date());
      if (!G.played.includes(d)) { G.played.push(d); G.played = G.played.slice(-400); store.set('hk1:g', G); }
    }
    fresh = { tried: -1, clue: -1 };
    renderPlay();
    renderGrid();
    renderStreak();
    say(st.won ? `Correct! It's ${cur.a}.` : `Out of guesses. It was ${cur.a}.`);
    if (st.won) {
      toast(RANK[st.g.length], 'good', 1600);
      confetti(cur.c.map(([hex]) => hex));
    }
    const res = $('#result');
    res.focus({ preventScroll: true });
    if (res.getBoundingClientRect().top < 0 || res.getBoundingClientRect().top > innerHeight * .6) {
      res.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }

  let toastTimer = 0;
  function toast(msg, kind = '', ms = 1500) {
    const t = $('#toast');
    clearTimeout(toastTimer);
    t.textContent = msg;
    t.className = 'toast ' + kind;
    t.style.setProperty('--ms', ms + 'ms');
    void t.offsetWidth;
    t.classList.add('show');
    toastTimer = setTimeout(() => t.classList.remove('show'), ms + 50);
  }

  const scrollTop = () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

  /* ---------- confetti in the puzzle's own colours ---------- */
  function confetti(colours) {
    if (reduce) return;
    const cv = $('#fx'), ctx = cv.getContext('2d');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sw = $('#swatch').getBoundingClientRect();
    const ox = sw.left + sw.width / 2, oy = Math.max(40, sw.top + sw.height / 2);
    const bits = Array.from({ length: 150 }, () => {
      const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
      return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 5, w: 6 + Math.random() * 8, h: 4 + Math.random() * 6,
               r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: colours[Math.random() * colours.length | 0] };
    });
    const t0 = performance.now();
    (function frame(now) {
      const life = (now - t0) / 2200;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      if (life >= 1) return;
      ctx.globalAlpha = life > .7 ? (1 - life) / .3 : 1;
      for (const b of bits) {
        b.vy += .28; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.fillStyle = b.c; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.lineWidth = 1.5; ctx.strokeStyle = '#130C0E'; ctx.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
        ctx.restore();
      }
      requestAnimationFrame(frame);
    })(t0);
  }

  /* ---------- help sheet ---------- */
  let lastFocus = null;
  function openHelp() {
    lastFocus = document.activeElement;
    $('#sheet-wrap').hidden = false;
    $('#sheet-x').focus();
  }
  function closeHelp() {
    $('#sheet-wrap').hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- wiring ---------- */
  $('#ask-form').addEventListener('submit', e => { e.preventDefault(); guess($('#guess').value); $('#guess').focus(); });
  $('#btn-skip').addEventListener('click', () => { if (!st.done) miss(null); });
  $('#grid').addEventListener('click', e => {
    const b = e.target.closest('.tile');
    if (!b) return;
    const no = +b.dataset.no;
    if (no < 1 || no > lastUnlocked()) return;
    openPuzzle(no);
    scrollTop();
  });
  $('#btn-today').addEventListener('click', () => openPuzzle(firstOpenOf(todayNo())));
  $('#btn-all').addEventListener('click', () => $('#all').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }));
  $('#btn-help').addEventListener('click', openHelp);
  $('#sheet-x').addEventListener('click', closeHelp);
  $('#sheet-wrap').addEventListener('click', e => { if (e.target.id === 'sheet-wrap') closeHelp(); });
  listen(document, 'keydown', e => { if (e.key === 'Escape' && !$('#sheet-wrap').hidden) closeHelp(); });

  /* ?puzzle=N opens that puzzle, ?day=D the first unfinished one of that day. */
  function fromSearch() {
    const q = new URLSearchParams(location.search);
    const no = +(q.get('puzzle') || 0);
    if (no >= 1 && no <= lastUnlocked()) return no;
    const day = +(q.get('day') || 0);
    return day >= 1 && day <= todayNo() ? firstOpenOf(day) : 0;
  }
  openPuzzle(fromSearch() || firstOpenOf(todayNo()));

  return () => {
    undo.forEach(f => f());
    clearTimeout(toastTimer);
  };
}
