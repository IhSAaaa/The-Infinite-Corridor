import { Suspense, lazy, useMemo } from 'react';
import { Html } from '@react-three/drei';

// Lazy load scene components
const OpeningScene = lazy(() => import('../components/scenes/OpeningScene'));
const CorridorTransformation = lazy(() => import('../components/scenes/CorridorTransformation'));
const FractalExplosion = lazy(() => import('../components/scenes/FractalExplosion'));
const QuantumField = lazy(() => import('../components/scenes/QuantumField'));
const DimensionalRift = lazy(() => import('../components/scenes/DimensionalRift'));
const EndingScene = lazy(() => import('../components/scenes/EndingScene'));

// Loading fallback component
const SceneLoader = ({ sceneName }) => (
  <Html center>
    <div style={{
      color: '#00ffff',
      fontSize: '14px',
      fontFamily: 'monospace',
      background: 'rgba(0, 0, 0, 0.8)',
      padding: '10px 20px',
      borderRadius: '5px',
      border: '1px solid #00ffff'
    }}>
      Loading {sceneName}...
    </div>
  </Html>
);

/**
 * LazySceneLoader - Intelligent scene loading based on scroll position
 */
export const LazySceneLoader = ({ currentScene, scrollProgress, performanceLevel }) => {
  // Determine which scenes to preload based on current position
  const scenesToLoad = useMemo(() => {
    const scenes = new Set();
    
    // Always load current scene
    scenes.add(currentScene);
    
    // Preload adjacent scenes for smooth transitions
    if (currentScene > 0) scenes.add(currentScene - 1);
    if (currentScene < 5) scenes.add(currentScene + 1);
    
    // On high performance, preload more scenes
    if (performanceLevel === 'high') {
      if (currentScene > 1) scenes.add(currentScene - 2);
      if (currentScene < 4) scenes.add(currentScene + 2);
    }
    
    return Array.from(scenes);
  }, [currentScene, performanceLevel]);
  
  const getSceneProgress = (progress, sceneIndex) => {
    const sceneStart = sceneIndex / 6;
    const sceneEnd = (sceneIndex + 1) / 6;
    return Math.max(0, Math.min(1, (progress - sceneStart) / (sceneEnd - sceneStart)));
  };
  
  return (
    <>
      {/* Scene 0: Opening Scene */}
      {scenesToLoad.includes(0) && (
        <Suspense fallback={<SceneLoader sceneName="Opening Scene" />}>
          {currentScene === 0 && (
            <OpeningScene 
              visible={true}
              progress={getSceneProgress(scrollProgress, 0)}
            />
          )}
        </Suspense>
      )}
      
      {/* Scene 1: Corridor Transformation */}
      {scenesToLoad.includes(1) && (
        <Suspense fallback={<SceneLoader sceneName="Corridor" />}>
          {currentScene === 1 && (
            <CorridorTransformation 
              visible={true}
              progress={getSceneProgress(scrollProgress, 1)}
            />
          )}
        </Suspense>
      )}
      
      {/* Scene 2: Fractal Explosion */}
      {scenesToLoad.includes(2) && (
        <Suspense fallback={<SceneLoader sceneName="Fractal Explosion" />}>
          {currentScene === 2 && (
            <FractalExplosion 
              visible={true}
              progress={getSceneProgress(scrollProgress, 2)}
            />
          )}
        </Suspense>
      )}
      
      {/* Scene 3: Quantum Field */}
      {scenesToLoad.includes(3) && (
        <Suspense fallback={<SceneLoader sceneName="Quantum Field" />}>
          {currentScene === 3 && (
            <QuantumField 
              visible={true}
              progress={getSceneProgress(scrollProgress, 3)}
            />
          )}
        </Suspense>
      )}
      
      {/* Scene 4: Dimensional Rift */}
      {scenesToLoad.includes(4) && (
        <Suspense fallback={<SceneLoader sceneName="Dimensional Rift" />}>
          {currentScene === 4 && (
            <DimensionalRift 
              visible={true}
              progress={getSceneProgress(scrollProgress, 4)}
            />
          )}
        </Suspense>
      )}
      
      {/* Scene 5: Ending Scene */}
      {scenesToLoad.includes(5) && (
        <Suspense fallback={<SceneLoader sceneName="Ending Scene" />}>
          {currentScene === 5 && (
            <EndingScene 
              visible={true}
              progress={getSceneProgress(scrollProgress, 5)}
            />
          )}
        </Suspense>
      )}
    </>
  );
};

export default LazySceneLoader;