import { useDataStore } from '../../data/useDataStore'
import { AlertIcon, AriaEsternaIcon } from '../icons/BlockIcons'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function AriaEsternaBlock({ index }: { index: number }) {
  const { ariaEsterna } = useDataStore()

  return (
    <BlockShell color="var(--c-aria-ext)" route="/aria-esterna" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>{ariaEsterna.latest ? `${ariaEsterna.latest.stazioni.length} postazioni` : 'Postazioni'}</div>
          <div className={styles.title}>Aria<br />Esterna</div>
        </div>
        <AriaEsternaIcon className={styles.blockIcon} />
      </div>

      {ariaEsterna.status === 'loading' && <SkeletonBlock />}

      {ariaEsterna.status !== 'loading' && ariaEsterna.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
          {ariaEsterna.latest.stazioni.map(s => (
            <div key={s.nome} className={styles.airRow}>
              <div className={styles.airDot} style={{ background: 'var(--c-aria-ext)' }} />
              <div className={styles.airName}>{s.nome}</div>
              <div className={styles.airVals}>
                <div className={styles.airChip}>
                  <span className={styles.airNum} style={{ color: 'var(--c-aria-ext)' }}>{s.co2}</span>
                  <span className={styles.airKey}>CO₂</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {ariaEsterna.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <AlertIcon style={{ width: 16, height: 16, flexShrink: 0 }} />
          Dato non disponibile
        </div>
      )}
    </BlockShell>
  )
}
