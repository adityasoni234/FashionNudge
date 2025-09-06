import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import LandingPage from './components/LandingPage';
import UploadPage from './components/UploadPage';
import ResultsPage from './components/ResultsPage';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [selectedMode, setSelectedMode] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);

  const handleModeSelect = (mode) => {
    setSelectedMode(mode);
    setCurrentPage('upload');
  };

  const handleAnalyze = (data) => {
    setAnalysisData(data);
    setCurrentPage('results');
  };

  const handleBack = () => {
    setCurrentPage('landing');
    setSelectedMode(null);
  };

  const handleStartOver = () => {
    setCurrentPage('landing');
    setSelectedMode(null);
    setAnalysisData(null);
  };

  return (
    <div className="App">
      <AnimatePresence mode="wait">
        {currentPage === 'landing' && (
          <LandingPage key="landing" onModeSelect={handleModeSelect} />
        )}
        {currentPage === 'upload' && (
          <UploadPage 
            key="upload" 
            mode={selectedMode} 
            onAnalyze={handleAnalyze}
            onBack={handleBack}
          />
        )}
        {currentPage === 'results' && (
          <ResultsPage 
            key="results" 
            analysisData={analysisData}
            onStartOver={handleStartOver}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;