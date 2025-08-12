import React, { useRef, useMemo, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { PerspectiveCamera, Environment } from '@react-three/drei'
import { useSpring, animated } from '@react-spring/three'

// Optimization Components
import LazySceneLoader from '../optimization/LazySceneLoader';
import { ViewportOptimizer, SceneOptimizer, PerformanceGate } from '../optimization/ViewportOptimizer';
import { useScrollOptimization, useOptimizedCamera, useAdaptiveQuality } from '../optimization/ScrollOptimizer';
import { useMemoryManager } from '../optimization/MemoryManager';

// Lighting and Post-Processing
import Lighting from './Lighting';
import PostProcessing from './PostProcessing';
import AtmosphericEffects from './AtmosphericEffects';
import SoundManager from './SoundManager';
import InteractiveElements from './InteractiveElements';

const Experience = React.memo(({ scrollProgress, currentScene, performanceLevel = 'high' }) => {
  const cameraRef = useRef()
  const lastUpdateRef = useRef(0)
  
  // Advanced scroll optimization
  const { shouldSkipFrame, isScrolling } = useScrollOptimization(scrollProgress, performanceLevel)
  const optimizedCameraRef = useOptimizedCamera(scrollProgress, performanceLevel)
  const qualitySettings = useAdaptiveQuality(performanceLevel)
  const { registerDisposable, triggerCleanup } = useMemoryManager(performanceLevel)
  
  // Throttle scroll progress updates to reduce re-renders
  const throttledScrollProgress = useMemo(() => {
    if (shouldSkipFrame) {
      return Experience.lastScrollProgress || scrollProgress
    }
    
    const now = performance.now()
    const throttleInterval = isScrolling ? 32 : 16 // Slower updates during scrolling
    
    if (now - lastUpdateRef.current > throttleInterval) {
      lastUpdateRef.current = now
      Experience.lastScrollProgress = Math.round(scrollProgress * 1000) / 1000
      return Experience.lastScrollProgress
    }
    return Experience.lastScrollProgress || scrollProgress
  }, [scrollProgress, shouldSkipFrame, isScrolling])
  
  // Memoized camera positions to avoid recalculation
  const cameraPosition = useMemo(() => getCameraPosition(throttledScrollProgress), [throttledScrollProgress])
  const cameraRotation = useMemo(() => getCameraRotation(throttledScrollProgress), [throttledScrollProgress])
  
  // Optimized spring animation with reduced updates
  const { animatedCameraPosition, animatedCameraRotation } = useSpring({
    animatedCameraPosition: cameraPosition,
    animatedCameraRotation: cameraRotation,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Optimized frame updates with advanced throttling
  const frameCountRef = useRef(0)
  useFrame((state) => {
    if (shouldSkipFrame) return
    
    frameCountRef.current++
    
    // Camera updates are now handled by useOptimizedCamera hook
    // Only handle additional effects here
    
    if (cameraRef.current && frameCountRef.current % 2 === 0) {
      const time = state.clock.elapsedTime
      
      // Subtle camera shake (performance-aware)
      if (performanceLevel === 'high' && !isScrolling) {
        const shake = Math.sin(time * 2) * 0.005
        cameraRef.current.position.y += shake
      }
    }
    
    // Trigger memory cleanup periodically during low activity
    if (!isScrolling && state.clock.elapsedTime % 10 < 0.016) {
      triggerCleanup()
    }
  })

  return (
    <>
      {/* Animated Camera */}
      <animated.group
        position={animatedCameraPosition}
        rotation={animatedCameraRotation}
      >
        <PerspectiveCamera
          ref={cameraRef}
          makeDefault
          fov={75}
          near={0.1}
          far={1000}
        />
      </animated.group>

      {/* Optimized Scene Content */}
      <>
        {/* Lighting Setup */}
        <Lighting currentScene={currentScene} scrollProgress={scrollProgress} />

        {/* Atmospheric Effects */}
        <AtmosphericEffects currentScene={currentScene} scrollProgress={scrollProgress} />

        {/* Sound Manager */}
        <SoundManager currentScene={currentScene} scrollProgress={scrollProgress} isEnabled={true} />
        
        {/* Interactive Elements */}
        <InteractiveElements currentScene={currentScene} scrollProgress={scrollProgress} />

        {/* Environment */}
        <Environment preset="night" />
        
        {/* Fog for atmosphere */}
        <fog attach="fog" args={['#000000', 10, 100]} />

        {/* Optimized Scene Rendering with Lazy Loading */}
        <SceneOptimizer currentScene={currentScene} scrollProgress={throttledScrollProgress}>
          <PerformanceGate performanceLevel={performanceLevel}>
            <ViewportOptimizer position={[0, currentScene * 20, 0]}>
              <LazySceneLoader 
                currentScene={currentScene}
                scrollProgress={throttledScrollProgress}
                performanceLevel={performanceLevel}
              />
            </ViewportOptimizer>
          </PerformanceGate>
        </SceneOptimizer>
        
        {/* Post-Processing Effects */}
        <PostProcessing 
          currentScene={currentScene}
          scrollProgress={scrollProgress}
          performanceLevel={performanceLevel}
        />
      </>
    </>
  )
})

// Helper function to get camera position based on scroll
function getCameraPosition(progress) {
  if (progress < 0.25) {
    // Opening: Camera starts far outside corridor
    const t = progress / 0.25
    return [0, 0, 20 - t * 15] // Move from z=20 to z=5
  } else if (progress < 0.5) {
    // Transformation: Camera moves through corridor
    const t = (progress - 0.25) / 0.25
    return [Math.sin(t * Math.PI) * 2, 0, 5 - t * 10] // Slight side movement
  } else if (progress < 0.75) {
    // Explosion: Camera moves closer to center
    const t = (progress - 0.5) / 0.25
    return [0, 0, -5 - t * 5] // Move deeper
  } else {
    // Ending: Camera focuses on cube
    const t = (progress - 0.75) / 0.25
    return [0, 0, 3 - t * 1] // Move closer to cube
  }
}

// Helper function to get camera rotation based on scroll
function getCameraRotation(progress) {
  if (progress < 0.25) {
    return [0, 0, 0]
  } else if (progress < 0.5) {
    // Slight rotation during transformation
    const t = (progress - 0.25) / 0.25
    return [0, Math.sin(t * Math.PI) * 0.1, Math.cos(t * Math.PI) * 0.05]
  } else if (progress < 0.75) {
    // More dramatic rotation during explosion
    const t = (progress - 0.5) / 0.25
    return [Math.sin(t * Math.PI * 2) * 0.2, 0, 0]
  } else {
    // Stabilize for ending
    return [0, 0, 0]
  }
}

// Helper function to get look-at target
function getLookAtTarget(progress) {
  if (progress < 0.75) {
    return [0, 0, -50] // Look down the corridor
  } else {
    return [0, 0, 0] // Look at the cube
  }
}

// Helper function to get scene-specific progress (0-1)
function getSceneProgress(globalProgress, sceneIndex) {
  const sceneStart = sceneIndex * 0.25
  const sceneEnd = (sceneIndex + 1) * 0.25
  
  if (globalProgress < sceneStart) return 0
  if (globalProgress > sceneEnd) return 1
  
  return (globalProgress - sceneStart) / 0.25
}

export default Experience