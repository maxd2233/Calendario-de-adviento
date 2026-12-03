export const DAY_KINDS = ['carta', 'foto', 'cancion', 'recuerdo', 'regalo', 'cierre'] as const;
export type DayKind = (typeof DAY_KINDS)[number];
export type DayNumber = 1|2|3|4|5|6|7|8|9|10|11|12|13|14|15|16|17|18|19|20|21|22|23|24;

export interface DayBase<K extends DayKind, P> {
  day: DayNumber;
  kind: K;
  title: string;
  subtitle?: string;
  payload: P;
}

export interface MediaAsset { src: string; alt?: string; width?: number; height?: number }
export interface AudioAsset { src: string; mimeType?: string }

export interface CartaPayload { paragraphs: string[]; signature?: string; sound?: AudioAsset }
export interface FotoPayload { image: MediaAsset; caption?: string; sound?: AudioAsset }
export interface SongTrack {
  id: string;
  title: string;
  artist?: string;
  album?: string;
  audio: AudioAsset;
  coverImage?: MediaAsset;
  photo?: MediaAsset;
  photoCaption?: string;
  message?: string;
  letter?: { paragraphs: string[]; signature?: string };
}
export interface CancionPayload {
  tracks?: SongTrack[];
  externalUrl?: string;
  appleMusicUrl?: string;
  provider?: 'spotify' | 'youtube' | 'apple-music' | 'file';
  audio?: AudioAsset;
  coverImage?: MediaAsset;
  postPlayerImage?: MediaAsset;
  postPlayerImageCaption?: string;
  message?: string;
  sound?: AudioAsset;
  artist?: string;
  album?: string;
  letter?: { paragraphs: string[]; signature?: string };
}
export interface RecuerdoPayload { text: string[]; dateLabel?: string; image?: MediaAsset; sound?: AudioAsset }
export interface Voucher { title: string; text?: string; images?: MediaAsset[] }
export interface RegaloPayload { description: string; revealImage?: MediaAsset; claimNote?: string; sound?: AudioAsset; soundLabel?: string; vouchers?: Voucher[] }
export interface CierrePayload { message: string[]; heroImage?: MediaAsset; closingLine?: string; sound?: AudioAsset }

export type DayContent =
  | DayBase<'carta', CartaPayload>
  | DayBase<'foto', FotoPayload>
  | DayBase<'cancion', CancionPayload>
  | DayBase<'recuerdo', RecuerdoPayload>
  | DayBase<'regalo', RegaloPayload>
  | DayBase<'cierre', CierrePayload>;

export interface PublishedDayEntry {
  day: DayNumber;
  kind: DayKind;
  title: string;
  route: `/dia/${DayNumber}`;
  content: DayContent;
}

export interface PublicationMeta {
  timezone: 'America/Argentina/Buenos_Aires';
  publishedThroughDay: number;
  buildDateBA: string;
}

export interface PublishedRegistry {
  publication: PublicationMeta;
  days: PublishedDayEntry[];
}
