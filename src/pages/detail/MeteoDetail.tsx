import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useDataStore } from '../../data/useDataStore'
import { DetailLayout } from './DetailLayout'
import styles from './detail.module.css'

export function MeteoDetail() {
  const { meteo } = useDataStore()
  const latest = meteo.latest
  const chartData = meteo.history.slice().reverse().map(h => ({
    time: h.timestamp.slice(11, 16),
    temp: h.temperatura,
  }))
  return (
    <DetailLayout title="Meteo" color="var(--c-meteo)" lastUpdated={meteo.lastUpdated}>
      <div className={styles.hero} style={{ '--accent': 'var(--c-meteo)' } as React.CSSProperties}>
        <div className={styles.heroLabel}>Temperatura attuale</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6 }}>
          <div className={styles.heroVal}>{latest ? latest.temperatura.toFixed(0) : '—'}</div>
          <div className={styles.heroUnit}>°C</div>
        </div>
        {latest && <div style={{ marginTop: 8, fontSize: 12, color: 'var(--t2)' }}>{latest.condizione} · Vento {latest.vento_direzione} {latest.vento_velocita} m/s</div>}
      </div>
      {latest && (
        <div className={styles.sensorGrid} style={{ '--accent': 'var(--c-meteo)' } as React.CSSProperties}>
          {([
            { label: 'Umidità', val: `${latest.umidita}`, unit: '%' },
            { label: 'Precipitazioni', val: `${latest.precipitazioni}`, unit: 'mm' },
            { label: 'Pressione', val: `${latest.pressione}`, unit: 'hPa' },
            { label: 'Indice UV', val: `${latest.uv}`, unit: 'UV' },
          ]).map(({ label, val, unit }) => (
            <div key={label} className={styles.sensorCard}>
              <div className={styles.sensorCardLabel}>{label}</div>
              <div className={styles.sensorCardVal}>{val}</div>
              <div className={styles.sensorCardUnit}>{unit}</div>
            </div>
          ))}
        </div>
      )}
      {chartData.length > 0 && (
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Temperatura — ultime 24h</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
              <defs>
                <linearGradient id="meteoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--c-meteo)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--c-meteo)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 9, fill: 'var(--t3)' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 11 }} labelStyle={{ color: 'var(--t2)' }} itemStyle={{ color: 'var(--c-meteo)' }} />
              <Area type="monotone" dataKey="temp" stroke="var(--c-meteo)" strokeWidth={2} fill="url(#meteoGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </DetailLayout>
  )
}
