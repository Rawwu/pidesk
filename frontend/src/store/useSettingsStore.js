import { create } from 'zustand'

const useSettingsStore = create((set) => ({
  settings: null,
  loading: false,

  setSettings: (settings) => set({ settings }),
  setLoading: (loading) => set({ loading }),
}))

export default useSettingsStore
