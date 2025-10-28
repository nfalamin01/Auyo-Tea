import React, { useState, useEffect, useCallback } from 'react';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { generateVideo, getVideosOperation } from '../../services/geminiService';

const LOADING_MESSAGES = [
    "Warming up the digital director's chair...",
    "Casting pixels for their big roles...",
    "Storyboarding the action sequences...",
    "Rendering the first few frames...",
    "Applying special effects and color grading...",
    "This is taking a bit longer than usual, but great art takes time!",
    "Finalizing the soundtrack and audio sync...",
];

const VideoGeneration: React.FC = () => {
    const [prompt, setPrompt] = useState<string>('A majestic cinematic shot of a futuristic city at sunset.');
    const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [videoUrl, setVideoUrl] = useState<string>('');
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [isKeyReady, setIsKeyReady] = useState<boolean>(false);

    const checkApiKey = useCallback(async () => {
        try {
            if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
                setIsKeyReady(true);
            } else {
                setIsKeyReady(false);
            }
        } catch (e) {
            console.error("aistudio not available", e);
            setIsKeyReady(false); // Assume not ready if aistudio doesn't exist
        }
    }, []);

    useEffect(() => {
        checkApiKey();
    }, [checkApiKey]);

    const handleSelectKey = async () => {
        try {
            await window.aistudio.openSelectKey();
            // Optimistically assume key selection was successful
            setIsKeyReady(true);
        } catch (e) {
            setError("Could not open API key selection dialog.");
        }
    };
    
    const pollOperation = async (operation: any) => {
        let op = operation;
        let messageIndex = 0;
        
        const intervalId = setInterval(() => {
            setLoadingMessage(LOADING_MESSAGES[messageIndex % LOADING_MESSAGES.length]);
            messageIndex++;
        }, 5000);

        while (!op.done) {
            await new Promise(resolve => setTimeout(resolve, 10000));
            try {
                op = await getVideosOperation(op);
            } catch (e: any) {
                // If polling fails due to an auth error, prompt for key again.
                if (e.message.includes('Requested entity was not found.')) {
                     setError("API Key error. Please select a valid key.");
                     setIsKeyReady(false);
                     clearInterval(intervalId);
                     return null;
                }
                throw e; // re-throw other errors
            }
        }
        clearInterval(intervalId);
        return op;
    };

    const handleSubmit = async () => {
        if (!prompt) {
            setError('Please enter a prompt.');
            return;
        }
        setIsLoading(true);
        setError('');
        setVideoUrl('');
        setLoadingMessage(LOADING_MESSAGES[0]);

        try {
            let initialOperation = await generateVideo(prompt, aspectRatio);
            const finalOperation = await pollOperation(initialOperation);

            if (finalOperation?.response?.generatedVideos?.[0]?.video?.uri) {
                const downloadLink = finalOperation.response.generatedVideos[0].video.uri;
                // The API key is required to access the video URI
                const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                if (!response.ok) {
                    throw new Error(`Failed to fetch video: ${response.statusText}`);
                }
                const blob = await response.blob();
                setVideoUrl(URL.createObjectURL(blob));
            } else {
                throw new Error("Video generation did not return a valid video URI.");
            }
        } catch (e: any) {
            if (e.message.includes('API key not valid')) {
                setError("Your API Key is not valid. Please select another one.");
                setIsKeyReady(false);
            } else {
                setError(`An error occurred: ${e.message}`);
            }
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    if (!isKeyReady) {
        return (
            <Card title="Video Generation" description="Generate high-quality video clips from text prompts using Veo.">
                <div className="text-center p-6 bg-slate-700/50 rounded-lg">
                    <h3 className="text-lg font-semibold text-slate-200">API Key Required</h3>
                    <p className="text-slate-400 mt-2">
                        Video generation with Veo requires a user-selected API key. Please select a key to continue.
                    </p>
                    <p className="text-sm text-slate-500 mt-2">
                        For more information on billing, visit{' '}
                        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">
                             ai.google.dev/gemini-api/docs/billing
                        </a>.
                    </p>
                    <button onClick={handleSelectKey} className="mt-4 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700">
                        Select API Key
                    </button>
                    {error && <p className="text-red-400 mt-4">{error}</p>}
                </div>
            </Card>
        );
    }

    return (
        <Card title="Video Generation" description="Generate high-quality video clips from text prompts using Veo.">
            <div className="space-y-4">
                <div>
                    <label htmlFor="prompt" className="block text-sm font-medium text-slate-300">Prompt</label>
                    <textarea id="prompt" value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-slate-100 focus:outline-none focus:ring-sky-500 focus:border-sky-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-300">Aspect Ratio</label>
                    <div className="mt-2 flex gap-4">
                        <button onClick={() => setAspectRatio('16:9')} className={`px-4 py-2 rounded-md text-sm ${aspectRatio === '16:9' ? 'bg-sky-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>16:9 (Landscape)</button>
                        <button onClick={() => setAspectRatio('9:16')} className={`px-4 py-2 rounded-md text-sm ${aspectRatio === '9:16' ? 'bg-sky-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>9:16 (Portrait)</button>
                    </div>
                </div>
                <button onClick={handleSubmit} disabled={isLoading || !prompt} className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-500 disabled:cursor-not-allowed">
                    {isLoading ? <Loader /> : 'Generate Video'}
                </button>
            </div>
            {isLoading && (
                <div className="mt-6 text-center">
                    <p className="text-sky-300">{loadingMessage}</p>
                </div>
            )}
            {error && <p className="text-red-400 mt-4">{error}</p>}
            {videoUrl && (
                <div className="mt-6">
                    <h3 className="text-lg font-semibold text-slate-200">Generated Video:</h3>
                    <video src={videoUrl} controls autoPlay loop className="mt-2 w-full rounded-lg" />
                </div>
            )}
        </Card>
    );
};

export default VideoGeneration;
