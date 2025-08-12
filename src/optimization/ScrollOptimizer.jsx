import { useCallback, useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Advanced scroll optimization with adaptive frame skipping
 */
export const useScrollOptimization = (scrollProgress, performanceLevel) => {
  const lastUpdateTime = useRef(0);
  const frameSkipCounter = useRef(0);
  const scrollVelocity = useRef(0);
  const lastScrollProgress = useRef(scrollProgress);
  
  // Calculate scroll velocity
  useEffect(() => {
    const velocity = Math.abs(scrollProgress - lastScrollProgress.current);
    scrollVelocity.current = velocity;
    lastScrollProgress.current = scrollProgress;
  }, [scrollProgress]);
  
  // Adaptive frame skipping based on performance and scroll velocity
  const shouldSkipFrame = useMemo(() => {
    const now = performance.now();
    const timeDelta = now - lastUpdateTime.current;
    
    // Skip frames based on performance level
    let skipInterval = 1; // Default: no skipping
    
    switch (performanceLevel) {
      case 'potato':
        skipInterval = 4; // Skip 3 out of 4 frames
        break;
      case 'low':
        skipInterval = 3; // Skip 2 out of 3 frames
        break;
      case 'medium':
        skipInterval = 2; // Skip every other frame
        break;
      case 'high':
        skipInterval = 1; // No skipping
        break;
    }
    
    // Increase skipping during fast scrolling
    if (scrollVelocity.current > 0.01) {
      skipInterval = Math.min(skipInterval * 2, 6);
    }
    
    frameSkipCounter.current++;
    
    if (frameSkipCounter.current % skipInterval === 0) {
      lastUpdateTime.current = now;
      return false; // Don't skip
    }
    
    return true; // Skip this frame
  }, [performanceLevel, scrollProgress]);
  
  return {
    shouldSkipFrame,
    scrollVelocity: scrollVelocity.current,
    isScrolling: scrollVelocity.current > 0.001
  };
};

/**
 * Optimized camera controller with adaptive updates
 */
export const useOptimizedCamera = (scrollProgress, performanceLevel) => {
  const { shouldSkipFrame, isScrolling } = useScrollOptimization(scrollProgress, performanceLevel);
  const cameraRef = useRef();
  const targetPosition = useRef([0, 0, 10]);
  const targetRotation = useRef([0, 0, 0]);
  
  // Throttled camera updates
  useFrame((state) => {
    if (shouldSkipFrame || !cameraRef.current) return;
    
    const camera = state.camera;
    
    // Calculate target position based on scroll
    const progress = scrollProgress;
    targetPosition.current = [
      Math.sin(progress * Math.PI * 2) * 5,
      progress * 20 - 10,
      10 + progress * 5
    ];
    
    // Smooth camera movement with adaptive lerp speed
    const lerpSpeed = isScrolling ? 0.1 : 0.05;
    
    camera.position.lerp(
      { x: targetPosition.current[0], y: targetPosition.current[1], z: targetPosition.current[2] },
      lerpSpeed
    );
    
    // Reduce lookAt updates during scrolling
    if (!isScrolling || frameSkipCounter.current % 3 === 0) {
      camera.lookAt(0, targetPosition.current[1], 0);
    }
  });
  
  return cameraRef;
};

/**
 * Memory-efficient particle system optimizer
 */
export const useParticleOptimization = (baseCount, performanceLevel, isVisible = true) => {
  const optimizedCount = useMemo(() => {
    if (!isVisible) return 0;
    
    let multiplier = 1;
    
    switch (performanceLevel) {
      case 'potato':
        multiplier = 0.1;
        break;
      case 'low':
        multiplier = 0.3;
        break;
      case 'medium':
        multiplier = 0.6;
        break;
      case 'high':
        multiplier = 1;
        break;
    }
    
    return Math.max(10, Math.floor(baseCount * multiplier));
  }, [baseCount, performanceLevel, isVisible]);
  
  return optimizedCount;
};

/**
 * Adaptive quality settings based on performance
 */
export const useAdaptiveQuality = (performanceLevel) => {
  return useMemo(() => {
    const settings = {
      potato: {
        shadows: false,
        antialias: false,
        pixelRatio: 0.5,
        toneMapping: false,
        postProcessing: false,
        particleQuality: 0.1,
        textureQuality: 0.25
      },
      low: {
        shadows: false,
        antialias: false,
        pixelRatio: 0.75,
        toneMapping: true,
        postProcessing: false,
        particleQuality: 0.3,
        textureQuality: 0.5
      },
      medium: {
        shadows: true,
        antialias: false,
        pixelRatio: 1,
        toneMapping: true,
        postProcessing: true,
        particleQuality: 0.6,
        textureQuality: 0.75
      },
      high: {
        shadows: true,
        antialias: true,
        pixelRatio: Math.min(window.devicePixelRatio, 2),
        toneMapping: true,
        postProcessing: true,
        particleQuality: 1,
        textureQuality: 1
      }
    };
    
    return settings[performanceLevel] || settings.medium;
  }, [performanceLevel]);
};

export default {
  useScrollOptimization,
  useOptimizedCamera,
  useParticleOptimization,
  useAdaptiveQuality
};