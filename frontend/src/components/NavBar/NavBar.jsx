import { useLocation, useNavigate } from 'react-router-dom'
import { Clock, CloudSun, Calendar, Newspaper, Image, Settings } from 'lucide-react'
import useAppStore from '../../store/useAppStore'
import styles from './NavBar.module.css'

const NAV_ITEMS = [
  { icon: Clock, path: '/', view: 'clock' },
  { icon: CloudSun, path: '/weather', view: 'weather' },
  { icon: Calendar, path: '/calendar', view: 'calendar' },
  { icon: Newspaper, path: '/news', view: 'news' },
  { icon: Image, path: '/photos', view: 'photos' },
  { icon: Settings, path: '/settings', view: 'settings' },
]

function NavBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const setActiveView = useAppStore((s) => s.setActiveView)

  const handleNav = (path, view) => {
    navigate(path)
    setActiveView(view)
  }

  return (
    <nav className={styles.navbar}>
      {NAV_ITEMS.map(({ icon: Icon, path, view }) => {
        const isActive = location.pathname === path
        return (
          <button
            key={view}
            className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            onClick={() => handleNav(path, view)}
            aria-label={view}
          >
            <Icon size={20} />
          </button>
        )
      })}
    </nav>
  )
}

export default NavBar
