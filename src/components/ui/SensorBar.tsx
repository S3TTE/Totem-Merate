import { motion } from 'framer-motion'

interface Props {
  value: number
  color: string
}

export function SensorBar({ value, color }: Props) {
  return (
    <div style={{ height: 3, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
      <motion.div
        style={{ height: '100%', borderRadius: 2, background: color, transformOrigin: 'left' }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.2, delay: 0.6, ease: [0.4, 0, 0.2, 1] }}
      />
      <motion.div
        style={{ height: '100%', borderRadius: 2, background: color, width: `${value}%`, marginTop: -3 }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 0.01 }}
      />
    </div>
  )
}
