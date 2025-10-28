import React, { useState, useCallback, useRef } from 'react';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { generateTextToSpeech } from '../../services/geminiService';

// Audio decoding functions
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


const TextToSpeech: React.FC = () => {
  const [text, setText] = useState<string>('Hello! I am Gemini, a large multi-modal model.');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const audioContextRef = useRef<AudioContext | null>(null);

  const playAudio = async (base64Audio: string) => {
    if (!audioContextRef.current) {
        // @ts-ignore
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
    }
    const audioContext = audioContextRef.current;
    
    try {
        const decodedData = decode(base64Audio);
        const audioBuffer = await decodeAudioData(decodedData, audioContext, 24000, 1);

        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();
    } catch (e: any) {
        setError(`Error playing audio: ${e.message}`);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!text.trim()) {
      setError('Please provide some text to convert to speech.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const base64Audio = await generateTextToSpeech(text);
      await playAudio(base64Audio);
    } catch (e: any) {
      setError(`An error occurred: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [text]);

  return (
    <Card title="Text-to-Speech" description="Convert text into natural-sounding speech. Uses gemini-2.5-flash-preview-tts.">
      <div className="space-y-4">
        <div>
          <label htmlFor="tts-text" className="block text-sm font-medium text-slate-300">Text to Convert</label>
          <textarea
            id="tts-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-slate-100 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !text}
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
        >
          {isLoading ? <Loader /> : 'Generate & Play Speech'}
        </button>
      </div>
      
      {error && <p className="text-red-400 mt-4">{error}</p>}
    </Card>
  );
};

export default TextToSpeech;
