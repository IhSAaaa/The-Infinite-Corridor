import React, { useState, useEffect, useRef } from 'react'

import { usePerformanceControl } from '../optimization/PerformanceOptimizer'

/**
 * Loading Screen Component
 */
const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0)
  const [loadingComplete, setLoadingComplete] = useState(false)
  const [fadeOut, setFadeOut] = useState(false)
  
  useEffect(() => {
    // Simulate loading progress since we don't have external assets
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + Math.random() * 15 + 5 // Random increment between 5-20
      })
    }, 100)
    
    return () => clearInterval(interval)
  }, [])
  
  useEffect(() => {
    if (progress >= 100 && !loadingComplete) {
      setLoadingComplete(true)
      setTimeout(() => {
        setFadeOut(true)
        setTimeout(() => {
          if (onComplete) onComplete()
        }, 1000)
      }, 500)
    }
  }, [progress, loadingComplete, onComplete])
  
  const loadingStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    opacity: fadeOut ? 0 : 1,
    transition: 'opacity 1s ease-out',
    fontFamily: 'Arial, sans-serif'
  }
  
  const progressBarStyle = {
    width: '300px',
    height: '4px',
    background: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '2px',
    overflow: 'hidden',
    marginTop: '20px'
  }
  
  const progressFillStyle = {
    width: `${progress}%`,
    height: '100%',
    background: 'linear-gradient(90deg, #00d4ff, #0099cc)',
    borderRadius: '2px',
    transition: 'width 0.3s ease'
  }
  
  const titleStyle = {
    color: 'white',
    fontSize: '2.5rem',
    fontWeight: 'bold',
    marginBottom: '10px',
    textAlign: 'center',
    textShadow: '0 0 20px rgba(0, 212, 255, 0.5)'
  }
  
  const subtitleStyle = {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: '1.2rem',
    textAlign: 'center',
    marginBottom: '30px'
  }
  
  const statsStyle = {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '0.9rem',
    marginTop: '10px'
  }
  
  return (
    <div style={loadingStyle}>
      <h1 style={titleStyle}>Dimensional Corridor</h1>
      <p style={subtitleStyle}>Preparing immersive experience...</p>
      
      <div style={progressBarStyle}>
        <div style={progressFillStyle}></div>
      </div>
      
      <div style={statsStyle}>
        {Math.round(progress)}% • Loading 3D scenes...
      </div>
      
      {loadingComplete && (
        <div style={{ ...statsStyle, color: '#00d4ff', marginTop: '20px' }}>
          ✓ Ready to begin
        </div>
      )}
    </div>
  )
}

/**
 * Quality Control Panel
 */
const QualityControl = ({ visible, onClose }) => {
  const { qualityLevel, adaptiveMode, forceQuality, enableAdaptive } = usePerformanceControl()
  const [showAdvanced, setShowAdvanced] = useState(false)
  
  if (!visible) return null
  
  const panelStyle = {
    position: 'fixed',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    background: 'rgba(0, 0, 0, 0.9)',
    color: 'white',
    padding: '30px',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    zIndex: 1000,
    minWidth: '400px',
    fontFamily: 'Arial, sans-serif',
    backdropFilter: 'blur(10px)'
  }
  
  const buttonStyle = {
    background: 'rgba(255, 255, 255, 0.1)',
    color: 'white',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    padding: '8px 16px',
    margin: '4px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'all 0.2s ease'
  }
  
  const activeButtonStyle = {
    ...buttonStyle,
    background: '#0066cc',
    borderColor: '#0088ff'
  }
  
  return (
    <div style={panelStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '1.5rem' }}>Graphics Settings</h3>
        <button 
          style={{ ...buttonStyle, padding: '4px 8px' }}
          onClick={onClose}
        >
          ✕
        </button>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontSize: '1.1rem' }}>Quality Level:</label>
        <div>
          {['high', 'medium', 'low', 'potato'].map(level => (
            <button
              key={level}
              style={qualityLevel === level ? activeButtonStyle : buttonStyle}
              onClick={() => forceQuality(level)}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={adaptiveMode}
            onChange={(e) => e.target.checked ? enableAdaptive() : forceQuality(qualityLevel)}
            style={{ marginRight: '8px' }}
          />
          Adaptive Quality (Auto-adjust based on performance)
        </label>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <button
          style={buttonStyle}
          onClick={() => setShowAdvanced(!showAdvanced)}
        >
          {showAdvanced ? 'Hide' : 'Show'} Advanced Settings
        </button>
      </div>
      
      {showAdvanced && (
        <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '20px' }}>
          <h4 style={{ marginBottom: '15px' }}>Advanced Options</h4>
          
          <div style={{ marginBottom: '10px' }}>
            <label>Pixel Ratio: {window.devicePixelRatio.toFixed(1)}</label>
          </div>
          
          <div style={{ marginBottom: '10px' }}>
            <label>WebGL Version: {window.WebGLRenderingContext ? '1.0' : '2.0'}</label>
          </div>
          
          <div style={{ marginBottom: '10px' }}>
            <label>Hardware Acceleration: {navigator.hardwareConcurrency || 'Unknown'} cores</label>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Performance Indicator
 */
const PerformanceIndicator = ({ stats, position = 'bottom-right' }) => {
  const [expanded, setExpanded] = useState(false)
  
  if (!stats) return null
  
  const indicatorStyle = {
    position: 'fixed',
    [position.includes('top') ? 'top' : 'bottom']: '20px',
    [position.includes('left') ? 'left' : 'right']: '20px',
    background: 'rgba(0, 0, 0, 0.8)',
    color: 'white',
    padding: expanded ? '15px' : '10px',
    borderRadius: '8px',
    fontFamily: 'monospace',
    fontSize: '12px',
    zIndex: 999,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  }
  
  const getFPSColor = (fps) => {
    if (fps >= 55) return '#44ff44'
    if (fps >= 30) return '#ffaa44'
    return '#ff4444'
  }
  
  return (
    <div 
      style={indicatorStyle}
      onClick={() => setExpanded(!expanded)}
    >
      <div style={{ color: getFPSColor(stats.fps), fontWeight: 'bold' }}>
        {stats.fps} FPS
      </div>
      
      {expanded && (
        <>
          <div>Frame: {stats.frameTime}ms</div>
          <div>Calls: {stats.drawCalls}</div>
          <div>Tris: {stats.triangles.toLocaleString()}</div>
          <div>Mem: {stats.memoryUsage}</div>
        </>
      )}
    </div>
  )
}

/**
 * Navigation Hints
 */
const NavigationHints = ({ currentScene, totalScenes }) => {
  const [visible, setVisible] = useState(true)
  const [fadeOut, setFadeOut] = useState(false)
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true)
      setTimeout(() => setVisible(false), 2000)
    }, 5000)
    
    return () => clearTimeout(timer)
  }, [])
  
  if (!visible) return null
  
  const hintsStyle = {
    position: 'fixed',
    bottom: '30px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    padding: '15px 25px',
    borderRadius: '25px',
    fontFamily: 'Arial, sans-serif',
    fontSize: '14px',
    zIndex: 998,
    opacity: fadeOut ? 0 : 1,
    transition: 'opacity 2s ease-out',
    textAlign: 'center',
    backdropFilter: 'blur(5px)'
  }
  
  return (
    <div style={hintsStyle}>
      <div style={{ marginBottom: '8px' }}>Scroll to navigate • Scene {currentScene + 1}/{totalScenes}</div>
      <div style={{ fontSize: '12px', opacity: 0.7 }}>Press 'Q' for quality settings • 'P' for performance</div>
    </div>
  )
}

/**
 * Main UI Polish Component
 */
const UIPolish = ({ 
  showLoading = true,
  currentScene = 0,
  totalScenes = 6,
  performanceStats = null,
  onLoadingComplete
}) => {
  const [loadingDone, setLoadingDone] = useState(!showLoading)
  const [showQualityPanel, setShowQualityPanel] = useState(false)
  
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key.toLowerCase() === 'q') {
        setShowQualityPanel(!showQualityPanel)
      }
    }
    
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [showQualityPanel])
  
  const handleLoadingComplete = () => {
    setLoadingDone(true)
    if (onLoadingComplete) onLoadingComplete()
  }
  
  return (
    <>
      {!loadingDone && (
        <LoadingScreen onComplete={handleLoadingComplete} />
      )}
      
      {loadingDone && (
        <>
          <NavigationHints 
            currentScene={currentScene}
            totalScenes={totalScenes}
          />
          
          <PerformanceIndicator 
            stats={performanceStats}
            position="bottom-right"
          />
          
          <QualityControl 
            visible={showQualityPanel}
            onClose={() => setShowQualityPanel(false)}
          />
        </>
      )}
    </>
  )
}

export default UIPolish
export { LoadingScreen, QualityControl, PerformanceIndicator, NavigationHints }