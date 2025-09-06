import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './UploadPage.css';

const UploadPage = ({ mode, onAnalyze, onBack }) => {
  const [uploadedImages, setUploadedImages] = useState({});
  const [userPhoto, setUserPhoto] = useState(null);
  const [occasionText, setOccasionText] = useState('');
  const [dragOver, setDragOver] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [comparisonMode, setComparisonMode] = useState(false);
  const [error, setError] = useState('');

  const fileInputRefs = {
    dress: useRef(null),
    top: useRef(null),
    bottom: useRef(null),
    user: useRef(null),
    // Comparison outfit refs
    dress2: useRef(null),
    top2: useRef(null),
    bottom2: useRef(null)
  };

  // API service function
  const analyzeOutfit = async (formData) => {
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  };

  const handleDragOver = (e, type) => {
    e.preventDefault();
    setDragOver(type);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver('');
  };

  const handleDrop = (e, type) => {
    e.preventDefault();
    setDragOver('');
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files[0], type);
  };

  const handleFileUpload = (file, type) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please upload a valid image file');
      return;
    }

    // Clear any previous errors
    setError('');

    const reader = new FileReader();
    reader.onload = (e) => {
      if (type === 'user') {
        setUserPhoto({
          file: file,
          preview: e.target.result
        });
      } else {
        setUploadedImages(prev => ({
          ...prev,
          [type]: {
            file: file,
            preview: e.target.result
          }
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (type) => {
    if (type === 'user') {
      setUserPhoto(null);
    } else {
      setUploadedImages(prev => {
        const updated = { ...prev };
        delete updated[type];
        return updated;
      });
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError('');
    
    try {
      const formData = new FormData();
      
      // Map mode to backend expected values
      const backendMode = mode === 'dress' ? 'dress' : 'combo';
      formData.append('mode', backendMode);
      formData.append('occasion', occasionText || '');
      formData.append('comparison_mode', comparisonMode.toString());
      
      // Add images based on mode and comparison
      if (mode === 'dress') {
        if (uploadedImages.dress) {
          formData.append('dress', uploadedImages.dress.file);
        }
        if (comparisonMode && uploadedImages.dress2) {
          formData.append('dress2', uploadedImages.dress2.file);
        }
      } else {
        if (uploadedImages.top) {
          formData.append('top', uploadedImages.top.file);
        }
        if (uploadedImages.bottom) {
          formData.append('bottom', uploadedImages.bottom.file);
        }
        if (comparisonMode && uploadedImages.top2) {
          formData.append('top2', uploadedImages.top2.file);
        }
        if (comparisonMode && uploadedImages.bottom2) {
          formData.append('bottom2', uploadedImages.bottom2.file);
        }
      }
      
      if (userPhoto) {
        formData.append('user_photo', userPhoto.file);
      }
      
      // Log what we're sending for debugging
      console.log('Sending to API:', {
        mode: backendMode,
        occasion: occasionText,
        comparison_mode: comparisonMode,
        images: Object.keys(uploadedImages),
        userPhoto: !!userPhoto
      });
      
      const result = await analyzeOutfit(formData);
      
      if (result.success) {
        onAnalyze({
          images: uploadedImages,
          userPhoto,
          occasion: occasionText,
          mode,
          comparisonMode,
          apiResult: result.analysis
        });
      } else {
        console.error('Analysis failed:', result.error);
        setError(result.error || 'Analysis failed. Please try again.');
      }
    } catch (error) {
      console.error('Error during analysis:', error);
      if (error.message.includes('NetworkError') || error.message.includes('fetch')) {
        setError('Network error. Please check if the backend server is running and try again.');
      } else {
        setError(error.message || 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const canAnalyze = () => {
    if (comparisonMode) {
      if (mode === 'dress') {
        return uploadedImages.dress && uploadedImages.dress2;
      } else {
        return uploadedImages.top && uploadedImages.bottom && 
               uploadedImages.top2 && uploadedImages.bottom2;
      }
    } else {
      return mode === 'dress' 
        ? uploadedImages.dress 
        : uploadedImages.top && uploadedImages.bottom;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, x: 100 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    },
    exit: { opacity: 0, x: -100, transition: { duration: 0.3 } }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.4 } }
  };

  return (
    <motion.div 
      className="upload-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Header */}
      <motion.div className="upload-header" variants={itemVariants}>
        <button className="back-button" onClick={onBack} disabled={isAnalyzing}>
          <span>←</span>
        </button>
        <div className="header-content">
          <h1 className="upload-title">
            {mode === 'dress' ? '👗 One Piece Wonder' : '👕 Mix & Match'}
          </h1>
          <p className="upload-subtitle">
            {mode === 'dress' 
              ? 'Upload your dress and let AI work its magic'
              : 'Upload your top & bottom combo for the perfect match'
            }
          </p>
        </div>
      </motion.div>

      <div className="upload-content">
        {/* Error Message */}
        {error && (
          <motion.div 
            className="error-message"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <span className="error-icon">⚠️</span>
            <span>{error}</span>
            <button className="error-close" onClick={() => setError('')}>×</button>
          </motion.div>
        )}

        {/* Main Upload Area */}
        <motion.div className="upload-section" variants={itemVariants}>
          <div className="section-header">
            <h2 className="section-title">Your Outfit{comparisonMode ? 's' : ''}</h2>
            <div className="comparison-toggle">
              <button 
                className={`toggle-button ${!comparisonMode ? 'active' : ''}`}
                onClick={() => {
                  setComparisonMode(false);
                  // Clear comparison images when switching back to single mode
                  setUploadedImages(prev => {
                    const updated = { ...prev };
                    delete updated.dress2;
                    delete updated.top2;
                    delete updated.bottom2;
                    return updated;
                  });
                }}
                disabled={isAnalyzing}
              >
                Single Outfit
              </button>
              <button 
                className={`toggle-button ${comparisonMode ? 'active' : ''}`}
                onClick={() => setComparisonMode(true)}
                disabled={isAnalyzing}
              >
                Compare 2 Outfits
              </button>
            </div>
          </div>
          
          {comparisonMode ? (
            <div className="comparison-container">
              {/* Outfit 1 */}
              <div className="outfit-group">
                <h3 className="outfit-label">
                  {mode === 'dress' ? 'Dress Option 1' : 'Outfit Option 1'}
                </h3>
                <div className={`upload-grid ${mode === 'dress' ? 'single-mode' : 'combo-mode'}`}>
                  {mode === 'dress' ? (
                    <UploadBox
                      type="dress"
                      label="Upload Dress 1"
                      image={uploadedImages.dress}
                      onDragOver={(e) => handleDragOver(e, 'dress')}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, 'dress')}
                      onClick={() => fileInputRefs.dress.current?.click()}
                      onRemove={() => removeImage('dress')}
                      dragOver={dragOver === 'dress'}
                      disabled={isAnalyzing}
                    />
                  ) : (
                    <>
                      <UploadBox
                        type="top"
                        label="Upload Top 1"
                        image={uploadedImages.top}
                        onDragOver={(e) => handleDragOver(e, 'top')}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, 'top')}
                        onClick={() => fileInputRefs.top.current?.click()}
                        onRemove={() => removeImage('top')}
                        dragOver={dragOver === 'top'}
                        disabled={isAnalyzing}
                      />
                      <UploadBox
                        type="bottom"
                        label="Upload Bottom 1"
                        image={uploadedImages.bottom}
                        onDragOver={(e) => handleDragOver(e, 'bottom')}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, 'bottom')}
                        onClick={() => fileInputRefs.bottom.current?.click()}
                        onRemove={() => removeImage('bottom')}
                        dragOver={dragOver === 'bottom'}
                        disabled={isAnalyzing}
                      />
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
              <div className="outfit-group">
                <h3 className="outfit-label">
                  {mode === 'dress' ? 'Dress Option 2' : 'Outfit Option 2'}
                </h3>
                <div className={`upload-grid ${mode === 'dress' ? 'single-mode' : 'combo-mode'}`}>
                  {mode === 'dress' ? (
                    <UploadBox
                      type="dress2"
                      label="Upload Dress 2"
                      image={uploadedImages.dress2}
                      onDragOver={(e) => handleDragOver(e, 'dress2')}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, 'dress2')}
                      onClick={() => fileInputRefs.dress2.current?.click()}
                      onRemove={() => removeImage('dress2')}
                      dragOver={dragOver === 'dress2'}
                      disabled={isAnalyzing}
                    />
                  ) : (
                    <>
                      <UploadBox
                        type="top2"
                        label="Upload Top 2"
                        image={uploadedImages.top2}
                        onDragOver={(e) => handleDragOver(e, 'top2')}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, 'top2')}
                        onClick={() => fileInputRefs.top2.current?.click()}
                        onRemove={() => removeImage('top2')}
                        dragOver={dragOver === 'top2'}
                        disabled={isAnalyzing}
                      />
                      <UploadBox
                        type="bottom2"
                        label="Upload Bottom 2"
                        image={uploadedImages.bottom2}
                        onDragOver={(e) => handleDragOver(e, 'bottom2')}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, 'bottom2')}
                        onClick={() => fileInputRefs.bottom2.current?.click()}
                        onRemove={() => removeImage('bottom2')}
                        dragOver={dragOver === 'bottom2'}
                        disabled={isAnalyzing}
                      />
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className={`upload-grid ${mode === 'dress' ? 'single-mode' : 'combo-mode'}`}>
              {mode === 'dress' ? (
                <UploadBox
                  type="dress"
                  label="Upload Dress"
                  image={uploadedImages.dress}
                  onDragOver={(e) => handleDragOver(e, 'dress')}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, 'dress')}
                  onClick={() => fileInputRefs.dress.current?.click()}
                  onRemove={() => removeImage('dress')}
                  dragOver={dragOver === 'dress'}
                  disabled={isAnalyzing}
                />
              ) : (
                <>
                  <UploadBox
                    type="top"
                    label="Upload Top"
                    image={uploadedImages.top}
                    onDragOver={(e) => handleDragOver(e, 'top')}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, 'top')}
                    onClick={() => fileInputRefs.top.current?.click()}
                    onRemove={() => removeImage('top')}
                    dragOver={dragOver === 'top'}
                    disabled={isAnalyzing}
                  />
                  <UploadBox
                    type="bottom"
                    label="Upload Bottom"
                    image={uploadedImages.bottom}
                    onDragOver={(e) => handleDragOver(e, 'bottom')}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, 'bottom')}
                    onClick={() => fileInputRefs.bottom.current?.click()}
                    onRemove={() => removeImage('bottom')}
                    dragOver={dragOver === 'bottom'}
                    disabled={isAnalyzing}
                  />
                </>
              )}
            </div>
          )}
        </motion.div>

        {/* User Photo Upload */}
        <motion.div className="upload-section" variants={itemVariants}>
          <h2 className="section-title">Your Photo (Optional)</h2>
          <p className="section-description">Upload your photo for more personalized recommendations</p>
          
          <UploadBox
            type="user"
            label="Upload Your Photo"
            image={userPhoto}
            onDragOver={(e) => handleDragOver(e, 'user')}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, 'user')}
            onClick={() => fileInputRefs.user.current?.click()}
            onRemove={() => removeImage('user')}
            dragOver={dragOver === 'user'}
            optional={true}
            disabled={isAnalyzing}
          />
        </motion.div>

        {/* Occasion Input */}
        <motion.div className="upload-section" variants={itemVariants}>
          <h2 className="section-title">What's the Occasion?</h2>
          <p className="section-description">Tell us where you're going to get better recommendations</p>
          
          <div className="occasion-input-container">
            <textarea
              className="occasion-input"
              placeholder="e.g., Going to a wedding, casual office look, date night, party with friends..."
              value={occasionText}
              onChange={(e) => setOccasionText(e.target.value)}
              maxLength={200}
              disabled={isAnalyzing}
            />
            <div className="char-count">{occasionText.length}/200</div>
          </div>
        </motion.div>

        {/* Analyze Button */}
        <motion.div className="analyze-section" variants={itemVariants}>
          <motion.button
            className={`analyze-button ${canAnalyze() && !isAnalyzing ? 'enabled' : 'disabled'}`}
            onClick={handleAnalyze}
            disabled={!canAnalyze() || isAnalyzing}
            whileHover={canAnalyze() && !isAnalyzing ? { scale: 1.02 } : {}}
            whileTap={canAnalyze() && !isAnalyzing ? { scale: 0.98 } : {}}
          >
            {isAnalyzing ? (
              <>
                <div className="loading-spinner" />
                {comparisonMode ? 'Comparing Your Outfits...' : 'Analyzing Your Style...'}
              </>
            ) : (
              <>
                ✨ {comparisonMode ? 'Compare Outfits' : 'Get AI Recommendations'}
              </>
            )}
          </motion.button>
        </motion.div>
      </div>

      {/* Hidden File Inputs */}
      {Object.entries(fileInputRefs).map(([key, ref]) => (
        <input
          key={key}
          type="file"
          ref={ref}
          accept="image/*"
          style={{ display: 'none' }}
          onChange={(e) => handleFileUpload(e.target.files[0], key)}
          disabled={isAnalyzing}
        />
      ))}
    </motion.div>
  );
};

const UploadBox = ({ 
  type, 
  label, 
  image, 
  onDragOver, 
  onDragLeave, 
  onDrop, 
  onClick, 
  onRemove, 
  dragOver, 
  optional = false,
  disabled = false
}) => {
  return (
    <div
      className={`upload-box ${dragOver ? 'drag-over' : ''} ${image ? 'has-image' : ''} ${optional ? 'optional' : ''} ${disabled ? 'disabled' : ''}`}
      onDragOver={!disabled ? onDragOver : undefined}
      onDragLeave={!disabled ? onDragLeave : undefined}
      onDrop={!disabled ? onDrop : undefined}
      onClick={!image && !disabled ? onClick : undefined}
    >
      {image ? (
        <div className="image-preview">
          <img src={image.preview} alt={label} />
          {!disabled && (
            <div className="image-overlay">
              <button className="remove-button" onClick={(e) => { e.stopPropagation(); onRemove(); }}>
                ×
              </button>
              <button className="replace-button" onClick={(e) => { e.stopPropagation(); onClick(); }}>
                Replace
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="upload-placeholder">
          <div className="upload-icon">📸</div>
          <div className="upload-text">
            <strong>{label}</strong>
            <span>Drag & drop or click to upload</span>
            {disabled && <span className="disabled-text">Analysis in progress...</span>}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPage;