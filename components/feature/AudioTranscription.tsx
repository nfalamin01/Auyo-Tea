import React, { useState, useCallback, useRef } from 'react';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { transcribeAudio } from '../../services/geminiService';
import { fileToBase64 } from '../../utils/fileUtils';

const AudioTranscription: React.FC = () => {
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleStartRecording = useCallback(async () => {
    setError('');
    setTranscript('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        setIsLoading(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], "recording.webm", { type: 'audio/webm' });
        
        try {
          const base64Audio = await fileToBase64(audioFile);
          const result = await transcribeAudio(base64Audio, audioFile.type);
          setTranscript(result);
        } catch (e: any) {
          setError(`Transcription failed: ${e.message}`);
        } finally {
          setIsLoading(false);
        }
        
        // Stop all tracks to release the microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      setError('Could not access microphone. Please grant permission.');
    }
  }, []);

  const handleStopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  return (
    <Card title="Audio Transcription" description="Record audio from your microphone and get a transcript from Gemini. Uses gemini-2.5-flash.">
      <div className="flex flex-col items-center space-y-4">
        <button
          onClick={isRecording ? handleStopRecording : handleStartRecording}
          className={`w-48 inline-flex justify-center items-center py-3 px-6 border border-transparent shadow-sm text-base font-medium rounded-full text-white ${
            isRecording 
            ? 'bg-red-600 hover:bg-red-700' 
            : 'bg-sky-600 hover:bg-sky-700'
          } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500`}
        >
          {isRecording ? 'Stop Recording' : 'Start Recording'}
        </button>
        {isRecording && <p className="text-slate-400 animate-pulse">Recording...</p>}
      </div>

      {isLoading && <div className="mt-6 flex justify-center"><Loader /></div>}
      {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
      
      {transcript && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-slate-200">Transcript:</h3>
          <div className="mt-2 p-4 bg-slate-700/50 rounded-md text-slate-300 whitespace-pre-wrap">{transcript}</div>
        </div>
      )}
    </Card>
  );
};

export default AudioTranscription;
