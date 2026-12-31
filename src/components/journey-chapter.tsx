import { useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { Button } from "@/components/ui/button"
import { recipient } from "@/lib/recipient"

type Content = (typeof recipient.chapters)[number]
const star =
  "M0 -48 11 -15 46 -15 18 6 28 39 0 19 -28 39 -18 6 -46 -15 -11 -15Z"

function Illustration({ motif }: { motif: Content["motif"] }) {
  return (
    <svg viewBox="-110 -90 220 180" aria-hidden="true">
      <defs>
        <linearGradient id="gilt" x2=".8" y2="1">
          <stop stopColor="var(--gold-light)" />
          <stop offset=".48" stopColor="var(--gold-medium)" />
          <stop offset="1" stopColor="var(--gold-dark)" />
        </linearGradient>
        {motif === "comet" && (
          <linearGradient id="comet-tail" x1="0%" x2="100%">
            <stop stopColor="var(--gold-primary)" stopOpacity="0" />
            <stop
              offset=".65"
              stopColor="var(--gold-medium)"
              stopOpacity=".45"
            />
            <stop offset="1" stopColor="var(--gold-light)" />
          </linearGradient>
        )}
      </defs>
      <g
        fill="none"
        stroke="var(--gold-medium)"
        className="motif-orbit"
        opacity=".36"
        strokeWidth=".65"
      >
        <ellipse
          rx="86"
          ry="60"
          transform="rotate(-22)"
          strokeDasharray="1 5"
        />
      </g>
      <g
        className="motif-body"
        fill="url(#gilt)"
        stroke="var(--gold-light)"
        strokeWidth=".85"
      >
        {motif === "star" && (
          <>
            <path d={star} />
            {[0, 72, 144, 216, 288].map((angle) => (
              <path
                key={angle}
                transform={`rotate(${angle})`}
                d="M0 -46 10.5 -14.5 0 0Z"
                fill="var(--gold-dark)"
                opacity=".6"
                stroke="none"
              />
            ))}{" "}
            <path d={star} transform="translate(43 -34) scale(.19)" />
          </>
        )}
        {motif === "moon" && (
          <>
            <path d="M20 -52A54 54 0 1 0 50 29 48 48 0 0 1 20 -52Z" />
            <path
              d="M0 -45Q-52 -10 -20 30"
              fill="none"
              stroke="var(--gold-dark)"
            />
            <path
              d="M-30 -5q1 27 27 40"
              fill="none"
              stroke="var(--gold-dark)"
              strokeDasharray="1 3"
            />
            <circle cx="17" cy="-34" r="1.5" />
            <path d={star} transform="translate(31 -20) scale(.21)" />
          </>
        )}
        {motif === "comet" && (
          <g transform="rotate(-32)">
            <path
              d="M-78 4Q-30 0 17 -4L25 0Q-22 2 -78 4Z"
              fill="url(#comet-tail)"
              stroke="none"
            />
            <path
              d="M-54 10Q-15 5 15 3"
              fill="none"
              stroke="var(--gold-medium)"
              strokeWidth="1"
              strokeDasharray="1 5"
              strokeLinecap="round"
            />
            <path d={star} transform="translate(25) rotate(15) scale(.4)" />
          </g>
        )}
        {motif === "heart" && (
          <>
            <path d="M0 52C-12 41 -66 9 -57 -23Q-46 -61 -10 -42L0 -31Q24 -64 49 -42C83 -13 36 29 0 52Z" />
            <path
              d="M-45 -19Q-37 -40 -19 -33M-32 10Q-20 28 0 40"
              fill="none"
              stroke="var(--gold-dark)"
            />
            <path
              d="M0 43Q-31 22 -44 2M8 36Q31 19 44 -1"
              stroke="var(--gold-dark)"
              fill="none"
              strokeDasharray="1 3"
            />
            <path d="M0 -7 4 0 0 7 -4 0Z" fill="var(--gold-light)" />
          </>
        )}
        {motif === "letter" && (
          <>
            <path
              className="letter-flap-back"
              d="M-67 -37H67L0 10Z"
              fill="var(--purple)"
            />
            <rect
              x="-68"
              y="-38"
              width="136"
              height="82"
              rx="5"
              fill="var(--purple)"
            />
            <path
              className="letter-paper"
              d="M-56 -20H56V36H-56Z"
              fill="var(--cream)"
            />
            <path d="M-67 -35Q0 -15 67 -35V42H-67Z" fill="var(--deep-purple)" />
            <path d="m-66 41 47 -36m86 36L20 5" fill="none" />
            <g className="letter-flap">
              <path d="M-66 -37H66L0 10Z" fill="var(--purple)" />
              <path
                d="m-55 -33 55 38 55 -38"
                fill="none"
                strokeDasharray="2 3"
                opacity=".65"
              />
              <circle cy="5" r="9" />
              <circle cy="5" r="6.5" fill="none" stroke="var(--gold-dark)" />
              <path d="m-3 5 3 -4 3 4 -3 4Z" fill="var(--purple)" />
            </g>
          </>
        )}
      </g>
      {motif !== "comet" &&
        Array.from({ length: 24 }, (_, i) => {
          const angle = (i * Math.PI) / 12,
            radius = 42 + (i % 4) * 14
          return (
            <circle
              className="wish-spark"
              key={i}
              r={i % 3 === 0 ? 1.65 : 1}
              fill={i % 3 === 0 ? "var(--lavender)" : "var(--gold-medium)"}
              style={
                {
                  "--x": Math.cos(angle) * radius + "px",
                  "--y": Math.sin(angle) * radius + "px",
                  animationDelay: (i % 5) * 35 + "ms",
                } as CSSProperties
              }
            />
          )
        })}
    </svg>
  )
}

export function JourneyChapter({
  content,
  onNext,
}: {
  content: Content
  onNext: () => void
}) {
  const [opened, setOpened] = useState(false)
  const [ready, setReady] = useState(false)
  const section = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (!opened || !section.current) return
    section.current
      .querySelector<HTMLElement>(".wish-message")
      ?.focus({ preventScroll: true })
    const effects = section.current
      .getAnimations({ subtree: true })
      .filter((a) => a.effect?.getTiming().iterations !== Infinity)
    let current = true
    Promise.allSettled(effects.map((a) => a.finished)).then(() => {
      if (current) setReady(true)
    })
    return () => {
      current = false
    }
  }, [opened])
  return (
    <section
      ref={section}
      className="wish-chapter"
      data-motif={content.motif}
      data-opened={opened}
      aria-labelledby="chapter-title"
    >
      <h1 id="chapter-title">{content.title}</h1>
      <button
        className="motif-trigger"
        type="button"
        aria-label={content.prompt}
        aria-expanded={opened}
        aria-controls="chapter-message"
        disabled={opened}
        onClick={() => setOpened(true)}
      >
        <Illustration motif={content.motif} />
        <span className="motif-prompt">
          <span>{content.prompt}</span>
        </span>
      </button>
      <div className="wish-fold" inert={!opened}>
        <div>
          <div
            className="wish-message"
            id="chapter-message"
            tabIndex={-1}
            role="region"
            aria-label={content.title}
          >
            {content.message.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
          <Button
            variant="outline"
            className="chapter-next"
            disabled={!ready}
            onClick={onNext}
          >
            {content.next}
          </Button>
        </div>
      </div>
    </section>
  )
}
