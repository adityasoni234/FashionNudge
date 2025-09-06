import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './LandingPage.css';

const LandingPage = ({ onModeSelect }) => {
  const [selectedMode, setSelectedMode] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.8, staggerChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { y: 50, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const handleModeSelect = (mode) => {
    setSelectedMode(mode);
    setTimeout(() => {
      onModeSelect(mode);
    }, 800);
  };

  return (
    <div className="landing-container">
      {/* Animated Background */}
      <div className="bg-animation">
        <div className="gradient-orb" 
             style={{
               left: mousePos.x * 0.1 + 'px',
               top: mousePos.y * 0.1 + 'px'
             }} />
        <div className="gradient-orb secondary" 
             style={{
               right: (window.innerWidth - mousePos.x) * 0.1 + 'px',
               bottom: (window.innerHeight - mousePos.y) * 0.1 + 'px'
             }} />
      </div>

      <motion.div 
        className="content"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="header" variants={itemVariants}>
          <h1 className="title">
            <span className="gradient-text">Style</span>
            <span className="outline-text">Sense</span>
          </h1>
          <p className="subtitle">AI-powered outfit selection for the modern you ✨</p>
        </motion.div>

        {/* Mode Selection */}
        <motion.div className="mode-selection" variants={itemVariants}>
          <h2 className="selection-title">What's your vibe today?</h2>
          
          <div className="mode-cards">
            {/* Dress Mode */}
            <motion.div
              className={`mode-card dress-mode ${selectedMode === 'dress' ? 'selected' : ''}`}
              whileHover={{ 
                scale: 1.05, 
                rotateY: 5,
                boxShadow: "0 25px 50px rgba(255, 107, 237, 0.3)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleModeSelect('dress')}
              variants={itemVariants}
            >
              <div className="card-content">
                <div className="icon">👗</div>
                <h3>One Piece Wonder</h3>
                <p>Upload your dress and let AI judge your style game</p>
                <div className="card-glow dress-glow" />
              </div>
            </motion.div>

            {/* Top & Bottom Mode */}
            <motion.div
              className={`mode-card combo-mode ${selectedMode === 'combo' ? 'selected' : ''}`}
              whileHover={{ 
                scale: 1.05, 
                rotateY: -5,
                boxShadow: "0 25px 50px rgba(107, 255, 193, 0.3)"
              }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleModeSelect('combo')}
              variants={itemVariants}
            >
              <div className="card-content">
                <div className="icon">👕</div>
                <h3>Mix & Match</h3>
                <p>Combo your top & bottom for the perfect coordination</p>
                <div className="card-glow combo-glow" />
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div className="features" variants={itemVariants}>
          <div className="feature-item">
            <span className="feature-icon">🤖</span>
            <span>AI-Powered</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">⚡</span>
            <span>Instant Results</span>
          </div>
          <div className="feature-item">
            <span className="feature-icon">🎯</span>
            <span>Occasion Perfect</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default LandingPage;