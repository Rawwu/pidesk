import { CloudSun } from 'lucide-react'
import styles from './WeatherView.module.css'

function WeatherView() {
  return (
    <div className={styles.container}>
      <CloudSun size={48} className={styles.icon} />
      <div className={styles.label}>Weather</div>
    </div>
  )
}

export default WeatherView
