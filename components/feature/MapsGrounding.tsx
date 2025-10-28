import React, { useState, useCallback, useEffect } from 'react';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { getMapsGroundedResponse } from '../../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

const MapsGrounding: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('What are some good cafes near me?');
  const [location, setLocation] = useState<{ latitude: number; longitude: number; } | null>(null);
  const [response, setResponse] = useState<GenerateContentResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setError('');
      },
      (err) => {
        setError(`Could not get location: ${err.message}. Please enable location services.`);
      }
    );
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!prompt) {
      setError('Please provide a prompt.');
      return;
    }
    if (!location) {
      setError('Location not available. Please enable location services.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResponse(null);
    try {
      const groundedResponse = await getMapsGroundedResponse(prompt, location);
      setResponse(groundedResponse);
    } catch (e: any) {
      setError(`An error occurred: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, location]);

  return (
    <Card title="Maps Grounding" description="Ask location-based questions for up-to-date, accurate answers. Uses gemini-2.5-flash with Google Maps.">
      <div className="space-y-4">
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-slate-300">Your Prompt</label>
          <input
            id="prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-slate-100 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
          />
        </div>
        {!location && <p className="text-sm text-yellow-400">Requesting location access...</p>}
        <button
          onClick={handleSubmit}
          disabled={isLoading || !prompt || !location}
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
        >
          {isLoading ? <Loader /> : 'Ask Gemini'}
        </button>
      </div>
      
      {error && <p className="text-red-400 mt-4">{error}</p>}
      
      {response && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-slate-200">Response:</h3>
          <div className="mt-2 p-4 bg-slate-700/50 rounded-md text-slate-300 whitespace-pre-wrap">{response.text}</div>
          {response.candidates?.[0]?.groundingMetadata?.groundingChunks && (
            <div className="mt-4">
                <h4 className="text-md font-semibold text-slate-300">Sources:</h4>
                <ul className="list-disc list-inside mt-2 space-y-1">
                    {response.candidates[0].groundingMetadata.groundingChunks.map((chunk: any, index: number) => (
                        chunk.maps?.uri && (
                            <li key={index}>
                                <a href={chunk.maps.uri} target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">
                                    {chunk.maps.title || 'View on Google Maps'}
                                </a>
                            </li>
                        )
                    ))}
                </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};

export default MapsGrounding;
