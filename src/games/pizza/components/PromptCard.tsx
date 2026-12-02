import type { Prompt } from '../game/types'
import { POINTS } from '../game/slice'

interface Props {
  prompt: Prompt | null
  noRoom: boolean
  onSkip: () => void
  flash?: boolean
}

const LABEL = { green: 'Easy', yellow: 'Medium', red: 'Hard' } as const

export function PromptCard({ prompt, noRoom, onSkip, flash }: Props) {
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
      {/* Swaps this card for the next one of the same difficulty. */}
      <button
        type="button"
        className="prompt__skip"
        onClick={onSkip}
        aria-label={`Shuffle ${prompt.categoryName} ${prompt.letter} for another ${LABEL[prompt.difficulty]} card`}
      >
        <span aria-hidden="true">↻</span> Shuffle
      </button>
    </div>
  )
}
