import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

const DURATION = 900

interface Props {
  value: number
  format: (value: number) => string
}

/** Counts up to `value`, and from the old figure to the new one after a refresh. */
export default function AnimatedNumber({ value, format }: Props) {
  const reduced = useReducedMotion()
  // Starting half way keeps the unit (L / Cr) steady for most of the count.
  const [shown, setShown] = useState(value / 2)
  const latest = useRef(shown)

  useEffect(() => {
    if (reduced) return
    const from = latest.current
    let start: number | undefined
    let frame = requestAnimationFrame(function step(now) {
      start ??= now
      const progress = Math.min((now - start) / DURATION, 1)
      const eased = 1 - (1 - progress) ** 4
      latest.current = progress === 1 ? value : from + (value - from) * eased
      setShown(latest.current)
      if (progress < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [value, reduced])

  return (
    <>
      <span aria-hidden>{format(reduced ? value : shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </>
  )
}
