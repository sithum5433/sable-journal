export type MoodType = 'radiant' | 'calm' | 'reflective' | 'melancholy' | 'weary';

export type PaperStyle = 'cream' | 'lined' | 'dotted' | 'grid';

export type CoverTheme =
  | 'oxblood-foil'
  | 'sable-watercolor'
  | 'botanical-sage'
  | 'midnight-celestial'
  | 'linen-ivory'
  | 'obsidian-gold';

export type PenTool = 'fountain' | 'pen' | 'brush' | 'highlighter' | 'eraser';

export interface InkPoint {
  x: number;
  y: number;
  pressure: number;
  tiltX?: number;
  tiltY?: number;
}

export interface InkStroke {
  id: string;
  tool: PenTool;
  color: string;
  size: number;
  points: InkPoint[];
}

export interface JournalBook {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  coverTheme: CoverTheme;
  customCoverDataUrl?: string;
  paperStyle: PaperStyle;
  createdAt: string;
  isArchived?: boolean;
}

export interface DiaryEntry {
  id: string;
  bookId: string;
  date: string; // YYYY-MM-DD
  title: string;
  subtitle?: string;
  content: string;
  handwrittenQuote?: string;
  mood: MoodType;
  tags: string[];
  collection?: string;
  artKey?: string;
  coverImageDataUrl?: string;
  strokes: InkStroke[];
  isBookmarked?: boolean;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type NavSection =
  | 'today'
  | 'entries'
  | 'bookshelf'
  | 'collections'
  | 'insights'
  | 'archive';
