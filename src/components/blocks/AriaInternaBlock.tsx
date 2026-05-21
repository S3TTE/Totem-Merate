import { useDataStore } from '../../data/useDataStore'
import { AlertIcon, AriaInternaIcon } from '../icons/BlockIcons'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function AriaInternaBlock({ index }: { index: number }) {
  const { ariaInterna } = useDataStore()

  return (
    <BlockShell color="var(--c-aria-int)" route="/aria-interna" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>2 postazioni</div>
          <div className={styles.title}>Qualità<br />Interna</div>
        </div>
        <AriaInternaIcon className={styles.blockIcon} />
      </div>

      {ariaInterna.status === 'loading' && <SkeletonBlock />}

      {ariaInterna.status !== 'loading' && ariaInterna.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          {ariaInterna.latest.stazioni.map(s => (
            <div key={s.nome} className={styles.intStation}>
              <div className={styles.intStationName} style={{ color: 'var(--c-aria-int)' }}>{s.nome}</div>
              <div className={styles.intVals}>
                {([
                  { v: String(s.co2_ppm), k: 'CO₂ ppm' },
                  { v: s.temperatura.toFixed(1), k: '°C' },
                  { v: s.umidita.toFixed(1), k: '% umid.' },
                ]).map(({ v, k }) => (
                  <div key={k} className={styles.intVal}>
                    <span className={styles.intValNum} style={{ color: 'var(--c-aria-int)' }}>{v}</span>
                    <span className={styles.intValKey}>{k}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {ariaInterna.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <AlertIcon style={{ width: 16, height: 16, flexShrink: 0 }} />
          Dato non disponibile
        </div>
      )}
    </BlockShell>
  )
}
