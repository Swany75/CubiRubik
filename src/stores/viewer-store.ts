import { create } from 'zustand'

type ViewerState = { ready: boolean; setReady: () => void; whiteDown: boolean; setWhiteDown: (value: boolean) => void; cameraReset: number; resetCamera: () => void }

export const useViewerStore = create<ViewerState>((set) => ({
  ready: false,
  cameraReset: 0,
  resetCamera: () => set(state => ({ cameraReset: state.cameraReset + 1 })),
  setReady: () => set({ ready: true }),
  whiteDown: false,
  setWhiteDown: (whiteDown) => set({ whiteDown }),
}))
