import { useDataStore } from '../../data/useDataStore'
import styles from './Footer.module.css'

export function Footer() {
  const data = useDataStore()
  const total = 6
  const active = Object.values(data).filter(c => c.status === 'ok').length

  return (
    <footer className={styles.footer}>
      <span className={styles.text}>Comune di Merate</span>
      <span className={styles.sensors}>
        Sensori attivi{' '}
        <strong className={styles.count}>{active}</strong>/{total}
      </span>
    </footer>
  )
}
