import { useState, useEffect } from 'react'
import { Mic } from 'lucide-react'
import styles from './AgentOverlay.module.css'

const AGENT_ENABLED = false

function AgentOverlay() {
  const [showTooltip, setShowTooltip] = useState(false)

  useEffect(() => {
    if (!showTooltip) return
    const timer = setTimeout(() => setShowTooltip(false), 2000)
    return () => clearTimeout(timer)
  }, [showTooltip])

  const handleTap = () => {
    if (!AGENT_ENABLED) {
      setShowTooltip(true)
    }
  }

  return (
    <>
      <button
        className={styles.micButton}
        onClick={handleTap}
        aria-label="Voice assistant"
      >
        <Mic size={22} />
      </button>
      {showTooltip && (
        <div className={styles.tooltip}>Coming soon</div>
      )}
    </>
  )
}

export default AgentOverlay
