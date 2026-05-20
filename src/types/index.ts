export interface Reading {
  timestamp: string // ISO 8601
  [key: string]: string | number
}

export interface CategoryData<T> {
  status: 'loading' | 'ok' | 'error' | 'stale'
  lastUpdated: Date | null
  latest: T | null
  history: Array<T & { timestamp: string }> // timestamp necessario per i grafici 24h
}

export interface MeteoLatest {
  temperatura: number
  condizione: string
  vento_velocita: number
  vento_direzione: string
  umidita: number
  precipitazioni: number
  pressione: number
  uv: number
}

export interface MolgoraLatest {
  roncaglia_cm: number
  pianezzo_cm: number
  calodrone_cm: number
}

export interface LagoLatest {
  ph: number
  ossigeno_pct: number
  livello_cm: number
}

export interface AriaEsternaStation {
  nome: string
  pm25: number
  pm10: number
  co2: number
}

export interface AriaEsternaLatest {
  stazioni: AriaEsternaStation[]
}

export interface AriaInternaStation {
  nome: string
  co2_ppm: number
  temperatura: number
  umidita: number
}

export interface AriaInternaLatest {
  stazioni: AriaInternaStation[]
}

export interface RumoreStation {
  nome: string
  db_attuale: number
  db_medio: number
  db_massimo: number
}

export interface RumoreLatest {
  stazioni: RumoreStation[]
}

export type AllData = {
  meteo: CategoryData<MeteoLatest>
  molgora: CategoryData<MolgoraLatest>
  lago: CategoryData<LagoLatest>
  ariaEsterna: CategoryData<AriaEsternaLatest>
  ariaInterna: CategoryData<AriaInternaLatest>
  rumore: CategoryData<RumoreLatest>
}
