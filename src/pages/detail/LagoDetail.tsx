import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function LagoDetail() {
  const { lago } = useDataStore()
  const latest = lago.latest
  return (
    <DetailLayout title="Lago Sartirana" color="var(--c-lago)" lastUpdated={lago.lastUpdated}>
      {latest && (
        <div className={styles.sensorGrid} style={{ '--accent': 'var(--c-lago)' } as React.CSSProperties}>
          <div className={styles.sensorCard}>
            <div className={styles.sensorCardLabel}>pH acqua</div>
            <div className={styles.sensorCardVal}>{latest.ph.toFixed(1)}</div>
            <div className={styles.sensorCardUnit}>scala 0–14</div>
          </div>
          <div className={styles.sensorCard}>
            <div className={styles.sensorCardLabel}>Ossigeno disciolto</div>
            <div className={styles.sensorCardVal}>{latest.ossigeno_pct.toFixed(1)}</div>
            <div className={styles.sensorCardUnit}>% saturazione</div>
          </div>
          <div className={styles.sensorCard} style={{ gridColumn: 'span 2' }}>
            <div className={styles.sensorCardLabel}>Variazione livello</div>
            <div className={styles.sensorCardVal}>{latest.livello_cm > 0 ? '+' : ''}{latest.livello_cm.toFixed(1)}</div>
            <div className={styles.sensorCardUnit}>cm rispetto al riferimento</div>
          </div>
        </div>
      )}
      {lago.history.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>pH — ultime 24h</div>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={lago.history.slice().reverse()} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="lagoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--c-lago)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--c-lago)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="timestamp" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} tickFormatter={(v: string) => v.slice(11, 16)} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} domain={[6, 9]} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              <Area type="monotone" dataKey="ph" stroke="var(--c-lago)" strokeWidth={2} fill="url(#lagoGrad)" dot={false} name="pH" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
