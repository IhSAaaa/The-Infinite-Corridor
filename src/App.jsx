import { Suspense, useState, useCallback } from 'react'
import { Canvas } from '@react-three/fiber'
import Experience from './components/Experience'
import ScrollManager from './components/ScrollManager'
import { PerformanceMonitor, PerformanceProvider } from './optimization/PerformanceMonitor';
import SceneText from './components/SceneText'
import UIPolish from './components/ui/UIPolish'
import BrowserCompatibility, { WebGLErrorBoundary } from './components/optimization/BrowserCompatibility'

function App() {
  const [isLoaded, setIsLoaded] = useState(false)
  const [currentScene, setCurrentScene] = useState(0)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [performanceData, setPerformanceData] = useState(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [performanceLevel, setPerformanceLevel] = useState('high')
  
  // Handle performance changes
  const handlePerformanceChange = useCallback((performanceData) => {
    setPerformanceLevel(performanceData.qualityLevel)
    console.log('🎮 Performance level changed:', performanceData)
  }, [])

  const handleLoadingComplete = () => {
    setIsLoaded(true)
  }

  const handleScroll = (progress, isLooping = false) => {
    // Handle seamless looping transition
    if (progress >= 0.98 && !isTransitioning && !isLooping) {
      setIsTransitioning(true)
      
      // Start fade out effect
      setTimeout(() => {
        // Reset scroll position during peak darkness
        window.scrollTo({ top: 0, behavior: 'auto' })
        setScrollProgress(0)
        setCurrentScene(0)
        
        // Start fade in after reset
        setTimeout(() => {
          setIsTransitioning(false)
        }, 500)
      }, 800) // Time for fade out
      return
    }
    
    if (!isTransitioning) {
      setScrollProgress(progress)
    }
    
    // Determine current scene based on scroll progress (6 scenes total)
    if (progress < 0.167) {
      setCurrentScene(0) // Opening Scene
    } else if (progress < 0.333) {
      setCurrentScene(1) // Corridor Transformation
    } else if (progress < 0.5) {
      setCurrentScene(2) // Fractal Explosion
    } else if (progress < 0.667) {
      setCurrentScene(3) // Quantum Field
    } else if (progress < 0.833) {
      setCurrentScene(4) // Dimensional Rift
    } else {
      setCurrentScene(5) // Ending Scene
    }
  }

  return (
    <PerformanceProvider initialLevel={performanceLevel}>
      <WebGLErrorBoundary>
        <BrowserCompatibility>
          <div className="app">
          {/* Fixed Canvas Container */}
          <div className="canvas-container">
            <Canvas
              camera={{
                position: [0, 0, 10],
                fov: 75,
                near: 0.1,
                far: 1000
              }}
              gl={{
                antialias: performanceLevel === 'high',
                alpha: false,
                powerPreference: 'high-performance'
              }}
              dpr={[1, 2]} // Adaptive pixel ratio
            >
              <Suspense fallback={null}>
                <Experience 
                  scrollProgress={scrollProgress}
                  currentScene={currentScene}
                  performanceLevel={performanceLevel}
                />
              </Suspense>
            </Canvas>
          </div>

          {/* Scroll Content Spacer */}
          <div className="content-spacer" />

          {/* Advanced Performance Monitor */}
          <PerformanceMonitor 
            performanceLevel={performanceLevel}
            onPerformanceChange={handlePerformanceChange}
            showDebugInfo={process.env.NODE_ENV === 'development'}
            position="top-right"
          />

          {/* UI Components */}
          {isLoaded && (
            <>
              <ScrollManager onScroll={handleScroll} />
              <SceneText currentScene={currentScene} scrollProgress={scrollProgress} />
            </>
          )}
          
          {/* UI Polish System */}
          <UIPolish 
            showLoading={!isLoaded}
            currentScene={currentScene}
            totalScenes={6}
            performanceStats={performanceData}
            onLoadingComplete={handleLoadingComplete}
          />
          
          {/* Seamless Transition Overlay */}
          {isTransitioning && (
            <div 
              className="transition-overlay"
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                backgroundColor: '#000000',
                zIndex: 9999,
                animation: 'fadeInOut 1.3s ease-in-out',
                pointerEvents: 'none'
              }}
            />
          )}
          </div>
        </BrowserCompatibility>
      </WebGLErrorBoundary>
    </PerformanceProvider>
  )
}

export default App