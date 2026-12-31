import { useEffect, useRef } from "react"
import { createFireworks } from "@/lib/fireworks"

export function Fireworks({
  onInitialBurst,
  finale = false,
}: {
  onInitialBurst?: () => void
  finale?: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const burstDelivered = useRef(false)
  const burstCallback = useRef(onInitialBurst)
  useEffect(() => {
    burstCallback.current = onInitialBurst
  }, [onInitialBurst])

  useEffect(() => {
    if (!canvas.current) return
    const engine = createFireworks(
      canvas.current,
      () => {
        if (burstDelivered.current) return
        burstDelivered.current = true
        burstCallback.current?.()
      },
      finale
    )
    engine.start()
    return engine.destroy
  }, [finale])

  return (
    <canvas
      ref={canvas}
      className="pointer-events-none absolute inset-0 size-full"
      aria-hidden="true"
    />
  )
}
