import React, { useState, useCallback } from 'react';
import Card from '../common/Card';
import Loader from '../common/Loader';
import { analyzeImage } from '../../services/geminiService';
import { fileToBase64 } from '../../utils/fileUtils';

const ImageAnalysis: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('What do you see in this image?');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setResult('');
      setError('');
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!prompt || !imageFile) {
      setError('Please provide an image and a prompt.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult('');
    try {
      const base64Image = await fileToBase64(imageFile);
      const analysisResult = await analyzeImage(prompt, base64Image, imageFile.type);
      setResult(analysisResult);
    } catch (e: any) {
      setError(`An error occurred: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [prompt, imageFile]);

  return (
    <Card title="Image Analysis" description="Upload an image and ask Gemini questions about it. Uses gemini-2.5-flash.">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 space-y-4">
          <label className="block text-sm font-medium text-slate-300">Image File</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
          />
          {imagePreview && (
            <div className="mt-4">
              <img src={imagePreview} alt="Selected preview" className="max-w-full h-auto rounded-lg shadow-md" />
            </div>
          )}
        </div>

        <div className="flex-1 space-y-4">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-slate-300">Your Prompt</label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Describe this image"
              rows={4}
              className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-slate-100 focus:outline-none focus:ring-sky-500 focus:border-sky-500"
            />
          </div>
          <button
            onClick={handleSubmit}
            disabled={isLoading || !imageFile || !prompt}
            className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-sky-500"
          >
            {isLoading ? <Loader /> : 'Analyze Image'}
          </button>
        </div>
      </div>
      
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

export default ImageAnalysis;
