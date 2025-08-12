import React, { forwardRef, useState, useEffect } from 'react'
import { 
  EffectComposer, 
  Bloom, 
  DepthOfField, 
  Vignette, 
  ChromaticAberration,
  Noise,
  ToneMapping,
  SMAA
} from '@react-three/postprocessing'
import { BlendFunction, ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'

const PostProcessing = forwardRef(({ currentScene, scrollProgress, performanceLevel: externalPerformanceLevel }, ref) => {
  // Use external performance level if provided, otherwise use internal monitoring
  const [internalPerformanceLevel, setInternalPerformanceLevel] = useState('high')
  const [frameCount, setFrameCount] = useState(0)
  const [lastTime, setLastTime] = useState(performance.now())
  
  const performanceLevel = externalPerformanceLevel || internalPerformanceLevel
  
  // Monitor FPS and adjust quality (only if no external performance level)
  useEffect(() => {
    if (externalPerformanceLevel) return // Skip internal monitoring if external is provided
    
    const interval = setInterval(() => {
      const now = performance.now()
      const fps = 1000 / (now - lastTime)
      setLastTime(now)
      
      if (fps < 30) {
        setInternalPerformanceLevel('low')
      } else if (fps < 45) {
        setInternalPerformanceLevel('medium')
      } else {
        setInternalPerformanceLevel('high')
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [lastTime, externalPerformanceLevel])
  
  // Dynamic post-processing parameters based on scene and performance
  const getBloomParams = () => {
    // Performance-based multipliers
    const performanceMultiplier = {
      high: 1.0,
      medium: 0.7,
      low: 0.4
    }[performanceLevel]
    
    const baseParams = (() => {
      switch (currentScene) {
        case 0: // Opening Scene
          return {
            intensity: 0.3 + scrollProgress * 0.2,
            luminanceThreshold: 0.9,
            luminanceSmoothing: 0.025,
            mipmapBlur: true
          }
        case 1: // Corridor Transformation
          return {
            intensity: 0.8 + Math.sin(scrollProgress * Math.PI * 4) * 0.3,
            luminanceThreshold: 0.7,
            luminanceSmoothing: 0.1,
            mipmapBlur: true
          }
        case 2: // Fractal Explosion
          return {
            intensity: 1.5 + Math.sin(scrollProgress * Math.PI * 8) * 0.5,
            luminanceThreshold: 0.4,
            luminanceSmoothing: 0.2,
            mipmapBlur: false
          }
        case 3: // Quantum Field
          return {
            intensity: 1.0 + Math.sin(scrollProgress * Math.PI * 6) * 0.4,
            luminanceThreshold: 0.5,
            luminanceSmoothing: 0.15,
            mipmapBlur: true
          }
        case 4: // Dimensional Rift
          return {
            intensity: 1.2 + Math.sin(scrollProgress * Math.PI * 10) * 0.6,
            luminanceThreshold: 0.3,
            luminanceSmoothing: 0.25,
            mipmapBlur: false
          }
        case 5: // Ending Scene
          return {
            intensity: 0.6,
            luminanceThreshold: 0.8,
            luminanceSmoothing: 0.05,
            mipmapBlur: true
          }
        default:
          return {
            intensity: 0.5,
            luminanceThreshold: 0.9,
            luminanceSmoothing: 0.025,
            mipmapBlur: true
          }
      }
    })()
    
    // Apply performance scaling
    return {
      ...baseParams,
      intensity: baseParams.intensity * performanceMultiplier,
      mipmapBlur: performanceLevel === 'high' ? baseParams.mipmapBlur : false
    }
  }

  const getDepthOfFieldParams = () => {
    switch (currentScene) {
      case 0: // Opening Scene - Focus on corridor depth
        return {
          focusDistance: 0.1 + scrollProgress * 0.3,
          focalLength: 0.02,
          bokehScale: 2.0,
          height: 480
        }
      case 1: // Corridor Transformation - Dynamic focus
        return {
          focusDistance: 0.2 + Math.sin(scrollProgress * Math.PI * 2) * 0.1,
          focalLength: 0.025,
          bokehScale: 3.0,
          height: 480
        }
      case 2: // Fractal Explosion - Chaotic focus
        return {
          focusDistance: 0.05 + Math.sin(scrollProgress * Math.PI * 6) * 0.15,
          focalLength: 0.04,
          bokehScale: 4.0,
          height: 480
        }
      case 3: // Quantum Field - Shifting focus
        return {
          focusDistance: 0.3 + Math.sin(scrollProgress * Math.PI * 4) * 0.2,
          focalLength: 0.03,
          bokehScale: 3.5,
          height: 480
        }
      case 4: // Dimensional Rift - Distorted focus
        return {
          focusDistance: 0.1 + Math.sin(scrollProgress * Math.PI * 8) * 0.25,
          focalLength: 0.05,
          bokehScale: 5.0,
          height: 480
        }
      case 5: // Ending Scene - Sharp focus on cube
        return {
          focusDistance: 0.15,
          focalLength: 0.015,
          bokehScale: 1.5,
          height: 480
        }
      default:
        return {
          focusDistance: 0.1,
          focalLength: 0.02,
          bokehScale: 2.0,
          height: 480
        }
    }
  }

  const getVignetteParams = () => {
    switch (currentScene) {
      case 0: // Opening Scene - Subtle vignette
        return {
          offset: 0.15,
          darkness: 0.3 + scrollProgress * 0.2
        }
      case 1: // Corridor Transformation - Pulsing vignette
        return {
          offset: 0.1 + Math.sin(scrollProgress * Math.PI * 3) * 0.05,
          darkness: 0.4 + Math.sin(scrollProgress * Math.PI * 2) * 0.2
        }
      case 2: // Fractal Explosion - Intense vignette
        return {
          offset: 0.05,
          darkness: 0.7 + Math.sin(scrollProgress * Math.PI * 4) * 0.2
        }
      case 3: // Quantum Field - Pulsing vignette
        return {
          offset: 0.12 + Math.sin(scrollProgress * Math.PI * 5) * 0.03,
          darkness: 0.35 + Math.sin(scrollProgress * Math.PI * 3) * 0.15
        }
      case 4: // Dimensional Rift - Chaotic vignette
        return {
          offset: 0.08 + Math.sin(scrollProgress * Math.PI * 7) * 0.04,
          darkness: 0.6 + Math.sin(scrollProgress * Math.PI * 5) * 0.25
        }
      case 5: // Ending Scene - Focused vignette
        return {
          offset: 0.2,
          darkness: 0.5
        }
      default:
        return {
          offset: 0.15,
          darkness: 0.3
        }
    }
  }

  const getChromaticAberrationParams = () => {
    switch (currentScene) {
      case 0: // Opening Scene - Minimal aberration
        return {
          offset: new THREE.Vector2(0.001, 0.001)
        }
      case 1: // Corridor Transformation - Dynamic aberration
        return {
          offset: new THREE.Vector2(
            0.002 + Math.sin(scrollProgress * Math.PI * 4) * 0.001,
            0.002 + Math.cos(scrollProgress * Math.PI * 4) * 0.001
          )
        }
      case 2: // Fractal Explosion - Intense aberration
        return {
          offset: new THREE.Vector2(
            0.005 + Math.sin(scrollProgress * Math.PI * 8) * 0.003,
            0.005 + Math.cos(scrollProgress * Math.PI * 8) * 0.003
          )
        }
      case 3: // Quantum Field - Quantum aberration
        return {
          offset: new THREE.Vector2(
            0.003 + Math.sin(scrollProgress * Math.PI * 6) * 0.002,
            0.003 + Math.cos(scrollProgress * Math.PI * 6) * 0.002
          )
        }
      case 4: // Dimensional Rift - Extreme aberration
        return {
          offset: new THREE.Vector2(
            0.008 + Math.sin(scrollProgress * Math.PI * 12) * 0.005,
            0.008 + Math.cos(scrollProgress * Math.PI * 12) * 0.005
          )
        }
      case 5: // Ending Scene - Subtle aberration
        return {
          offset: new THREE.Vector2(0.0015, 0.0015)
        }
      default:
        return {
          offset: new THREE.Vector2(0.001, 0.001)
        }
    }
  }

  const getNoiseParams = () => {
    switch (currentScene) {
      case 0: // Opening Scene - Film grain
        return {
          premultiply: false,
          blendFunction: BlendFunction.SCREEN,
          opacity: 0.05
        }
      case 1: // Corridor Transformation - Dynamic noise
        return {
          premultiply: false,
          blendFunction: BlendFunction.SCREEN,
          opacity: 0.03 + Math.sin(scrollProgress * Math.PI * 2) * 0.02
        }
      case 2: // Fractal Explosion - Intense noise
        return {
          premultiply: false,
          blendFunction: BlendFunction.SCREEN,
          opacity: 0.08 + Math.sin(scrollProgress * Math.PI * 6) * 0.04
        }
      case 3: // Quantum Field - Quantum noise
        return {
          premultiply: false,
          blendFunction: BlendFunction.SCREEN,
          opacity: 0.06 + Math.sin(scrollProgress * Math.PI * 4) * 0.03
        }
      case 4: // Dimensional Rift - Chaotic noise
        return {
          premultiply: false,
          blendFunction: BlendFunction.SCREEN,
          opacity: 0.1 + Math.sin(scrollProgress * Math.PI * 8) * 0.05
        }
      case 5: // Ending Scene - Clean
        return {
          premultiply: false,
          blendFunction: BlendFunction.SCREEN,
          opacity: 0.02
        }
      default:
        return {
          premultiply: false,
          blendFunction: BlendFunction.SCREEN,
          opacity: 0.05
        }
    }
  }

  const bloomParams = getBloomParams()
  const dofParams = getDepthOfFieldParams()
  const vignetteParams = getVignetteParams()
  const chromaticParams = getChromaticAberrationParams()
  const noiseParams = getNoiseParams()

  return (
    <EffectComposer ref={ref}>
      {/* Anti-aliasing - Always enabled */}
      <SMAA />
      
      {/* Tone Mapping for HDR - Always enabled */}
      <ToneMapping 
        mode={ToneMappingMode.ACES_FILMIC}
        resolution={performanceLevel === 'high' ? 256 : 128}
        whitePoint={4.0}
        middleGrey={0.6}
        minLuminance={0.01}
        averageLuminance={1.0}
        adaptationRate={1.0}
      />
      
      {/* Bloom Effect - Always enabled but scaled */}
      <Bloom
        intensity={bloomParams.intensity}
        luminanceThreshold={bloomParams.luminanceThreshold}
        luminanceSmoothing={bloomParams.luminanceSmoothing}
        mipmapBlur={bloomParams.mipmapBlur}
        blendFunction={BlendFunction.SCREEN}
      />
      
      {/* Depth of Field - Disabled on low performance */}
      {performanceLevel !== 'low' && (
        <DepthOfField
          focusDistance={dofParams.focusDistance}
          focalLength={dofParams.focalLength}
          bokehScale={dofParams.bokehScale}
          height={dofParams.height}
        />
      )}
      
      {/* Vignette - Always enabled (lightweight) */}
      <Vignette
        offset={vignetteParams.offset}
        darkness={vignetteParams.darkness}
        blendFunction={BlendFunction.NORMAL}
      />
      
      {/* Chromatic Aberration - Disabled on low performance */}
      {performanceLevel !== 'low' && (
        <ChromaticAberration
          offset={chromaticParams.offset}
          blendFunction={BlendFunction.NORMAL}
        />
      )}
      
      {/* Film Grain Noise - Reduced on medium/low performance */}
      <Noise
        premultiply={noiseParams.premultiply}
        blendFunction={noiseParams.blendFunction}
        opacity={noiseParams.opacity * (performanceLevel === 'high' ? 1 : 0.5)}
      />
    </EffectComposer>
  )
})

PostProcessing.displayName = 'PostProcessing'

export default PostProcessing