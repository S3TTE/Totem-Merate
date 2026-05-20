import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { NAVIGATION_ENABLED } from '../../config/features'
import styles from './BlockShell.module.css'

interface Props {
  color: string
  route: string
  index: number
  children: React.ReactNode
}

export function BlockShell({ color, route, index, children }: Props) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (NAVIGATION_ENABLED) navigate(route)
  }

  return (
    <motion.div
      className={styles.shell}
      style={{ '--accent': color } as React.CSSProperties}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      onClick={handleClick}
      role={NAVIGATION_ENABLED ? 'button' : undefined}
      tabIndex={NAVIGATION_ENABLED ? 0 : undefined}
    >
      {children}
    </motion.div>
  )
}
