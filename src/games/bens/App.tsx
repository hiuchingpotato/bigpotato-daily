import { useEffect, useRef } from 'react'
import { hrefFor, navigate } from '../../router'
import { dayKey, requestedDay } from '../mentality/mentality'
import { MARKUP, mountBens } from './engine'
import css from './bens.css?inline'
import './page.css'

const ART = `${import.meta.env.BASE_URL}bens-herd/`
/** The cows and pink cow are Herd Mentality's own. */
const HERD_ART = `${import.meta.env.BASE_URL}herd/`

/**
 * Ben's Herd Mentality: Ben's artifact page, inside the app. It draws into a shadow root so
 * its styles (plain .card, .btn, .chip…) and the hub's never meet.
 */
export default function App() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = host.current!
    const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>${css}</style>${MARKUP}`
    const today = dayKey()
    const day = requestedDay(window.location.search, today) ?? today
    const stop = mountBens(root, {
      art: ART,
      herdArt: HERD_ART,
      day,
      isPast: day !== today,
      homeHref: hrefFor('home'),
      todayHref: hrefFor('bens-herd'),
      onHome: () => navigate('home'),
      onToday: () => navigate('bens-herd'),
    })
    return () => {
      stop()
      root.innerHTML = ''
    }
  }, [])

  return <div ref={host} />
}
