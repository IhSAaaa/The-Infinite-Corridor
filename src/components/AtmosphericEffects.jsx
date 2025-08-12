import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const AtmosphericEffects = ({ currentScene, scrollProgress }) => {
  const fogRef = useRef()
  const atmosphereParticlesRef = useRef()
  const energyFieldRef = useRef()
  const distortionFieldRef = useRef()

  // Dynamic atmospheric parameters
  const { 
    fogNear, 
    fogFar, 
    fogColor,
    atmosphereIntensity,
    energyFieldIntensity,
    distortionIntensity
  } = useSpring({
    fogNear: getFogNear(currentScene),
    fogFar: getFogFar(currentScene),
    fogColor: getFogColor(currentScene),
    atmosphereIntensity: getAtmosphereIntensity(currentScene),
    energyFieldIntensity: getEnergyFieldIntensity(currentScene),
    distortionIntensity: getDistortionIntensity(currentScene),
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Atmospheric particles geometry
  const atmosphereParticles = useMemo(() => {
    const particleCount = 2000
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const sizes = new Float32Array(particleCount)
    const velocities = new Float32Array(particleCount * 3)
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      // Random positions in a large sphere
      const radius = Math.random() * 100 + 20
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      positions[i3 + 2] = radius * Math.cos(phi)
      
      // Random colors based on scene
      const sceneColor = getSceneAtmosphereColor(currentScene)
      colors[i3] = sceneColor.r + (Math.random() - 0.5) * 0.2
      colors[i3 + 1] = sceneColor.g + (Math.random() - 0.5) * 0.2
      colors[i3 + 2] = sceneColor.b + (Math.random() - 0.5) * 0.2
      
      // Random sizes
      sizes[i] = Math.random() * 2 + 0.5
      
      // Random velocities
      velocities[i3] = (Math.random() - 0.5) * 0.02
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.02
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02
    }
    
    return { positions, colors, sizes, velocities }
  }, [currentScene])

  // Energy field geometry for quantum and dimensional scenes
  const energyField = useMemo(() => {
    if (currentScene < 3) return null
    
    const fieldCount = 500
    const positions = new Float32Array(fieldCount * 3)
    const colors = new Float32Array(fieldCount * 3)
    const sizes = new Float32Array(fieldCount)
    
    for (let i = 0; i < fieldCount; i++) {
      const i3 = i * 3
      
      if (currentScene === 3) {
        // Quantum field - grid-like distribution
        const gridSize = 8
        const x = (i % gridSize) - gridSize / 2
        const y = (Math.floor(i / gridSize) % gridSize) - gridSize / 2
        const z = Math.floor(i / (gridSize * gridSize)) - gridSize / 2
        
        positions[i3] = x * 3 + (Math.random() - 0.5) * 0.5
        positions[i3 + 1] = y * 3 + (Math.random() - 0.5) * 0.5
        positions[i3 + 2] = z * 3 + (Math.random() - 0.5) * 0.5
        
        // Quantum green colors
        colors[i3] = 0.0 + Math.random() * 0.3
        colors[i3 + 1] = 0.8 + Math.random() * 0.2
        colors[i3 + 2] = 0.2 + Math.random() * 0.3
        
      } else if (currentScene === 4) {
        // Dimensional rift - chaotic distribution
        const angle = Math.random() * Math.PI * 2
        const radius = Math.random() * 30 + 5
        const height = (Math.random() - 0.5) * 40
        
        positions[i3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 10
        positions[i3 + 1] = height + (Math.random() - 0.5) * 5
        positions[i3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * 10
        
        // Dimensional red colors
        colors[i3] = 0.8 + Math.random() * 0.2
        colors[i3 + 1] = 0.1 + Math.random() * 0.2
        colors[i3 + 2] = 0.1 + Math.random() * 0.2
      }
      
      sizes[i] = Math.random() * 1.5 + 0.5
    }
    
    return { positions, colors, sizes }
  }, [currentScene])

  // Animate atmospheric effects
  useFrame((state) => {
    const time = state.clock.elapsedTime
    
    // Animate atmosphere particles
    if (atmosphereParticlesRef.current && atmosphereParticles) {
      const positions = atmosphereParticlesRef.current.geometry.attributes.position.array
      const velocities = atmosphereParticles.velocities
      
      for (let i = 0; i < positions.length; i += 3) {
        // Apply velocities with scene-specific modifications
        const sceneMultiplier = getSceneVelocityMultiplier(currentScene, time)
        
        positions[i] += velocities[i] * sceneMultiplier
        positions[i + 1] += velocities[i + 1] * sceneMultiplier
        positions[i + 2] += velocities[i + 2] * sceneMultiplier
        
        // Wrap particles around
        if (Math.abs(positions[i]) > 100) positions[i] *= -0.9
        if (Math.abs(positions[i + 1]) > 100) positions[i + 1] *= -0.9
        if (Math.abs(positions[i + 2]) > 100) positions[i + 2] *= -0.9
      }
      
      atmosphereParticlesRef.current.geometry.attributes.position.needsUpdate = true
    }
    
    // Animate energy field
    if (energyFieldRef.current && energyField && currentScene >= 3) {
      const positions = energyFieldRef.current.geometry.attributes.position.array
      const colors = energyFieldRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < positions.length; i += 3) {
        if (currentScene === 3) {
          // Quantum field oscillation
          const oscillation = Math.sin(time * 2 + positions[i] * 0.1) * 0.5
          positions[i + 1] += oscillation * 0.01
          
          // Quantum color pulsing
          const pulse = Math.sin(time * 3 + i * 0.1) * 0.3 + 0.7
          colors[i + 1] = pulse
          
        } else if (currentScene === 4) {
          // Dimensional rift chaos
          const chaos = Math.sin(time * 5 + positions[i] * 0.2) * Math.cos(time * 3 + positions[i + 2] * 0.1)
          positions[i] += chaos * 0.02
          positions[i + 2] += chaos * 0.02
          
          // Dimensional color shifting
          const shift = Math.sin(time * 4 + i * 0.05) * 0.4 + 0.6
          colors[i] = shift
        }
      }
      
      energyFieldRef.current.geometry.attributes.position.needsUpdate = true
      energyFieldRef.current.geometry.attributes.color.needsUpdate = true
    }
  })

  return (
    <>
      {/* Enhanced Fog */}
      <animated.fog
        ref={fogRef}
        attach="fog"
        color={fogColor}
        near={fogNear}
        far={fogFar}
      />
      
      {/* Atmospheric Particles */}
      <points ref={atmosphereParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={atmosphereParticles.positions.length / 3}
            array={atmosphereParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={atmosphereParticles.colors.length / 3}
            array={atmosphereParticles.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={atmosphereParticles.sizes.length}
            array={atmosphereParticles.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.5}
          sizeAttenuation={true}
          vertexColors={true}
          transparent={true}
          opacity={atmosphereIntensity}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Energy Field for Quantum and Dimensional scenes */}
      {energyField && (
        <points ref={energyFieldRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={energyField.positions.length / 3}
              array={energyField.positions}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-color"
              count={energyField.colors.length / 3}
              array={energyField.colors}
              itemSize={3}
            />
            <bufferAttribute
              attach="attributes-size"
              count={energyField.sizes.length}
              array={energyField.sizes}
              itemSize={1}
            />
          </bufferGeometry>
          <pointsMaterial
            size={1.0}
            sizeAttenuation={true}
            vertexColors={true}
            transparent={true}
            opacity={energyFieldIntensity}
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}
    </>
  )
}

// Helper functions
function getFogNear(scene) {
  switch (scene) {
    case 0: return 5
    case 1: return 8
    case 2: return 3
    case 3: return 10
    case 4: return 2
    case 5: return 15
    default: return 5
  }
}

function getFogFar(scene) {
  switch (scene) {
    case 0: return 80
    case 1: return 100
    case 2: return 60
    case 3: return 120
    case 4: return 50
    case 5: return 150
    default: return 80
  }
}

function getFogColor(scene) {
  switch (scene) {
    case 0: return "#000022"
    case 1: return "#220033"
    case 2: return "#330022"
    case 3: return "#002200"
    case 4: return "#220000"
    case 5: return "#000000"
    default: return "#000000"
  }
}

function getAtmosphereIntensity(scene) {
  switch (scene) {
    case 0: return 0.3
    case 1: return 0.4
    case 2: return 0.6
    case 3: return 0.5
    case 4: return 0.7
    case 5: return 0.2
    default: return 0.3
  }
}

function getEnergyFieldIntensity(scene) {
  switch (scene) {
    case 3: return 0.8
    case 4: return 0.9
    default: return 0.0
  }
}

function getDistortionIntensity(scene) {
  switch (scene) {
    case 1: return 0.3
    case 2: return 0.6
    case 3: return 0.4
    case 4: return 0.8
    default: return 0.0
  }
}

function getSceneAtmosphereColor(scene) {
  switch (scene) {
    case 0: return { r: 0.2, g: 0.4, b: 0.8 }
    case 1: return { r: 0.5, g: 0.3, b: 0.8 }
    case 2: return { r: 0.8, g: 0.3, b: 0.5 }
    case 3: return { r: 0.2, g: 0.8, b: 0.4 }
    case 4: return { r: 0.8, g: 0.2, b: 0.2 }
    case 5: return { r: 0.4, g: 0.6, b: 0.8 }
    default: return { r: 0.5, g: 0.5, b: 0.5 }
  }
}

function getSceneVelocityMultiplier(scene, time) {
  switch (scene) {
    case 0: return 1.0
    case 1: return 1.5 + Math.sin(time * 2) * 0.5
    case 2: return 3.0 + Math.sin(time * 5) * 1.0
    case 3: return 0.8 + Math.sin(time * 3) * 0.3
    case 4: return 2.0 + Math.sin(time * 7) * 1.5
    case 5: return 0.5
    default: return 1.0
  }
}

export default AtmosphericEffects