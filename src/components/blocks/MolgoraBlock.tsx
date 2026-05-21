import { useDataStore } from '../../data/useDataStore'
import { AlertIcon, MolgoraIcon } from '../icons/BlockIcons'
import { SensorBar } from '../ui/SensorBar'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

const MAX_CM = 150

export function MolgoraBlock({ index }: { index: number }) {
  const { molgora } = useDataStore()

  return (
    <BlockShell color="var(--c-molgora)" route="/molgora" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Idrometria</div>
          <div className={styles.title}>Torrente<br />Molgora</div>
        </div>
        <MolgoraIcon className={styles.blockIcon} />
      </div>

      {molgora.status === 'loading' && <SkeletonBlock />}

      {molgora.status !== 'loading' && molgora.latest && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flex: 1, justifyContent: 'center' }}>
          {([
            ['Roncaglia', molgora.latest.roncaglia_cm],
            ['Pianezzo',  molgora.latest.pianezzo_cm],
            ['Calodrone', molgora.latest.calodrone_cm],
          ] as [string, number][]).map(([name, val]) => (
            <div key={name} className={styles.sensorRow}>
              <div className={styles.sensorRowName}>{name}</div>
              <div className={styles.sensorRowVal} style={{ color: 'var(--c-molgora)' }}>{val.toFixed(1)}</div>
              <div className={styles.sensorRowUnit}>cm</div>
              <SensorBar value={Math.min((val / MAX_CM) * 100, 100)} color="var(--c-molgora)" />
            </div>
          ))}
        </div>
      )}

      {molgora.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <AlertIcon style={{ width: 16, height: 16, flexShrink: 0 }} />
          Dato non disponibile
        </div>
      )}
    </BlockShell>
  )
}
