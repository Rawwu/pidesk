import { Image } from 'lucide-react'
import styles from './PhotosView.module.css'

function PhotosView() {
  return (
    <div className={styles.container}>
      <Image size={48} className={styles.icon} />
      <div className={styles.label}>Photos</div>
    </div>
  )
}

export default PhotosView
