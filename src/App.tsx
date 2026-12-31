import { JourneyChapter } from "@/components/journey-chapter"
import { recipient } from "@/lib/recipient"
import "./journey.css"
import { Greeting } from "@/components/greeting"
import { Fireworks } from "@/components/fireworks"
import { useState, useEffect, useLayoutEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { MidnightClock } from "@/components/midnight-clock"
import "./opening.css"

const stars = [
  [8, 8],
  [24, 14],
  [39, 5],
  [66, 12],
  [86, 6],
  [94, 23],
  [9, 29],
  [76, 27],
  [17, 39],
  [96, 45],
  [5, 56],
  [89, 64],
  [13, 72],
  [29, 78],
  [77, 83],
  [94, 91],
  [9, 92],
  [57, 95],
  [50, 36],
  [33, 65],
  [67, 58],
  [72, 74],
  [20, 3],
]

export function App() {
  const [phase, setPhase] = useState<"opening" | "transition" | "sky">(
    "opening"
  )
  const [chapter, setChapter] = useState(1)
  const [leaving, setLeaving] = useState(false)
  const [greetingVisible, setGreetingVisible] = useState(false)
  const [finaleReady, setFinaleReady] = useState(false)
  const [atMidnight, setAtMidnight] = useState(false)
  const shell = useRef<HTMLElement>(null)
  const hasStarted = useRef(false)
  useEffect(() => {
    const update = () =>
      document.documentElement.toggleAttribute("data-paused", document.hidden)
    update()
    document.addEventListener("visibilitychange", update)
    return () => {
      document.removeEventListener("visibilitychange", update)
      document.documentElement.removeAttribute("data-paused")
    }
  }, [])
  useLayoutEffect(() => {
    if (!hasStarted.current) return
    const target = shell.current?.querySelector<HTMLElement>(
      chapter === 1 ? ".wish-button" : ".chapter-stage h1"
    )
    if (target) {
      if (chapter !== 1) target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }, [chapter, greetingVisible])
  return (
    <main
      ref={shell}
      className="app-shell opening"
      data-phase={phase}
      aria-label="A Little Magic for 2027"
    >
      <div className="night-sky" aria-hidden="true">
        {stars.map(([x, y], i) => (
          <svg
            key={x + "-" + y}
            viewBox="-5 -5 10 10"
            style={{
              left: x + "%",
              top: y + "%",
              animationDelay: `-${i * 0.71}s`,
            }}
          >
            {i % 3 === 0 ? (
              <path d="M0 -5 Q.6 -.6 4 0 Q.6 .6 0 5 Q-.6 .6 -4 0 Q-.6 -.6 0 -5Z" />
            ) : (
              <circle r="1.2" />
            )}
          </svg>
        ))}
      </div>
      <div
        className="chapter-progress"
        role="progressbar"
        aria-label="Journey progress"
        aria-valuemin={1}
        aria-valuemax={8}
        aria-valuenow={chapter}
        aria-valuetext={`Chapter ${chapter} of 8`}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            data-current={i + 1 === chapter}
            data-complete={i + 1 < chapter}
          />
        ))}
      </div>
      {chapter > 1 && (
        <div
          className="chapter-stage"
          key={chapter}
          data-leaving={leaving}
          inert={leaving}
          onAnimationEnd={(event) => {
            if (
              !leaving ||
              event.target !== event.currentTarget ||
              event.animationName !== "chapter-out"
            )
              return
            setLeaving(false)
            setGreetingVisible(false)
            if (chapter === 8) {
              setFinaleReady(false)
              setAtMidnight(false)
              setPhase("opening")
              setChapter(1)
            } else setChapter(chapter + 1)
          }}
        >
          {(chapter === 2 || chapter === 8) && (
            <Fireworks
              finale={chapter === 8}
              onInitialBurst={() => setGreetingVisible(true)}
            />
          )}
          {chapter === 2 && greetingVisible && (
            <Greeting onNext={() => setLeaving(true)} />
          )}
          {chapter >= 3 && chapter <= 7 && (
            <JourneyChapter
              content={recipient.chapters[chapter - 3]}
              onNext={() => setLeaving(true)}
            />
          )}
          {chapter === 8 && greetingVisible && (
            <section className="finale">
              <p className="eyebrow">{recipient.name}</p>
              <h1>{recipient.finale.title}</h1>
              <p
                className="finale-closing"
                onAnimationEnd={(event) => {
                  if (event.animationName === "finale-signature")
                    setFinaleReady(true)
                }}
              >
                {recipient.finale.closing}
              </p>
              <Button
                variant="outline"
                className="chapter-next"
                disabled={!finaleReady}
                onClick={() => setLeaving(true)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 5v5h5M4.6 10a8 8 0 1 1-.1 4" />
                </svg>
                Celebrate Again
              </Button>
            </section>
          )}
        </div>
      )}
      {(phase === "opening" || phase === "transition") && (
        <>
          <div className="opening-copy">
            <p className="eyebrow">ONE LAST MOMENT</p>
            <h1 id="opening-title">
              Goodbye, <em>2026.</em>
            </h1>
            <p className="invitation">
              Let's make a wish for a beautiful new beginning.
            </p>
          </div>
          <MidnightClock
            atMidnight={atMidnight}
            onAnimationEnd={(event) => {
              if (event.animationName === "hand-to-midnight")
                setAtMidnight(true)
              if (event.animationName === "clock-departure") {
                setPhase("sky")
                setChapter(2)
              }
            }}
          />
          <div className="wish-action">
            <Button
              type="button"
              size="lg"
              className="wish-button"
              disabled={phase !== "opening"}
              onClick={() => {
                hasStarted.current = true
                setPhase("transition")
              }}
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
                <path d="M8 2q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7Zm8-2q.4 3 3 3.5-2.6.5-3 3.5-.4-3-3-3.5Q15.6 3 16 0Z" />
              </svg>
              Make a Wish
            </Button>
            <p>A new chapter awaits.</p>
          </div>
        </>
      )}
    </main>
  )
}

export default App
