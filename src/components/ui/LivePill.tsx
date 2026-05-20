import { motion } from 'framer-motion'
import styles from './LivePill.module.css'

export function LivePill() {
  return (
    <div className={styles.pill}>
      <motion.span
        className={styles.dot}
        animate={{ opacity: [1, 0.3, 1], boxShadow: ['0 0 6px var(--ok)', '0 0 2px var(--ok)', '0 0 6px var(--ok)'] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
      />
      LIVE
    </div>
  )
}
