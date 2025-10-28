export enum Feature {
  IMAGE_ANALYSIS = 'Image Analysis',
  VIDEO_ANALYSIS = 'Video Analysis',
  CHATBOT = 'Chat Bot',
  QUICK_ANSWER = 'Quick Answer',
  TTS = 'Text-to-Speech',
  MAPS = 'Maps Grounding',
  TRANSCRIPTION = 'Audio Transcription',
  VIDEO_GEN = 'Video Generation',
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}
