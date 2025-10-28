import React, { useState, useCallback, useRef } from 'react';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { analyzeVideoFrames } from '../../services/geminiService';

const MAX_FRAMES = 15;

const VideoAnalysis: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Summarize this video based on these frames.');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [progress, setProgress] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
      setResult('');
      setError('');
      setProgress('');
    }
  };

  const extractFrames = useCallback((): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      if (!videoRef.current || !canvasRef.current || !videoFile) {
        return reject(new Error("Video or canvas element not available."));
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const frames: string[] = [];

      video.src = URL.createObjectURL(videoFile);
      video.muted = true;

      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const duration = video.duration;
        const interval = duration / MAX_FRAMES;
        let currentTime = 0;
        let framesExtracted = 0;

        const captureFrame = () => {
          if (currentTime <= duration && framesExtracted < MAX_FRAMES) {
            video.currentTime = currentTime;
          } else {
             resolve(frames);
          }
        };

        video.onseeked = () => {
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const base64Frame = canvas.toDataURL('image/jpeg').split(',')[1];
            frames.push(base64Frame);
            framesExtracted++;
            setProgress(`Extracting frames... ${framesExtracted}/${MAX_FRAMES}`);
            currentTime += interval;
            captureFrame();
          }
        };
        
        captureFrame();
      };
      
      video.onerror = (e) => reject(new Error('Error loading video.'));
    });
  }, [videoFile]);

  const handleSubmit = useCallback(async () => {
    if (!prompt || !videoFile) {
      setError('Please provide a video and a prompt.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult('');
    try {
      const frames = await extractFrames();
      setProgress('Analyzing frames with Gemini Pro...');
      const analysisResult = await analyzeVideoFrames(prompt, frames);
      setResult(analysisResult);
    } catch (e: any) {
      setError(`An error occurred: ${e.message}`);
    } finally {
      setIsLoading(false);
      setProgress('');
    }
  }, [prompt, videoFile, extractFrames]);

  return (
    <Card title="Video Analysis" description="Upload a short video to extract frames and analyze them with Gemini Pro.">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300">Video File</label>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
          />
        </div>
        {videoFile && <p className="text-sm text-slate-400">Selected: {videoFile.name}</p>}

        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-slate-300">Your Prompt</label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-slate-100 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !videoFile || !prompt}
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
        >
          {isLoading ? <Loader /> : 'Analyze Video'}
        </button>
      </div>

      <video ref={videoRef} style={{ display: 'none' }}></video>
      <canvas ref={canvasRef} style={{ display: 'none' }}></canvas>

      {isLoading && progress && <p className="text-sky-300 mt-4 text-center">{progress}</p>}
      {error && <p className="text-red-400 mt-4">{error}</p>}
      
      {result && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-slate-200">Analysis Result:</h3>
          <div className="mt-2 p-4 bg-slate-700/50 rounded-md text-slate-300 whitespace-pre-wrap">{result}</div>
        </div>
      )}
    </Card>
  );
};

export default VideoAnalysis;
