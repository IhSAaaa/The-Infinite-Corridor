import React, { useEffect, useState } from 'react'

const SceneText = ({ currentScene, scrollProgress }) => {
  const [visibleText, setVisibleText] = useState(null)
  const [fadeClass, setFadeClass] = useState('')

  const sceneTexts = {
    0: {
      title: "The Entry",
      description: "A mysterious corridor stretches into the unknown depths of space and time."
    },
    1: {
      title: "Transformation",
      description: "Reality bends and shifts as the corridor reveals its true nature."
    },
    2: {
      title: "The Explosion",
      description: "Fractals of light and geometry explode in a symphony of cosmic energy."
    },
    3: {
      title: "Quantum Field",
      description: "Enter the realm where particles dance in quantum superposition."
    },
    4: {
      title: "Dimensional Rift",
      description: "Spacetime tears apart, revealing the fabric of reality itself."
    },
    5: {
      title: "The Infinite Portal",
      description: "The cube transforms into a gateway, revealing that every ending is a new beginning."
    }
  }

  useEffect(() => {
    // Calculate scene progress within current scene (0-1) for 6 scenes
    const sceneStart = currentScene * (1/6)
    const sceneEnd = (currentScene + 1) * (1/6)
    const sceneProgress = (scrollProgress - sceneStart) / (1/6)
    
    // Show text when we're well into the scene (20-80% through)
    const shouldShowText = sceneProgress > 0.2 && sceneProgress < 0.8
    
    if (shouldShowText && sceneTexts[currentScene]) {
      if (visibleText !== currentScene) {
        // Fade out current text first
        setFadeClass('fade-out')
        
        setTimeout(() => {
          setVisibleText(currentScene)
          setFadeClass('fade-in')
        }, 250)
      }
    } else {
      // Hide text
      if (visibleText !== null) {
        setFadeClass('fade-out')
        setTimeout(() => {
          setVisibleText(null)
          setFadeClass('')
        }, 250)
      }
    }
  }, [currentScene, scrollProgress, visibleText])

  if (visibleText === null) return null

  const currentText = sceneTexts[visibleText]
  if (!currentText) return null

  return (
    <div className={`scene-text ${fadeClass}`} data-scene={visibleText}>
      <h2>{currentText.title}</h2>
      <p>{currentText.description}</p>
    </div>
  )
}

export default SceneText