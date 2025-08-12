import React, { useRef, useMemo, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const InteractiveElements = ({ currentScene, scrollProgress }) => {
  const { mouse, viewport } = useThree()
  const interactiveParticlesRef = useRef()
  const mouseTrailRef = useRef()
  const [mousePosition, setMousePosition] = useState(new THREE.Vector3())
  const [isMouseActive, setIsMouseActive] = useState(false)
  const mouseTrail = useRef([])
  const frameCount = useRef(0)

  // Interactive particles that respond to mouse movement
  const interactiveParticles = useMemo(() => {
    const particleCount = getSceneParticleCount(currentScene)
    const positions = new Float32Array(particleCount * 3)
    const colors = new Float32Array(particleCount * 3)
    const sizes = new Float32Array(particleCount)
    const velocities = new Float32Array(particleCount * 3)
    const originalPositions = new Float32Array(particleCount * 3)
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      
      // Create particles in scene-specific patterns
      const particlePos = getSceneParticlePosition(currentScene, i, particleCount)
      
      positions[i3] = particlePos.x
      positions[i3 + 1] = particlePos.y
      positions[i3 + 2] = particlePos.z
      
      // Store original positions for spring-back effect
      originalPositions[i3] = particlePos.x
      originalPositions[i3 + 1] = particlePos.y
      originalPositions[i3 + 2] = particlePos.z
      
      // Scene-specific colors
      const color = getSceneParticleColor(currentScene, i, particleCount)
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b
      
      // Random sizes
      sizes[i] = Math.random() * 2 + 0.5
      
      // Initialize velocities
      velocities[i3] = 0
      velocities[i3 + 1] = 0
      velocities[i3 + 2] = 0
    }
    
    return { 
      positions, 
      colors, 
      sizes, 
      velocities, 
      originalPositions,
      count: particleCount 
    }
  }, [currentScene])

  // Mouse trail particles
  const mouseTrailParticles = useMemo(() => {
    const trailLength = 20
    const positions = new Float32Array(trailLength * 3)
    const colors = new Float32Array(trailLength * 3)
    const sizes = new Float32Array(trailLength)
    
    for (let i = 0; i < trailLength; i++) {
      const i3 = i * 3
      
      positions[i3] = 0
      positions[i3 + 1] = 0
      positions[i3 + 2] = 0
      
      // Gradient colors for trail
      const alpha = i / trailLength
      const trailColor = getSceneTrailColor(currentScene)
      colors[i3] = trailColor.r * alpha
      colors[i3 + 1] = trailColor.g * alpha
      colors[i3 + 2] = trailColor.b * alpha
      
      sizes[i] = (1 - alpha) * 3
    }
    
    return { positions, colors, sizes, count: trailLength }
  }, [currentScene])

  // Animated properties
  const { interactionIntensity, trailOpacity } = useSpring({
    interactionIntensity: getSceneInteractionIntensity(currentScene),
    trailOpacity: isMouseActive ? 0.8 : 0.2,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Update mouse position and interaction effects
  useFrame((state) => {
    const time = state.clock.elapsedTime
    frameCount.current += 1
    
    // Convert mouse coordinates to world space
    const worldMouse = new THREE.Vector3(
      (mouse.x * viewport.width) / 2,
      (mouse.y * viewport.height) / 2,
      0
    )
    
    setMousePosition(worldMouse)
    
    // Check if mouse is active (moving)
    const mouseDelta = worldMouse.distanceTo(mousePosition)
    setIsMouseActive(mouseDelta > 0.01)
    
    // Update mouse trail
    if (frameCount.current % 2 === 0) { // Update every other frame for performance
      mouseTrail.current.unshift({ ...worldMouse, time })
      if (mouseTrail.current.length > 20) {
        mouseTrail.current.pop()
      }
    }
    
    // Update interactive particles
    if (interactiveParticlesRef.current && interactiveParticles) {
      const positions = interactiveParticlesRef.current.geometry.attributes.position.array
      const colors = interactiveParticlesRef.current.geometry.attributes.color.array
      const { originalPositions, velocities } = interactiveParticles
      
      for (let i = 0; i < positions.length; i += 3) {
        const particlePos = new THREE.Vector3(
          positions[i],
          positions[i + 1],
          positions[i + 2]
        )
        
        const originalPos = new THREE.Vector3(
          originalPositions[i],
          originalPositions[i + 1],
          originalPositions[i + 2]
        )
        
        // Calculate mouse influence
        const mouseDistance = particlePos.distanceTo(worldMouse)
        const maxInfluenceDistance = getSceneInfluenceDistance(currentScene)
        
        if (mouseDistance < maxInfluenceDistance) {
          // Repulsion effect
          const repulsionForce = (maxInfluenceDistance - mouseDistance) / maxInfluenceDistance
          const direction = particlePos.clone().sub(worldMouse).normalize()
          
          const force = direction.multiplyScalar(repulsionForce * 0.1)
          velocities[i] += force.x
          velocities[i + 1] += force.y
          velocities[i + 2] += force.z
          
          // Color intensity based on proximity
          const intensity = 1 + repulsionForce * 2
          colors[i] = Math.min(colors[i] * intensity, 1)
          colors[i + 1] = Math.min(colors[i + 1] * intensity, 1)
          colors[i + 2] = Math.min(colors[i + 2] * intensity, 1)
        } else {
          // Restore original colors
          const originalColor = getSceneParticleColor(currentScene, i / 3, interactiveParticles.count)
          colors[i] = THREE.MathUtils.lerp(colors[i], originalColor.r, 0.05)
          colors[i + 1] = THREE.MathUtils.lerp(colors[i + 1], originalColor.g, 0.05)
          colors[i + 2] = THREE.MathUtils.lerp(colors[i + 2], originalColor.b, 0.05)
        }
        
        // Apply velocities
        positions[i] += velocities[i]
        positions[i + 1] += velocities[i + 1]
        positions[i + 2] += velocities[i + 2]
        
        // Spring back to original position
        const springForce = 0.02
        velocities[i] += (originalPos.x - positions[i]) * springForce
        velocities[i + 1] += (originalPos.y - positions[i + 1]) * springForce
        velocities[i + 2] += (originalPos.z - positions[i + 2]) * springForce
        
        // Apply damping
        velocities[i] *= 0.95
        velocities[i + 1] *= 0.95
        velocities[i + 2] *= 0.95
        
        // Scene-specific animations
        applySceneSpecificAnimation(currentScene, positions, i, time, scrollProgress)
      }
      
      interactiveParticlesRef.current.geometry.attributes.position.needsUpdate = true
      interactiveParticlesRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Update mouse trail
    if (mouseTrailRef.current && mouseTrailParticles) {
      const positions = mouseTrailRef.current.geometry.attributes.position.array
      
      mouseTrail.current.forEach((trailPoint, index) => {
        if (index < mouseTrailParticles.count) {
          const i3 = index * 3
          positions[i3] = trailPoint.x
          positions[i3 + 1] = trailPoint.y
          positions[i3 + 2] = trailPoint.z + Math.sin(time * 5 + index) * 0.5
        }
      })
      
      mouseTrailRef.current.geometry.attributes.position.needsUpdate = true
    }
  })

  return (
    <>
      {/* Interactive Particles */}
      <points ref={interactiveParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={interactiveParticles.count}
            array={interactiveParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={interactiveParticles.count}
            array={interactiveParticles.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={interactiveParticles.count}
            array={interactiveParticles.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={1.5}
          sizeAttenuation={true}
          vertexColors={true}
          transparent={true}
          opacity={interactionIntensity}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Mouse Trail */}
      <animated.points ref={mouseTrailRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={mouseTrailParticles.count}
            array={mouseTrailParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={mouseTrailParticles.count}
            array={mouseTrailParticles.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={mouseTrailParticles.count}
            array={mouseTrailParticles.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={2.0}
          sizeAttenuation={true}
          vertexColors={true}
          transparent={true}
          opacity={trailOpacity}
          blending={THREE.AdditiveBlending}
        />
      </animated.points>
    </>
  )
}

// Helper functions
function getSceneParticleCount(scene) {
  switch (scene) {
    case 0: return 100
    case 1: return 150
    case 2: return 200
    case 3: return 300
    case 4: return 250
    case 5: return 80
    default: return 100
  }
}

function getSceneParticlePosition(scene, index, total) {
  const angle = (index / total) * Math.PI * 2
  const radius = Math.random() * 20 + 5
  
  switch (scene) {
    case 0: // Opening - Circular pattern
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: (Math.random() - 0.5) * 10
      }
    
    case 1: // Corridor - Linear pattern
      return {
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 20,
        z: index * 0.1 - 10
      }
    
    case 2: // Fractal - Spiral pattern
      const spiralRadius = (index / total) * 15
      const spiralAngle = (index / total) * Math.PI * 8
      return {
        x: Math.cos(spiralAngle) * spiralRadius,
        y: Math.sin(spiralAngle) * spiralRadius,
        z: (index / total) * 20 - 10
      }
    
    case 3: // Quantum - Grid pattern
      const gridSize = Math.ceil(Math.sqrt(total))
      const gridX = (index % gridSize) - gridSize / 2
      const gridY = Math.floor(index / gridSize) - gridSize / 2
      return {
        x: gridX * 2 + (Math.random() - 0.5),
        y: gridY * 2 + (Math.random() - 0.5),
        z: (Math.random() - 0.5) * 5
      }
    
    case 4: // Dimensional - Chaotic pattern
      return {
        x: (Math.random() - 0.5) * 40,
        y: (Math.random() - 0.5) * 40,
        z: (Math.random() - 0.5) * 40
      }
    
    case 5: // Ending - Peaceful pattern
      return {
        x: Math.cos(angle) * radius * 0.5,
        y: Math.sin(angle) * radius * 0.5,
        z: (Math.random() - 0.5) * 5
      }
    
    default:
      return { x: 0, y: 0, z: 0 }
  }
}

function getSceneParticleColor(scene, index, total) {
  const normalizedIndex = index / total
  
  switch (scene) {
    case 0: return { r: 0.3, g: 0.5, b: 0.9 }
    case 1: return { r: 0.6, g: 0.3, b: 0.8 }
    case 2: return { r: 0.9, g: 0.4, b: 0.2 }
    case 3: return { r: 0.2, g: 0.9, b: 0.4 }
    case 4: return { r: 0.9, g: 0.2, b: 0.2 }
    case 5: return { r: 0.5, g: 0.7, b: 0.9 }
    default: return { r: 0.5, g: 0.5, b: 0.5 }
  }
}

function getSceneTrailColor(scene) {
  switch (scene) {
    case 0: return { r: 0.4, g: 0.6, b: 1.0 }
    case 1: return { r: 0.8, g: 0.4, b: 1.0 }
    case 2: return { r: 1.0, g: 0.5, b: 0.3 }
    case 3: return { r: 0.3, g: 1.0, b: 0.5 }
    case 4: return { r: 1.0, g: 0.3, b: 0.3 }
    case 5: return { r: 0.6, g: 0.8, b: 1.0 }
    default: return { r: 0.5, g: 0.5, b: 0.5 }
  }
}

function getSceneInteractionIntensity(scene) {
  switch (scene) {
    case 0: return 0.6
    case 1: return 0.7
    case 2: return 0.9
    case 3: return 0.8
    case 4: return 1.0
    case 5: return 0.5
    default: return 0.6
  }
}

function getSceneInfluenceDistance(scene) {
  switch (scene) {
    case 0: return 8
    case 1: return 10
    case 2: return 12
    case 3: return 6
    case 4: return 15
    case 5: return 5
    default: return 8
  }
}

function applySceneSpecificAnimation(scene, positions, index, time, scrollProgress) {
  switch (scene) {
    case 1: // Corridor - Wave motion
      positions[index + 1] += Math.sin(time * 2 + positions[index] * 0.1) * 0.02
      break
    
    case 2: // Fractal - Chaotic motion
      positions[index] += Math.sin(time * 5 + index * 0.1) * 0.01
      positions[index + 2] += Math.cos(time * 3 + index * 0.05) * 0.01
      break
    
    case 3: // Quantum - Quantum jumps
      if (Math.sin(time * 8 + index * 0.1) > 0.9) {
        positions[index] += (Math.random() - 0.5) * 0.5
        positions[index + 1] += (Math.random() - 0.5) * 0.5
      }
      break
    
    case 4: // Dimensional - Distortion
      const distortion = Math.sin(time * 6 + index * 0.2) * 0.03
      positions[index] += distortion
      positions[index + 1] += distortion * 0.5
      positions[index + 2] += distortion * 0.8
      break
  }
}

export default InteractiveElements