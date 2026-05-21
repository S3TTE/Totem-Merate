import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function RumoreDetail() {
  const { rumore } = useDataStore()
  const latest = rumore.latest
  const chartData = rumore.history.slice().reverse().map(h => ({
    time: h.timestamp.slice(11, 16),
    stazione_0: h.stazioni[0]?.db_attuale,
    stazione_1: h.stazioni[1]?.db_attuale,
  }))
  return (
    <DetailLayout title="Inquinamento Acustico" color="var(--c-rumore)" lastUpdated={rumore.lastUpdated}>
      {latest && latest.stazioni.map(s => (
        <div key={s.nome} className={styles.stationCard} style={{ '--accent': 'var(--c-rumore)' } as React.CSSProperties}>
          <div className={styles.stationName}>{s.nome}</div>
          <div className={styles.stationVals}>
            {([
              { label: 'Attuale', val: s.db_attuale.toFixed(1), unit: 'dB' },
              { label: 'Medio', val: s.db_medio.toFixed(1), unit: 'dB' },
              { label: 'Massimo', val: s.db_massimo.toFixed(1), unit: 'dB' },
            ]).map(({ label, val, unit }) => (
              <div key={label} className={styles.stationVal}>
                <span className={styles.stationValNum} style={{ color: 'var(--c-rumore)' }}>{val}</span>
                <span className={styles.stationValKey}>{label}<br />{unit}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      {chartData.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Livelli sonori — ultime 24h (dB)</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="rumoreGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--c-rumore)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--c-rumore)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" tick={{ fontSize: 8, fill: 'var(--t3)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} unit=" dB" />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} />
              <Area type="monotone" dataKey="stazione_0" stroke="var(--c-rumore)" strokeWidth={2} fill="url(#rumoreGrad)" dot={false} name={latest?.stazioni[0]?.nome ?? 'Stazione 1'} />
              <Area type="monotone" dataKey="stazione_1" stroke="#F9A8D4" strokeWidth={2} fill="none" dot={false} name={latest?.stazioni[1]?.nome ?? 'Stazione 2'} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
