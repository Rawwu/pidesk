import { create } from 'zustand'

const useAlarmStore = create((set) => ({
  alarms: [],
  activeAlarm: null,

  setAlarms: (alarms) => set({ alarms }),
  setActiveAlarm: (alarm) => set({ activeAlarm: alarm }),
  clearActiveAlarm: () => set({ activeAlarm: null }),
}))

export default useAlarmStore
