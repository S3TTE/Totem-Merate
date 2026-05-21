import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function AriaEsternaDetail() {
  const { ariaEsterna } = useDataStore()
  const latest = ariaEsterna.latest
  return (
    <DetailLayout title="Qualità Aria Esterna" color="var(--c-aria-ext)" lastUpdated={ariaEsterna.lastUpdated}>
      {latest && latest.stazioni.map(s => (
        <div key={s.nome} className={styles.stationCard} style={{ '--accent': 'var(--c-aria-ext)' } as React.CSSProperties}>
          <div className={styles.stationName}>{s.nome}</div>
          <div className={styles.stationVals}>
            <div className={styles.stationVal}>
              <span className={styles.stationValNum} style={{ color: 'var(--c-aria-ext)' }}>{s.co2}</span>
              <span className={styles.stationValKey}>CO₂<br />ppm</span>
            </div>
          </div>
        </div>
      ))}
      {latest && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>CO₂ per postazione (ppm)</div>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={latest.stazioni} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <XAxis dataKey="nome" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              <Bar dataKey="co2" radius={[4, 4, 0, 0]} name="CO₂">
                {latest.stazioni.map((_, i) => (
                  <Cell key={i} fill="var(--c-aria-ext)" fillOpacity={0.7 + i * 0.06} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
