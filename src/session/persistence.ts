import { isCubeSkinId } from '../appearance/cube-skins.ts'
import { normalizeAppearance } from '../appearance/custom-colors.ts'
import { isColorPaletteId } from '../appearance/cube-skins.ts'
import { guidedPlan, quarterTurns } from '../cube-engine/guided-plan.ts'
import { normalizeUnlocks, practiceRewards } from '../achievements/catalog.ts'
import { decodePractice, settlePractice } from '../achievements/practice.ts'
import type { PracticeStats } from '../achievements/practice.ts'
import { FACES, FACE_COLORS, applyMoves, isSolved, parseMove } from '../cube-engine/index.ts'
import type { CubeState, Color } from '../cube-engine/index.ts'
import { countEditableColors, validateCubeInput } from '../cube-engine/input.ts'
import type { CubeDraft } from '../cube-engine/input.ts'
import type { ResolutionPlan } from '../cube-engine/methods.ts'
import { SOLVER_METHODS } from '../cube-engine/methods.ts'
import { useCubeStore } from '../stores/cube-store.ts'
import { createSessionData, useSessionStore } from '../stores/session-store.ts'
import type { SessionData } from '../stores/session-store.ts'
import { useViewerStore } from '../stores/viewer-store.ts'

export const SESSION_KEY = 'cubirubik.session.v1'
export type SavedSession = { version: 1; ui: SessionData; cube: CubeState; solution: ResolutionPlan | null; cursor: number; practice?: PracticeStats }

function validDraft(value: unknown): value is CubeDraft {
  if (!value || typeof value !== 'object') return false
  const draft = value as CubeDraft
  const colors = Object.values(FACE_COLORS)
  return FACES.every(face => Array.isArray(draft[face]) && draft[face].length === 9 &&
    draft[face][4] === FACE_COLORS[face] && draft[face].every(color => color === null || colors.includes(color))) &&
    Object.values(countEditableColors(draft)).every(count => count <= 8)
}

export function decodeSession(raw: string): SavedSession | null {
  try {
    const saved = JSON.parse(raw) as SavedSession
    if (saved.version !== 1 || !saved.ui || !validDraft(saved.ui.draft) || !validDraft(saved.cube) || !validateCubeInput(saved.cube).valid) return null
    const ui = saved.ui
    if (!Number.isInteger(ui.step) || ui.step < 0 || ui.step > 5 ||
      (ui.selected !== null && !Object.values(FACE_COLORS).includes(ui.selected as Color)) ||
      !['resolving', 'panelOpen', 'symbols', 'guideSeen', 'attempted'].every(key => typeof ui[key as keyof SessionData] === 'boolean') ||
      !['light', 'dark'].includes(ui.theme) || ![0.5, 1, 1.5, 2].includes(ui.speed) ||
      (ui.hideMoves !== undefined && typeof ui.hideMoves !== 'boolean') ||
      (ui.panelMode !== undefined && !['manual', 'guided'].includes(ui.panelMode)) ||
      (ui.palette !== undefined && typeof ui.palette !== 'string') ||
      (ui.manualHistory !== undefined && (!Array.isArray(ui.manualHistory) || ui.manualHistory.length > 500 || !ui.manualHistory.every(move => { try { parseMove(move); return true } catch { return false } }))) ||
      (ui.achievementEligible !== undefined && typeof ui.achievementEligible !== 'boolean') ||
      (ui.unlockedAchievements !== undefined && (!Array.isArray(ui.unlockedAchievements) || !ui.unlockedAchievements.every(id => typeof id === 'string'))) ||
      (ui.unlockedSkins !== undefined && (!Array.isArray(ui.unlockedSkins) || !ui.unlockedSkins.every(isCubeSkinId))) ||
      !SOLVER_METHODS.some(method => method.id === ui.methodId)) return null
    if (!Number.isInteger(saved.cursor) || saved.cursor < 0) return null
    if (saved.solution) {
      const plan = saved.solution
      if (!Array.isArray(plan.moves) || plan.moves.length > 10000 || saved.cursor > plan.moves.length ||
        !Array.isArray(plan.phases) || !plan.phases.length || plan.phases.length > 100 ||
        !plan.phases.every(phase => typeof phase.id === 'string' && typeof phase.label === 'string' && Array.isArray(phase.moves))) return null
      plan.moves.forEach(parseMove)
      if (JSON.stringify(plan.phases.flatMap(phase => phase.moves)) !== JSON.stringify(plan.moves)) return null
      if (!isSolved(applyMoves(saved.cube, plan.moves.slice(saved.cursor)))) return null
      // Upgrade old half-turn plans without changing the committed cube.
      saved.cursor = quarterTurns(plan.moves.slice(0, saved.cursor)).length
      saved.solution = guidedPlan(plan)
    } else if (saved.cursor !== 0) return null
    // Whitelist UI fields so stored data cannot override store actions.
    const clean = createSessionData()
    for (const key of Object.keys(clean) as (keyof SessionData)[]) if (ui[key] !== undefined) Object.assign(clean, { [key]: ui[key] })
    // Older v1 sessions predate skins. Preserve their cube and progress.
    if (isColorPaletteId(ui.skin) && ui.skin !== 'classic' && ui.palette === undefined) Object.assign(clean, { palette: ui.skin, skin: 'classic' })
    Object.assign(clean, normalizeUnlocks(clean.unlockedAchievements, clean.skin))
    Object.assign(clean, normalizeAppearance(clean.appearanceMode, clean.customColors, clean.unlockedAchievements))
    const practice = decodePractice(saved.practice, !!saved.solution, saved.cursor, saved.solution?.moves.length ?? 0)
    return { version: 1, ui: clean, cube: saved.cube, solution: saved.solution, cursor: saved.cursor, practice }
  } catch { return null }
}

export function captureSession(): SavedSession {
  const cube = useCubeStore.getState(), current = useSessionStore.getState(), ui = createSessionData()
  for (const key of Object.keys(ui) as (keyof SessionData)[]) Object.assign(ui, { [key]: current[key] })
  Object.assign(ui, normalizeUnlocks(ui.unlockedAchievements, ui.skin))
  Object.assign(ui, normalizeAppearance(ui.appearanceMode, ui.customColors, ui.unlockedAchievements))
  // Never persist an in-flight transform: cube and cursor are committed together.
  return { version: 1, ui, cube: cube.cube, solution: cube.solution, cursor: cube.cursor, practice: settlePractice(cube.practice, cube.practiceTick, performance.now()) }
}

export function startPersistence(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  try {
    const raw = storage.getItem(SESSION_KEY)
    if (raw) {
      const saved = decodeSession(raw)
      if (saved) {
        useSessionStore.setState({ ...saved.ui, playing: false, celebrating: false })
        useCubeStore.setState({ cube: saved.cube, solution: saved.solution, cursor: saved.cursor, active: null, queue: [], stepTarget: null, practice: saved.practice!, practiceActive: false, practiceTick: null })
        useViewerStore.getState().setWhiteDown(saved.ui.resolving)
      } else useSessionStore.setState({ storageStatus: 'recovered' })
    }
  } catch { useSessionStore.setState({ storageStatus: 'unavailable' }) }
  let writing = false
  const save = () => {
    if (writing) return
    writing = true
    try { storage.setItem(SESSION_KEY, JSON.stringify(captureSession())) }
    catch { useSessionStore.setState({ storageStatus: 'unavailable' }) }
    finally { writing = false }
  }
  const syncPractice = () => {
    const ui = useSessionStore.getState()
    const earned = practiceRewards(useCubeStore.getState().practice).filter(id => !ui.unlockedAchievements.includes(id))
    if (earned.length) ui.update({ unlockedAchievements: [...ui.unlockedAchievements, ...earned] })
    save()
  }
  const unsubscribeCube = useCubeStore.subscribe(syncPractice)
  const unsubscribeUI = useSessionStore.subscribe(save)
  syncPractice()
  return () => { unsubscribeCube(); unsubscribeUI() }
}
