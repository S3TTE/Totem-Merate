import { useDataStore } from '../../data/useDataStore'
import { AlertIcon, RumoreIcon } from '../icons/BlockIcons'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function RumoreBlock({ index }: { index: number }) {
  const { rumore } = useDataStore()

  return (
    <BlockShell color="var(--c-rumore)" route="/rumore" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Acustica</div>
          <div className={styles.title}>Inquinamento<br />Acustico</div>
        </div>
        <RumoreIcon className={styles.blockIcon} />
      </div>

      {rumore.status === 'loading' && <SkeletonBlock />}

      {rumore.status !== 'loading' && rumore.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {rumore.latest.stazioni.map(s => (
            <div key={s.nome} className={styles.noiseStation}>
              <div className={styles.noiseStationName}>{s.nome}</div>
              <div className={styles.noiseVals}>
                {([
                  { v: s.db_attuale.toFixed(1), k: 'Attuale' },
                  { v: s.db_medio.toFixed(1),   k: 'Medio' },
                  { v: s.db_massimo.toFixed(1), k: 'Max dB' },
                ]).map(({ v, k }) => (
                  <div key={k} className={styles.noiseValItem}>
                    <span className={styles.noiseNum}>{v}</span>
                    <span className={styles.noiseKey}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {rumore.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <AlertIcon style={{ width: 16, height: 16, flexShrink: 0 }} />
          Dato non disponibile
        </div>
      )}
    </BlockShell>
  )
}
