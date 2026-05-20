// Inserisci gli ID file Google Drive per ogni categoria
// URL di download: https://drive.google.com/uc?export=download&id=<FILE_ID>
export const DATA_SOURCES = {
  meteo:       { driveFileId: 'INSERIRE_ID_METEO' },
  molgora:     { driveFileId: 'INSERIRE_ID_MOLGORA' },
  lago:        { driveFileId: 'INSERIRE_ID_LAGO' },
  ariaEsterna: { driveFileId: 'INSERIRE_ID_ARIA_ESTERNA' },
  ariaInterna: { driveFileId: 'INSERIRE_ID_ARIA_INTERNA' },
  rumore:      { driveFileId: 'INSERIRE_ID_RUMORE' },
} as const

export type CategoryKey = keyof typeof DATA_SOURCES

export function driveUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${fileId}`
}
