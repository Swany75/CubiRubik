import { useEffect, useState } from 'react'
import { tokens } from './tokens.ts'
export const motion = tokens.motion

/** Evaluate the same cubic Bézier timing curve that CSS uses (solve x before y). */
export function easeStandard(progress: number): number {
  if (progress <= 0) return 0
  if (progress >= 1) return 1
  const [x1, y1, x2, y2] = motion.easing.standard
  const at = (t: number, a: number, b: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3
  let low = 0, high = 1
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2
    if (at(mid, x1, x2) < progress) low = mid
    else high = mid
  }
  return at((low + high) / 2, y1, y2)
}
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setReduced(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  return reduced
}
