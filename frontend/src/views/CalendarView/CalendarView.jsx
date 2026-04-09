import { Calendar } from 'lucide-react'
import styles from './CalendarView.module.css'

function CalendarView() {
  return (
    <div className={styles.container}>
      <Calendar size={48} className={styles.icon} />
      <div className={styles.label}>Calendar</div>
    </div>
  )
}

export default CalendarView
