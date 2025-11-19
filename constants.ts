import { Language } from './types';

export const POPULAR_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', voiceName: 'Puck' },
  { code: 'es', name: 'Spanish', voiceName: 'Kore' },
  { code: 'fr', name: 'French', voiceName: 'Fenrir' },
  { code: 'de', name: 'German', voiceName: 'Puck' },
  { code: 'zh', name: 'Chinese (Mandarin)', voiceName: 'Kore' },
  { code: 'ja', name: 'Japanese', voiceName: 'Kore' },
  { code: 'ko', name: 'Korean', voiceName: 'Kore' },
  { code: 'it', name: 'Italian', voiceName: 'Fenrir' },
  { code: 'pt', name: 'Portuguese', voiceName: 'Kore' },
  { code: 'ru', name: 'Russian', voiceName: 'Fenrir' },
];

// Helper to generate unique IDs
export const generateId = () => Math.random().toString(36).substring(2, 9);