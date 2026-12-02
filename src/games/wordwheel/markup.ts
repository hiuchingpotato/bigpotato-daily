/** The game's page, as the Word Wheel artifact had it (plus a link back to all games). */
export function markup(ART: string, HOME: string): string {
  return `
<div class="app" id="app">
  <header class="mast">
    <div class="mast-in">
      <div class="brand">
        <a class="ww-home" href="${HOME}" data-home aria-label="All games">‹</a>
        <svg class="logo-wheel" viewBox="0 0 44 44" aria-hidden="true">
          <g stroke="#130C0E" stroke-width="2.5">
            <circle cx="22" cy="6.5" r="5.5" fill="#fff"/><circle cx="33" cy="11" r="5.5" fill="#fff"/><circle cx="37.5" cy="22" r="5.5" fill="#fff"/><circle cx="33" cy="33" r="5.5" fill="#fff"/>
            <circle cx="22" cy="37.5" r="5.5" fill="#fff"/><circle cx="11" cy="33" r="5.5" fill="#fff"/><circle cx="6.5" cy="22" r="5.5" fill="#fff"/><circle cx="11" cy="11" r="5.5" fill="#fff"/>
            <circle cx="22" cy="22" r="7.5" fill="#EF3373"/>
          </g>
        </svg>
        <div>
          <h1 class="title">Word Wheel</h1>
          <p class="sub"><span id="pz-label">Today's puzzle</span><button class="today-btn" id="btn-today" type="button" hidden>Back to today</button></p>
        </div>
      </div>
      <div class="mast-actions">
        <span class="streak" id="streak" title="Days in a row you've played"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c4.2 0 7-2.8 7-6.6 0-3.4-2.2-5.6-3.6-8.1-.5 1.8-1.4 2.8-2.7 3.3.4-3.2-1.1-6.4-3.9-8.6.2 3.6-3.8 6.6-3.8 11.1C5 19.2 7.8 22 12 22z"/></svg><b id="streak-n">0</b><span class="sr"> day streak</span></span>
        <button class="icon-btn" id="btn-archive" type="button" aria-label="Previous puzzles"><svg class="i" viewBox="0 0 24 24"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/></svg></button>
        <button class="icon-btn" id="btn-sound" type="button" aria-label="Sound" aria-pressed="false"><svg class="i" viewBox="0 0 24 24" id="sound-ic"></svg></button>
        <button class="icon-btn" id="btn-help" type="button" aria-label="How to play"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4M12 17.6h.01"/></svg></button>
      </div>
    </div>
  </header>

  <main class="layout">
    <section class="board" aria-label="Puzzle">
      <div class="progress">
        <div class="prog-top"><span class="rank" id="rank">Seed potato</span><span class="tally"><b id="found-n">0</b> of <b id="total-n">–</b> words</span></div>
        <div class="bar" id="bar" role="progressbar" aria-label="Words found" aria-valuemin="0" aria-valuenow="0"><div class="bar-fill" id="bar-fill"></div><div class="bar-rev" id="bar-rev"></div><div id="pips"></div></div>
        <div class="prog-next"><span id="next-rank">Loading today's puzzle</span><button class="linkish" id="btn-results" type="button" hidden>See results</button></div>
      </div>

      <div class="clue" id="clue" hidden>
        <div class="clue-head"><span id="clue-label">Clue</span><button class="clue-x" id="clue-x" type="button" aria-label="Hide clue"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
        <p class="clue-text" id="clue-text"></p>
        <p class="clue-pattern" id="clue-pattern" aria-label=""></p>
        <div class="clue-actions">
          <button class="pill" id="clue-more" type="button">Next letter</button>
          <button class="pill ghost" id="clue-other" type="button">Different word</button>
          <button class="pill ghost" id="clue-reveal" type="button">Reveal it</button>
        </div>
      </div>

      <div class="entry">
        <div class="toast" id="toast" aria-hidden="true"></div>
        <div class="slate" id="slate"><span class="hint">Loading today's puzzle</span></div>
      </div>

      <div class="wheel" id="wheel" aria-label="Letters"></div>

      <div class="controls">
        <button class="ctl" id="btn-clue" type="button"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-4.2 11.5c.8.7 1.2 1.6 1.2 2.6V17h6v-.4c0-1 .4-1.9 1.2-2.6A6.5 6.5 0 0 0 12 2.5z"/></svg></span>Clue</button>
        <button class="ctl" id="btn-shuffle" type="button"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M16 3.5h4.5V8M3.5 20.5l17-17M20.5 16v4.5H16M14.5 14.5l6 6M3.5 3.5l5 5"/></svg></span>Shuffle</button>
        <button class="enter" id="btn-enter" type="button">Enter</button>
        <button class="ctl" id="btn-delete" type="button"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M21 5H9l-6.5 7L9 19h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m12.5 9 5.5 6m0-6-5.5 6"/></svg></span>Delete</button>
        <button class="ctl" id="btn-reveal" type="button"><span class="ic"><svg class="i" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></span>Reveal</button>
      </div>
    </section>

    <section class="tray" aria-label="Words found">
      <div class="tray-head">
        <h2>Words found</h2>
        <p id="tray-sub">Grouped by first letter. Tap a word to see what it means.</p>
      </div>
      <div class="groups" id="groups"></div>
      <p class="status-line" id="dict-status" hidden></p>
      <div class="bonus" id="bonus" hidden>
        <div class="bonus-head">
          <span class="tato-badge"><img src="${ART}tato-bonus.png" alt=""></span>
          <div><h3>Bonus words</h3><p>Real words that aren't on today's list. They don't count, but we're impressed.</p></div>
        </div>
        <div class="chips" id="bonus-chips"></div>
      </div>
    </section>
  </main>

  <footer class="foot">
    <p>Words that count come from the SCOWL word lists (British and American spellings, sizes up to 60). Bonus words add SCOWL 70 and WordNet headwords. Definitions are from Princeton WordNet 3.0, and how rare a word is comes from wordfreq. Daily puzzles run from 1 November 2026 to 31 December 2027, then repeat.</p>
  </footer>
</div>

<div class="sheet-wrap" id="sheet-wrap" hidden>
  <div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
    <button class="sheet-x" id="sheet-x" type="button" aria-label="Close"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <div id="sheet-body"></div>
  </div>
</div>

<div class="mad" id="mad" hidden role="dialog" aria-label="Nine-letter word found">
  <div class="sunburst"></div>
  <div class="mad-in">
    <p class="mad-kicker">Nine-letter word!</p>
    <div class="mad-word" id="mad-word"></div>
    <p class="mad-sub">Tap to keep going</p>
  </div>
</div>

<div class="sr" id="live" aria-live="polite"></div>
<canvas id="fx" aria-hidden="true"></canvas>
`
}
