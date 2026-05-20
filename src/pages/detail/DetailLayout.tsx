import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import styles from './DetailLayout.module.css'

interface Props {
  title: string
  color: string
  lastUpdated: Date | null
  children: React.ReactNode
}

const slideVariants = {
  initial:  { opacity: 0, x: 40 },
  animate:  { opacity: 1, x: 0,  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit:     { opacity: 0, x: -40, transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } },
}

export function DetailLayout({ title, color, lastUpdated, children }: Props) {
  const navigate = useNavigate()

  return (
    <motion.div
      className={styles.container}
      style={{ '--accent': color } as React.CSSProperties}
      variants={slideVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className={styles.subHeader}>
        <button className={styles.backBtn} onClick={() => navigate('/')}>
          <span className={styles.backArrow}>←</span>
          Panoramica
        </button>
        <span className={styles.categoryTitle}>{title}</span>
        {lastUpdated && (
          <span className={styles.updated}>
            {lastUpdated.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>

      <div className={styles.content}>
        {children}
      </div>
    </motion.div>
  )
}
