// Inserisci gli ID file Google Drive per ogni categoria
// URL di download: https://drive.google.com/uc?export=download&id=<FILE_ID>
export const DATA_SOURCES = {
  meteo:       { driveFileId: '15xG-RdW5FiE0R_zKmb3oHxRDrkhWAd4c' },
  molgora:     { driveFileId: '1XzKcRNZSobkR78VFaU5b2ZqJ17-UR-sv' },
  lago:        { driveFileId: 'INSERIRE_ID_LAGO' }, // file non ancora disponibile
  ariaEsterna: { driveFileId: '1W-X-tp32VLeUHrZjebtp85Kc9w6ad4J8' },
  ariaInterna: { driveFileId: '1IvJw3pPj4o6eOnZDr-tH-ae_OZJRPJN7' },
  rumore:      { driveFileId: '1NuyTZJgxcJ2YCn63T_LEqcIUjgBigdpY' },
} as const

export type CategoryKey = keyof typeof DATA_SOURCES

export function driveUrl(fileId: string): string {
  return `https://drive.google.com/uc?export=download&id=${fileId}`
}
