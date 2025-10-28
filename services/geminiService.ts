import { GoogleGenAI, Chat, GenerateContentResponse, Type, Modality } from "@google/genai";
import { ChatMessage } from '../types';

// FIX: Removed duplicate global declaration for window.aistudio to resolve TypeScript conflict.
// It is likely defined in a separate global type definition file.

// Do not create a single global instance, as the API key might change.
// Instead, a factory function creates a new instance when needed.
const getGenAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });


// --- Text & Vision ---

export const analyzeImage = async (prompt: string, base64Image: string, mimeType: string): Promise<string> => {
  const ai = getGenAI();
  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType,
    },
  };
  const textPart = { text: prompt };
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [textPart, imagePart] }
  });
  
  return response.text;
};

export const analyzeVideoFrames = async (prompt: string, base64Frames: string[]): Promise<string> => {
  const ai = getGenAI();
  const framesParts = base64Frames.map(frame => ({
    inlineData: {
      data: frame,
      mimeType: 'image/jpeg',
    }
  }));
  
  const contents = { parts: [{ text: prompt }, ...framesParts] };
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents
  });

  return response.text;
};

export const getQuickAnswerStream = async (prompt: string) => {
  const ai = getGenAI();
  return ai.models.generateContentStream({
    // FIX: Updated model from 'gemini-2.5-flash-lite' to 'gemini-flash-lite-latest' to align with guidelines.
    model: 'gemini-flash-lite-latest',
    contents: prompt,
  });
};

// --- Chat ---

export const createChat = (): Chat => {
    const ai = getGenAI();
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        history: [],
    });
};

// --- Audio ---

export const generateTextToSpeech = async (text: string): Promise<string> => {
  const ai = getGenAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-tts',
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error("No audio data received from API.");
  }
  return base64Audio;
};

export const transcribeAudio = async (base64Audio: string, mimeType: string): Promise<string> => {
  const ai = getGenAI();
  const audioPart = {
    inlineData: {
      data: base64Audio,
      mimeType,
    },
  };
  const textPart = { text: "Transcribe the following audio." };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [textPart, audioPart] },
  });

  return response.text;
};


// --- Grounding ---

export const getMapsGroundedResponse = async (prompt: string, location: { latitude: number; longitude: number; }): Promise<GenerateContentResponse> => {
  const ai = getGenAI();
  return ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: location,
        },
      },
    },
  });
};

// --- Video Generation ---
export const generateVideo = async (prompt: string, aspectRatio: '16:9' | '9:16') => {
  const ai = getGenAI();
  return ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio,
    },
  });
};

export const getVideosOperation = async (operation: any) => {
  const ai = getGenAI();
  return ai.operations.getVideosOperation({ operation });
};
