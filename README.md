# Big Potato Daily

Big Potato's daily puzzles in one mobile-first web app (React + TypeScript + Vite):

- **Word Wheel** at `/wordwheel/` — make words of four or more letters from a nine-letter wheel, every one using the middle letter; one word uses all nine. From the Word Wheel artifact, with a puzzle a day from 1 November 2026 (below). It sits under its own **Daily Puzzles** heading at the top of the home page (the rest are under **Big Potato Daily Games**).
- **Hue Knew** at `/hueknew/` — name the brand, flag or thing from its colours in five guesses, with a clue unlocked by each wrong one. Four puzzles a day from 2 December 2026, unlocking each day. Also under **Daily Puzzles**.
- **Mandela Effect** at `/mandela/` (internal demo) — three rounds a day: two versions of something everyone thinks they know, tap the real one. Under **Daily Puzzles**, below Hue Knew. See [Mandela Effect](#mandela-effect).
- **P for Pizza** at `/pizza/` — match letters to categories and build the biggest slice. See [docs/pizza.md](docs/pizza.md).
- **Closer** at `/closer/` — guess the secret word; every guess shows how close you are in meaning. See [docs/closer.md](docs/closer.md).
- **Herd Mentality** at `/herd-mentality/` — six questions a day, 45 seconds each; say what most people would say. The reverse of [Krillion](https://krillion.io/), which rewards the rarest answer. Common answers gather cows into your herd, niche ones bring a pink cow (below).
- **Ben’s Herd Mentality** at `/bens-herd/` — the same daily Herd Mentality questions, answers and matching, in Ben's artifact look (sky, rolling hills, a growing herd) with Ben's scoring: the top answer scores 100 and each herd answer after the first is worth 1.5× the last, the second favourite gets half, and anything else brings the Pink Cow, who halves your next round. Code in `src/games/bens/` (it draws into a shadow root so its styles stay separate); progress in localStorage `bens-herd:days`.
- **Herd vs The world** at `/herd/` — one prompt a day ("Name a famous river."); give the answer you think most people will, once, and see at 11pm whether you're in the herd or the pink cow. Until there are enough real players, the crowd is an AI herd (below).

The home page at `/` has one row per game: today's card (puzzle number, your result and streak, and a countdown once you've played) followed by the previous 7 days to swipe through, and a "+ Streak & calendar" card. The header's **Leaderboard** and **Streak** buttons open `/leaderboard/` and `/stats/`; both are tabbed per game (tap or swipe; `?game=closer` opens on Closer). Streak shows each game's streak, quick stats and a month calendar of every day since launch (played, caught up later, missed…), where any day can be opened. `/leaderboard/` holds every game's board for today, one tab per game (tap or swipe; `?game=closer` opens Closer's). The games themselves no longer show a leaderboard. Closer's tab ranks your solve against demo players by fewest guesses, since Closer results don't leave the device yet. Both games roll over at the player's local midnight; past days open as `/pizza/?day=YYYY-MM-DD` and `/closer/?puzzle=N`, and never count towards the leaderboard or a streak.

The two games were merged from their own repos (`p-for-pizza-daily` and `semantle_bp`) with `git subtree`, so `git log` still has their history.

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # both games' tests (vitest)
npm run build
```

P for Pizza works straight away. With no Supabase config its leaderboard is "This device only"; see [docs/pizza.md](docs/pizza.md) to set up the global one.

Closer needs its game data built first (`public/closer/data`, about 130MB, not committed). Follow the one-off setup in [docs/closer.md](docs/closer.md), then:

```bash
.tooling/venv/bin/python tools/closer/build_data.py
```

Without the data, the home page shows "Couldn’t load today’s puzzle" for Closer and the game shows an error.

## How it fits together

- **Routing.** `src/router.ts` maps `/`, `/pizza/`, `/closer/`, `/leaderboard/` and `/stats/` (under `BASE_URL`) to a screen, with no router library. A game remounts when its query changes, since it reads its puzzle from the URL on mount. Game routes keep a trailing slash because Closer's archive links are relative (`./`, `?puzzle=3`). Each game is lazy-loaded, so the home page doesn't download either game.
- **Styles.** Each stylesheet is scoped to its own screen. Page-level rules (CSS variables, `body`) match through `:root:has(.game-pizza)` / `:root:has(.game-closer)` / `:root:has(.hub)`, and everything else is nested under the wrapper class. The games use the same variable names for different things (`--ink` is Closer's background and P for Pizza's text), so don't move them back to a bare `:root`.
- **Home page data.** Each game has a `summary.ts` that reads its own saved data: P for Pizza from localStorage (`pfp:*`), Closer from IndexedDB (`closer/v2/*`). Each game shows its streak by its own rules. Closer's data still never leaves the device.

## Word Wheel

- **The game** is the Word Wheel artifact's own page and code, brought in as is: `markup.ts` is its HTML, `engine.ts` its plain-DOM game logic (mounted into the route's root and cleaned up on the way out), `wordwheel.css` its styles, scoped to the game and laid out as one phone-width column at every screen size. Its data and art live in `public/wordwheel/`: `puzzles.json` (the daily wheels, words and bonus words), `dict.json` (WordNet definitions and how rare each word is; 1.2 MB, loaded after the wheel) and the Tato mascots.
- **Progress** stays in the artifact's localStorage keys: `ww1:p<number>` per puzzle and `ww1:g` for the days played and the sound setting. `summary.ts` reads them for the home card (words found, rank, streak), the past days and the Streak page's Wheel tab. Past puzzles open as `/wordwheel/?puzzle=N`.

## Hue Knew

- **The game** is the Hue Knew artifact's page and code, brought in like Word Wheel: `markup.ts`, `engine.ts` (plain DOM, mounted into the route's root and cleaned up on the way out) and `hueknew.css` (scoped to the game, one phone-width column at every size). Its puzzles (colours, answers and accepted alternatives, clues, a fact) live in `puzzles.ts`: the artifact's 20, then 100 more in `puzzles-more.ts`, 120 in all, so 30 days before they go round again. The artifact had one a day, all unlocked as a demo; here each day has four (day 1 is puzzles 1-4, day 2 is 5-8...), a new four unlock each day, and the grid at the bottom shows just the open day's four. A day counts towards the streak once all four are finished on the day.
- **Progress** stays in the artifact's localStorage keys: `hk1:p<number>` per puzzle (guesses, done, won) and `hk1:g` for the days all four were finished. `summary.ts` reads them for the home card, the past days and the Streak page's Hue tab. Past days open as `/hueknew/?day=D` (the first unfinished of that day's four), or a single puzzle as `?puzzle=N`.

## Mandela Effect

Internal demo: not for public release until the artwork is redrawn.

- **Rounds** live in `src/games/mandela/rounds.ts`: five demo days of three UK-leaning rounds, repeating after day 5. Day 1 is 3 December 2026, so all five can be played from the home page. Each round is either two pictures or two quotes. Pictures use the original image (`public/mandela/img/`, from Wikipedia and Wikimedia Commons) for the real side, except Mr Monopoly and Pikachu, which use ready-made real/fake pairs split down the middle (`monopoly-pair.jpg`, `pikachu-pair.jpg`); `art.ts` builds the misremembered side from the same file with one detail changed in SVG (a hyphen, a gold leg, a turkey leg…), so both sides have the same quality and give nothing away. Quote rounds show the two lines as text. The left/right order is shuffled every round.
- **Reveal**: the real version, a one- or two-line fact, and a rough "% of people pick the real one" (`crowd`, a demo estimate until there's real data). The Apollo 13 round plays NASA's own recording (`public/mandela/apollo13.mp3`, public domain, from Wikimedia Commons).
- **Scoring** (`game.ts`): a wrong answer scores 0. A right one scores 100 plus a speed bonus of up to 50, which runs down over 10s for picture rounds and 15s for quote rounds. Two right in a row ×1.2, three ×1.5. "I'm sure" doubles the round, or costs 50 if wrong. A perfect day is 1,110.
- **Saved** on the device only: localStorage `me1:d<day>` per day, and `me1:g` for the days finished on the day (the streak). There's a share result (emoji text) but no leaderboard yet.

## Herd Mentality

- **Questions** (`src/games/mentality/questions.ts`) are this game's own bank of 268, written for a mostly British crowd: answers are weighted the way UK players would say them, with the UK word first and the US word as an alias (crisps/chips, trainers/sneakers). About 70% are UK-leaning everyday topics and 30% are ones anyone in the world can answer, where non-western answers carry real weight (naan, Diwali, biryani…). Each day mixes four of the first with two of the second, from launch (14 November 2026, the same day as Herd vs The world, so there are older games to go back to), never the same question as that day's Herd vs The world. The weights are estimates, not survey data.
- **Typing an answer**: a near-miss is offered as "Do you mean …?" while you type. Pressing enter on a half-typed or misspelt answer shakes the box and swaps in the answer it nearly is (another press sends it); gibberish, or only the question's own words ("jessica" for a famous Jessica), is never sent. All in `match.ts` (`check`).
- **Matching** (`match.ts`) forgives case, "the", plurals and punctuation, ignores the question's own words ("caesar salad" for "Name a type of salad." is Caesar), finds an answer said with extra words ("Charles Dickens the author"), and forgives small typos. A bigger near-miss shows "Do you mean …?" under the answer box; tapping it fills the answer in. It only offers an answer you've nearly typed, so it can't be used to fish for the list. A half-typed answer ("chalkboa", "cashe": the start of an answer but not an exact one) can't be submitted: the box turns red and shakes, says it looks unfinished, and offers the answer. When the timer runs out, whatever is typed is still sent as it is.
- **Scoring** (`mentality.ts`). Like Krillion, where you land is kept a little vague: each answer's share of the crowd comes from its weight, but players see a band (top answer, very popular, popular, niche, rare) rather than a %, and "beat about N%" to the nearest 5. The herd is generous: the top answer or anything at least half as popular lands a cow. Under 3%, or not on the list, is a pink cow; anything between is "more or less"; nothing typed when time runs out scores 0. Points are your answer's popularity next to the top one, out of 100, so a perfect day is 600.
- **Where you stand** is ranked against a simulated crowd of 1,000 players for the day (seeded, so every device sees the same curve), each answering in proportion to the shares.
- **Saved** in localStorage `herd-mentality:days`, one answer per round as you go, so a reload carries on at the next question. All-time cows and pink cows on the results and streak pages add up every game.
- **The field** (`Field.tsx`, `mentality.css`) is two screens stacked on one canvas, like a camera. The start screen is the sky (deep blue to a pale horizon, puffy cartoon clouds with teal undersides) over two hills after the big-screen game's art: five of the black-and-white herd grazing on the left hill and the pink cow alone on top of the right one, cross, stamping and snorting puffs of air. Start (or Carry on) pans a whole screen down to the game screen: just grass and daisies, the pink cow gone, and the herd trotting down to scatter across the meadow. The hills are one very wide drawing scaled by its height, so wide screens see more of them rather than losing their tops; the hill cows stand on the hill's own outline, and are a touch bigger on wide screens. In the meadow, nine of the FigJam cows move under a small simulation (straight on the DOM, once a frame): each stands about, wanders somewhere new (facing the way it walks) or naps, blinks now and then (eyelids drawn over the eye positions in each artwork), and is sized by how far up the field it is. When a question is up they stop, wake and stare, leaning in, and fidget in the last ten seconds. A herd answer sends the nearest cow trotting to the middle, growing as it comes, with a "!"; herd cows stand bigger than any others so the herd is the focal point, and wanderers keep clear of it. A pink cow charges in from the left and spins the cow in its way; "more or less" gets no reaction.

## Herd vs The world

- **Prompts** live in `src/games/herd/prompts.ts`, one per line with the answers a crowd gives and roughly how often (`Name a famous river.|Thames/river thames:32|Nile:26|...`). There are 240; a fixed shuffle runs through them all before repeating, a new one each midnight from launch (14 November 2026).
- **The AI herd** is 28–52 cow-named players a day, each picking an answer in proportion to those weights, seeded by the day so every device sees the same herd. They "answer" through the day, so the counter climbs, and are all in by the 11pm reveal.
- **Your answer** is locked once per day (localStorage `herd:answers`) and matched to the prompt's answers forgivingly (case, "the", plurals, aliases, small typos). In the herd = you share the most common answer; pink cow = nobody else said it. Answers made after 11pm, or on past days, still reveal but don't build a streak.
- `tools/herd/cow_print.py` regenerates the card's cow-print background; `tools/herd/cutout.py` trims the FigJam exports, cuts the cow heads off their white card, and (`pinkhead`) cuts the pink cow's head out of its artwork for Herd Mentality's results and home card, where the heads stand in for the 🐄 and 🩷 emoji. The cows, cow heads and grass hill come from the FigJam assets in `assets/hub/bp-herd-*.png`. On the game screen the pink cow snorts every 5 seconds and each herd cow hops or shuffles at its own random pace (off for reduced motion).

## Project layout

```
src/
  main.tsx, App.tsx    entry point and route switch
  router.ts, Link.tsx  the tiny router
  shell.css            page basics shared by every screen
  hub/                 the home page, the leaderboard and streak & calendar pages, and the arched title
  games/pizza/         P for Pizza (app, game logic, Supabase leaderboard, summary.ts)
  games/closer/        Closer (app, game logic, canvas board, summary.ts)
  games/hueknew/       Hue Knew (artifact page, game logic and puzzles, styles, summary.ts)
  games/wordwheel/     Word Wheel (artifact page, game logic, styles, summary.ts)
  games/mentality/     Herd Mentality (app, field and cows, scoring, summary.ts)
  games/bens/          Ben's Herd Mentality (Ben's artifact look over Herd Mentality's questions)
  games/herd/          Herd vs The world (app, prompts, AI herd and results, summary.ts)
public/closer/         Closer's marker art, and its built data (gitignored)
public/hub/            web-sized card artwork for the home page
public/herd/           the cows and the cow-print card background
public/herd-mentality/ Herd Mentality's grass card background
public/wordwheel/      Word Wheel's puzzles, dictionary, mascots and card art
public/hueknew/        Hue Knew's mascot and card art
supabase/migrations/   P for Pizza leaderboard schema
tools/closer/          Closer's data pipeline (Python) and git hooks
scripts/closer/        Closer's preview renderers
assets/closer/         Closer's source artwork
assets/hub/            Big Potato source artwork for the home page (from the Daily Games FigJam)
docs/                  each game's original README
```

## Deploying

`.github/workflows/deploy.yml` is Closer's GitHub Pages workflow, repointed at this repo: it builds Closer's data, runs every test, builds with `PAGES_BASE=/bigpotato-daily/`, and copies `index.html` to `404.html` so deep links like `/pizza/` work on Pages. It hasn't been run yet.

If the app is served from `hiuchingpotato.github.io`, existing Closer players keep their progress, because saved data belongs to the origin and `semantle_bp` is already there.
