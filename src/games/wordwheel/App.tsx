import { useEffect, useRef } from 'react'
import { hrefFor, navigate } from '../../router'
import { mountWordWheel } from './engine'
import { markup } from './markup'
import './wordwheel.css'

const ART = `${import.meta.env.BASE_URL}wordwheel/`

/**
 * Word Wheel: the artifact's game, as is, inside the app. Its page is plain HTML and
 * DOM code, so React just hands it a root to fill and clears it up on the way out.
 */
export default function App() {
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = root.current!
    el.innerHTML = markup(ART, hrefFor('home'))
    // The back link switches route without a page load, like every other Link.
    const home = el.querySelector<HTMLAnchorElement>('[data-home]')!
    const goHome = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      navigate('home')
    }
    home.addEventListener('click', goHome)
    const stop = mountWordWheel(el, ART)
    return () => {
      home.removeEventListener('click', goHome)
      stop()
      el.innerHTML = ''
    }
  }, [])

  return <div ref={root} />
}
