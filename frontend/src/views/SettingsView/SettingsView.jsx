import { Settings } from 'lucide-react'
import styles from './SettingsView.module.css'

function SettingsView() {
  return (
    <div className={styles.container}>
      <Settings size={48} className={styles.icon} />
      <div className={styles.label}>Settings</div>
    </div>
  )
}

export default SettingsView
