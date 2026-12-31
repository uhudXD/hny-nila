type Pattern = "chrysanthemum" | "willow" | "ring" | "heart"
type Point = { x: number; y: number }
type Spark = Point & {
  vx: number
  vy: number
  age: number
  life: number
  drag: number
  gravity: number
  color: string
  radius: number
  trail: Point[]
  trailLength: number
  glitter: boolean
}
type Cue = {
  time: number
  x: number
  y: number
  pattern: Pattern
  color: number
}
type Rocket = Cue & { age: number; lift: number; first: boolean }

// Positions are fractions of the stage. Velocities use stage-widths per second
// on both axes so a round shell stays round on tall screens.
const openingScore: Cue[] = [
  { time: 0, x: 0.5, y: 0.25, pattern: "chrysanthemum", color: 0 },
  { time: 1.55, x: 0.22, y: 0.31, pattern: "willow", color: 1 },
  { time: 2.25, x: 0.81, y: 0.22, pattern: "ring", color: 0 },
  { time: 3.15, x: 0.32, y: 0.2, pattern: "heart", color: 2 },
  { time: 3.8, x: 0.76, y: 0.33, pattern: "chrysanthemum", color: 3 },
  { time: 5.2, x: 0.17, y: 0.26, pattern: "ring", color: 1 },
  { time: 7.1, x: 0.79, y: 0.22, pattern: "willow", color: 0 },
]
const budget = 240
const tau = 2 * Math.PI

export function createFireworks(
  canvas: HTMLCanvasElement,
  onInitialBurst?: () => void,
  finale = false
) {
  const score: Cue[] = finale
    ? [
        { time: 0, x: 0.22, y: 0.25, pattern: "willow", color: 0 },
        { time: 0.12, x: 0.78, y: 0.25, pattern: "willow", color: 0 },
        { time: 0.65, x: 0.5, y: 0.17, pattern: "heart", color: 2 },
        { time: 2.2, x: 0.16, y: 0.32, pattern: "ring", color: 1 },
        { time: 2.38, x: 0.84, y: 0.32, pattern: "ring", color: 3 },
        { time: 3.8, x: 0.32, y: 0.18, pattern: "chrysanthemum", color: 0 },
        { time: 4.05, x: 0.68, y: 0.18, pattern: "chrysanthemum", color: 0 },
        { time: 5.5, x: 0.5, y: 0.12, pattern: "willow", color: 3 },
      ]
    : openingScore
  const ctx = canvas.getContext("2d")
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  const styles = getComputedStyle(canvas)
  const colors = ["--gold-primary", "--lavender", "--soft-pink", "--cream"].map(
    (token) => styles.getPropertyValue(token).trim()
  )
  const sparks: Spark[] = []
  const rockets: Rocket[] = []
  let width = 1,
    height = 1,
    elapsed = 0,
    cueIndex = 0,
    nextAmbient = 12
  let frame = 0,
    previous = 0,
    active = false,
    notified = false

  function notify() {
    if (notified) return
    notified = true
    onInitialBurst?.()
  }

  function resize() {
    const rect = canvas.getBoundingClientRect()
    width = Math.max(1, rect.width)
    height = Math.max(1, rect.height)
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx?.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
  }

  function spark(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: string,
    life: number
  ): Spark {
    return {
      x,
      y,
      vx,
      vy,
      color,
      life,
      age: 0,
      drag: 1.1,
      gravity: 0.13,
      radius: 0.95,
      trail: [],
      trailLength: 4,
      glitter: false,
    }
  }

  function burst(rocket: Rocket) {
    const { x, y, pattern, color } = rocket
    const count = pattern === "chrysanthemum" ? 72 : 48
    // Reserve room for the complete outline before emitting the new shell.
    sparks.splice(0, Math.max(0, sparks.length + count - budget))
    for (let i = 0; i < count; i++) {
      const angle = (tau * i) / count
      const speed = pattern === "chrysanthemum" && i % 2 ? 0.22 : 0.39
      let vx = Math.sin(angle) * speed,
        vy = -Math.cos(angle) * speed
      if (pattern === "heart") {
        vx = 0.34 * Math.sin(angle) ** 3
        vy =
          -0.021 *
          (13 * Math.cos(angle) -
            5 * Math.cos(2 * angle) -
            2 * Math.cos(3 * angle) -
            Math.cos(4 * angle))
      }
      const willow = pattern === "willow"
      const p = spark(
        x,
        y,
        vx,
        vy,
        colors[i % 7 === 0 ? 3 : color],
        (willow ? 2.5 : 1.6) + Math.random() * 0.45
      )
      p.gravity = willow ? 0.18 : 0.085
      p.trailLength = willow ? 11 : 4
      p.glitter = i % 5 === 0
      sparks.push(p)
    }
    if (rocket.first) notify()
  }

  function dot(
    x: number,
    y: number,
    radius: number,
    color: string,
    alpha: number
  ) {
    if (!ctx) return
    ctx.globalAlpha = alpha
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x * width, y * height, radius, 0, tau)
    ctx.fill()
  }

  function update(dt: number) {
    if (!ctx) return
    while (cueIndex < score.length && elapsed >= score[cueIndex].time) {
      rockets.push({
        ...score[cueIndex],
        age: 0,
        lift: 0.92,
        first: cueIndex === 0,
      })
      cueIndex++
    }
    if (elapsed >= nextAmbient) {
      const side = Math.random() < 0.5 ? 0.18 : 0.82
      const cue = score[Math.floor(Math.random() * score.length)]
      rockets.push({ ...cue, x: side, age: 0, lift: 1.1, first: false })
      nextAmbient = elapsed + 5 + Math.random() * 3
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]
      r.age += dt
      const t = Math.min(1, r.age / r.lift)
      const x = r.x + (0.5 - r.x) * 0.22 * (1 - t)
      const y = 1.02 - (1.02 - r.y) * (0.46 * t + 0.54 * t * t)
      if (t === 1) {
        rockets.splice(i, 1)
        burst(r)
        continue
      }
      dot(x, y, 4, colors[0], 0.15)
      dot(x, y, 1.45, colors[3], 0.95)
      if (sparks.length < budget) {
        const ember = spark(
          x,
          y,
          (Math.random() - 0.5) * 0.024,
          0.035,
          colors[0],
          0.28
        )
        ember.radius = 0.72
        sparks.push(ember)
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]
      p.age += dt
      if (p.age >= p.life) {
        sparks.splice(i, 1)
        continue
      }
      const fade = (1 - p.age / p.life) ** 1.35
      p.trail.push({ x: p.x, y: p.y })
      if (p.trail.length > p.trailLength) p.trail.shift()
      const damping = Math.exp(-p.drag * dt)
      p.vx *= damping
      p.vy = p.vy * damping + p.gravity * dt
      p.x += p.vx * dt
      p.y += (p.vy * dt * width) / height
      ctx.beginPath()
      ctx.moveTo(p.trail[0].x * width, p.trail[0].y * height)
      if (p.trailLength > 4) {
        for (let j = 2; j < p.trail.length; j += 2) {
          ctx.lineTo(p.trail[j].x * width, p.trail[j].y * height)
        }
      }
      ctx.lineTo(p.x * width, p.y * height)
      ctx.strokeStyle = p.color
      ctx.lineWidth = p.radius
      ctx.globalAlpha = fade * 0.54
      ctx.stroke()
      dot(p.x, p.y, p.radius, p.color, fade)
      if (p.glitter && p.age > p.life * 0.46 && sparks.length < budget) {
        p.glitter = false
        sparks.push(
          spark(p.x, p.y, p.vx + 0.025, p.vy - 0.045, colors[3], 0.35)
        )
      }
    }
  }

  function draw(now: number) {
    if (!active || !ctx) return
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0
    previous = now
    elapsed += dt
    ctx.clearRect(0, 0, width, height)
    if (motion.matches) {
      const alpha = Math.max(0, 1 - elapsed / 0.5)
      for (let i = 0; i < 12; i++) {
        const angle = (tau * i) / 12
        dot(
          0.5 + 0.09 * Math.cos(angle),
          0.25 + (0.09 * Math.sin(angle) * width) / height,
          1.3,
          colors[0],
          alpha * 0.65
        )
      }
      if (!alpha) {
        stop()
        return
      }
    } else {
      update(dt)
    }
    if (active) frame = requestAnimationFrame(draw)
  }

  function stop() {
    active = false
    cancelAnimationFrame(frame)
    previous = 0
    ctx?.clearRect(0, 0, width, height)
  }

  function reset() {
    stop()
    sparks.length = rockets.length = 0
    cueIndex = elapsed = 0
    nextAmbient = 12
    notified = false
  }

  function start() {
    if (active) return
    active = true
    if (!ctx || motion.matches) notify()
    if (ctx && active && !document.hidden) frame = requestAnimationFrame(draw)
  }

  function motionChanged() {
    if (!active) return
    stop()
    sparks.length = rockets.length = 0
    elapsed = 0
    start()
  }

  function visibilityChanged() {
    cancelAnimationFrame(frame)
    previous = 0
    if (!document.hidden && active && ctx) frame = requestAnimationFrame(draw)
  }
  document.addEventListener("visibilitychange", visibilityChanged)
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  motion.addEventListener("change", motionChanged)
  return {
    start,
    stop,
    reset,
    destroy() {
      reset()
      observer.disconnect()
      document.removeEventListener("visibilitychange", visibilityChanged)
      motion.removeEventListener("change", motionChanged)
    },
  }
}
