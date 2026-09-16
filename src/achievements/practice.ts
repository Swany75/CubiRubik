export type PracticeRun = {
  elapsedMs: number
  started: boolean
  completed: boolean
  timingEligible: boolean
}
export type PracticeStats = {
  completedCount: number
  bestMs: number | null
  lastMs: number | null
  run: PracticeRun | null
}
export const createPracticeStats = (): PracticeStats => ({ completedCount: 0, bestMs: null, lastMs: null, run: null })
export const createPracticeRun = (): PracticeRun => ({ elapsedMs: 0, started: false, completed: false, timingEligible: true })

export function settlePractice(stats: PracticeStats, tick: number | null, now: number): PracticeStats {
  if (tick === null || !stats.run?.started || stats.run.completed) return stats
  return { ...stats, run: { ...stats.run, elapsedMs: stats.run.elapsedMs + Math.max(0, now - tick) } }
}

export function completePractice(stats: PracticeStats): PracticeStats {
  if (!stats.run?.started || stats.run.completed) return stats
  const elapsed = stats.run.timingEligible ? stats.run.elapsedMs : null
  return {
    completedCount: stats.completedCount + 1,
    lastMs: elapsed,
    bestMs: elapsed === null ? stats.bestMs : Math.min(stats.bestMs ?? Infinity, elapsed),
    run: { ...stats.run, completed: true },
  }
}

export function decodePractice(value: unknown, hasPlan: boolean, cursor: number, total: number): PracticeStats {
  const empty = createPracticeStats()
  const finiteTime = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
  if (!value || typeof value !== 'object') {
    // Old sessions have no measured start. Never award a time for an unknown duration.
    if (hasPlan) empty.run = { ...createPracticeRun(), timingEligible: cursor === 0, completed: total === 0 || cursor === total, started: cursor > 0 }
    return empty
  }
  const saved = value as PracticeStats
  const completedCount = Number.isSafeInteger(saved.completedCount) && saved.completedCount >= 0 ? saved.completedCount : 0
  const bestMs = completedCount > 0 && finiteTime(saved.bestMs) ? saved.bestMs : null
  const lastMs = completedCount > 0 && finiteTime(saved.lastMs) ? saved.lastMs : null
  let run: PracticeRun | null = null
  if (hasPlan) {
    const valid = saved.run && finiteTime(saved.run.elapsedMs) && ['started', 'completed', 'timingEligible'].every(key => typeof saved.run![key as keyof PracticeRun] === 'boolean')
    run = valid ? { elapsedMs: saved.run!.elapsedMs, started: saved.run!.started, completed: saved.run!.completed, timingEligible: saved.run!.timingEligible } : { ...createPracticeRun(), timingEligible: cursor === 0, started: cursor > 0 }
    if (cursor > 0 && !run.started) { run.started = true; run.timingEligible = false }
    // A loaded final cursor is already finished, never a new completion event.
    if (cursor === total) run.completed = true
  }
  return { completedCount, bestMs, lastMs, run }
}

export function formatPracticeTime(ms: number): string {
  const seconds = Math.floor(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
