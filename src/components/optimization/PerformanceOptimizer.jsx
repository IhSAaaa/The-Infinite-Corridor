import React, { useRef, useState, useEffect, useCallback } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { MemoryManager, useMemoryManager } from './../../optimization/MemoryManager'
import FrustumCulling, { DistanceCulling } from './FrustumCulling'
import LODSystem from './LODSystem'
import InstancedMeshOptimizer from './InstancedMeshOptimizer'

/**
 * Performance Optimizer - Adaptive quality management
 * Automatically adjusts rendering quality based on performance
 */
const PerformanceOptimizer = ({ 
  children,
  targetFPS = 60,
  minFPS = 30,
  adaptiveQuality = true,
  enableProfiling = false,
  onPerformanceChange
}) => {
  const { gl, scene, camera } = useThree()
  const [qualityLevel, setQualityLevel] = useState('high')
  const [performanceStats, setPerformanceStats] = useState({
    fps: 60,
    frameTime: 16.67,
    memoryUsage: 0,
    drawCalls: 0,
    triangles: 0
  })
  
  const frameTimeHistory = useRef([])
  const lastTime = useRef(performance.now())
  const adaptiveTimer = useRef()
  const memoryManager = useRef(new MemoryManager())
  const texturePool = useRef(new Map())
  const geometryPool = useRef(new Map())
  
  // Quality settings
  const qualitySettings = {
    high: {
      pixelRatio: Math.min(window.devicePixelRatio, 2),
      shadowMapSize: 2048,
      antialias: true,
      postProcessing: true,
      particleCount: 1.0,
      lodDistances: [15, 35, 75],
      frustumCulling: true,
      memoryCleanupInterval: 10000
    },
    medium: {
      pixelRatio: Math.min(window.devicePixelRatio, 1.5),
      shadowMapSize: 1024,
      antialias: true,
      postProcessing: true,
      particleCount: 0.7,
      lodDistances: [12, 25, 50],
      frustumCulling: true,
      memoryCleanupInterval: 7500
    },
    low: {
      pixelRatio: 1,
      shadowMapSize: 512,
      antialias: false,
      postProcessing: false,
      particleCount: 0.4,
      lodDistances: [8, 15, 30],
      frustumCulling: true,
      memoryCleanupInterval: 5000
    },
    potato: {
      pixelRatio: 0.75,
      shadowMapSize: 256,
      antialias: false,
      postProcessing: false,
      particleCount: 0.2,
      lodDistances: [5, 10, 20],
      frustumCulling: true,
      memoryCleanupInterval: 3000
    }
  }
  
  // Apply quality settings
  const applyQualitySettings = useCallback((level) => {
    const settings = qualitySettings[level]
    if (!settings) return
    
    // Update renderer settings
    gl.setPixelRatio(settings.pixelRatio)
    
    // Update shadow settings
    if (gl.shadowMap) {
      gl.shadowMap.enabled = level !== 'potato'
      scene.traverse((object) => {
        if (object.isDirectionalLight || object.isSpotLight) {
          if (object.shadow) {
            object.shadow.mapSize.setScalar(settings.shadowMapSize)
            object.shadow.needsUpdate = true
          }
        }
      })
    }
    
    // Update particle systems
    scene.traverse((object) => {
      if (object.userData?.isParticleSystem) {
        const originalCount = object.userData.originalParticleCount || 1000
        const newCount = Math.floor(originalCount * settings.particleCount)
        
        if (object.geometry?.attributes?.position) {
          object.geometry.attributes.position.count = newCount * 3
          object.geometry.attributes.position.needsUpdate = true
        }
      }
    })
    
    setQualityLevel(level)
    
    if (onPerformanceChange) {
      onPerformanceChange({ qualityLevel: level, settings })
    }
  }, [gl, scene, onPerformanceChange])
  
  // Performance monitoring
  useFrame(() => {
    const currentTime = performance.now()
    const frameTime = currentTime - lastTime.current
    lastTime.current = currentTime
    
    // Update frame time history
    frameTimeHistory.current.push(frameTime)
    if (frameTimeHistory.current.length > 60) {
      frameTimeHistory.current.shift()
    }
    
    // Calculate average FPS
    const avgFrameTime = frameTimeHistory.current.reduce((a, b) => a + b, 0) / frameTimeHistory.current.length
    const fps = 1000 / avgFrameTime
    
    // Update performance stats
    const info = gl.info
    setPerformanceStats({
      fps: Math.round(fps),
      frameTime: Math.round(avgFrameTime * 100) / 100,
      memoryUsage: info.memory?.textures || 0,
      drawCalls: info.render?.calls || 0,
      triangles: info.render?.triangles || 0
    })
  })
  
  // Adaptive quality adjustment
  useEffect(() => {
    if (!adaptiveQuality) return
    
    adaptiveTimer.current = setInterval(() => {
      const avgFPS = performanceStats.fps
      
      if (avgFPS < minFPS) {
        // Decrease quality
        switch (qualityLevel) {
          case 'high':
            applyQualitySettings('medium')
            break
          case 'medium':
            applyQualitySettings('low')
            break
          case 'low':
            applyQualitySettings('potato')
            break
        }
      } else if (avgFPS > targetFPS + 10) {
        // Increase quality (with hysteresis)
        switch (qualityLevel) {
          case 'potato':
            applyQualitySettings('low')
            break
          case 'low':
            applyQualitySettings('medium')
            break
          case 'medium':
            applyQualitySettings('high')
            break
        }
      }
    }, 2000) // Check every 2 seconds
    
    return () => {
      if (adaptiveTimer.current) {
        clearInterval(adaptiveTimer.current)
      }
    }
  }, [adaptiveQuality, qualityLevel, performanceStats.fps, targetFPS, minFPS, applyQualitySettings])
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Dispose textures
      texturePool.current.forEach(texture => {
        if (texture && texture.dispose) texture.dispose()
      })
      texturePool.current.clear()
      
      // Dispose geometries
      geometryPool.current.forEach(geometry => {
        if (geometry && geometry.dispose) geometry.dispose()
      })
      geometryPool.current.clear()
      
      // Cleanup memory manager
      memoryManager.current.cleanup(0)
    }
  }, [])
  
  const currentSettings = qualitySettings[qualityLevel]
  
  return (
    <MemoryManager 
      autoCleanup={true}
      cleanupInterval={currentSettings.memoryCleanupInterval}
      maxMemoryUsage={qualityLevel === 'high' ? 1024 : qualityLevel === 'medium' ? 512 : 256}
      onMemoryWarning={(stats) => {
        console.warn('Memory usage high:', stats)
        if (qualityLevel !== 'potato') {
          const levels = ['high', 'medium', 'low', 'potato']
          const currentIndex = levels.indexOf(qualityLevel)
          if (currentIndex < levels.length - 1) {
            applyQualitySettings(levels[currentIndex + 1])
          }
        }
      }}
    >
      <FrustumCulling 
        margin={0.1}
        updateFrequency={qualityLevel === 'high' ? 60 : qualityLevel === 'medium' ? 45 : 30}
        enableOcclusion={qualityLevel === 'high'}
      >
        <DistanceCulling
          maxDistance={currentSettings.lodDistances[2]}
          fadeDistance={10}
          updateFrequency={qualityLevel === 'high' ? 30 : 20}
        >
          {children}
        </DistanceCulling>
      </FrustumCulling>
      
      {enableProfiling && (
        <PerformanceProfiler 
          stats={performanceStats}
          qualityLevel={qualityLevel}
          onQualityChange={applyQualitySettings}
        />
      )}
    </MemoryManager>
  )
}

/**
 * Performance Profiler Component
 */
const PerformanceProfiler = ({ stats, qualityLevel, onQualityChange }) => {
  const [showProfiler, setShowProfiler] = useState(false)
  
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'P' && e.ctrlKey) {
        setShowProfiler(!showProfiler)
      }
    }
    
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [showProfiler])
  
  if (!showProfiler) return null
  
  const profilerStyle = {
    position: 'fixed',
    top: '10px',
    left: '10px',
    background: 'rgba(0, 0, 0, 0.9)',
    color: 'white',
    padding: '15px',
    borderRadius: '8px',
    fontFamily: 'monospace',
    fontSize: '12px',
    zIndex: 1000,
    minWidth: '250px'
  }
  
  const buttonStyle = {
    background: '#333',
    color: 'white',
    border: 'none',
    padding: '4px 8px',
    margin: '2px',
    borderRadius: '3px',
    cursor: 'pointer',
    fontSize: '10px'
  }
  
  return (
    <div style={profilerStyle}>
      <h3 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Performance Profiler</h3>
      
      <div style={{ marginBottom: '10px' }}>
        <div>FPS: <span style={{ color: stats.fps < 30 ? '#ff4444' : stats.fps < 50 ? '#ffaa44' : '#44ff44' }}>{stats.fps}</span></div>
        <div>Frame Time: {stats.frameTime}ms</div>
        <div>Memory: {stats.memoryUsage} textures</div>
        <div>Draw Calls: {stats.drawCalls}</div>
        <div>Triangles: {stats.triangles.toLocaleString()}</div>
      </div>
      
      <div style={{ marginBottom: '10px' }}>
        <div>Quality: <span style={{ color: '#44aaff' }}>{qualityLevel}</span></div>
      </div>
      
      <div>
        <div style={{ marginBottom: '5px', fontSize: '11px' }}>Manual Quality:</div>
        {['high', 'medium', 'low', 'potato'].map(level => (
          <button
            key={level}
            style={{
              ...buttonStyle,
              background: qualityLevel === level ? '#0066cc' : '#333'
            }}
            onClick={() => onQualityChange(level)}
          >
            {level}
          </button>
        ))}
      </div>
      
      <div style={{ marginTop: '10px', fontSize: '10px', opacity: 0.7 }}>
        Press Ctrl+P to toggle
      </div>
    </div>
  )
}

/**
 * Hook for manual performance control
 */
export const usePerformanceControl = () => {
  const [qualityLevel, setQualityLevel] = useState('high')
  const [adaptiveMode, setAdaptiveMode] = useState(true)
  const [performanceStats, setPerformanceStats] = useState(null)
  
  const forceQuality = useCallback((level) => {
    setQualityLevel(level)
    setAdaptiveMode(false)
  }, [])
  
  const enableAdaptive = useCallback(() => {
    setAdaptiveMode(true)
  }, [])
  
  return {
    qualityLevel,
    adaptiveMode,
    performanceStats,
    forceQuality,
    enableAdaptive,
    setPerformanceStats
  }
}

/**
 * Optimized Scene Wrapper
 */
export const OptimizedScene = ({ 
  children, 
  enableAllOptimizations = true,
  customSettings = {} 
}) => {
  const defaultSettings = {
    targetFPS: 60,
    minFPS: 30,
    adaptiveQuality: true,
    enableProfiling: process.env.NODE_ENV === 'development',
    ...customSettings
  }
  
  if (!enableAllOptimizations) {
    return <>{children}</>
  }
  
  return (
    <PerformanceOptimizer {...defaultSettings}>
      {children}
    </PerformanceOptimizer>
  )
}

export default PerformanceOptimizer