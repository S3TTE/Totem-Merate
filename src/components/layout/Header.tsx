import { useEffect, useState } from 'react'
import { LivePill } from '../ui/LivePill'
import styles from './Header.module.css'

export function Header() {
  const [time, setTime] = useState(() => formatTime(new Date()))

  useEffect(() => {
    const id = setInterval(() => setTime(formatTime(new Date())), 10_000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        Merate<span className={styles.accent}>·ENV</span>
      </div>
      <div className={styles.right}>
        <span className={styles.time}>{time}</span>
        <LivePill />
      </div>
    </header>
  )
}

function formatTime(d: Date): string {
  return d.toLocaleString('it-IT', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}
