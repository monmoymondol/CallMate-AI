
export enum CallState {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
}

export enum PanelTab {
  CAPTIONS = 'CAPTIONS',
  SUMMARY = 'SUMMARY',
}

export interface TranscriptionEntry {
  id: string;
  speaker: 'user' | 'ai';
  text: string;
  isFinal: boolean;
}

export interface SummaryData {
  summary: string;
  followUps: string;
}
