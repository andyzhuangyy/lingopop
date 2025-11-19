export interface Language {
  code: string;
  name: string;
  voiceName: string; // For TTS mapping if needed, though we rely on auto-detect or specific voices
}

export interface Example {
  sentence: string;
  translation: string;
}

export interface DictionaryEntry {
  id: string;
  term: string;
  definition: string;
  examples: Example[];
  usageNote: string;
  imageUrl?: string;
  timestamp: number;
  nativeLang: string;
  targetLang: string;
}

export interface StoryResponse {
  title: string;
  story: string;
  translation: string;
}

export type ViewMode = 'home' | 'notebook' | 'study';

export interface FlashcardState {
  currentIndex: number;
  isFlipped: boolean;
}