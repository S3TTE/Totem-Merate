import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import { SensorBar } from '../../components/ui/SensorBar'
import styles from './detail.module.css'

const MAX_CM = 150

export function MolgoraDetail() {
  const { molgora } = useDataStore()
  const latest = molgora.latest
  return (
    <DetailLayout title="Torrente Molgora" color="var(--c-molgora)" lastUpdated={molgora.lastUpdated}>
      {latest && (
        <div className={styles.sensorGrid} style={{ '--accent': 'var(--c-molgora)' } as React.CSSProperties}>
          {([
            { label: 'Roncaglia', val: latest.roncaglia_cm },
            { label: 'Pianezzo', val: latest.pianezzo_cm },
            { label: 'Calodrone', val: latest.calodrone_cm },
          ]).map(({ label, val }) => (
            <div key={label} className={styles.sensorCard} style={{ gridColumn: label === 'Calodrone' ? 'span 2' : 'span 1' }}>
              <div className={styles.sensorCardLabel}>{label}</div>
              <div className={styles.sensorCardVal}>{val.toFixed(1)}</div>
              <div className={styles.sensorCardUnit}>cm · livello idrometrico</div>
              <div style={{ marginTop: 8 }}><SensorBar value={Math.min((val / MAX_CM) * 100, 100)} color="var(--c-molgora)" /></div>
            </div>
          ))}
        </div>
      )}
      {molgora.history.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Livelli idrometrici — ultime 24h</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={molgora.history.slice().reverse()} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} tickFormatter={(v: string) => v.slice(11, 16)} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} unit=" cm" />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} labelStyle={{ color: 'var(--t2)' }} />
              <Legend wrapperStyle={{ fontSize: 9, color: 'var(--t3)' }} />
              <Line type="monotone" dataKey="roncaglia_cm" stroke="#34D399" strokeWidth={2} dot={false} name="Roncaglia" />
              <Line type="monotone" dataKey="pianezzo_cm" stroke="#6EE7B7" strokeWidth={2} dot={false} name="Pianezzo" />
              <Line type="monotone" dataKey="calodrone_cm" stroke="#A7F3D0" strokeWidth={2} dot={false} name="Calodrone" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
