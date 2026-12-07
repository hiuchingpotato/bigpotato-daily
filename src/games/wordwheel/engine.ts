// @ts-nocheck
/*
 * Word Wheel's game logic, as written for the Word Wheel artifact (plain DOM, no React),
 * mounted into the game's root element. Changes from the artifact: queries are scoped
 * to the root, assets come from public/wordwheel/, past puzzles are ?puzzle=N instead
 * of #puzzle-N, the artifact viewer hooks are gone, and everything it starts (key and
 * resize listeners, timers, the confetti loop) is stopped by the returned cleanup.
 */

/** Start the game in `root` (already holding the markup). Returns a function that stops it. */
export function mountWordWheel(root, ART) {
  'use strict';
  let closed = false;
  const undo = [];
  const timers = [];
  const listen = (target, type, fn) => { target.addEventListener(type, fn); undo.push(() => target.removeEventListener(type, fn)); };


  const $ = (s, el = root) => el.querySelector(s);
  const FIRST = new Date(2026, 10, 1);            // puzzle no. 1 = 1 Nov 2026
  const RANKS = [[0, 'Seed potato'], [.1, 'New potato'], [.25, 'Jacket potato'], [.45, 'Hot potato'],
                 [.65, 'Mash master'], [.85, 'Big potato'], [1, 'Top spud']];
  const POS = { n: 'noun', v: 'verb', a: 'adjective', r: 'adverb', pron: 'pronoun', prep: 'preposition', det: 'determiner',
                conj: 'conjunction', excl: 'exclamation', adv: 'adverb', adj: 'adjective', noun: 'noun', verb: 'verb' };
  const FORM = { 'past tense of': 'Past tense of', '-ing form of': '-ing form of', 'more': 'Comparative of',
                 'most': 'Superlative of', 'plural of': 'Plural of', 'form of': 'A form of' };
  const RARITY = ['Everyday word', 'Less common', 'Obscure word'];
  const PRAISE = {
    4: ['Good', 'Nice', 'Tidy', 'Yes!'],
    5: ['Nice one', 'Lovely', 'Sweet', 'Spot on'],
    6: ['Great', 'Smashing', 'Cracking', 'Ooh, good'],
    7: ['Superb', 'Top drawer', 'Mega'],
    8: ['Brilliant', 'Phenomenal', 'Huge word'],
  };
  const RARE = ['Ooh, obscure!', 'Proper word nerd', 'Where did you dig that up?', 'Dictionary diver!', 'Very fancy', 'Look at you!'];
  const BONUS = ['Bonus word!', 'Deep cut!', 'Real word, bonus!'];
  const ICON = {
    tick: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    star: '<svg class="i" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>',
    gem: '<svg class="i" viewBox="0 0 24 24"><path d="M6.5 3.5h11l4 5.5L12 20.5 2.5 9z"/><path d="M2.5 9h19M12 20.5 8.5 9l3.5-5.5L15.5 9z"/></svg>',
    soundOn: '<path d="M11 5 6.5 9H3v6h3.5L11 19V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9.5 9.5 0 0 1 0 13"/>',
    soundOff: '<path d="M11 5 6.5 9H3v6h3.5L11 19V5z"/><path d="m22 9.5-5 5m0-5 5 5"/>',
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let PUZZLES = null, DICT = null;
  let P = null, S = null;          // open puzzle, its saved progress
  let G = { played: [], sound: false };
  let tiles = [], order = [], current = [];
  let targets = new Set(), bonusSet = new Set(), byLetter = {};
  let clue = null;                 // { word, level }
  let madTimer = 0, completePending = false;

  /* ---------- storage (per-viewer; the game still works without it) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
  };
  const save = () => store.set('ww1:p' + P.no, S);
  const saveG = () => store.set('ww1:g', G);

  /* ---------- dates ---------- */
  const dayStart = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const todayNo = () => Math.round((dayStart(new Date()) - FIRST) / 864e5) + 1;
  const dateOf = no => new Date(2026, 10, no);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmtDate = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const pick = a => a[Math.random() * a.length | 0];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const rarity = w => (DICT && DICT[w] ? DICT[w].r : 0);
  const isFoundOrRev = w => S.found.includes(w) || S.revealed.includes(w);
  const say = t => { $('#live').textContent = t; };

  /* ---------- puzzle setup ---------- */
  function puzzle(no) {
    const base = PUZZLES[(no - 1) % PUZZLES.length];
    return { ...base, no, date: dateOf(no) };
  }

  function loadState(no) {
    const s = store.get('ww1:p' + no, null) || {};
    return { found: s.found || [], revealed: s.revealed || [], bonus: s.bonus || [], clues: s.clues || 0,
             hints: s.hints || 0, done: !!s.done, order: s.order || null, seenDone: !!s.seenDone };
  }

  function openPuzzle(no) {
    P = puzzle(no);
    S = loadState(no);
    targets = new Set(P.words);
    bonusSet = new Set(P.bonus);
    S.found = S.found.filter(w => targets.has(w));
    S.revealed = S.revealed.filter(w => targets.has(w) && !S.found.includes(w));
    S.bonus = S.bonus.filter(w => bonusSet.has(w));
    byLetter = {};
    for (const w of P.words) (byLetter[w[0]] = byLetter[w[0]] || []).push(w);
    clue = null;
    current = [];
    buildWheel();
    const tn = todayNo();
    $('#pz-label').innerHTML = `No. ${no} · <span class="d-long">${fmtDate(P.date)}</span><span class="d-short">${P.date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span>`;
    $('#btn-today').hidden = no === tn;
    $('#pips').innerHTML = RANKS.slice(1, -1).map(([t]) => `<i class="pip" style="left:${t * 100}%"></i>`).join('');
    renderAll();
    renderEntry();
    renderClue();
    try {
      const want = location.pathname + (no === tn ? '' : '?puzzle=' + no);
      if (location.pathname + location.search !== want) history.replaceState(null, '', want);
    } catch { /* framed pages may refuse */ }
  }

  function buildWheel() {
    const wheel = $('#wheel');
    wheel.innerHTML = '<svg class="trail" aria-hidden="true"></svg>';
    const letters = [P.centre, ...P.outer];
    tiles = letters.map((ch, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile' + (i === 0 ? ' centre' : '');
      b.innerHTML = `<span>${ch}</span><span class="badge" aria-hidden="true">${ICON.tick}</span>`;
      b.addEventListener('click', e => { if (swallowClick) { swallowClick = false; return; } tapTile(i); if (e.detail) b.blur(); });
      wheel.appendChild(b);
      return { ch, el: b };
    });
    const ok = Array.isArray(S.order) && S.order.length === 8 && [...S.order].sort().join() === '1,2,3,4,5,6,7,8';
    order = ok ? S.order.slice() : [1, 2, 3, 4, 5, 6, 7, 8];
    placeTiles();
  }

  function placeTiles() {
    order.forEach((ti, pos) => {
      const a = pos / 8 * Math.PI * 2 - Math.PI / 2;
      tiles[ti].el.style.setProperty('--dx', (Math.cos(a) * 36.5).toFixed(2) + '%');
      tiles[ti].el.style.setProperty('--dy', (Math.sin(a) * 36.5).toFixed(2) + '%');
    });
  }

  /* ---------- typing ---------- */
  function tapTile(i) {
    if (!P || !$('#mad').hidden) return;
    const at = current.indexOf(i);
    if (at >= 0) {
      if (at === current.length - 1) { current.pop(); sfx('tap'); renderEntry(); }
      return;
    }
    if (current.length >= 9) return;
    current.push(i);
    sfx('tap');
    renderEntry();
  }

  /* ---------- swiping across the tiles ----------
     Press a tile and slide through others to spell a word; lifting your finger enters it.
     Sliding back onto the previous tile takes the last letter off. A plain tap still
     works as before, since nothing happens until the finger reaches a second tile. */
  let drag = null, swallowClick = false;

  function tileAt(x, y) {
    for (let i = 0; i < tiles.length; i++) {
      const r = tiles[i].el.getBoundingClientRect();
      // A little inside the circle, so cutting a corner past a tile doesn't pick it up.
      if (Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < r.width * 0.4) return i;
    }
    return -1;
  }

  function drawTrail(x, y) {
    const svg = $('#wheel .trail');
    if (!svg) return;
    if (!drag || !drag.moved) { svg.innerHTML = ''; return; }
    const box = $('#wheel').getBoundingClientRect();
    const pts = current.map(i => {
      const r = tiles[i].el.getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    });
    if (x != null) pts.push([x - box.left, y - box.top]);
    svg.setAttribute('viewBox', `0 0 ${box.width.toFixed(1)} ${box.height.toFixed(1)}`);
    svg.innerHTML = `<polyline points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/>`;
  }

  function dragStart(e) {
    swallowClick = false;
    if (!P || !$('#mad').hidden || e.button > 0) return;
    const i = tileAt(e.clientX, e.clientY);
    if (i >= 0) drag = { id: e.pointerId, start: i, moved: false };
  }

  function dragMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const i = tileAt(e.clientX, e.clientY);
    if (!drag.moved) {
      if (i < 0 || i === drag.start) return;
      // Reached a second tile: this is a swipe, and it spells a fresh word.
      drag.moved = true;
      current = [drag.start];
    }
    if (i >= 0) {
      const at = current.indexOf(i);
      if (at < 0 && current.length < 9) { current.push(i); sfx('tap'); renderEntry(); }
      else if (at >= 0 && at === current.length - 2) { current.pop(); sfx('tap'); renderEntry(); }
    }
    drawTrail(e.clientX, e.clientY);
  }

  function dragEnd(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const moved = drag.moved;
    drag = null;
    drawTrail();
    if (!moved || e.type === 'pointercancel') return;
    // The tile the swipe started on gets a click when the finger lifts; don't count it as a tap.
    swallowClick = true;
    setTimeout(() => { swallowClick = false; }, 400);
    submit();
  }

  function typeLetter(ch) {
    const i = tiles.findIndex((t, k) => t.ch === ch && !current.includes(k));
    if (i < 0) { bump(); return; }
    tapTile(i);
  }

  function del() { if (current.length) { current.pop(); renderEntry(); } }

  function bump() {
    const s = $('#slate');
    s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake');
  }

  function shuffle() {
    if (!P) return;
    const before = order.join();
    for (let n = 0; n < 5 && order.join() === before; n++) {
      for (let i = order.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    }
    S.order = order.slice();
    save();
    placeTiles();
    sfx('tap');
  }

  function renderEntry() {
    const slate = $('#slate');
    if (!P) return;
    if (!current.length) {
      slate.innerHTML = S.done
        ? `<span class="hint">Puzzle complete. Try an older one from the calendar.</span>`
        : `<span class="hint">Make words of 4 or more letters.<br>Every word uses the middle <b>${P.centre.toUpperCase()}</b>.</span>`;
    } else {
      slate.innerHTML = current.map(i => `<span class="${i === 0 ? 'c' : ''}">${tiles[i].ch}</span>`).join('') + '<span class="caret"></span>';
    }
    tiles.forEach((t, i) => {
      const used = current.includes(i);
      t.el.classList.toggle('used', used);
      t.el.setAttribute('aria-pressed', used ? 'true' : 'false');
    });
  }

  /* ---------- checking a word ---------- */
  function submit() {
    if (!P || !current.length) return;
    const w = current.map(i => tiles[i].ch).join('');
    if (w.length < 4) return fail('At least 4 letters');
    if (!w.includes(P.centre)) return fail(`Use the middle ${P.centre.toUpperCase()}`);
    if (S.found.includes(w) || S.bonus.includes(w)) return fail('Already found', w);
    if (S.revealed.includes(w)) return fail('Already revealed', w);
    if (targets.has(w)) return acceptTarget(w);
    if (bonusSet.has(w)) return acceptBonus(w);
    fail('Not in our word list');
  }

  function fail(msg, word) {
    toast(msg, 'err', 1300, true);
    say(msg);
    sfx('err');
    bump();
    if (word) {
      const chip = root.querySelector(`.chip[data-w="${word}"]`);
      if (chip) { chip.classList.remove('flash'); void chip.offsetWidth; chip.classList.add('flash'); }
    }
    const was = current.join();
    setTimeout(() => { if (current.join() === was) { current = []; renderEntry(); } }, 380);
  }

  function groupComplete(L) {
    const ws = byLetter[L] || [];
    return ws.length > 0 && ws.every(isFoundOrRev);
  }

  function rankIndex() {
    const f = S.found.length / P.words.length;
    let r = 0;
    RANKS.forEach(([t], i) => { if (f >= t - 1e-9) r = i; });
    return r;
  }

  function slatePoint() {
    const r = $('#slate').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function acceptTarget(w) {
    const rankBefore = rankIndex();
    const L = w[0];
    const groupWasDone = groupComplete(L);
    S.found.push(w);
    if (clue && clue.word === w) clue = null;
    markPlayed();
    const wasDone = S.done;
    checkDone();
    save();
    current = [];
    const pt = slatePoint();
    renderAll(w);
    renderEntry();
    renderClue();
    const s = $('#slate'); s.classList.remove('good'); void s.offsetWidth; s.classList.add('good');

    const r = rarity(w);
    const nine = P.nine.includes(w);
    if (nine) {
      madMode(w);
    } else if (r === 2) {
      toast(pick(RARE), 'rare', 1900);
      fx.burst(pt, 'rare');
      sfx('rare');
      wobble();
    } else {
      toast(pick(PRAISE[Math.min(8, w.length)]), '', 1300);
      fx.burst(pt, w.length >= 7 ? 'big' : r === 1 ? 'mid' : 'small');
      sfx('good');
    }
    say(`${w} found. ${S.found.length} of ${P.words.length}.`);

    if (!groupWasDone && groupComplete(L)) {
      toast(`Every ${L.toUpperCase()} word found`, 'done', 1700);
      tiles.forEach(t => {
        if (t.ch === L) { t.el.classList.remove('pop'); void t.el.offsetWidth; t.el.classList.add('pop'); }
      });
      setTimeout(() => sfx('letter'), 500);
    }
    const rankAfter = rankIndex();
    if (rankAfter > rankBefore && rankAfter < RANKS.length - 1) toast(`You're a ${RANKS[rankAfter][1]} now`, 'rank', 1800);
    if (S.done && !wasDone) {
      if (nine) completePending = true;
      else setTimeout(() => celebrateDone(), 1400);
    }
  }

  function acceptBonus(w) {
    S.bonus.push(w);
    save();
    current = [];
    const pt = slatePoint();
    renderBonus(w);
    renderEntry();
    toast(pick(BONUS), 'bonus', 1600);
    fx.burst(pt, 'bonus');
    sfx('bonus');
    say(`${w} is a bonus word.`);
  }

  function checkDone() {
    if (S.found.length + S.revealed.length >= P.words.length) S.done = true;
  }

  function markPlayed() {
    if (P.no !== todayNo()) return;
    const d = iso(new Date());
    if (!G.played.includes(d)) { G.played.push(d); G.played = G.played.slice(-500); saveG(); renderStreak(); }
  }

  function streak() {
    const set = new Set(G.played);
    const d = dayStart(new Date());
    if (!set.has(iso(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (set.has(iso(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* ---------- rendering ---------- */
  function renderAll(newWord) {
    renderProgress();
    renderGroups(newWord);
    renderBonus();
    renderWheelBadges();
    renderStreak();
    const busy = S.done;
    $('#btn-clue').disabled = busy;
    $('#btn-reveal').disabled = busy;
  }

  function renderProgress() {
    const n = S.found.length, tot = P.words.length, rv = S.revealed.length;
    $('#found-n').textContent = n;
    $('#total-n').textContent = tot;
    $('#bar-fill').style.width = (n / tot * 100) + '%';
    $('#bar-rev').style.left = (n / tot * 100) + '%';
    $('#bar-rev').style.width = (rv / tot * 100) + '%';
    const bar = $('#bar');
    bar.setAttribute('aria-valuemax', tot);
    bar.setAttribute('aria-valuenow', n);
    const ri = rankIndex();
    $('#rank').textContent = RANKS[ri][1];
    let next;
    if (S.done) next = n === tot ? 'Every word found' : `Done: ${n} found, ${rv} revealed`;
    else if (ri < RANKS.length - 1) {
      const need = Math.max(1, Math.ceil(RANKS[ri + 1][0] * tot - 1e-9) - n);
      next = `${need} more for ${RANKS[ri + 1][1]}`;
    } else next = 'Every word found';
    $('#next-rank').textContent = next;
    $('#btn-results').hidden = !S.done;
  }

  function chipHTML(w, newWord) {
    const rev = S.revealed.includes(w);
    const nine = P.nine.includes(w);
    const r = rarity(w);
    const cls = ['chip', rev ? 'rev' : nine ? 'nine' : r === 2 ? 'rare' : '', w === newWord ? 'new' : ''].join(' ');
    const icon = rev ? '' : nine ? ICON.star : r === 2 ? ICON.gem : '';
    const label = `${w}${nine ? ', nine-letter word' : r === 2 && !rev ? ', obscure word' : ''}${rev ? ', revealed' : ''}. Show meaning`;
    return `<button type="button" class="${cls}" data-w="${w}" aria-label="${label}">${w}${icon}</button>`;
  }

  function renderGroups(newWord) {
    const letters = [...new Set([P.centre, ...P.outer])].sort();
    $('#groups').innerHTML = letters.map(L => {
      const ws = byLetter[L] || [];
      const got = ws.filter(isFoundOrRev).sort();
      const done = ws.length > 0 && got.length === ws.length;
      let meta;
      if (!ws.length) meta = `No words start with ${L.toUpperCase()}`;
      else if (done) meta = `All ${ws.length} ticked off`;
      else meta = `<b>${got.length}</b> of ${ws.length}`;
      const cls = ['grp', L === P.centre ? 'centre' : '', done ? 'done' : '', ws.length ? '' : 'none'].join(' ');
      return `<div class="${cls}"><div class="gl" aria-hidden="true">${L}<span class="gtick">${ICON.tick}</span></div>` +
        `<div class="gmeta"><span class="sr">${L.toUpperCase()}: </span>${meta}</div>` +
        `<div class="chips">${got.map(w => chipHTML(w, newWord)).join('')}</div></div>`;
    }).join('');
  }

  function renderBonus(newWord) {
    const box = $('#bonus');
    box.hidden = !S.bonus.length;
    $('#bonus-chips').innerHTML = S.bonus.slice().sort()
      .map(w => `<button type="button" class="chip${w === newWord ? ' new' : ''}" data-w="${w}" aria-label="${w}, bonus word. Show meaning">${w}</button>`).join('');
  }

  function renderWheelBadges() {
    tiles.forEach((t, i) => {
      const done = groupComplete(t.ch);
      t.el.classList.toggle('done', done);
      t.el.setAttribute('aria-label', `${t.ch.toUpperCase()}${i === 0 ? ', middle letter' : ''}${done ? ', every word starting with it found' : ''}`);
    });
  }

  function renderStreak() {
    const n = streak();
    $('#streak-n').textContent = n;
    $('#streak').title = n === 1 ? '1 day in a row' : `${n} days in a row`;
  }

  /* ---------- toasts ---------- */
  const toastQ = [];
  let toastTimer = 0;
  function toast(text, kind = '', ms = 1400, now = false) {
    if (now) { toastQ.length = 0; clearTimeout(toastTimer); toastTimer = 0; }
    toastQ.push({ text, kind, ms });
    if (!toastTimer) nextToast();
  }
  function nextToast() {
    const t = toastQ.shift();
    const el = $('#toast');
    if (!t) { toastTimer = 0; return; }
    el.className = 'toast ' + t.kind;
    el.textContent = t.text;
    el.style.setProperty('--ms', t.ms + 'ms');
    void el.offsetWidth;
    el.classList.add('show');
    toastTimer = setTimeout(nextToast, toastQ.length ? t.ms * 0.62 : t.ms);
  }

  function wobble() {
    if (reduce) return;
    const w = $('#wheel');
    w.classList.remove('wiggle'); void w.offsetWidth; w.classList.add('wiggle');
  }

  /* ---------- clues ---------- */
  function stemOf(w) { return w.length > 5 ? w.slice(0, w.length - 2) : w.replace(/e$/, ''); }

  function clueText(w) {
    const e = DICT && DICT[w];
    if (!e || !e.d) return `A ${w.length}-letter word.`;
    const lem = e.l || w;
    const st = stemOf(lem);
    const pat = '\\b' + st.replace(/[^a-z]/g, '') + '\\w*';
    const has = new RegExp(pat, 'i');
    const sense = e.d.find(s => !has.test(s[2])) || e.d[0];
    let g = sense[2].replace(new RegExp(pat, 'gi'), '___');
    g = g.charAt(0).toUpperCase() + g.slice(1);
    const prefix = e.f ? (FORM[e.f] || 'A form of') + ' a word meaning: ' : '';
    return `${POS[sense[0]] ? POS[sense[0]][0].toUpperCase() + POS[sense[0]].slice(1) + '. ' : ''}${prefix}${prefix ? g.charAt(0).toLowerCase() + g.slice(1) : g}`;
  }

  function pickClueWord(avoid) {
    const left = P.words.filter(w => !isFoundOrRev(w));
    if (!left.length) return null;
    let pool = left.length > 1 ? left.filter(w => w !== avoid) : left;
    const nonNine = pool.filter(w => !P.nine.includes(w));
    if (nonNine.length) pool = nonNine;
    const best = Math.min(...pool.map(rarity));
    return pick(pool.filter(w => rarity(w) === best));
  }

  function giveClue(another) {
    if (!P || S.done) return;
    if (clue && !another) { $('#clue').hidden = false; return; }
    const w = pickClueWord(clue && clue.word);
    if (!w) return;
    clue = { word: w, level: 0 };
    S.clues++;
    save();
    renderClue();
    say('Clue: ' + clueText(w));
  }

  function renderClue() {
    const box = $('#clue');
    if (!clue || !P || isFoundOrRev(clue.word)) { box.hidden = true; $('#btn-clue').classList.remove('on'); return; }
    const w = clue.word;
    box.hidden = false;
    $('#btn-clue').classList.add('on');
    $('#clue-label').textContent = `Clue · ${w.length} letters`;
    $('#clue-text').textContent = clueText(w);
    const pat = [...w].map((c, i) => (i < clue.level ? c : '_')).join('');
    $('#clue-pattern').textContent = pat;
    $('#clue-pattern').setAttribute('aria-label', clue.level ? `Starts ${w.slice(0, clue.level).toUpperCase()}` : `${w.length} letters`);
    $('#clue-more').disabled = clue.level >= w.length - 1;
    $('#clue-other').disabled = P.words.filter(x => !isFoundOrRev(x)).length < 2;
  }

  /* ---------- revealing ---------- */
  function reveal(words) {
    let changed = false;
    for (const w of words) if (!isFoundOrRev(w)) { S.revealed.push(w); changed = true; }
    if (!changed) return;
    if (clue && words.includes(clue.word)) clue = null;
    const wasDone = S.done;
    checkDone();
    save();
    renderAll(words.length === 1 ? words[0] : null);
    renderEntry();
    renderClue();
    if (S.done && !wasDone) setTimeout(() => showComplete(), 500);
  }

  /* ---------- sheets ---------- */
  let lastFocus = null;
  function openSheet(html, title) {
    lastFocus = document.activeElement;
    $('#sheet-body').innerHTML = html;
    $('#sheet').setAttribute('aria-label', title || '');
    $('#sheet-wrap').hidden = false;
    $('#sheet').scrollTop = 0;
    $('#sheet-x').focus();
  }
  function closeSheet() {
    $('#sheet-wrap').hidden = true;
    clearInterval(countdownTimer);
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  function openDef(w) {
    const e = DICT && DICT[w];
    const isBonus = !targets.has(w);
    const tags = [];
    if (P.nine.includes(w)) tags.push('<span class="tag nine">Nine-letter word</span>');
    if (isBonus) tags.push('<span class="tag bonus">Bonus word</span>');
    else if (e) tags.push(`<span class="tag r${e.r}">${RARITY[e.r]}</span>`);
    if (S.revealed.includes(w)) tags.push('<span class="tag">Revealed</span>');
    let body;
    if (!DICT) body = '<p class="lede">The dictionary is still loading. Try again in a moment.</p>';
    else if (!e || !e.d) body = `<p class="lede">We don't have a definition for this one yet.</p>`;
    else {
      const form = e.f ? `<p class="form-of">${esc(FORM[e.f] || 'A form of')} <b>${esc(e.l)}</b></p>` : '';
      body = form + '<ol class="senses">' + e.d.map(([pos, lem, g, ex]) =>
        `<li><span class="pos">${esc(POS[pos] || pos)}${lem !== w && !e.f ? ' · ' + esc(lem) : ''}</span><span>${esc(g)}${ex ? `<q>${esc(ex)}</q>` : ''}</span></li>`).join('') + '</ol>';
    }
    openSheet(`<h2 id="sheet-title">${esc(w)}</h2><div>${tags.join('')}</div>${body}
      <a class="out-link" href="https://en.wiktionary.org/wiki/${encodeURIComponent(w)}" target="_blank" rel="noopener">More on Wiktionary ↗</a>`, w);
  }

  function openReveal() {
    if (!P || S.done) return;
    const left = P.words.filter(w => !isFoundOrRev(w));
    const nineLeft = P.nine.filter(w => !isFoundOrRev(w));
    openSheet(`<h2 id="sheet-title">Reveal</h2>
      <p class="lede">Stuck? Revealed words get ticked off, but they don't count towards your rank.</p>
      <div class="stack">
        <button class="big-btn" type="button" id="rv-one">Reveal one word</button>
        <button class="big-btn plain" type="button" id="rv-nine" ${nineLeft.length ? '' : 'disabled'}>${nineLeft.length ? 'Reveal the nine-letter word' : 'Nine-letter word found'}</button>
        <button class="big-btn plain" type="button" id="rv-all">Reveal all ${left.length} words left</button>
        <div class="confirm" id="rv-confirm" hidden>
          <p>This ends today's puzzle. Reveal all ${left.length} words?</p>
          <div class="clue-actions"><button class="pill" type="button" id="rv-yes">Yes, reveal all</button><button class="pill ghost" type="button" id="rv-no">Keep playing</button></div>
        </div>
      </div>`, 'Reveal');
    $('#rv-one').onclick = () => {
      const w = (clue && !isFoundOrRev(clue.word)) ? clue.word : pickClueWord();
      closeSheet(); if (w) { reveal([w]); toast('Revealed ' + w, 'rank', 1500); }
    };
    $('#rv-nine').onclick = () => { closeSheet(); reveal(nineLeft); toast('Revealed ' + nineLeft[0], 'rank', 1600); };
    $('#rv-all').onclick = () => { $('#rv-confirm').hidden = false; $('#rv-yes').focus(); };
    $('#rv-no').onclick = () => { $('#rv-confirm').hidden = true; };
    $('#rv-yes').onclick = () => { closeSheet(); reveal(left); };
  }

  function shareText() {
    const tot = P.words.length, n = S.found.length;
    const rare = S.found.filter(w => rarity(w) === 2).length;
    const nine = P.nine.some(w => S.found.includes(w));
    const blocks = Math.round(n / tot * 10);
    return `Word Wheel No. ${P.no}\n${RANKS[rankIndex()][1]} · ${n}/${tot} words\n` +
      '🟪'.repeat(blocks) + '⬜'.repeat(10 - blocks) + '\n' +
      `${nine ? 'Nine-letter word ✅' : 'Nine-letter word ❌'}${rare ? ` · ${rare} obscure` : ''}${S.bonus.length ? ` · ${S.bonus.length} bonus` : ''}`;
  }

  let countdownTimer = 0;
  function showComplete() {
    if (!P) return;
    S.seenDone = true; save();
    const tot = P.words.length, n = S.found.length;
    const all = n === tot;
    const rare = S.found.filter(w => rarity(w) === 2).length;
    const nineFound = P.nine.some(w => S.found.includes(w));
    const nineRev = P.nine.some(w => S.revealed.includes(w));
    const isToday = P.no === todayNo();
    openSheet(`<div class="done-hero">
        <div class="tato-ring"><img src="${ART}tato-complete.png" alt=""></div>
        <h2 id="sheet-title">${all ? 'Top spud!' : 'Puzzle done'}</h2>
        <p class="lede">${all ? `You found all ${tot} words without a single reveal.` : `You found ${n} of ${tot} words${S.revealed.length ? ` and revealed ${S.revealed.length}` : ''}.`}</p>
      </div>
      <div class="stats">
        <div class="stat"><b>${nineFound ? 'Found' : nineRev ? 'Revealed' : 'Missed'}</b><span>Nine-letter word</span></div>
        <div class="stat"><b>${rare}</b><span>Obscure words</span></div>
        <div class="stat"><b>${S.bonus.length}</b><span>Bonus words</span></div>
        <div class="stat"><b>${S.clues}</b><span>Clues used</span></div>
      </div>
      <div class="stack">
        <button class="big-btn hot" type="button" id="cp-copy">Copy my results</button>
        <textarea class="share-text" id="cp-text" readonly hidden aria-label="Results to copy"></textarea>
        <button class="big-btn plain" type="button" id="cp-arch">Play an older puzzle</button>
      </div>
      ${isToday ? '<p class="countdown" id="countdown"></p>' : ''}`, 'Puzzle done');
    $('#cp-copy').onclick = () => {
      const text = shareText(), btn = $('#cp-copy');
      const fallback = () => { const ta = $('#cp-text'); ta.hidden = false; ta.value = text; ta.focus(); ta.select(); btn.textContent = 'Select and copy below'; };
      try {
        navigator.clipboard.writeText(text).then(() => { btn.textContent = 'Copied'; }, fallback);
      } catch { fallback(); }
    };
    $('#cp-arch').onclick = () => openArchive();
    if (isToday) {
      const tick = () => {
        const el = $('#countdown'); if (!el) return;
        const now = new Date(), next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        const m = Math.max(0, Math.round((next - now) / 6e4));
        el.textContent = `Next wheel in ${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
      };
      tick(); clearInterval(countdownTimer); countdownTimer = setInterval(tick, 30000);
    }
  }

  function celebrateDone() {
    const all = S.found.length === P.words.length;
    if (all) { fx.cannons(); fx.rain(reduce ? 20 : 160); sfx('nine'); }
    setTimeout(showComplete, all ? 900 : 200);
  }

  function openArchive() {
    const tn = todayNo();
    const months = [];
    const last = dateOf(tn);
    for (let y = 2026, m = 10; y < last.getFullYear() || (y === last.getFullYear() && m <= last.getMonth()); m === 11 ? (y++, m = 0) : m++) months.push([y, m]);
    const html = months.reverse().map(([y, m]) => {
      const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
      const pad = (first.getDay() + 6) % 7;
      let cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span class="dow">${d}</span>`).join('');
      cells += '<span></span>'.repeat(pad);
      for (let d = 1; d <= days; d++) {
        const no = Math.round((new Date(y, m, d) - FIRST) / 864e5) + 1;
        const label = new Date(y, m, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
        if (no < 1 || no > tn) { cells += `<button class="day" type="button" disabled aria-label="${label}, not out yet"><span>${d}</span></button>`; continue; }
        const st = store.get('ww1:p' + no, null);
        const tot = PUZZLES[(no - 1) % PUZZLES.length].words.length;
        const f = st && st.found ? st.found.length : 0;
        const full = st && st.done;
        const cls = ['day', full ? 'full' : '', no === tn ? 'today' : '', P && no === P.no ? 'open' : ''].join(' ');
        cells += `<button class="${cls}" type="button" data-no="${no}" style="--p:${(f / tot).toFixed(3)}" aria-label="No. ${no}, ${label}${full ? ', complete' : f ? `, ${f} of ${tot} found` : ''}"><span>${d}</span></button>`;
      }
      return `<div class="month"><h3>${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3><div class="cal">${cells}</div></div>`;
    }).join('');
    openSheet(`<h2 id="sheet-title">Puzzles</h2><p class="lede">A new wheel every day. Pick any day to play or carry on.</p>${html}
      <div class="cal-key"><span><i style="background:conic-gradient(var(--magenta) 40%, var(--chip) 0)"></i>Ring shows how far you got</span><span><i style="background:var(--done)"></i>Finished</span></div>`, 'Puzzles');
    $('#sheet-body').querySelectorAll('.day[data-no]').forEach(b => { b.onclick = () => { closeSheet(); openPuzzle(+b.dataset.no); }; });
  }

  function openHelp() {
    openSheet(`<h2 id="sheet-title">How to play</h2>
      <ol class="rules">
        <li>Make words of <b>4 or more letters</b> from the wheel.</li>
        <li>Every word must use the <b>middle letter</b>.</li>
        <li>Tap the letters one by one, or <b>slide your finger</b> across them and let go to enter the word.</li>
        <li>Use each tile once per word. A letter on two tiles can be used twice.</li>
        <li>One word uses all nine tiles. Find it and see what happens.</li>
      </ol>
      <h3>Ticking off letters</h3>
      <p>Words are grouped by their first letter. When you've found every word starting with a letter, that tile gets a tick on the wheel.</p>
      <h3>Rare words</h3>
      <div class="rar-key"><span class="chip" style="cursor:default">Everyday</span><span class="chip rare" style="cursor:default">Obscure${ICON.gem}</span><span class="chip nine" style="cursor:default">Nine letters${ICON.star}</span></div>
      <p>Obscure words get extra praise. Real words that aren't on the day's list still count as bonus words.</p>
      <h3>Stuck?</h3>
      <p><b>Clue</b> gives you a definition, then a letter at a time. <b>Reveal</b> ticks off a word for you, but revealed words don't count towards your rank.</p>
      <h3>Keyboard</h3>
      <div class="keys"><span><kbd>A–Z</kbd> type</span><span><kbd>Enter</kbd> check</span><span><kbd>⌫</kbd> delete</span><span><kbd>Space</kbd> shuffle</span><span><kbd>Esc</kbd> clear</span></div>
      <h3>Our dictionary</h3>
      <p>Words that count come from the SCOWL word lists up to size 60, in British and American spellings. Bonus words add SCOWL 70 and WordNet. Definitions come from Princeton WordNet. Offensive words are left out.</p>`, 'How to play');
  }

  /* ---------- nine-letter frenzy ---------- */
  function madMode(w) {
    const m = $('#mad');
    $('#mad-word').innerHTML = [...w].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('');
    m.hidden = false;
    sfx('nine');
    if (!reduce) {
      $('#app').classList.remove('quake'); void $('#app').offsetWidth; $('#app').classList.add('quake');
      const wh = $('#wheel'); wh.classList.remove('spin'); void wh.offsetWidth; wh.classList.add('spin');
    }
    fx.cannons();
    setTimeout(() => fx.cannons(), 650);
    setTimeout(() => { fx.cannons(); fx.rain(reduce ? 20 : 220); }, 1300);
    clearTimeout(madTimer);
    madTimer = setTimeout(closeMad, 6500);
  }
  function closeMad() {
    clearTimeout(madTimer);
    if ($('#mad').hidden) return;
    $('#mad').hidden = true;
    $('#wheel').classList.remove('spin');
    if (completePending) { completePending = false; setTimeout(celebrateDone, 250); }
  }

  /* ---------- confetti ---------- */
  const fx = (() => {
    const cv = $('#fx'), ctx = cv.getContext('2d');
    const COLORS = ['#EF3373', '#00A8EA', '#FFEA39', '#130C0E', '#B7E8C9', '#FFFFFF'];
    let W = 0, H = 0, parts = [], raf = 0;
    function size() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    listen(window, 'resize', size);
    size();
    function piece(x, y, ang, spd, o = {}) {
      return { x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, g: o.g ?? .22, drag: o.drag ?? .982,
               life: o.life ?? 90, age: 0, s: o.size ?? 6 + Math.random() * 7, rot: Math.random() * 6.3,
               vr: (Math.random() - .5) * .35, color: o.color || pick(COLORS), shape: o.shape || (Math.random() < .55 ? 'rect' : 'dot') };
    }
    function add(p) { parts.push(p); if (!raf) raf = requestAnimationFrame(tick); }
    function burst(pt, kind) {
      const n = reduce ? 6 : ({ small: 18, mid: 28, big: 44, rare: 80, bonus: 30 })[kind] || 20;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.6;
        const sp = (kind === 'rare' ? 7 : 5) + Math.random() * 6;
        add(piece(pt.x + (Math.random() - .5) * 60, pt.y, a, sp, {
          g: .2, life: 60 + Math.random() * 40,
          shape: kind === 'rare' ? (Math.random() < .6 ? 'star' : 'dot') : kind === 'bonus' ? 'dot' : undefined,
          color: kind === 'rare' ? pick(['#FFEA39', '#EF3373', '#FFFFFF', '#FFEA39']) : kind === 'bonus' ? pick(['#B7E8C9', '#00A8EA', '#FFFFFF']) : undefined,
          size: kind === 'rare' ? 9 + Math.random() * 8 : undefined,
        }));
      }
    }
    function cannons() {
      const n = reduce ? 8 : 90;
      for (const side of [0, 1]) {
        for (let i = 0; i < n; i++) {
          const base = side ? -Math.PI * .72 : -Math.PI * .28;
          add(piece(side ? W + 10 : -10, H * .9, base + (Math.random() - .5) * .55, 13 + Math.random() * 13,
            { g: .3, life: 170, size: 8 + Math.random() * 9, shape: Math.random() < .2 ? 'star' : undefined }));
        }
      }
    }
    function rain(n) {
      for (let i = 0; i < n; i++) add(piece(Math.random() * W, -20 - Math.random() * H * .6, Math.PI / 2, 1 + Math.random() * 3, { g: .06, drag: .995, life: 320 }));
    }
    function star(s) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .45 : s, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    function tick() {
      ctx.clearRect(0, 0, W, H);
      parts = parts.filter(p => p.age < p.life && p.y < H + 60);
      ctx.strokeStyle = '#130C0E'; ctx.lineWidth = 1.5;
      for (const p of parts) {
        p.age++; p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.globalAlpha = Math.max(0, Math.min(1, (p.life - p.age) / 25));
        ctx.fillStyle = p.color;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (p.shape === 'star') star(p.s * .6);
        else if (p.shape === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.s * .4, 0, 6.3); ctx.fill(); }
        else { ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      raf = parts.length ? requestAnimationFrame(tick) : 0;
      if (!raf) ctx.clearRect(0, 0, W, H);
    }
    return { burst, cannons, rain };
  })();

  /* ---------- sound (off until switched on) ---------- */
  let actx = null;
  function sfx(kind) {
    if (!G.sound) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime;
    const note = (f, at, dur, type = 'triangle', vol = .14) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0 + at);
      g.gain.linearRampToValueAtTime(vol, t0 + at + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + at + dur);
      o.connect(g).connect(actx.destination);
      o.start(t0 + at); o.stop(t0 + at + dur + .05);
    };
    if (kind === 'tap') note(700, 0, .05, 'sine', .06);
    else if (kind === 'good') { note(523, 0, .14); note(784, .08, .22); }
    else if (kind === 'rare') [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .06, .28));
    else if (kind === 'bonus') { note(587, 0, .12); note(880, .09, .24); }
    else if (kind === 'letter') { note(988, 0, .12); note(1319, .09, .3); }
    else if (kind === 'err') note(170, 0, .2, 'square', .05);
    else if (kind === 'nine') {
      [392, 523, 659, 784].forEach((f, i) => note(f, i * .11, .22, 'square', .07));
      [1047, 1319, 1568].forEach(f => note(f, .5, 1.1, 'triangle', .1));
    }
  }
  function renderSound() {
    $('#sound-ic').innerHTML = G.sound ? ICON.soundOn : ICON.soundOff;
    $('#btn-sound').setAttribute('aria-pressed', G.sound ? 'true' : 'false');
    $('#btn-sound').setAttribute('aria-label', G.sound ? 'Sound on' : 'Sound off');
  }

  /* ---------- loading ---------- */
  async function fetchJSON(url, onProgress) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    if (!res.body || !res.body.getReader || !onProgress) return res.json();
    const total = +res.headers.get('Content-Length') || 0;
    const reader = res.body.getReader();
    const chunks = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length;
      onProgress(got, total);
    }
    const buf = new Uint8Array(got);
    let o = 0;
    for (const c of chunks) { buf.set(c, o); o += c.length; }
    return JSON.parse(new TextDecoder().decode(buf));
  }
  const kb = n => (n / 1024 / 1024 >= 1 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');

  function wire() {
    $('#wheel').addEventListener('pointerdown', dragStart);
    listen(window, 'pointermove', dragMove);
    listen(window, 'pointerup', dragEnd);
    listen(window, 'pointercancel', dragEnd);
    $('#btn-enter').addEventListener('click', e => { submit(); if (e.detail) e.currentTarget.blur(); });
    $('#btn-delete').addEventListener('click', e => { del(); if (e.detail) e.currentTarget.blur(); });
    $('#btn-shuffle').addEventListener('click', e => { shuffle(); if (e.detail) e.currentTarget.blur(); });
    $('#btn-clue').addEventListener('click', e => { giveClue(false); if (e.detail) e.currentTarget.blur(); });
    $('#btn-reveal').addEventListener('click', () => openReveal());
    $('#btn-help').addEventListener('click', () => openHelp());
    $('#btn-archive').addEventListener('click', () => { if (PUZZLES) openArchive(); });
    $('#btn-results').addEventListener('click', () => showComplete());
    $('#btn-today').addEventListener('click', () => openPuzzle(todayNo()));
    $('#btn-sound').addEventListener('click', () => { G.sound = !G.sound; saveG(); renderSound(); sfx('good'); });
    $('#clue-x').addEventListener('click', () => { $('#clue').hidden = true; $('#btn-clue').classList.remove('on'); });
    $('#clue-more').addEventListener('click', () => { if (!clue) return; clue.level = Math.min(clue.word.length - 1, clue.level + 1); S.hints++; save(); renderClue(); });
    $('#clue-other').addEventListener('click', () => giveClue(true));
    $('#clue-reveal').addEventListener('click', () => { if (clue) { const w = clue.word; reveal([w]); toast('Revealed ' + w, 'rank', 1500); } });
    const chipClick = e => { const c = e.target.closest('.chip[data-w]'); if (c) openDef(c.dataset.w); };
    $('#groups').addEventListener('click', chipClick);
    $('#bonus-chips').addEventListener('click', chipClick);
    $('#sheet-x').addEventListener('click', closeSheet);
    $('#sheet-wrap').addEventListener('click', e => { if (e.target === e.currentTarget) closeSheet(); });
    $('#mad').addEventListener('click', closeMad);

    listen(document, 'keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (!$('#sheet-wrap').hidden) { if (e.key === 'Escape') closeSheet(); return; }
      if (!$('#mad').hidden) { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); closeMad(); } return; }
      if (!P) return;
      const a = document.activeElement;
      const onOtherButton = a && a.tagName === 'BUTTON' && !a.classList.contains('tile') && a.id !== 'btn-enter';
      if (/^[a-z]$/i.test(e.key)) { e.preventDefault(); typeLetter(e.key.toLowerCase()); }
      else if (e.key === 'Backspace') { e.preventDefault(); del(); }
      else if (e.key === 'Enter') { if (onOtherButton) return; e.preventDefault(); submit(); }
      else if (e.key === ' ') { if (onOtherButton || (a && a.classList.contains('tile'))) return; e.preventDefault(); shuffle(); }
      else if (e.key === 'Escape') { current = []; renderEntry(); }
    });

    // a new wheel at midnight
    let lastToday = todayNo();
    timers.push(setInterval(() => {
      const tn = todayNo();
      if (tn !== lastToday) {
        lastToday = tn;
        if (P) { $('#btn-today').hidden = false; $('#btn-today').textContent = 'New puzzle'; renderStreak(); }
      }
    }, 60000));
  }

  async function start() {
    G = Object.assign({ played: [], sound: false }, store.get('ww1:g', {}));
    wire();
    renderSound();
    renderStreak();
    const slate = $('#slate');
    try {
      PUZZLES = await fetchJSON(ART + 'puzzles.json', got => { slate.innerHTML = `<span class="hint">Loading puzzles · ${kb(got)}</span>`; });
    } catch (e) {
      console.error('Word Wheel: puzzles failed to load', e);
      slate.innerHTML = `<span class="hint">The puzzles didn't load. Refresh the page to try again.</span>`;
      $('#next-rank').textContent = 'No puzzle loaded';
      return;
    }
    if (closed) return;
    const tn = todayNo();
    let no = tn;
    const asked = +(new URLSearchParams(location.search).get('puzzle') || 0);
    if (asked >= 1 && asked <= tn) no = asked;
    openPuzzle(no);

    const ds = $('#dict-status');
    ds.hidden = false;
    ds.textContent = 'Loading definitions';
    fetchJSON(ART + 'dict.json', (got, total) => {
      ds.textContent = total ? `Loading definitions · ${Math.round(got / total * 100)}%` : `Loading definitions · ${kb(got)}`;
    }).then(d => {
      if (closed) return;
      DICT = d;
      ds.hidden = true;
      renderAll();
      renderClue();
    }).catch(e => {
      console.error('Word Wheel: dictionary failed to load', e);
      ds.textContent = "Definitions didn't load, so word meanings and clues are missing. Refresh to try again.";
    });
  }

  start();

  return () => {
    closed = true;
    undo.forEach(f => f());
    timers.forEach(t => clearInterval(t));
    clearInterval(countdownTimer);
    clearTimeout(toastTimer);
    clearTimeout(madTimer);
  };
}
