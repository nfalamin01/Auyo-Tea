import React, { useState } from 'react';
import { Feature } from './types';
import TabButton from './components/TabButton';
import ImageAnalysis from './components/feature/ImageAnalysis';
import VideoAnalysis from './components/feature/VideoAnalysis';
import ChatBot from './components/feature/ChatBot';
import QuickAnswer from './components/feature/QuickAnswer';
import TextToSpeech from './components/feature/TextToSpeech';
import MapsGrounding from './components/feature/MapsGrounding';
import AudioTranscription from './components/feature/AudioTranscription';
import VideoGeneration from './components/feature/VideoGeneration';

const App: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState<Feature>(Feature.IMAGE_ANALYSIS);

  const renderFeature = () => {
    switch (activeFeature) {
      case Feature.IMAGE_ANALYSIS:
        return <ImageAnalysis />;
      case Feature.VIDEO_ANALYSIS:
        return <VideoAnalysis />;
      case Feature.CHATBOT:
        return <ChatBot />;
      case Feature.QUICK_ANSWER:
        return <QuickAnswer />;
      case Feature.TTS:
        return <TextToSpeech />;
      case Feature.MAPS:
        return <MapsGrounding />;
      case Feature.TRANSCRIPTION:
        return <AudioTranscription />;
      case Feature.VIDEO_GEN:
        return <VideoGeneration />;
      default:
        return null;
    }
  };

  const featureTabs = Object.values(Feature);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans flex flex-col">
      <header className="bg-slate-950/70 backdrop-blur-sm p-4 border-b border-slate-700 sticky top-0 z-10">
        <h1 className="text-2xl font-bold text-sky-400 text-center">Gemini Multi-Modal Showcase</h1>
      </header>
      
      <div className="flex flex-col md:flex-row flex-grow">
        <nav className="w-full md:w-64 bg-slate-800/50 p-4 border-b md:border-b-0 md:border-r border-slate-700">
          <ul className="flex flex-row md:flex-col gap-2 overflow-x-auto pb-2 md:pb-0">
            {featureTabs.map(feature => (
              <TabButton
                key={feature}
                label={feature}
                isActive={activeFeature === feature}
                onClick={() => setActiveFeature(feature)}
              />
            ))}
          </ul>
        </nav>
        
        <main className="flex-grow p-4 md:p-8">
          {renderFeature()}
        </main>
      </div>
    </div>
  );
};

export default App;
