import { useEffect, useRef } from 'react'

export type CoinMood = 'idle' | 'hiding' | 'peeking' | 'sad' | 'happy'

export interface Point {
  x: number
  y: number
}

interface Props {
  mood: CoinMood
  /** Viewport point to look at. Without one, the eyes follow the mouse. */
  lookAt?: Point
  className?: string
}

const MAX_LOOK = 8

const MOUTHS: Record<CoinMood, string> = {
  idle: 'M102 152 Q120 166 138 152',
  hiding: 'M110 156 Q120 160 130 156',
  peeking: 'M106 154 Q124 166 136 150',
  sad: 'M104 162 Q120 146 136 162',
  happy: 'M96 148 Q120 180 144 148',
}

/** Where each hand goes, relative to resting beside the coin */
const HANDS: Record<CoinMood, [left: string, right: string]> = {
  idle: ['0px, 0px', '0px, 0px'],
  hiding: ['56px, -76px', '-56px, -76px'],
  peeking: ['56px, -76px', '-50px, -38px'],
  sad: ['0px, 6px', '0px, 6px'],
  happy: ['-8px, -66px', '8px, -66px'],
}

function Hand({ x, move }: { x: number; move: string }) {
  return (
    <g
      className="transition-transform duration-400 ease-out-soft"
      style={{ transform: `translate(${move})` }}
    >
      <g transform={`translate(${x} 188)`} stroke="#c97a0a" strokeWidth="3" strokeLinecap="round">
        <path
          d="M-25 4 V-12 a8 8 0 0 1 16 -4 a9 9 0 0 1 18 0 a8 8 0 0 1 16 4 V4 a25 22 0 0 1 -50 0 Z"
          fill="#f7b733"
          strokeLinejoin="round"
        />
        <path d="M-9 -15 V-1 M9 -15 V-1" />
      </g>
    </g>
  )
}

const centred = { transformBox: 'fill-box', transformOrigin: 'center' } as const

/** Decorative rupee coin that reacts to the login form. */
export default function CoinBuddy({ mood, lookAt, className = '' }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const x = lookAt?.x
  const y = lookAt?.y

  useEffect(() => {
    const look = (toX: number, toY: number) => {
      const element = svg.current
      if (!element) return
      const box = element.getBoundingClientRect()
      const dx = toX - (box.left + box.width / 2)
      const dy = toY - (box.top + box.height * 0.42)
      const distance = Math.hypot(dx, dy) || 1
      const reach = Math.min(distance / 20, MAX_LOOK) / distance
      element.style.setProperty('--look-x', `${dx * reach}px`)
      element.style.setProperty('--look-y', `${dy * reach}px`)
    }
    if (x !== undefined && y !== undefined) {
      look(x, y)
      return
    }
    const onMove = (event: PointerEvent) => look(event.clientX, event.clientY)
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [x, y])

  const [leftHand, rightHand] = HANDS[mood]

  return (
    <svg ref={svg} viewBox="0 0 240 272" className={`overflow-visible ${className}`} aria-hidden>
      <defs>
        <linearGradient id="coin-face" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9a3" />
          <stop offset="0.55" stopColor="#fbc84a" />
          <stop offset="1" stopColor="#f0a020" />
        </linearGradient>
      </defs>

      {/* The pile it sits on */}
      {[252, 238, 224].map((top, index) => (
        <g key={top} transform={`translate(${[0, 7, -4][index]} 0)`}>
          <path
            d={`M56 ${top - 8} v9 a64 14 0 0 0 128 0 v-9`}
            fill="#d98a12"
            stroke="#b56d08"
            strokeWidth="1.5"
          />
          <ellipse cx="120" cy={top - 8} rx="64" ry="14" fill="#fbc84a" stroke="#d98a12" />
        </g>
      ))}

      <g
        key={mood === 'sad' || mood === 'happy' ? mood : 'calm'}
        className={mood === 'sad' ? 'animate-shake' : mood === 'happy' ? 'animate-flip' : ''}
        style={centred}
      >
        <circle cx="120" cy="120" r="96" fill="#d98a12" />
        <circle cx="120" cy="116" r="96" fill="url(#coin-face)" />
        <circle
          cx="120"
          cy="116"
          r="83"
          fill="none"
          stroke="#d98a12"
          strokeWidth="3"
          strokeDasharray="2 8"
          strokeLinecap="round"
        />
        <text x="120" y="76" textAnchor="middle" fontSize="36" fontWeight="800" fill="#b56d08">
          ₹
        </text>

        {mood === 'happy' ? (
          <g fill="none" stroke="#3b1d6e" strokeWidth="7" strokeLinecap="round">
            <path d="M76 116 Q90 98 104 116" />
            <path d="M136 116 Q150 98 164 116" />
          </g>
        ) : (
          <g className="animate-blink" style={centred}>
            <ellipse cx="90" cy="112" rx="17" ry="20" fill="#fff" />
            <ellipse cx="150" cy="112" rx="17" ry="20" fill="#fff" />
            <g
              className="transition-transform duration-150 ease-out"
              style={{ transform: 'translate(var(--look-x, 0px), var(--look-y, 0px))' }}
            >
              <circle cx="90" cy="112" r="8.5" fill="#2b0b70" />
              <circle cx="150" cy="112" r="8.5" fill="#2b0b70" />
              <circle cx="93" cy="109" r="2.5" fill="#fff" />
              <circle cx="153" cy="109" r="2.5" fill="#fff" />
            </g>
          </g>
        )}

        <ellipse cx="66" cy="142" rx="11" ry="7" fill="#f58a5b" opacity="0.5" />
        <ellipse cx="174" cy="142" rx="11" ry="7" fill="#f58a5b" opacity="0.5" />
        <path
          d={MOUTHS[mood]}
          fill="none"
          stroke="#3b1d6e"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      <Hand x={34} move={leftHand} />
      <Hand x={206} move={rightHand} />
    </svg>
  )
}
