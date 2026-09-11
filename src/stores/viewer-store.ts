import { create } from 'zustand'

type ViewerState = { ready: boolean; setReady: () => void; whiteDown: boolean; setWhiteDown: (value: boolean) => void }

export const useViewerStore = create<ViewerState>((set) => ({
  ready: false,
  setReady: () => set({ ready: true }),
  whiteDown: false,
  setWhiteDown: (whiteDown) => set({ whiteDown }),
}))
