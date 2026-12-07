import { useEffect, useRef, useState } from 'react'
import { Link } from '../../Link'
import { hrefFor } from '../../router'
import { dateOf, dayNo, done, load, marks, ROUNDS, roundsFor, runBefore, save, score, shareText, speedBonus, streak, SURE_LOSS, total, windowFor, type DayState } from './game'
import type { Option, Round } from './rounds'
import './mandela.css'

type Phase = 'intro' | 'round' | 'reveal' | 'done'

const BASE_URL = import.meta.env.BASE_URL

export default function App() {
  const today = dayNo()
  const asked = Number(new URLSearchParams(window.location.search).get('day'))
  const day = asked >= 1 && asked <= today ? asked : today
  const rounds = roundsFor(day)
  const [state, setState] = useState<DayState>(() => load(day))
  const [phase, setPhase] = useState<Phase>(() => (done(load(day)) ? 'done' : 'intro'))

  const pick = (correct: boolean, ms: number, sure: boolean) => {
    const r = rounds[state.answers.length]!
    const points = score({ correct, ms, sure, run: runBefore(state.answers), windowS: windowFor(r) })
    const next = { answers: [...state.answers, { id: r.id, correct, ms, sure, points }] }
    setState(next)
    save(day, next)
    setPhase('reveal')
  }

  const current = phase === 'reveal' ? state.answers.length - 1 : state.answers.length
  const round = rounds[Math.min(current, ROUNDS - 1)]!

  return (
    <div className="me">
      <header className="me-mast">
        <Link to="home" className="me-home" aria-label="All games">
          ‹
        </Link>
        <div className="me-brand">
          <h1>Mandela Effect</h1>
          <p>
            #{day} · {dateOf(day).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
            {day !== today ? ' · past day' : ''}
          </p>
        </div>
        <span className="me-streak" title="Days in a row">
          🔥 {streak()}
        </span>
      </header>

      <main className="me-main">
        {phase !== 'intro' && phase !== 'done' ? <Progress state={state} current={current} /> : null}
        {phase === 'intro' ? <Intro started={state.answers.length} onStart={() => setPhase('round')} /> : null}
        {phase === 'round' ? <RoundView key={round.id} round={round} onPick={pick} /> : null}
        {phase === 'reveal' ? (
          <Reveal
            round={round}
            answer={state.answers[current]!}
            last={state.answers.length >= ROUNDS}
            onNext={() => setPhase(state.answers.length >= ROUNDS ? 'done' : 'round')}
          />
        ) : null}
        {phase === 'done' ? <Done day={day} state={state} rounds={rounds} /> : null}
      </main>
    </div>
  )
}

function Progress({ state, current }: { state: DayState; current: number }) {
  return (
    <ol className="me-progress" aria-label="Rounds">
      {Array.from({ length: ROUNDS }, (_, i) => {
        const a = state.answers[i]
        const cls = a ? (a.correct ? 'ok' : 'x') : i === current ? 'now' : ''
        return (
          <li key={i} className={cls}>
            {a ? (a.correct ? '✓' : '✕') : i + 1}
          </li>
        )
      })}
      <li className="me-total">{total(state)} pts</li>
    </ol>
  )
}

function Intro({ started, onStart }: { started: number; onStart: () => void }) {
  return (
    <section className="me-card me-intro">
      <h2>Real or misremembered?</h2>
      <p>Three things everyone thinks they know. Each round shows two versions: tap the one that’s real.</p>
      <ul>
        <li>
          <b>Right:</b> 100 points, plus up to 50 for speed.
        </li>
        <li>
          <b>On a roll:</b> ×1.2 for two right in a row, ×1.5 for three.
        </li>
        <li>
          <b>I’m sure:</b> doubles the round if you’re right, costs {SURE_LOSS} if you’re wrong.
        </li>
      </ul>
      <button type="button" className="me-btn me-btn--hot" onClick={onStart}>
        {started ? 'Carry on' : 'Start'}
      </button>
    </section>
  )
}

function RoundView({ round, onPick }: { round: Round; onPick: (correct: boolean, ms: number, sure: boolean) => void }) {
  const [realFirst] = useState(() => Math.random() < 0.5)
  const [sure, setSure] = useState(false)
  const [startedAt] = useState(() => performance.now())
  const started = useRef(startedAt)
  const [left, setLeft] = useState(1)
  const windowS = windowFor(round)

  useEffect(() => {
    const frame = { id: 0 }
    const tick = () => {
      setLeft(speedBonus(performance.now() - started.current, windowS) / 50)
      frame.id = requestAnimationFrame(tick)
    }
    frame.id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame.id)
  }, [windowS])

  const options: { opt: Option; real: boolean }[] = realFirst
    ? [{ opt: round.real, real: true }, { opt: round.fake, real: false }]
    : [{ opt: round.fake, real: false }, { opt: round.real, real: true }]

  const choose = (real: boolean) => {
    onPick(real, Math.round(performance.now() - started.current), sure)
  }

  return (
    <section className="me-round">
      <h2 className="me-q">{round.question}</h2>
      <div className="me-bonus" aria-label={`Speed bonus ${Math.round(left * 50)}`}>
        <i style={{ width: `${left * 100}%` }} />
        <span>Speed bonus +{Math.round(left * 50)}</span>
      </div>
      <div className="me-options">
        {options.map(({ opt, real }, i) => (
          <div key={i} className="me-option">
            {opt.kind === 'image' ? (
              <button type="button" className="me-pick me-pick--img" onClick={() => choose(real)} aria-label={`Option ${i ? 'B' : 'A'}`}>
                <span className="me-letter">{i ? 'B' : 'A'}</span>
                <span className="me-art" dangerouslySetInnerHTML={{ __html: opt.svg }} />
              </button>
            ) : (
              <button type="button" className="me-pick me-pick--quote" onClick={() => choose(real)} aria-label={`Option ${i ? 'B' : 'A'}`}>
                <span className="me-letter">{i ? 'B' : 'A'}</span>
                <span className="me-line">“{opt.line}”</span>
              </button>
            )}
          </div>
        ))}
      </div>
      <label className={sure ? 'me-sure me-sure--on' : 'me-sure'}>
        <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} />
        <span>
          🔒 I’m sure <small>double or lose {SURE_LOSS}</small>
        </span>
      </label>
    </section>
  )
}

function OptionPreview({ opt, real }: { opt: Option; real: boolean }) {
  return (
    <div className={real ? 'me-prev me-prev--real' : 'me-prev'}>
      <span className="me-tag">{real ? 'Real' : 'Misremembered'}</span>
      {opt.kind === 'image' ? <span className="me-art" dangerouslySetInnerHTML={{ __html: opt.svg }} /> : <p className="me-line">“{opt.line}”</p>}
    </div>
  )
}

function Reveal({ round, answer, last, onNext }: { round: Round; answer: DayState['answers'][number]; last: boolean; onNext: () => void }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(
    () => () => {
      audio.current?.pause()
    },
    [],
  )

  const toggleClip = () => {
    if (!round.clip) return
    if (!audio.current) {
      audio.current = new Audio(`${BASE_URL}${round.clip.src}`)
      audio.current.onended = () => setPlaying(false)
    }
    if (playing) {
      audio.current.pause()
      setPlaying(false)
    } else {
      void audio.current.play()
      setPlaying(true)
    }
  }

  return (
    <section className="me-card me-reveal">
      <div className={answer.correct ? 'me-verdict me-verdict--ok' : 'me-verdict me-verdict--x'}>
        <b>{answer.correct ? 'Real memory!' : 'Mandela’d!'}</b>
        <span>
          {answer.points > 0 ? '+' : ''}
          {answer.points} pts · {(answer.ms / 1000).toFixed(1)}s{answer.sure ? ' · 🔒' : ''}
        </span>
      </div>
      <div className="me-pair">
        <OptionPreview opt={round.real} real />
        <OptionPreview opt={round.fake} real={false} />
      </div>
      <p className="me-fact">{round.fact}</p>
      {round.clip ? (
        <button type="button" className="me-btn me-btn--small me-clip" onClick={toggleClip}>
          {playing ? '■ Stop' : '▶ Hear the real recording'}
          <small>{round.clip.credit}</small>
        </button>
      ) : null}
      <div className="me-crowd">
        <div className="me-crowd-bar">
          <i style={{ width: `${round.crowd}%` }} />
        </div>
        <p>
          About <b>{round.crowd}%</b> of people pick the real one <small>(demo estimate)</small>
        </p>
      </div>
      <button type="button" className="me-btn me-btn--hot" onClick={onNext}>
        {last ? 'See my score' : 'Next round'}
      </button>
    </section>
  )
}

function Done({ day, state, rounds }: { day: number; state: DayState; rounds: Round[] }) {
  const [copied, setCopied] = useState(false)
  const url = `${window.location.origin}${hrefFor('mandela')}`
  const text = shareText(day, state, url)

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ text })
        return
      }
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* share sheet closed */
    }
  }

  return (
    <section className="me-card me-done">
      <h2>{total(state)} pts</h2>
      <p className="me-marks">{marks(state.answers)}</p>
      <ul className="me-recap">
        {rounds.map((r, i) => {
          const a = state.answers[i]
          return (
            <li key={r.id}>
              <span>{a?.correct ? '✅' : '❌'}</span>
              <b>{r.topic}</b>
              <em>{r.real.kind === 'image' ? r.real.label : `“${r.real.line}”`}</em>
              <span className="me-recap-pts">{a ? `${a.points > 0 ? '+' : ''}${a.points}` : ''}</span>
            </li>
          )
        })}
      </ul>
      <pre className="me-share-text">{text}</pre>
      <button type="button" className="me-btn me-btn--hot" onClick={share}>
        {copied ? 'Copied!' : 'Share result'}
      </button>
      <Link to="home" className="me-btn">
        All games
      </Link>
    </section>
  )
}
