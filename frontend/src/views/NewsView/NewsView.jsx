import { Newspaper } from 'lucide-react'
import styles from './NewsView.module.css'

function NewsView() {
  return (
    <div className={styles.container}>
      <Newspaper size={48} className={styles.icon} />
      <div className={styles.label}>News</div>
    </div>
  )
}

export default NewsView
