import { useRef, useState } from 'react'
import { Button } from '@openai/apps-sdk-ui/components/Button'
import type { CaseStudyScreen } from './projects'

export default function CaseStudyScreens({ screens, label }: { screens: CaseStudyScreen[]; label: string }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const showScreen = (nextIndex: number) => {
    const track = trackRef.current
    if (!track || nextIndex < 0 || nextIndex >= screens.length) return
    track.scrollTo({ left: nextIndex * track.clientWidth })
  }

  if (!screens.length) return null

  return (
    <div className="case-study-carousel" role="group" aria-label={label}>
      <p className="case-study-screen-caption" aria-live="polite" aria-atomic="true">{screens[index].alt}</p>
      <div className="case-study-screen-stage">
        <div
          className="case-study-screen-track"
          ref={trackRef}
          tabIndex={0}
          aria-label="App screenshots, use the left and right arrow keys to browse"
          onScroll={(event) => {
            const { scrollLeft, clientWidth } = event.currentTarget
            const nearest = Math.round(scrollLeft / clientWidth)
            setIndex(Math.max(0, Math.min(screens.length - 1, nearest)))
          }}
          onKeyDown={(event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
            event.preventDefault()
            showScreen(index + (event.key === 'ArrowRight' ? 1 : -1))
          }}
        >
          {screens.map(({ src, alt }, position) => (
            <div className="case-study-screen" key={src} aria-hidden={position !== index}>
              <img src={src} alt={alt} width="800" height="1738" loading="lazy" decoding="async" draggable={false} />
            </div>
          ))}
        </div>
        {screens.length > 1 && (
          <div className="case-study-screen-controls">
            <Button color="secondary" variant="outline" uniform type="button" onClick={() => showScreen(index - 1)} disabled={index === 0} aria-label="Previous screenshot">←</Button>
            <Button color="secondary" variant="outline" uniform type="button" onClick={() => showScreen(index + 1)} disabled={index === screens.length - 1} aria-label="Next screenshot">→</Button>
          </div>
        )}
      </div>
    </div>
  )
}
