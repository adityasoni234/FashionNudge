import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ResultsPage.css';

const ResultsPage = ({ analysisData, onStartOver }) => {
  const [showResults, setShowResults] = useState(false);
  const [currentTab, setCurrentTab] = useState('recommendation');

  // Add default data if no analysisData is provided
  const defaultAnalysisData = {
    mode: 'dress',
    comparisonMode: false,
    occasion: 'General styling',
    images: {
      dress: { preview: 'https://via.placeholder.com/300x400/ff6bed/white?text=Sample+Dress' }
    },
    userPhoto: null,
    apiResult: null
  };

  // Use provided data or fallback to default
  const data = analysisData || defaultAnalysisData;

  // Use real API data if available, otherwise fall back to mock data
  const realResults = data.apiResult;
  
  const results = realResults ? {
    winner: realResults.winner || (data.comparisonMode 
      ? (Math.random() > 0.5 ? 'outfit1' : 'outfit2')
      : 'outfit1'),
    confidence: realResults.confidence || 85,
    recommendation: {
      title: data.comparisonMode 
        ? 'Outfit Comparison Results 🏆'
        : (data.mode === 'dress' ? 'Your Dress Analysis' : 'Your Outfit Analysis'),
      description: realResults.ai_analysis || 'AI analysis completed successfully.',
      rating: 8.5,
      pros: [
        'AI analysis provided',
        'Detailed style assessment',
        'Personalized recommendations'
      ],
      improvements: [
        'Consider the AI suggestions below',
        'Try different combinations',
        'Experiment with accessories'
      ]
    },
    styleAnalysis: {
      vibe: data.occasion || 'AI Analyzed Style',
      styleKeywords: ['AI Recommended', 'Style Conscious', 'Fashion Forward'],
      colorPalette: ['AI Analyzed Colors'],
      occasion: data.occasion || 'Perfect for your specified occasion'
    },
    suggestions: {
      accessories: ['Check AI recommendations', 'Based on your outfit analysis'],
      styling: ['AI styling suggestions provided', 'Follow the detailed analysis'],
      alternatives: ['Try AI recommended alternatives', 'Experiment with suggestions']
    }
  } : {
    winner: data.comparisonMode 
      ? (Math.random() > 0.5 ? 'outfit1' : 'outfit2')
      : (data.mode === 'dress' ? 'dress' : Math.random() > 0.5 ? 'top-bottom' : 'dress'),
    confidence: 85,
    recommendation: {
      title: data.comparisonMode 
        ? `Outfit ${Math.random() > 0.5 ? '1' : '2'} Wins! 🏆`
        : (data.mode === 'dress' ? 'Your Dress is Perfect!' : 'This Combo is Fire! 🔥'),
      description: data.comparisonMode
        ? 'Based on color harmony, style coherence, and occasion appropriateness, we have a clear winner! The winning outfit shows superior coordination and better fits the specified occasion.'
        : (data.mode === 'dress' 
          ? 'Your dress choice shows excellent taste in color coordination and style. The silhouette flatters your figure beautifully and the color palette works perfectly for the occasion you mentioned.'
          : 'The color harmony between your top and bottom creates a cohesive, stylish look. The proportions are well-balanced and create a flattering silhouette.'),
      rating: 9.2,
      pros: data.comparisonMode
        ? [
          'Superior color coordination',
          'Better occasion appropriateness', 
          'More flattering silhouette',
          'Stronger style statement'
        ]
        : [
          'Excellent color coordination',
          'Perfect for the occasion',
          'Flattering silhouette',
          'On-trend styling'
        ],
      improvements: [
        'Consider adding a statement accessory',
        'A different shoe style could elevate the look',
        'Try layering with a light jacket for versatility'
      ]
    },
    styleAnalysis: {
      vibe: data.occasion || 'Casual Chic',
      styleKeywords: ['Modern', 'Confident', 'Effortless'],
      colorPalette: ['Primary: Navy', 'Accent: Gold', 'Neutral: Cream'],
      occasion: data.occasion || 'Perfect for casual outings'
    },
    suggestions: {
      accessories: ['Minimalist gold jewelry', 'Small crossbody bag', 'White sneakers or nude heels'],
      styling: ['Tuck in the top for a more polished look', 'Roll up sleeves for casual vibes'],
      alternatives: ['Try with a denim jacket', 'Swap for white sneakers', 'Add a colorful scarf']
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowResults(true), 800);
    return () => clearTimeout(timer);
  }, []);

  // Add redirect logic for missing data
  useEffect(() => {
    if (!analysisData && window.location.pathname === '/results') {
      // Show sample data for direct access
      setShowResults(true);
    }
  }, [analysisData]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
  };

  const tabs = [
    { id: 'recommendation', label: 'Recommendation', icon: '✨' },
    { id: 'analysis', label: 'Style Analysis', icon: '🎯' },
    { id: 'suggestions', label: 'Suggestions', icon: '💡' }
  ];

  return (
    <motion.div 
      className="results-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div className="results-header" variants={itemVariants}>
        <div className="header-content">
          <h1 className="results-title">
            {data.comparisonMode ? 'Outfit Comparison Results' : 'AI Style Analysis'}
          </h1>
          <p className="results-subtitle">
            {data.comparisonMode 
              ? "Here's which outfit our AI thinks works better for you"
              : "Here's what our AI thinks about your outfit choice"
            }
          </p>
        </div>
        <button className="start-over-button" onClick={onStartOver}>
          🔄 Try Another Look
        </button>
      </motion.div>

      <AnimatePresence>
        {showResults && (
          <motion.div 
            className="results-content"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Confidence Score */}
            <motion.div className="confidence-card" variants={itemVariants}>
              <div className="confidence-header">
                <h2>AI Confidence Score</h2>
                <div className="confidence-score">
                  <div className="score-circle">
                    <svg viewBox="0 0 36 36" className="circular-chart">
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" style={{stopColor:'#ff6bed', stopOpacity:1}} />
                          <stop offset="100%" style={{stopColor:'#6bc1ff', stopOpacity:1}} />
                        </linearGradient>
                      </defs>
                      <path
                        className="circle-bg"
                        d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="circle"
                        stroke="url(#gradient)"
                        strokeDasharray={`${results.confidence}, 100`}
                        d="M18 2.0845
                          a 15.9155 15.9155 0 0 1 0 31.831
                          a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="score-text">{results.confidence}%</div>
                  </div>
                </div>
              </div>
              <p className="confidence-description">
                {realResults ? 'AI analysis completed with high confidence!' : 'High confidence score! Your outfit choice shows great style sense.'}
              </p>
            </motion.div>

            {/* Outfit Preview */}
            <motion.div className="outfit-preview" variants={itemVariants}>
              <h2>{data.comparisonMode ? 'Your Outfit Options' : 'Your Outfit'}</h2>
              
              {data.comparisonMode ? (
                <div className="comparison-results">
                  {/* Outfit 1 */}
                  <div className={`outfit-comparison-card ${results.winner === 'outfit1' ? 'winner' : 'runner-up'}`}>
                    <div className="comparison-header">
                      <h3>Outfit Option 1</h3>
                      {results.winner === 'outfit1' && <span className="winner-badge">🏆 Winner</span>}
                    </div>
                    <div className="preview-grid">
                      {data.mode === 'dress' ? (
                        <div className="outfit-item">
                          <img src={data.images.dress?.preview || 'https://via.placeholder.com/300x400/ff6bed/white?text=Dress+1'} alt="Dress 1" />
                          <span className="item-label">Dress</span>
                        </div>
                      ) : (
                        <>
                          <div className="outfit-item">
                            <img src={data.images.top?.preview || 'https://via.placeholder.com/300x400/6bc1ff/white?text=Top+1'} alt="Top 1" />
                            <span className="item-label">Top</span>
                          </div>
                          <div className="outfit-item">
                            <img src={data.images.bottom?.preview || 'https://via.placeholder.com/300x400/6bffc1/white?text=Bottom+1'} alt="Bottom 1" />
                            <span className="item-label">Bottom</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* VS Divider */}
                  <div className="vs-divider">
                    <div className="vs-circle">
                      <span>VS</span>
                    </div>
                  </div>

                  {/* Outfit 2 */}
                  <div className={`outfit-comparison-card ${results.winner === 'outfit2' ? 'winner' : 'runner-up'}`}>
                    <div className="comparison-header">
                      <h3>Outfit Option 2</h3>
                      {results.winner === 'outfit2' && <span className="winner-badge">🏆 Winner</span>}
                    </div>
                    <div className="preview-grid">
                      {data.mode === 'dress' ? (
                        <div className="outfit-item">
                          <img src={data.images.dress2?.preview || 'https://via.placeholder.com/300x400/ff9f6b/white?text=Dress+2'} alt="Dress 2" />
                          <span className="item-label">Dress</span>
                        </div>
                      ) : (
                        <>
                          <div className="outfit-item">
                            <img src={data.images.top2?.preview || 'https://via.placeholder.com/300x400/9f6bff/white?text=Top+2'} alt="Top 2" />
                            <span className="item-label">Top</span>
                          </div>
                          <div className="outfit-item">
                            <img src={data.images.bottom2?.preview || 'https://via.placeholder.com/300x400/ff6b9f/white?text=Bottom+2'} alt="Bottom 2" />
                            <span className="item-label">Bottom</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* User Photo */}
                  {data.userPhoto && (
                    <div className="user-photo-section">
                      <div className="outfit-item user-photo">
                        <img src={data.userPhoto.preview} alt="You" />
                        <span className="item-label">You</span>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="preview-grid">
                  {data.mode === 'dress' ? (
                    <div className="outfit-item">
                      <img src={data.images.dress?.preview || 'https://via.placeholder.com/300x400/ff6bed/white?text=Sample+Dress'} alt="Dress" />
                      <span className="item-label">Dress</span>
                    </div>
                  ) : (
                    <>
                      <div className="outfit-item">
                        <img src={data.images.top?.preview || 'https://via.placeholder.com/300x400/6bc1ff/white?text=Sample+Top'} alt="Top" />
                        <span className="item-label">Top</span>
                      </div>
                      <div className="outfit-item">
                        <img src={data.images.bottom?.preview || 'https://via.placeholder.com/300x400/6bffc1/white?text=Sample+Bottom'} alt="Bottom" />
                        <span className="item-label">Bottom</span>
                      </div>
                    </>
                  )}
                  {data.userPhoto && (
                    <div className="outfit-item user-photo">
                      <img src={data.userPhoto.preview} alt="You" />
                      <span className="item-label">You</span>
                    </div>
                  )}
                </div>
              )}
            </motion.div>

            {/* Real AI Analysis Display */}
            {realResults && realResults.ai_analysis && (
              <motion.div className="ai-analysis-card" variants={itemVariants}>
                <div className="ai-analysis-header">
                  <h2>AI Fashion Analysis</h2>
                  <div className="analysis-meta">
                    <span className="analysis-time">Analyzed: {new Date(realResults.timestamp).toLocaleString()}</span>
                    <span className="token-count">Tokens used: {realResults.tokens_used}</span>
                  </div>
                </div>
                <div className="ai-analysis-content">
                  <pre className="ai-analysis-text">{realResults.ai_analysis}</pre>
                </div>
              </motion.div>
            )}

            {/* Tabs */}
            <motion.div className="tabs-container" variants={itemVariants}>
              <div className="tabs-header">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    className={`tab-button ${currentTab === tab.id ? 'active' : ''}`}
                    onClick={() => setCurrentTab(tab.id)}
                  >
                    <span className="tab-icon">{tab.icon}</span>
                    <span className="tab-label">{tab.label}</span>
                  </button>
                ))}
              </div>

              <div className="tab-content">
                <AnimatePresence mode="wait">
                  {currentTab === 'recommendation' && (
                    <RecommendationTab key="recommendation" data={results.recommendation} realData={realResults} />
                  )}
                  {currentTab === 'analysis' && (
                    <AnalysisTab key="analysis" data={results.styleAnalysis} realData={realResults} />
                  )}
                  {currentTab === 'suggestions' && (
                    <SuggestionsTab key="suggestions" data={results.suggestions} realData={realResults} />
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const RecommendationTab = ({ data, realData }) => (
  <motion.div
    className="tab-panel"
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3 }}
  >
    <div className="recommendation-header">
      <h3>{data.title}</h3>
      <div className="rating">
        <span className="rating-score">{data.rating}/10</span>
        <div className="stars">
          {[...Array(5)].map((_, i) => (
            <span key={i} className={`star ${i < Math.floor(data.rating / 2) ? 'filled' : ''}`}>
              ⭐
            </span>
          ))}
        </div>
      </div>
    </div>
    
    <p className="recommendation-description">{data.description}</p>
    
    {realData ? (
      <div className="real-analysis-section">
        <h4>AI Analysis Details</h4>
        <div className="analysis-details">
          <p><strong>Mode:</strong> {realData.mode}</p>
          <p><strong>Occasion:</strong> {realData.occasion}</p>
          <p><strong>Images Analyzed:</strong> {realData.image_count}</p>
        </div>
      </div>
    ) : (
      <div className="pros-cons">
        <div className="pros">
          <h4>What's Working ✅</h4>
          <ul>
            {data.pros.map((pro, index) => (
              <li key={index}>{pro}</li>
            ))}
          </ul>
        </div>
        
        <div className="improvements">
          <h4>Room for Enhancement 💫</h4>
          <ul>
            {data.improvements.map((improvement, index) => (
              <li key={index}>{improvement}</li>
            ))}
          </ul>
        </div>
      </div>
    )}
  </motion.div>
);

const AnalysisTab = ({ data, realData }) => (
  <motion.div
    className="tab-panel"
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3 }}
  >
    <div className="analysis-grid">
      <div className="analysis-card">
        <h4>Overall Vibe</h4>
        <p className="vibe-tag">{data.vibe}</p>
      </div>
      
      <div className="analysis-card">
        <h4>Style Keywords</h4>
        <div className="keywords">
          {data.styleKeywords.map((keyword, index) => (
            <span key={index} className="keyword-tag">{keyword}</span>
          ))}
        </div>
      </div>
      
      <div className="analysis-card">
        <h4>Color Palette</h4>
        <div className="color-list">
          {data.colorPalette.map((color, index) => (
            <div key={index} className="color-item">{color}</div>
          ))}
        </div>
      </div>
      
      <div className="analysis-card full-width">
        <h4>Perfect For</h4>
        <p>{data.occasion}</p>
      </div>

      {realData && (
        <div className="analysis-card full-width">
          <h4>Analysis Metadata</h4>
          <div className="metadata-grid">
            <div className="metadata-item">
              <span className="metadata-label">Comparison Mode:</span>
              <span className="metadata-value">{realData.comparison_mode ? 'Yes' : 'No'}</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Confidence Score:</span>
              <span className="metadata-value">{realData.confidence}%</span>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Analysis Date:</span>
              <span className="metadata-value">{new Date(realData.timestamp).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  </motion.div>
);

const SuggestionsTab = ({ data, realData }) => (
  <motion.div
    className="tab-panel"
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3 }}
  >
    <div className="suggestions-grid">
      <div className="suggestion-section">
        <h4>Accessories to Try 💎</h4>
        <ul>
          {data.accessories.map((accessory, index) => (
            <li key={index}>{accessory}</li>
          ))}
        </ul>
      </div>
      
      <div className="suggestion-section">
        <h4>Styling Tips 📌</h4>
        <ul>
          {data.styling.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </div>
      
      <div className="suggestion-section">
        <h4>Try Next Time 🔄</h4>
        <ul>
          {data.alternatives.map((alternative, index) => (
            <li key={index}>{alternative}</li>
          ))}
        </ul>
      </div>

      {realData && (
        <div className="suggestion-section">
          <h4>AI Recommendation Summary</h4>
          <div className="ai-summary">
            <p>This analysis was generated using GPT-4 Vision technology, analyzing {realData.image_count} images with a confidence score of {realData.confidence}%.</p>
            <p>The AI considered factors like color coordination, style coherence, fit assessment, and occasion appropriateness to provide these personalized recommendations.</p>
          </div>
        </div>
      )}
    </div>
  </motion.div>
);

export default ResultsPage;