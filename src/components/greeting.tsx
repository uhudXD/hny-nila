import { Button } from "@/components/ui/button"
import { useLayoutEffect, useRef, useState } from "react"
import { recipient } from "@/lib/recipient"
import "./greeting.css"

const year = "2027"
const width = 300
const height = 134
const baseline = 106

function GoldenYear() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useLayoutEffect(() => {
    const layer = canvas.current
    const ctx = layer?.getContext("2d")
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    if (!ctx || !layer || motion.matches) return

    const mask = document.createElement("canvas")
    mask.width = width
    mask.height = height
    const ink = mask.getContext("2d")
    if (!ink) return
    const style = getComputedStyle(layer)
    ink.font = "104px " + style.fontFamily
    ink.textAlign = "center"
    ink.fillText(year, width / 2, baseline)
    const pixels = ink.getImageData(0, 0, width, height).data
    const grains: { x: number; y: number; dx: number; dy: number }[] = []
    for (let y = 2; y < height; y += 4) {
      for (let x = 2; x < width; x += 4) {
        if (pixels[(y * width + x) * 4 + 3] < 100) continue
        const angle = Math.random() * Math.PI * 2
        const distance = 12 + Math.random() * 36
        grains.push({
          x,
          y,
          dx: distance * Math.cos(angle),
          dy: distance * Math.sin(angle),
        })
      }
    }
    const ratio = Math.min(devicePixelRatio, 2)
    layer.width = width * ratio
    layer.height = height * ratio
    ctx.scale(ratio, ratio)
    ctx.fillStyle = style.color
    let elapsed = 0
    let previous = 0
    let finished = false
    let frame = 0
    const clear = () => {
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, width, height)
    }
    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height)
      if (previous) elapsed += now - previous
      previous = now
      const progress = Math.max(0, Math.min(1, (elapsed - 160) / 1050))
      const scatter = (1 - progress) ** 3
      ctx.globalAlpha = Math.min(1, progress * 5, (1 - progress) * 4) * 0.85
      for (const grain of grains) {
        ctx.fillRect(
          grain.x + grain.dx * scatter,
          grain.y + grain.dy * scatter,
          1.7,
          1.7
        )
      }
      finished = progress === 1
      if (!finished) frame = requestAnimationFrame(draw)
    }
    const visibility = () => {
      cancelAnimationFrame(frame)
      previous = 0
      if (!document.hidden && !finished && !motion.matches)
        frame = requestAnimationFrame(draw)
    }
    visibility()
    document.addEventListener("visibilitychange", visibility)
    motion.addEventListener("change", clear)
    return () => {
      clear()
      document.removeEventListener("visibilitychange", visibility)
      motion.removeEventListener("change", clear)
    }
  }, [])

  return (
    <span className="golden-year">
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <text
          x={width / 2}
          y={baseline}
          textAnchor="middle"
          fontSize="104"
          fill="currentColor"
        >
          {year}
        </text>
      </svg>
      <canvas ref={canvas} aria-hidden="true" />
      <span className="sr-only">{year}</span>
    </span>
  )
}

export function Greeting({ onNext }: { onNext: () => void }) {
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const settle = () => {
      if (motion.matches) setReady(true)
    }
    settle()
    motion.addEventListener("change", settle)
    return () => motion.removeEventListener("change", settle)
  }, [])
  return (
    <section className="greeting" aria-label="Hello, 2027">
      <div className="greeting-heading">
        <p className="eyebrow greeting-eyebrow">A NEW CHAPTER BEGINS</p>
        <h1 className="greeting-title">
          <span className="greeting-salute">Happy New Year</span> <GoldenYear />
        </h1>
        <p className="greeting-name">
          <i>{recipient.name}</i>
        </p>
        <svg
          onAnimationEnd={(event) => {
            if (event.animationName === "fade-in") setReady(true)
          }}
          preserveAspectRatio="none"
          className="greeting-ornament"
          width="84"
          height="12"
          viewBox="0 0 84 12"
          aria-hidden="true"
        >
          <path d="M1 6h30m22 0h30" stroke="currentColor" opacity=".55" />
          <path
            d="M42 1q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5Z"
            fill="currentColor"
          />
        </svg>
      </div>
      <Button
        variant="outline"
        className="chapter-next"
        style={{ visibility: ready ? "visible" : "hidden" }}
        disabled={!ready}
        onClick={onNext}
      >
        Something for You
      </Button>
    </section>
  )
}
