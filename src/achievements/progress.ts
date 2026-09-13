import { useSessionStore } from '../stores/session-store.ts'
import type { ResolutionPlan } from '../cube-engine/methods.ts'
import type { AchievementId } from './catalog.ts'
export { ACHIEVEMENT_ORDER, ACHIEVEMENT_SKINS } from './catalog.ts'
export type { AchievementId } from './catalog.ts'

export function unlockAchievement(id: AchievementId) {
  const state = useSessionStore.getState()
  if (state.unlockedAchievements.includes(id)) return false
  const unlockedAchievements = [...state.unlockedAchievements, id]
  state.update({ unlockedAchievements })
  return true
}

const PHASE_ACHIEVEMENTS: Record<string, AchievementId> = {
  'white-cross': 'cross-white', 'white-corners': 'white-corners', 'second-layer': 'second-layer',
  'yellow-cross': 'yellow-cross', 'yellow-corner-permutation': 'yellow-corners', 'yellow-corner-orientation': 'orient-corners',
}

/** Only completed forward moves can earn rewards; loading a plan cannot. */
export function achievementsReached(plan: ResolutionPlan, previousCursor: number, cursor: number): AchievementId[] {
  if (cursor <= previousCursor || cursor > plan.moves.length) return []
  const reached: AchievementId[] = []
  let end = 0
  for (const phase of plan.phases) {
    end += phase.moves.length
    const id = PHASE_ACHIEVEMENTS[phase.id]
    if (id && end > previousCursor && end <= cursor) reached.push(id)
  }
  if (cursor === plan.moves.length) reached.push('solved')
  return reached
}
