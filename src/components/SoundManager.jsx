import React, { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'

const SoundManager = ({ currentScene, scrollProgress, isEnabled = true }) => {
  const [audioContext, setAudioContext] = useState(null)
  const [oscillators, setOscillators] = useState([])
  const [gainNodes, setGainNodes] = useState([])
  const [filters, setFilters] = useState([])
  const [isInitialized, setIsInitialized] = useState(false)
  const frameRef = useRef(0)

  // Initialize Web Audio API
  useEffect(() => {
    if (!isEnabled) return

    const initAudio = () => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)()
        setAudioContext(ctx)
        setIsInitialized(true)
      } catch (error) {
        console.warn('Web Audio API not supported:', error)
      }
    }

    // Initialize on user interaction
    const handleUserInteraction = () => {
      initAudio()
      document.removeEventListener('click', handleUserInteraction)
      document.removeEventListener('keydown', handleUserInteraction)
      document.removeEventListener('scroll', handleUserInteraction)
    }

    document.addEventListener('click', handleUserInteraction)
    document.addEventListener('keydown', handleUserInteraction)
    document.addEventListener('scroll', handleUserInteraction)

    return () => {
      document.removeEventListener('click', handleUserInteraction)
      document.removeEventListener('keydown', handleUserInteraction)
      document.removeEventListener('scroll', handleUserInteraction)
    }
  }, [isEnabled])

  // Create oscillators and effects for each scene
  useEffect(() => {
    if (!audioContext || !isInitialized) return

    // Clean up existing oscillators
    oscillators.forEach(osc => {
      try {
        osc.stop()
      } catch (e) {
        // Oscillator might already be stopped
      }
    })
    gainNodes.forEach(gain => gain.disconnect())
    filters.forEach(filter => filter.disconnect())

    const newOscillators = []
    const newGainNodes = []
    const newFilters = []

    // Create audio setup based on current scene
    const sceneAudioConfig = getSceneAudioConfig(currentScene)
    
    sceneAudioConfig.forEach((config, index) => {
      // Create oscillator
      const oscillator = audioContext.createOscillator()
      oscillator.type = config.type
      oscillator.frequency.setValueAtTime(config.frequency, audioContext.currentTime)
      
      // Create gain node for volume control
      const gainNode = audioContext.createGain()
      gainNode.gain.setValueAtTime(config.volume, audioContext.currentTime)
      
      // Create filter for tone shaping
      const filter = audioContext.createBiquadFilter()
      filter.type = config.filterType
      filter.frequency.setValueAtTime(config.filterFrequency, audioContext.currentTime)
      filter.Q.setValueAtTime(config.filterQ, audioContext.currentTime)
      
      // Connect audio nodes
      oscillator.connect(filter)
      filter.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      // Start oscillator
      oscillator.start()
      
      newOscillators.push(oscillator)
      newGainNodes.push(gainNode)
      newFilters.push(filter)
    })

    setOscillators(newOscillators)
    setGainNodes(newGainNodes)
    setFilters(newFilters)

    return () => {
      newOscillators.forEach(osc => {
        try {
          osc.stop()
        } catch (e) {
          // Oscillator might already be stopped
        }
      })
      newGainNodes.forEach(gain => gain.disconnect())
      newFilters.forEach(filter => filter.disconnect())
    }
  }, [audioContext, currentScene, isInitialized])

  // Animate audio parameters
  useFrame((state) => {
    if (!audioContext || !isInitialized || oscillators.length === 0) return

    const time = state.clock.elapsedTime
    frameRef.current += 1

    // Update audio parameters based on scene and scroll progress
    oscillators.forEach((oscillator, index) => {
      const gainNode = gainNodes[index]
      const filter = filters[index]
      
      if (!gainNode || !filter) return

      // Get dynamic audio parameters
      const audioParams = getDynamicAudioParams(currentScene, scrollProgress, time, index)
      
      try {
        // Update frequency with smooth transitions
        oscillator.frequency.setTargetAtTime(
          audioParams.frequency,
          audioContext.currentTime,
          0.1
        )
        
        // Update volume
        gainNode.gain.setTargetAtTime(
          audioParams.volume,
          audioContext.currentTime,
          0.05
        )
        
        // Update filter parameters
        filter.frequency.setTargetAtTime(
          audioParams.filterFrequency,
          audioContext.currentTime,
          0.1
        )
        
        filter.Q.setTargetAtTime(
          audioParams.filterQ,
          audioContext.currentTime,
          0.1
        )
      } catch (error) {
        // Handle any audio parameter errors
        console.warn('Audio parameter update error:', error)
      }
    })
  })

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioContext) {
        audioContext.close()
      }
    }
  }, [])

  return null // This component doesn't render anything visual
}

// Scene-specific audio configurations
function getSceneAudioConfig(scene) {
  switch (scene) {
    case 0: // Opening Scene - Mysterious ambient
      return [
        {
          type: 'sine',
          frequency: 60,
          volume: 0.02,
          filterType: 'lowpass',
          filterFrequency: 200,
          filterQ: 1
        },
        {
          type: 'triangle',
          frequency: 120,
          volume: 0.01,
          filterType: 'highpass',
          filterFrequency: 100,
          filterQ: 0.5
        }
      ]
    
    case 1: // Corridor Transformation - Building tension
      return [
        {
          type: 'sawtooth',
          frequency: 80,
          volume: 0.03,
          filterType: 'bandpass',
          filterFrequency: 300,
          filterQ: 2
        },
        {
          type: 'square',
          frequency: 160,
          volume: 0.015,
          filterType: 'lowpass',
          filterFrequency: 400,
          filterQ: 1.5
        }
      ]
    
    case 2: // Fractal Explosion - Chaotic energy
      return [
        {
          type: 'sawtooth',
          frequency: 100,
          volume: 0.04,
          filterType: 'highpass',
          filterFrequency: 500,
          filterQ: 3
        },
        {
          type: 'square',
          frequency: 200,
          volume: 0.025,
          filterType: 'bandpass',
          filterFrequency: 800,
          filterQ: 2.5
        },
        {
          type: 'triangle',
          frequency: 50,
          volume: 0.02,
          filterType: 'lowpass',
          filterFrequency: 150,
          filterQ: 1
        }
      ]
    
    case 3: // Quantum Field - Electronic/digital sounds
      return [
        {
          type: 'square',
          frequency: 220,
          volume: 0.025,
          filterType: 'bandpass',
          filterFrequency: 1000,
          filterQ: 4
        },
        {
          type: 'sawtooth',
          frequency: 110,
          volume: 0.02,
          filterType: 'highpass',
          filterFrequency: 600,
          filterQ: 2
        }
      ]
    
    case 4: // Dimensional Rift - Distorted reality
      return [
        {
          type: 'sawtooth',
          frequency: 66,
          volume: 0.035,
          filterType: 'lowpass',
          filterFrequency: 200,
          filterQ: 5
        },
        {
          type: 'square',
          frequency: 132,
          volume: 0.03,
          filterType: 'bandpass',
          filterFrequency: 400,
          filterQ: 3
        },
        {
          type: 'triangle',
          frequency: 44,
          volume: 0.025,
          filterType: 'highpass',
          filterFrequency: 100,
          filterQ: 1.5
        }
      ]
    
    case 5: // Ending Scene - Portal transition
      return [
        {
          type: 'sine',
          frequency: 220,
          volume: 0.015,
          filterType: 'lowpass',
          filterFrequency: 500,
          filterQ: 0.7
        },
        {
          type: 'triangle',
          frequency: 330,
          volume: 0.01,
          filterType: 'lowpass',
          filterFrequency: 800,
          filterQ: 0.5
        }
      ]
    
    default:
      return []
  }
}

// Dynamic audio parameter calculation
function getDynamicAudioParams(scene, scrollProgress, time, oscillatorIndex) {
  const baseConfig = getSceneAudioConfig(scene)[oscillatorIndex]
  if (!baseConfig) return baseConfig

  const params = { ...baseConfig }
  
  switch (scene) {
    case 0: // Opening Scene - Gentle modulation
      params.frequency = baseConfig.frequency * (1 + Math.sin(time * 0.5) * 0.1)
      params.volume = baseConfig.volume * (0.8 + Math.sin(time * 0.3) * 0.2)
      params.filterFrequency = baseConfig.filterFrequency * (1 + scrollProgress * 0.5)
      break
    
    case 1: // Corridor Transformation - Building intensity
      params.frequency = baseConfig.frequency * (1 + scrollProgress * 0.3 + Math.sin(time * 2) * 0.15)
      params.volume = baseConfig.volume * (1 + scrollProgress * 0.5)
      params.filterFrequency = baseConfig.filterFrequency * (1 + scrollProgress * 1.5)
      params.filterQ = baseConfig.filterQ * (1 + scrollProgress * 0.5)
      break
    
    case 2: // Fractal Explosion - Chaotic modulation
      const chaos = Math.sin(time * 5) * Math.cos(time * 3) * 0.3
      params.frequency = baseConfig.frequency * (1 + chaos + scrollProgress * 0.4)
      params.volume = baseConfig.volume * (1 + Math.abs(chaos) * 0.5)
      params.filterFrequency = baseConfig.filterFrequency * (1 + Math.abs(chaos) * 2)
      params.filterQ = baseConfig.filterQ * (1 + Math.abs(chaos))
      break
    
    case 3: // Quantum Field - Digital modulation
      const quantum = Math.sin(time * 8) > 0 ? 1 : 0.5
      params.frequency = baseConfig.frequency * quantum * (1 + scrollProgress * 0.2)
      params.volume = baseConfig.volume * quantum
      params.filterFrequency = baseConfig.filterFrequency * (1 + Math.sin(time * 4) * 0.3)
      break
    
    case 4: // Dimensional Rift - Distorted modulation
      const distortion = Math.sin(time * 7) * Math.cos(time * 11) * 0.5
      params.frequency = baseConfig.frequency * (1 + distortion + scrollProgress * 0.6)
      params.volume = baseConfig.volume * (1 + Math.abs(distortion) * 0.8)
      params.filterFrequency = baseConfig.filterFrequency * (0.5 + Math.abs(distortion) * 1.5)
      params.filterQ = baseConfig.filterQ * (1 + Math.abs(distortion) * 2)
      break
    
    case 5: // Ending Scene - Portal transition with loop preparation
      if (scrollProgress > 0.9) {
        // Create crescendo effect leading to loop transition
        const transitionIntensity = (scrollProgress - 0.9) / 0.1
        params.frequency = baseConfig.frequency * (1 + transitionIntensity * 0.5)
        params.volume = baseConfig.volume * (1 + transitionIntensity * 2)
        params.filterFrequency = baseConfig.filterFrequency * (1 + transitionIntensity * 3)
        params.filterQ = baseConfig.filterQ * (1 + transitionIntensity * 2)
      } else {
        // Normal peaceful modulation
        params.frequency = baseConfig.frequency * (1 + Math.sin(time * 0.8) * 0.05)
        params.volume = baseConfig.volume * (1 - scrollProgress * 0.3)
        params.filterFrequency = baseConfig.filterFrequency * (1 + Math.sin(time * 0.5) * 0.1)
      }
      break
  }
  
  return params
}

export default SoundManager