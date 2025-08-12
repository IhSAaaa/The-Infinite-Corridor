import React, { useState, useEffect, useRef } from 'react';

/**
 * Advanced Performance Monitor with Real-time Metrics
 */
export const PerformanceMonitor = ({ 
  performanceLevel, 
  onPerformanceChange, 
  showDebugInfo = false,
  position = 'top-right' 
}) => {
  const [metrics, setMetrics] = useState({
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    renderCalls: 0,
    activeObjects: 0,
    scrollVelocity: 0,
    qualityLevel: performanceLevel
  });
  
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const fpsHistory = useRef([]);
  const memoryHistory = useRef([]);
  
  // FPS and frame time calculation using requestAnimationFrame
  useEffect(() => {
    let animationId;
    
    const updateMetrics = () => {
      frameCount.current++;
      const now = performance.now();
      const deltaTime = now - lastTime.current;
      
      if (deltaTime >= 1000) { // Update every second
        const fps = Math.round((frameCount.current * 1000) / deltaTime);
        const frameTime = deltaTime / frameCount.current;
        
        // Update FPS history
        fpsHistory.current.push(fps);
        if (fpsHistory.current.length > 60) {
          fpsHistory.current.shift();
        }
        
        // Calculate memory usage
        let memoryUsage = 0;
      if (performance.memory) {
        memoryUsage = Math.round(performance.memory.usedJSHeapSize / 1024 / 1024);
        memoryHistory.current.push(memoryUsage);
        if (memoryHistory.current.length > 60) {
          memoryHistory.current.shift();
        }
      }
      
      setMetrics(prev => ({
        ...prev,
        fps,
        frameTime,
        memoryUsage,
        qualityLevel: performanceLevel
      }));
      
      // Reset counters
      frameCount.current = 0;
      lastTime.current = now;
      
        // Auto-adjust performance level based on FPS
        if (onPerformanceChange) {
          const avgFps = fpsHistory.current.reduce((a, b) => a + b, 0) / fpsHistory.current.length;
          
          if (avgFps < 25 && performanceLevel !== 'potato') {
            onPerformanceChange('potato');
          } else if (avgFps < 35 && performanceLevel === 'high') {
            onPerformanceChange('medium');
          } else if (avgFps < 45 && performanceLevel === 'high') {
            onPerformanceChange('medium');
          } else if (avgFps > 55 && performanceLevel === 'potato') {
            onPerformanceChange('low');
          } else if (avgFps > 58 && performanceLevel === 'low') {
            onPerformanceChange('medium');
          }
        }
      }
      
      animationId = requestAnimationFrame(updateMetrics);
    };
    
    animationId = requestAnimationFrame(updateMetrics);
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [performanceLevel, onPerformanceChange]);
  
  // Performance status indicator
  const getPerformanceStatus = () => {
    const fps = metrics?.fps || 0;
    if (fps >= 55) return { status: 'excellent', color: '#00ff00' };
    if (fps >= 45) return { status: 'good', color: '#ffff00' };
    if (fps >= 30) return { status: 'fair', color: '#ff8800' };
    return { status: 'poor', color: '#ff0000' };
  };
  
  const { status = 'loading', color = '#888888' } = getPerformanceStatus() || {};
  
  if (!showDebugInfo) {
    // Minimal indicator
    return (
      <div style={{
        position: 'fixed',
        top: position.includes('top') ? '20px' : 'auto',
        bottom: position.includes('bottom') ? '20px' : 'auto',
        left: position.includes('left') ? '20px' : 'auto',
        right: position.includes('right') ? '20px' : 'auto',
        zIndex: 1000,
        background: 'rgba(0, 0, 0, 0.8)',
        color: color,
        padding: '8px 12px',
        borderRadius: '20px',
        fontSize: '12px',
        fontFamily: 'monospace',
        border: `1px solid ${color}`,
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: color,
          animation: (metrics?.fps || 0) < 30 ? 'blink 1s infinite' : 'none'
        }} />
        {metrics?.fps || 0} FPS
      </div>
    );
  }
  
  // Detailed debug panel
  return (
    <div style={{
      position: 'fixed',
      top: position.includes('top') ? '20px' : 'auto',
      bottom: position.includes('bottom') ? '20px' : 'auto',
      left: position.includes('left') ? '20px' : 'auto',
      right: position.includes('right') ? '20px' : 'auto',
      zIndex: 1000,
      background: 'rgba(0, 0, 0, 0.9)',
      color: '#00ffff',
      padding: '16px',
      borderRadius: '8px',
      fontSize: '12px',
      fontFamily: 'monospace',
      border: '1px solid #00ffff',
      minWidth: '200px'
    }}>
      <div style={{ marginBottom: '12px', fontWeight: 'bold', color: color }}>
        Performance: {status.toUpperCase()}
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <div>FPS:</div>
        <div style={{ color: color }}>{metrics?.fps || 0}</div>
        
        <div>Frame Time:</div>
        <div>{(metrics?.frameTime || 0).toFixed(2)}ms</div>
        
        <div>Memory:</div>
        <div>{metrics?.memoryUsage || 0}MB</div>
        
        <div>Quality:</div>
        <div style={{ 
          color: {
            'potato': '#ff4444',
            'low': '#ff8844',
            'medium': '#ffff44',
            'high': '#44ff44'
          }[metrics?.qualityLevel] || '#ffffff'
        }}>
          {(metrics?.qualityLevel || 'medium').toUpperCase()}
        </div>
      </div>
      
      {/* FPS Graph */}
      <div style={{ marginTop: '12px' }}>
        <div style={{ marginBottom: '4px' }}>FPS History:</div>
        <div style={{
          height: '40px',
          background: 'rgba(0, 0, 0, 0.5)',
          border: '1px solid #333',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {fpsHistory.current.map((fps, index) => {
            const height = Math.min((fps / 60) * 100, 100);
            const barColor = fps >= 55 ? '#00ff00' : fps >= 45 ? '#ffff00' : fps >= 30 ? '#ff8800' : '#ff0000';
            
            return (
              <div
                key={index}
                style={{
                  position: 'absolute',
                  bottom: '0',
                  left: `${(index / 59) * 100}%`,
                  width: '2px',
                  height: `${height}%`,
                  backgroundColor: barColor,
                  transition: 'height 0.3s ease'
                }}
              />
            );
          })}
        </div>
      </div>
      
      {/* Memory Graph */}
      {memoryHistory.current.length > 0 && (
        <div style={{ marginTop: '8px' }}>
          <div style={{ marginBottom: '4px' }}>Memory Usage:</div>
          <div style={{
            height: '30px',
            background: 'rgba(0, 0, 0, 0.5)',
            border: '1px solid #333',
            position: 'relative',
            overflow: 'hidden'
          }}>
            {memoryHistory.current.map((memory, index) => {
              const maxMemory = Math.max(...memoryHistory.current);
              const height = (memory / maxMemory) * 100;
              
              return (
                <div
                  key={index}
                  style={{
                    position: 'absolute',
                    bottom: '0',
                    left: `${(index / 59) * 100}%`,
                    width: '2px',
                    height: `${height}%`,
                    backgroundColor: '#00aaff',
                    transition: 'height 0.3s ease'
                  }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Performance Context Provider
 */
export const PerformanceContext = React.createContext({
  performanceLevel: 'medium',
  metrics: {},
  updateMetrics: () => {}
});

export const PerformanceProvider = ({ children, initialLevel = 'medium' }) => {
  const [performanceLevel, setPerformanceLevel] = useState(initialLevel);
  const [metrics, setMetrics] = useState({});
  
  const updateMetrics = (newMetrics) => {
    setMetrics(prev => ({ ...prev, ...newMetrics }));
  };
  
  return (
    <PerformanceContext.Provider value={{
      performanceLevel,
      setPerformanceLevel,
      metrics,
      updateMetrics
    }}>
      {children}
    </PerformanceContext.Provider>
  );
};

export const usePerformance = () => {
  const context = React.useContext(PerformanceContext);
  if (!context) {
    throw new Error('usePerformance must be used within a PerformanceProvider');
  }
  return context;
};

export default PerformanceMonitor;

// Add CSS for blinking animation
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes blink {
      0%, 50% { opacity: 1; }
      51%, 100% { opacity: 0.3; }
    }
  `;
  document.head.appendChild(style);
}