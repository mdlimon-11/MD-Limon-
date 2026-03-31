export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
export type Emotion = 'Happy' | 'Sad' | 'Angry' | 'Calm' | 'Professional';
export type Language = 'Bengali' | 'English' | 'Hindi' | 'Arabic';

export interface VoiceOption {
  id: VoiceName;
  name: string;
  gender: 'Male' | 'Female' | 'Kid';
  description: string;
}

export interface HistoryItem {
  id: string;
  text: string;
  voice: VoiceName;
  emotion: Emotion;
  language: Language;
  audioUrl: string;
  timestamp: number;
}

export const VOICES: VoiceOption[] = [
  { id: 'Zephyr', name: 'Zephyr', gender: 'Male', description: 'Deep & Professional' },
  { id: 'Kore', name: 'Kore', gender: 'Female', description: 'Clear & Friendly' },
  { id: 'Puck', name: 'Puck', gender: 'Kid', description: 'Playful & Energetic' },
  { id: 'Charon', name: 'Charon', gender: 'Male', description: 'Mature & Calm' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'Male', description: 'Strong & Bold' },
];

export const EMOTIONS: Emotion[] = ['Professional', 'Happy', 'Sad', 'Angry', 'Calm'];
export const LANGUAGES: Language[] = ['English', 'Bengali', 'Hindi', 'Arabic'];
