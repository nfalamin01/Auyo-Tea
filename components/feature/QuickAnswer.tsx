import React, { useState, useCallback } from 'react';
import Card from '../common/Card';
import { getQuickAnswerStream } from '../../services/geminiService';

const QuickAnswer: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('Explain quantum computing in one sentence.');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = useCallback(async () => {
    if (!prompt) {
      setError('Please provide a prompt.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult('');

    try {
      const stream = await getQuickAnswerStream(prompt);
      for await (const chunk of stream) {
        setResult(prev => prev + chunk.text);
      }
    } catch (e: any) {
      setError(`An error occurred: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  return (
    <Card title="Quick Answer" description="Get low-latency, streaming responses. Ideal for fast tasks. Uses gemini-2.5-flash-lite.">
      <div className="space-y-4">
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-slate-300">Your Prompt</label>
          <input
            id="prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., What is the speed of light?"
            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-slate-100 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
          />
        </div>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !prompt}
          className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
        >
          {isLoading ? 'Generating...' : 'Get Quick Answer'}
        </button>
      </div>
      
      {error && <p className="text-red-400 mt-4">{error}</p>}
      
      {result && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-slate-200">Response:</h3>
          <div className="mt-2 p-4 bg-slate-700/50 rounded-md text-slate-300 whitespace-pre-wrap">{result}</div>
        </div>
      )}
    </Card>
  );
};

export default QuickAnswer;
