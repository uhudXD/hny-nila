import type { AnimationEventHandler } from "react"

const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"]

export function MidnightClock({ atMidnight, onAnimationEnd }: {
  atMidnight: boolean
  onAnimationEnd: AnimationEventHandler<SVGSVGElement>
}) {
  return (
    <svg className="midnight-clock" viewBox="-160 -160 320 320" role="img" aria-label={atMidnight ? "Midnight" : "Analog clock showing 11:59 PM"} onAnimationEnd={onAnimationEnd}>
      <defs>
        <linearGradient id="brass" x2=".8" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="var(--gold-light)" />
          <stop offset=".24" stopColor="var(--gold-medium)" />
          <stop offset=".47" stopColor="var(--gold-dark)" />
          <stop offset=".68" stopColor="var(--gold-light)" />
          <stop offset="1" stopColor="var(--gold-dark)" />
        </linearGradient>
        <radialGradient id="dial" cx=".34" cy=".24" r=".85">
          <stop stopColor="var(--soft-purple)" />
          <stop offset=".46" stopColor="var(--purple)" />
          <stop offset="1" stopColor="var(--midnight)" />
        </radialGradient>
      </defs>
      <g fill="none" stroke="var(--gold-medium)">
        <circle r="151" strokeOpacity=".3" strokeWidth=".7" />
        {[0,90,180,270].map(angle => <path key={angle} transform={`rotate(${angle})`} d="M0 -158 L2.5 -152 0 -146 -2.5 -152Z" fill="var(--gold-medium)" strokeWidth=".5" />)}
      </g>
      <circle r="143" fill="url(#brass)" />
      <circle r="140.5" stroke="var(--purple)" strokeWidth="1" fill="none" />
      <circle r="136" fill="url(#dial)" stroke="var(--gold-light)" />
      <g stroke="var(--gold-medium)" fill="none">
        <circle r="131" strokeWidth=".6" />
        <circle r="114" strokeWidth=".5" opacity=".6" />
        <circle r="83" strokeWidth=".6" opacity=".45" />
        <circle r="80" strokeWidth=".6" strokeDasharray="1 4" opacity=".5" />
        {Array.from({length:60}, (_, i) => (
          <path key={i} transform={`rotate(${i * 6})`} d={i % 5 === 0 ? "M0 -129 L1.8 -123 0 -116 -1.8 -123Z" : "M0 -128v5"} fill="var(--gold-medium)" strokeWidth=".9" />
        ))}
      </g>
      <g fill="var(--gold-light)" textAnchor="middle" dominantBaseline="central" fontFamily="var(--font-heading)" fontSize="18">
        {numerals.map((label,i) => <text key={label} x={100 * Math.sin(i * Math.PI / 6)} y={-100 * Math.cos(i * Math.PI / 6)}>{label}</text>)}
      </g>
      <g fill="none" stroke="var(--gold-medium)" strokeWidth=".7" opacity=".65">
        {Array.from({length:8}, (_,i) => <path key={i} transform={`rotate(${i*45})`} d="M0 -7 Q-10 -28 0 -64 Q10 -28 0 -7Z M0 -18V-54" />)}
      </g>
      <g id="hour-hand" transform="rotate(-0.5 0 0)">
        <path d="M0 -74 L5 -53 2.4 -44 2.4 9 0 14 -2.4 9 -2.4 -44 -5 -53Z" fill="url(#brass)" stroke="var(--deep-purple)" strokeWidth=".9" />
      </g>
      <g id="minute-hand" transform="rotate(-6 0 0)">
        <path d="M0 -126 L2.8 -90 1.5 -76 1.5 13 0 19 -1.5 13 -1.5 -76 -2.8 -90Z" fill="var(--gold-light)" stroke="var(--gold-dark)" strokeWidth=".8" />
      </g>
      <circle r="6" fill="url(#brass)" stroke="var(--deep-purple)" />
      <circle className="frame-highlight" r="142" fill="none" stroke="var(--gold-light)" strokeWidth="2" opacity="0" />
      <circle className="midnight-pulse" r="145" fill="none" stroke="var(--gold-primary)" strokeWidth="1.4" opacity="0" />
      <circle r="2.4" fill="var(--purple)" />
    </svg>
  )
}
