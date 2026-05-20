import { useDataStore } from '../../data/useDataStore'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function AriaEsternaBlock({ index }: { index: number }) {
  const { ariaEsterna } = useDataStore()

  return (
    <BlockShell color="var(--c-aria-ext)" route="/aria-esterna" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>5 postazioni</div>
          <div className={styles.title}>Aria<br />Esterna</div>
        </div>
      </div>

      {ariaEsterna.status === 'loading' && <SkeletonBlock />}

      {ariaEsterna.status !== 'loading' && ariaEsterna.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          {ariaEsterna.latest.stazioni.map(s => (
            <div key={s.nome} className={styles.airRow}>
              <div className={styles.airDot} style={{ background: 'var(--c-aria-ext)' }} />
              <div className={styles.airName}>{s.nome}</div>
              <div className={styles.airVals}>
                {([
                  { v: s.pm25.toFixed(1), k: 'PM2.5' },
                  { v: s.pm10.toFixed(1), k: 'PM10' },
                  { v: String(s.co2),     k: 'CO₂' },
                ]).map(({ v, k }) => (
                  <div key={k} className={styles.airChip}>
                    <span className={styles.airNum} style={{ color: 'var(--c-aria-ext)' }}>{v}</span>
                    <span className={styles.airKey}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {ariaEsterna.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 11 }}>⚠ Dato non disponibile</div>
      )}
    </BlockShell>
  )
}
