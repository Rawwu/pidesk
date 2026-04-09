import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import styles from './ClockView.module.css'

function ClockView() {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const hours = format(now, 'h:mm')
  const seconds = format(now, 'ss')
  const period = format(now, 'a')
  const dateStr = format(now, 'EEEE, MMMM d')

  return (
    <div className={styles.container}>
      <div className={styles.time}>
        {hours}
        <span style={{
          fontSize: 'var(--font-size-xl)',
          color: 'var(--color-text-secondary)',
          marginLeft: 'var(--space-sm)',
        }}>
          {period}
        </span>
      </div>
      <div className={styles.seconds}>{seconds}</div>
      <div className={styles.date}>{dateStr}</div>
    </div>
  )
}

export default ClockView
