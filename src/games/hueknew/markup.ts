/** The game's page, as the Hue Knew artifact had it (plus a link back to all games). */
export function markup(HOME: string): string {
  return `
<header class="mast">
  <div class="mast-in">
    <div class="brand">
      <a class="hk-home" href="${HOME}" data-home aria-label="All games">‹</a>
      <svg class="logo" viewBox="0 0 46 46" aria-hidden="true">
        <g stroke="#130C0E" stroke-width="2.5" stroke-linejoin="round">
          <rect x="17" y="5" width="12" height="32" rx="3" fill="#00A8EA" transform="rotate(-28 23 40)"/>
          <rect x="17" y="5" width="12" height="32" rx="3" fill="#FFFFFF" transform="rotate(28 23 40)"/>
          <rect x="17" y="5" width="12" height="32" rx="3" fill="#EF3373"/>
          <circle cx="23" cy="37" r="2.6" fill="#FFFFFF"/>
        </g>
      </svg>
      <div>
        <h1 class="title">Hue Knew</h1>
        <p class="sub"><span id="pz-label">Today's colours</span><button class="today-btn" id="btn-today" type="button" hidden>Back to today</button></p>
      </div>
    </div>
    <div class="mast-actions">
      <span class="streak" id="streak" title="Days in a row you've finished all four daily puzzles"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c4.2 0 7-2.8 7-6.6 0-3.4-2.2-5.6-3.6-8.1-.5 1.8-1.4 2.8-2.7 3.3.4-3.2-1.1-6.4-3.9-8.6.2 3.6-3.8 6.6-3.8 11.1C5 19.2 7.8 22 12 22z"/></svg><b id="streak-n">0</b><span class="sr"> day streak</span></span>
      <button class="icon-btn" id="btn-all" type="button" aria-label="All puzzles"><svg class="i" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg></button>
      <button class="icon-btn" id="btn-help" type="button" aria-label="How to play"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.5-2.7 4M12 17.6h.01"/></svg></button>
    </div>
  </div>
</header>

<main class="layout">
  <section class="stage" aria-label="Today's colours">
    <div class="stage-head">
      <h2>Whose colours are these?</h2>
      <p id="stage-sub">Brands, flags, sports, snacks: anything you'd know by its colours.</p>
    </div>
    <div class="swatch" id="swatch" role="img" aria-label="Loading the colours"></div>
    <ul class="hexes" id="hexes" aria-label="Colour codes"></ul>
  </section>

  <section class="play" aria-label="Your guesses">
    <div class="ask" id="ask">
      <form class="ask-form" id="ask-form" autocomplete="off">
        <label class="sr" for="guess">Your guess</label>
        <input id="guess" name="guess" type="text" placeholder="Type a brand or thing" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40">
        <button class="go" type="submit">Guess</button>
      </form>
      <div class="meta">
        <div class="left"><div class="pips" id="pips" aria-hidden="true"></div><span id="left-text">5 guesses</span></div>
        <button class="linkish" id="btn-skip" type="button">Skip to next clue</button>
      </div>
      <ul class="tried" id="tried" aria-label="Wrong guesses"></ul>
    </div>

    <div class="result" id="result" hidden tabindex="-1"></div>

    <div class="clues-wrap">
      <div class="clues-head"><h3>Clues</h3><span id="clues-sub">One unlocks with each wrong guess</span></div>
      <ol class="clues" id="clues"></ol>
    </div>
  </section>
</main>

<section class="all" id="all" aria-label="All puzzles">
  <div class="all-head">
    <h2 id="all-title">Today's 4</h2>
    <p>Four new ones every day. Tap one to play it.</p>
  </div>
  <div class="grid" id="grid"></div>
</section>

<footer class="foot">
  <p>Colours are close on-screen matches to each brand's own colours, chosen for a quiz. Brand names belong to their owners, and Hue Knew isn't linked to any of them. Your progress stays in this browser.</p>
</footer>

<div class="sheet-wrap" id="sheet-wrap" hidden>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="help-title">
    <button class="sheet-x" id="sheet-x" type="button" aria-label="Close"><svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <h2 id="help-title">How to play</h2>
    <p class="lede">Every day there are four new sets of colours. Work out what each belongs to.</p>
    <ol class="steps">
      <li><span>1</span>Type your guess. Brand names, nicknames and near-misses on spelling all count, so "Maccies" works.</li>
      <li><span>2</span>You get 5 guesses. Each wrong one unlocks a clue: the category, a hint, the letter count, then the first letters.</li>
      <li><span>3</span>Stuck? Skip to the next clue. It uses up a guess.</li>
      <li><span>4</span>Copy your result and send it to the group chat. It shows the colours, never the answer.</li>
    </ol>
    <p class="note">The bars are in proportion: the bigger the stripe, the more of that colour there is.</p>
  </div>
</div>

<div class="toast" id="toast" aria-hidden="true"></div>
<div class="sr" id="live" aria-live="polite"></div>
<canvas id="fx" aria-hidden="true"></canvas>
`
}
