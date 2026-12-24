export interface WordCaption {
  word: string;
  startMs: number;
  endMs: number;
}

export interface CaptionsDocument {
  voice: string;
  language: 'en' | 'hi';
  text: string;
  durationMs: number;
  words: WordCaption[];
}

export interface InfoCardItem {
  eyebrow: string;
  title: string;
  detail: string;
  metric: string;
}

export interface MotionShowcaseProps {
  badge: string;
  headline: string;
  subheadline: string;
  channelName: string;
  cards: InfoCardItem[];
  captions: CaptionsDocument;
  audioSrc: string | null;
}
