import { EXTRAS_1 } from './part-1'
import { EXTRAS_2 } from './part-2'
import { EXTRAS_3 } from './part-3'
import { EXTRAS_4 } from './part-4'
import { EXTRAS_5 } from './part-5'
import { EXTRAS_6 } from './part-6'
import type { Extras } from './types'

export type { Extra, Extras } from './types'

export const EXTRAS: Extras = { ...EXTRAS_1, ...EXTRAS_2, ...EXTRAS_3, ...EXTRAS_4, ...EXTRAS_5, ...EXTRAS_6 }
