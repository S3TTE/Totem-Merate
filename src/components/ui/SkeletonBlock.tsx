import { motion } from 'framer-motion'

export function SkeletonBlock() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '13px 13px 14px', flex: 1 }}>
      {[60, 40, 80, 40].map((w, i) => (
        <motion.div
          key={i}
          style={{ height: 12, borderRadius: 6, background: 'var(--bg3)', width: `${w}%` }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  )
}
