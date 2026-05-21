# Totem Merate — Design Spec
_Data: 20 maggio 2026_

---

## 1. Panoramica

Applicazione React per totem touchscreen in formato portrait (verticale), installati in spazi pubblici del Comune di Merate. Mostra in tempo reale lo stato ambientale del territorio (meteo, idrometria, qualità dell'acqua, aria, rumore) attingendo da file JSON pubblicati su una cartella Google Drive pubblica.

**Obiettivo principale:** Un cittadino che si avvicina al totem deve capire in 5 secondi se l'ambiente intorno a lui è nella norma o richiede attenzione.

---

## 2. Requisiti funzionali

| # | Requisito |
|---|-----------|
| F1 | Schermata principale: griglia 2×3 con 6 macroblocchi sempre visibili senza scroll |
| F2 | Tap su un blocco → pagina di dettaglio con storico 24h |
| F3 | Pulsante "indietro" nella pagina di dettaglio → ritorno alla griglia |
| F4 | I dati vengono aggiornati ogni 30 minuti leggendo i file JSON da Google Drive |
| F5 | I file JSON contengono le telemetrie delle ultime 24h per ogni categoria |
| F6 | La navigazione (blocchi cliccabili) è attivabile/disattivabile con un singolo flag in `src/config/features.ts` |
| F7 | I valori vengono mostrati senza indicatori di stato — nessuna soglia di allerta |

---

## 3. Categorie e sensori

### 3.1 Meteo
- Temperatura, condizione meteo, vento (velocità + direzione)
- Umidità, precipitazioni, pressione atmosferica, indice UV
- Fonte: `meteo.json`

### 3.2 Torrente Molgora
- 3 sensori di livello idrometrico: **Roncaglia**, **Pianezzo**, **Calodrone**
- Valore in cm con barra proporzionale al livello di allerta
- Fonte: `molgora.json`

### 3.3 Lago Sartirana
- **pH** acqua, **Ossigeno disciolto** (% saturazione), **Livello** (variazione in cm)
- Fonte: `lago.json`

### 3.4 Qualità Aria Esterna
- 5 postazioni: Cassina, Viale Verdi, Pagnano, Semaforo Novate, Brugarolo
- Valori per stazione: PM2.5, PM10, CO₂
- Fonte: `aria_esterna.json`

### 3.5 Qualità Aria Interna
- 2 postazioni: 1° Piano Comune, 2° Piano Comune
- Valori per stazione: CO₂ (ppm), Temperatura, Umidità
- Fonte: `aria_interna.json`

### 3.6 Sensori Rumore
- 2 postazioni: Brugarolo via XXV Aprile, Merate Piazza Eroi
- Valori: dB attuale, dB medio, dB massimo
- Fonte: `rumore.json`

---

## 4. Architettura tecnica

### Stack
- **Runtime:** React 18 + Vite
- **Routing:** React Router v6 (HashRouter — evita configurazione server sul totem)
- **Animazioni:** Framer Motion
- **Grafici:** Recharts (leggero, dichiarativo, ben mantenuto)
- **Styling:** CSS Modules + variabili CSS globali
- **Linguaggio:** TypeScript

### Struttura file
```
src/
├── config/
│   ├── features.ts        ← flag NAVIGATION_ENABLED e REFRESH_INTERVAL_MS
│   └── dataSources.ts     ← URL/ID dei file Google Drive per categoria
├── data/
│   ├── fetcher.ts         ← fetch generico con retry e cache locale
│   ├── useDataStore.ts    ← hook/context che espone i dati normalizzati a tutta l'app
│   └── transforms/        ← un file per categoria: parsing + normalizzazione
│       ├── meteo.ts
│       ├── molgora.ts
│       ├── lago.ts
│       ├── ariaEsterna.ts
│       ├── ariaInterna.ts
│       └── rumore.ts
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── StatusPill.tsx  ← pill OK/Attenzione/Critico riusabile
│   └── blocks/             ← 6 blocchi per la griglia
│       ├── MeteoBlock.tsx
│       ├── MolgoraBlock.tsx
│       ├── LagoBlock.tsx
│       ├── AriaEsternaBlock.tsx
│       ├── AriaInternaBlock.tsx
│       └── RumoreBlock.tsx
├── pages/
│   ├── DashboardPage.tsx   ← griglia 2×3
│   └── detail/
│       ├── MeteoDetail.tsx
│       ├── MolgoraDetail.tsx
│       ├── LagoDetail.tsx
│       ├── AriaEsternaDetail.tsx
│       ├── AriaInternaDetail.tsx
│       └── RumoreDetail.tsx
├── styles/
│   ├── global.css          ← variabili CSS, reset, font
│   └── theme.css           ← palette colori per categoria
└── App.tsx                 ← router + DataProvider
```

### Routing
```
/                → DashboardPage (griglia)
/meteo           → MeteoDetail
/molgora         → MolgoraDetail
/lago            → LagoDetail
/aria-esterna    → AriaEsternaDetail
/aria-interna    → AriaInternaDetail
/rumore          → RumoreDetail
```

Quando `NAVIGATION_ENABLED = false` i blocchi non rendono l'`onClick` — nessuna modifica alla struttura dei componenti.

### Fetch dati da Google Drive

Ogni file è accessibile via URL diretto di download pubblico:
```
https://drive.google.com/uc?export=download&id=<FILE_ID>
```

Gli ID dei file vengono configurati in `dataSources.ts`. Il fetcher:
1. Richiede tutti e 6 i file in parallelo (`Promise.allSettled`)
2. In caso di errore su un singolo file, mantiene l'ultimo dato valido (stale-while-revalidate)
3. Ripete ogni `REFRESH_INTERVAL_MS` (default 1.800.000 ms = 30 min)
4. Salva l'ultimo fetch riuscito in `localStorage` come fallback offline

### Modello dati interno (normalizzato)

Ogni categoria espone al componente lo stesso contratto:
```ts
interface CategoryData<T> {
  status: 'ok' | 'warn' | 'danger' | 'loading' | 'error';
  lastUpdated: Date;
  latest: T;           // ultimo valore — usato dal blocco in griglia
  history: T[];        // array 24h — usato dalla pagina di dettaglio
}
```

---

## 5. Design visivo

### Palette
| Variabile | Valore | Usata per |
|-----------|--------|-----------|
| `--bg` | `#060810` | sfondo app |
| `--bg2` | `#0C0F1D` | sfondo blocchi, header |
| `--bg3` | `#111627` | cards interne |
| `--c-meteo` | `#60A5FA` | blocco meteo |
| `--c-molgora` | `#34D399` | torrente Molgora |
| `--c-lago` | `#22D3EE` | lago Sartirana |
| `--c-aria-ext` | `#A78BFA` | aria esterna |
| `--c-aria-int` | `#FB923C` | aria interna |
| `--c-rumore` | `#F472B6` | sensori rumore |
| `--ok` | `#4ADE80` | stato normale |
| `--warn` | `#FBBF24` | stato attenzione |
| `--danger` | `#F87171` | stato critico |

### Tipografia
- **Display/titoli blocchi:** Syne (700–800) — leggibile da lontano
- **Valori numerici:** DM Mono (400–500) — allineamento colonne, chiarezza
- **Corpo/label:** DM Sans (300–500) — leggibile, neutro

### Animazioni (Framer Motion)

| Evento | Animazione |
|--------|------------|
| Entrata dashboard | Stagger dei 6 blocchi: `y: 16→0, opacity: 0→1`, delay `i * 0.07s` |
| Entrata pagina dettaglio | Slide da destra: `x: 40→0, opacity: 0→1` |
| Uscita verso dettaglio | Slide a sinistra: `x: 0→-40, opacity: 1→0` |
| Aggiornamento dato | Flash del valore: `color: white→accentColor→white` su 0.4s |
| Barre Molgora | `scaleX: 0→1`, `transformOrigin: left`, `duration: 1.2s` easing spring |
| Live dot header | Glow pulse `boxShadow` in loop |

### Layout dashboard (portrait)
```
┌─────────────────────────┐
│  Header 44px            │
├────────────┬────────────┤
│  METEO     │  MOLGORA   │
│            │            │
├────────────┼────────────┤
│  LAGO      │  ARIA EST  │
│            │            │
├────────────┼────────────┤
│  ARIA INT  │  RUMORE    │
│            │            │
├────────────┴────────────┤
│  Footer 36px            │
└─────────────────────────┘
```

### Pagine di dettaglio
Ogni pagina di dettaglio ha:
1. **Header con back button** — freccia + nome categoria
2. **Hero section** — valore principale grande con animazione count-up
3. **Grafico storico 24h** (Recharts `AreaChart` o `LineChart`) — per ogni sensore della categoria
4. **Griglia valori correnti** — tutti i sensori con il loro valore attuale
5. **Footer** con timestamp ultimo aggiornamento

Il grafico usa i colori categoria (es. Molgora → verde `--c-molgora`) con area fill semi-trasparente sotto la linea.

---

## 6. Feature flag navigazione

```ts
// src/config/features.ts
export const NAVIGATION_ENABLED = false; // ← cambiare a true per abilitare il tap sui blocchi
export const REFRESH_INTERVAL_MS = 30 * 60 * 1000; // 30 minuti
```

Con `NAVIGATION_ENABLED = false`:
- I blocchi non hanno `cursor: pointer`
- Non viene registrato alcun `onClick`
- Le route di dettaglio esistono nel router ma sono irraggiungibili dall'UI

---

## 7. Configurazione data sources

```ts
// src/config/dataSources.ts
export const DATA_SOURCES = {
  meteo:      { driveFileId: 'INSERIRE_ID' },
  molgora:    { driveFileId: 'INSERIRE_ID' },
  lago:       { driveFileId: 'INSERIRE_ID' },
  ariaEsterna:{ driveFileId: 'INSERIRE_ID' },
  ariaInterna:{ driveFileId: 'INSERIRE_ID' },
  rumore:     { driveFileId: 'INSERIRE_ID' },
} as const;
```

Unico punto di configurazione per lo sviluppatore.

---

## 8. Gestione errori e stati di caricamento

- **Loading:** ogni blocco mostra uno skeleton animato (pulse) mentre il dato non è ancora disponibile
- **Error:** blocco mostra icona ⚠️ + "Dato non disponibile" senza crashare l'app
- **Stale:** se il dato ha più di 2h (es. Drive irraggiungibile), il blocco mostra un badge "Dato non aggiornato" in arancio
- `Promise.allSettled` garantisce che il fallimento di un file non blocchi il fetch degli altri

---

## 9. Fuori scope (v1)

- Mappa GIS
- Sezione Allarmi
- HDA Trends
- Autenticazione
- Dashboard di amministrazione
- Supporto multi-lingua
- PWA / installazione offline

---

## 10. Decisioni aperte

| # | Decisione | Default proposto |
|---|-----------|-----------------|
| D1 | Risoluzione effettiva dei totem (sconosciuta) | Layout fluid con viewport units — si adatta a qualsiasi schermo portrait |
| D2 | Struttura esatta dei file JSON (nomi campo, formato timestamp) | Il layer `transforms/` verrà adattato al primo file reale; il resto dell'app non cambia |
