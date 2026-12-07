import { beforeEach, describe, expect, it } from 'vitest'
import { dateOf, dayNo, hueResult, hueToday } from './summary'

describe('Hue Knew days', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    globalThis.localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
      clear: () => store.clear(),
      key: () => null,
      length: 0,
    } as Storage
  })

  it('numbers days from 2 December 2026', () => {
    expect(dayNo(new Date(2026, 11, 2, 9))).toBe(1)
    expect(dayNo(new Date(2026, 11, 7, 23))).toBe(6)
    expect(dateOf(6).getDate()).toBe(7)
  })

  it('reads a day as its four puzzles: day 6 is puzzles 21 to 24', () => {
    const now = new Date(2026, 11, 7, 12)
    expect(hueResult(hueToday(now))).toBeNull()
    localStorage.setItem('hk1:p21', JSON.stringify({ g: [{ t: 'x', ok: true }], done: true, won: true }))
    localStorage.setItem('hk1:p22', JSON.stringify({ g: [{ t: 'y', ok: false }], done: false, won: false }))
    expect(hueResult(hueToday(now))).toBe('1 of 4 played')
    localStorage.setItem('hk1:p22', JSON.stringify({ g: [], done: true, won: false }))
    localStorage.setItem('hk1:p23', JSON.stringify({ g: [], done: true, won: true }))
    localStorage.setItem('hk1:p24', JSON.stringify({ g: [], done: true, won: true }))
    const today = hueToday(now)
    expect(today.done).toBe(true)
    expect(hueResult(today)).toBe('3 of 4 solved')
  })
})
