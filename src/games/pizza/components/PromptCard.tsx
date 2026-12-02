import type { Prompt } from '../game/types'
import { POINTS } from '../game/slice'

interface Props {
  prompt: Prompt | null
  noRoom: boolean
  flash?: boolean
}

const LABEL = { green: 'Easy', yellow: 'Medium', red: 'Hard' } as const

/** A card on the table. There's no skipping or shuffling: you have to think of an answer. */
export function PromptCard({ prompt, noRoom, flash }: Props) {
  if (!prompt) return <div className="prompt prompt--empty">No cards left</div>
  return (
    <div className={`prompt prompt--${prompt.difficulty} ${noRoom ? 'prompt--full' : ''} ${flash ? 'prompt--flash' : ''}`}>
      <div className="prompt__letter" aria-label={`Letter ${prompt.letter}`}>
        {prompt.letter}
      </div>
      <div className="prompt__body">
        <div className="prompt__category">{prompt.categoryName}</div>
        <div className="prompt__meta">
          {noRoom ? 'No room in your slice' : `${LABEL[prompt.difficulty]} · +${POINTS[prompt.difficulty]}`}
        </div>
      </div>
    </div>
  )
}
