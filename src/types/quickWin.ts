export type GainKey =
  | 'safety'
  | 'quality'
  | 'efficiency'
  | 'team'
  | 'environment'
  | 'process';

export interface PhotoItem {
  id: string;
  url: string | null;
  caption: string;
  menuOpen: boolean;
}

export interface QuickWinData {
  date: string;
  collaborator: string;
  ua: string;
  zoneOrProcess: string;
  irritant: string;
  solution: string;
  gains: Record<GainKey, boolean>;
  photoCount: 1 | 2 | 3 | 4;
  photosLocked: boolean;
  photos: PhotoItem[];
}
