import { useDataStore } from '../../data/useDataStore'
import { AlertIcon, LagoIcon } from '../icons/BlockIcons'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function LagoBlock({ index }: { index: number }) {
  const { lago } = useDataStore()

  return (
    <BlockShell color="var(--c-lago)" route="/lago" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Qualità acque</div>
          <div className={styles.title}>Lago<br />Sartirana</div>
        </div>
        <LagoIcon className={styles.blockIcon} />
      </div>

      {lago.status === 'loading' && <SkeletonBlock />}

      {lago.status !== 'loading' && lago.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1, justifyContent: 'center' }}>
          {([
            { label: 'pH',     val: lago.latest.ph.toFixed(1),            unit: '/ 14' },
            { label: 'O₂',     val: lago.latest.ossigeno_pct.toFixed(1),  unit: '% sat.' },
            { label: 'Livello',val: `${lago.latest.livello_cm > 0 ? '+' : ''}${lago.latest.livello_cm.toFixed(1)}`, unit: 'cm' },
          ]).map(({ label, val, unit }) => (
            <div key={label} className={styles.innerCard}>
              <div className={styles.innerCardLabel}>{label}</div>
              <div className={styles.innerCardVal} style={{ color: 'var(--c-lago)' }}>{val}</div>
              <div style={{ textAlign: 'right' }}>
                <div className={styles.innerCardUnit}>{unit}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {lago.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <AlertIcon style={{ width: 16, height: 16, flexShrink: 0 }} />
          Dato non disponibile
        </div>
      )}
    </BlockShell>
  )
}
