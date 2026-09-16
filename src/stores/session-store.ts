import { create } from 'zustand'
import { availableSkin, isSkinUnlocked, normalizeUnlocks } from '../achievements/catalog.ts'
import type { CubeSkinId, ColorPaletteId } from '../appearance/cube-skins.ts'
import { isPaletteUnlocked } from '../achievements/catalog.ts'
import { isColorPaletteId } from '../appearance/cube-skins.ts'
import { createCubeDraft } from '../cube-engine/input.ts'
import type { CubeDraft } from '../cube-engine/input.ts'
import type { Color, Move } from '../cube-engine/index.ts'
import { useCubeStore } from './cube-store.ts'
import { DEFAULT_METHOD, SOLVER_METHODS } from '../cube-engine/methods.ts'
import { normalizeAppearance, normalizeCustomColors } from '../appearance/custom-colors.ts'
import type { AppearanceMode, CustomColors } from '../appearance/custom-colors.ts'

export type SessionData = {
  draft: CubeDraft; step: number; selected: Color | null; attempted: boolean
  resolving: boolean; panelOpen: boolean; hideMoves: boolean
  panelMode: 'manual' | 'guided'; manualHistory: Move[]; achievementEligible: boolean
  skin: CubeSkinId; unlockedAchievements: string[]; unlockedSkins: CubeSkinId[]
  palette: ColorPaletteId
  appearanceMode: AppearanceMode; customColors: CustomColors
  theme: 'light' | 'dark'; symbols: boolean; speed: number; guideSeen: boolean; methodId: string
}
export const createSessionData = (): SessionData => ({
  draft: createCubeDraft(), step: 0, selected: 'white', attempted: false, hideMoves: false,
  panelMode: 'manual', manualHistory: [], achievementEligible: true,
  appearanceMode: 'skin', customColors: normalizeCustomColors(null), palette: 'classic',
  resolving: false, panelOpen: true, skin: 'classic', unlockedAchievements: [], unlockedSkins: ['classic'], theme: 'light', symbols: false, speed: 1, guideSeen: false, methodId: DEFAULT_METHOD,
})
type SessionStore = SessionData & {
  playing: boolean; celebrating: boolean; storageStatus: 'saved' | 'unavailable' | 'recovered'
  update: (patch: Partial<SessionData>) => void
  resetInput: () => void
  selectMethod: (methodId: string) => void
  manualMove: (move: Move) => void
}
export const useSessionStore = create<SessionStore>((set, get) => ({
  ...createSessionData(), playing: false, celebrating: false, storageStatus: 'saved',
  manualMove: move => {
    set({ playing: false })
    set(state => ({ manualHistory: [...state.manualHistory, move].slice(-500) }))
    useCubeStore.getState().enqueue([move])
  },
  update: patch => set(state => {
    const achievements = patch.unlockedAchievements ?? state.unlockedAchievements
    const legacyPalette = isColorPaletteId(patch.skin) ? patch.skin : undefined
    const requestedSkin = patch.skin ?? state.skin
    const skin = isSkinUnlocked(requestedSkin, achievements) ? requestedSkin : availableSkin(state.skin, achievements)
    const requestedPalette = patch.palette ?? legacyPalette ?? state.palette
    const palette = isPaletteUnlocked(requestedPalette, achievements) ? requestedPalette : 'classic'
    // Achievement history is authoritative; unlockedSkins is a derived legacy field.
    return { ...patch, ...normalizeUnlocks(achievements, skin), palette,
      ...normalizeAppearance(patch.appearanceMode ?? state.appearanceMode, patch.customColors ?? state.customColors, achievements) }
  }),
  selectMethod: methodId => {
    if (!SOLVER_METHODS.some(method => method.id === methodId)) throw new Error('Método no disponible.')
    if (get().methodId === methodId) return
    useCubeStore.setState(state => ({ solution: null, cursor: 0, stepTarget: null, active: null, queue: [], revision: state.revision + 1, practice: { ...state.practice, run: null }, practiceTick: null }))
    set({ methodId, playing: false })
  },
  resetInput: () => set({ draft: createCubeDraft(), step: 0, selected: 'white', attempted: false, resolving: false, panelOpen: true, playing: false, panelMode: 'manual', manualHistory: [], achievementEligible: true }),
}))
