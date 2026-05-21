import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function AriaInternaDetail() {
  const { ariaInterna } = useDataStore()
  const latest = ariaInterna.latest
  return (
    <DetailLayout title="Qualità Aria Interna" color="var(--c-aria-int)" lastUpdated={ariaInterna.lastUpdated}>
      {latest && latest.stazioni.map(s => (
        <div key={s.nome} className={styles.stationCard} style={{ '--accent': 'var(--c-aria-int)' } as React.CSSProperties}>
          <div className={styles.stationName}>{s.nome}</div>
          <div className={styles.stationVals}>
            {([
              { label: 'CO₂', val: String(s.co2_ppm), unit: 'ppm' },
              { label: 'Temp.', val: s.temperatura.toFixed(1), unit: '°C' },
              { label: 'Umidità', val: s.umidita.toFixed(1), unit: '%' },
            ]).map(({ label, val, unit }) => (
              <div key={label} className={styles.stationVal}>
                <span className={styles.stationValNum} style={{ color: 'var(--c-aria-int)' }}>{val}</span>
                <span className={styles.stationValKey}>{label}<br />{unit}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      {ariaInterna.history.length > 0 && latest && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>CO₂ — ultime 24h (ppm)</div>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart
              data={ariaInterna.history.slice().reverse().map(h => ({
                time: h.timestamp.slice(11, 16),
                ...Object.fromEntries(h.stazioni.map(s => [s.nome, s.co2_ppm])),
              } as Record<string, unknown>))}
              margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
            >
              <XAxis dataKey="time" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 9, color: 'var(--t3)' }} />
              {latest.stazioni.map((s, i) => (
                <Line key={s.nome} type="monotone" dataKey={s.nome} stroke={i === 0 ? 'var(--c-aria-int)' : '#FCD34D'} strokeWidth={2} dot={false} name={s.nome} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
