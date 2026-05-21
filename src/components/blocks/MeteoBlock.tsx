import { useDataStore } from '../../data/useDataStore'
import { AlertIcon, MeteoIcon } from '../icons/BlockIcons'
import { SkeletonBlock } from '../ui/SkeletonBlock'
import { BlockShell } from './BlockShell'
import styles from './blocks.module.css'

export function MeteoBlock({ index }: { index: number }) {
  const { meteo } = useDataStore()

  return (
    <BlockShell color="var(--c-meteo)" route="/meteo" index={index}>
      <div className={styles.blockHeader}>
        <div>
          <div className={styles.label}>Meteo</div>
          <div className={styles.title}>Condizioni<br />Atmosferiche</div>
        </div>
        <MeteoIcon className={styles.blockIcon} />
      </div>

      {meteo.status === 'loading' && <SkeletonBlock />}

      {meteo.status !== 'loading' && meteo.latest && (
        <>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
            <div className={styles.bigVal}>{meteo.latest.temperatura.toFixed(0)}</div>
            <div className={styles.bigValUnit}>°C</div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--t1)', fontWeight: 500 }}>{meteo.latest.condizione}</strong><br />
            Vento {meteo.latest.vento_direzione} · {meteo.latest.vento_velocita} m/s
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, marginTop: 'auto' }}>
            {[
              { k: 'Umid.', v: `${meteo.latest.umidita}%` },
              { k: 'Prec.', v: `${meteo.latest.precipitazioni} mm` },
              { k: 'Press.', v: `${meteo.latest.pressione}` },
              { k: 'UV', v: `${meteo.latest.uv}` },
            ].map(({ k, v }) => (
              <div key={k} style={{ background: 'var(--bg3)', borderRadius: 6, padding: '5px 7px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--t3)', letterSpacing: '0.5px' }}>{k}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--c-meteo)', fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {meteo.status === 'error' && (
        <div style={{ color: 'var(--t3)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
          <AlertIcon style={{ width: 16, height: 16, flexShrink: 0 }} />
          Dato non disponibile
        </div>
      )}
    </BlockShell>
  )
}
