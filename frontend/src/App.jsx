import { useEffect, useRef, useCallback } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import useAppStore from './store/useAppStore'
import ViewErrorBoundary from './components/ViewErrorBoundary/ViewErrorBoundary'
import NavBar from './components/NavBar/NavBar'
import AgentOverlay from './components/AgentOverlay/AgentOverlay'
import ClockView from './views/ClockView/ClockView'
import WeatherView from './views/WeatherView/WeatherView'
import CalendarView from './views/CalendarView/CalendarView'
import NewsView from './views/NewsView/NewsView'
import PhotosView from './views/PhotosView/PhotosView'
import SettingsView from './views/SettingsView/SettingsView'

const IDLE_MS = 10 * 60 * 1000

const VIEW_ORDER = ['clock', 'weather', 'calendar', 'news', 'photos']
const VIEW_PATHS = {
  clock: '/',
  weather: '/weather',
  calendar: '/calendar',
  news: '/news',
  photos: '/photos',
  settings: '/settings',
}
const PATH_TO_VIEW = Object.fromEntries(
  Object.entries(VIEW_PATHS).map(([view, path]) => [path, view])
)

function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()
  const displayState = useAppStore((s) => s.displayState)
  const setDisplayState = useAppStore((s) => s.setDisplayState)
  const setActiveView = useAppStore((s) => s.setActiveView)
  const idleTimer = useRef(null)
  const touchStart = useRef(null)

  // Keep activeView in sync with the router
  useEffect(() => {
    const view = PATH_TO_VIEW[location.pathname]
    if (view) setActiveView(view)
  }, [location.pathname, setActiveView])

  // Idle timer: dims screen and navigates to clock after inactivity
  const resetIdle = useCallback(() => {
    clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(() => {
      navigate('/')
      setDisplayState('dimmed')
    }, IDLE_MS)
  }, [navigate, setDisplayState])

  useEffect(() => {
    resetIdle()
    return () => clearTimeout(idleTimer.current)
  }, [resetIdle])

  // Wake behavior: first touch in dimmed state absorbs the event
  useEffect(() => {
    const handleWake = (e) => {
      if (displayState === 'dimmed') {
        e.preventDefault()
        e.stopPropagation()
        setDisplayState('normal')
        resetIdle()
      }
    }
    document.addEventListener('touchstart', handleWake, { capture: true })
    return () => document.removeEventListener('touchstart', handleWake, { capture: true })
  }, [displayState, setDisplayState, resetIdle])

  // Reset idle on any touch (runs after wake handler in capture phase)
  useEffect(() => {
    const handleTouch = () => {
      if (displayState !== 'dimmed') resetIdle()
    }
    document.addEventListener('touchstart', handleTouch)
    return () => document.removeEventListener('touchstart', handleTouch)
  }, [displayState, resetIdle])

  // Swipe navigation between views
  useEffect(() => {
    const handleTouchStart = (e) => {
      if (displayState === 'dimmed') return
      const touch = e.touches[0]
      // Don't register swipes in the nav bar zone (bottom 36px)
      if (touch.clientY >= window.innerHeight - 36) return
      touchStart.current = { x: touch.clientX, y: touch.clientY }
    }

    const handleTouchEnd = (e) => {
      if (!touchStart.current || displayState === 'dimmed') return
      const touch = e.changedTouches[0]
      const deltaX = touch.clientX - touchStart.current.x
      const deltaY = touch.clientY - touchStart.current.y
      touchStart.current = null

      // Check swipe thresholds
      if (Math.abs(deltaX) < 50 || Math.abs(deltaY) > 30) return

      const currentView = PATH_TO_VIEW[location.pathname]
      const currentIdx = VIEW_ORDER.indexOf(currentView)
      // Settings is excluded from swipe rotation
      if (currentIdx === -1) return

      let nextIdx
      if (deltaX < -50) {
        // Swipe left → next view
        nextIdx = (currentIdx + 1) % VIEW_ORDER.length
      } else {
        // Swipe right → previous view
        nextIdx = (currentIdx - 1 + VIEW_ORDER.length) % VIEW_ORDER.length
      }

      const nextView = VIEW_ORDER[nextIdx]
      navigate(VIEW_PATHS[nextView])
      setActiveView(nextView)
    }

    document.addEventListener('touchstart', handleTouchStart)
    document.addEventListener('touchend', handleTouchEnd)
    return () => {
      document.removeEventListener('touchstart', handleTouchStart)
      document.removeEventListener('touchend', handleTouchEnd)
    }
  }, [displayState, location.pathname, navigate, setActiveView])

  const contentStyle = {
    height: 'var(--content-height)',
    overflow: 'hidden',
    filter: displayState === 'dimmed' ? 'brightness(0.3)' : 'none',
    transition: 'filter 0.3s ease',
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={contentStyle}>
        <Routes>
          <Route path="/" element={<ViewErrorBoundary><ClockView /></ViewErrorBoundary>} />
          <Route path="/weather" element={<ViewErrorBoundary><WeatherView /></ViewErrorBoundary>} />
          <Route path="/calendar" element={<ViewErrorBoundary><CalendarView /></ViewErrorBoundary>} />
          <Route path="/news" element={<ViewErrorBoundary><NewsView /></ViewErrorBoundary>} />
          <Route path="/photos" element={<ViewErrorBoundary><PhotosView /></ViewErrorBoundary>} />
          <Route path="/settings" element={<ViewErrorBoundary><SettingsView /></ViewErrorBoundary>} />
        </Routes>
      </div>
      <AgentOverlay />
      <NavBar />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
