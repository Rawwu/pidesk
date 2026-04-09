import { create } from 'zustand'

const useAppStore = create((set) => ({
  activeView: 'clock',
  displayState: 'normal', // 'night' | 'sunrise' | 'normal' | 'dimmed'

  setActiveView: (view) => set({ activeView: view }),
  setDisplayState: (state) => set({ displayState: state }),
}))

export default useAppStore
