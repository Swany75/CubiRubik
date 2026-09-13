import { create } from 'zustand'
import { availableSkin, isSkinUnlocked, normalizeUnlocks } from '../achievements/catalog.ts'
import type { CubeSkinId } from '../appearance/cube-skins.ts'
import { createCubeDraft } from '../cube-engine/input.ts'
import type { CubeDraft } from '../cube-engine/input.ts'
import type { Color } from '../cube-engine/index.ts'
import { useCubeStore } from './cube-store.ts'
import { DEFAULT_METHOD, SOLVER_METHODS } from '../cube-engine/methods.ts'

export type SessionData = {
  draft: CubeDraft; step: number; selected: Color | null; attempted: boolean
  resolving: boolean; panelOpen: boolean
  skin: CubeSkinId; unlockedAchievements: string[]; unlockedSkins: CubeSkinId[]
  theme: 'light' | 'dark'; symbols: boolean; speed: number; guideSeen: boolean; methodId: string
}
export const createSessionData = (): SessionData => ({
  draft: createCubeDraft(), step: 0, selected: 'white', attempted: false,
  resolving: false, panelOpen: true, skin: 'classic', unlockedAchievements: [], unlockedSkins: ['classic'], theme: 'light', symbols: false, speed: 1, guideSeen: false, methodId: DEFAULT_METHOD,
})
type SessionStore = SessionData & {
  playing: boolean; storageStatus: 'saved' | 'unavailable' | 'recovered'
  update: (patch: Partial<SessionData>) => void
  resetInput: () => void
  selectMethod: (methodId: string) => void
}
export const useSessionStore = create<SessionStore>((set, get) => ({
  ...createSessionData(), playing: false, storageStatus: 'saved',
  update: patch => set(state => {
    const achievements = patch.unlockedAchievements ?? state.unlockedAchievements
    const skin = isSkinUnlocked(patch.skin, achievements) ? patch.skin : availableSkin(state.skin, achievements)
    // Achievement history is authoritative; unlockedSkins is a derived legacy field.
    return { ...patch, ...normalizeUnlocks(achievements, skin) }
  }),
  selectMethod: methodId => {
    if (!SOLVER_METHODS.some(method => method.id === methodId)) throw new Error('Método no disponible.')
    if (get().methodId === methodId) return
    useCubeStore.setState(state => ({ solution: null, cursor: 0, stepTarget: null, active: null, queue: [], revision: state.revision + 1 }))
    set({ methodId, playing: false })
  },
  resetInput: () => set({ draft: createCubeDraft(), step: 0, selected: 'white', attempted: false, resolving: false, panelOpen: true, playing: false }),
}))
