import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const OpeningScene = ({ visible, progress }) => {
  const corridorRef = useRef()
  const wallsRef = useRef()
  const particlesRef = useRef()
  const glowParticlesRef = useRef()
  const corridorLightsRef = useRef()
  const fogRef = useRef()

  // Enhanced corridor geometry with detailed patterns
  const corridorGeometry = useMemo(() => {
    const segments = 80
    const corridorLength = 120
    const corridorWidth = 8
    const corridorHeight = 6
    
    // Create walls using InstancedMesh data
    const wallPositions = []
    const wallRotations = []
    const wallScales = []
    const wallColors = []
    
    for (let i = 0; i < segments; i++) {
      const z = -i * (corridorLength / segments)
      const segmentProgress = i / segments
      
      // Enhanced perspective narrowing with curve
      const curve = Math.pow(segmentProgress, 1.5)
      const widthScale = 1 - curve * 0.4
      const heightScale = 1 - curve * 0.3
      
      // Add procedural variations
      const noise = Math.sin(i * 0.5) * 0.1
      const patternOffset = Math.sin(i * 0.3) * 0.2
      
      // Left wall with pattern variations
      wallPositions.push(-corridorWidth * widthScale + noise, patternOffset, z)
      wallRotations.push(0, 0, Math.sin(i * 0.1) * 0.05)
      wallScales.push(0.3 + Math.sin(i * 0.2) * 0.1, corridorHeight * heightScale, 2.5)
      
      // Right wall with pattern variations
      wallPositions.push(corridorWidth * widthScale - noise, -patternOffset, z)
      wallRotations.push(0, 0, -Math.sin(i * 0.1) * 0.05)
      wallScales.push(0.3 + Math.cos(i * 0.2) * 0.1, corridorHeight * heightScale, 2.5)
      
      // Top wall with undulation
      wallPositions.push(0, corridorHeight * heightScale + Math.sin(i * 0.15) * 0.3, z)
      wallRotations.push(0, 0, Math.PI / 2 + Math.sin(i * 0.2) * 0.03)
      wallScales.push(0.25, corridorWidth * widthScale * 2.2, 2.5)
      
      // Bottom wall with more frequent placement
      if (i % 2 === 0) {
        wallPositions.push(0, -corridorHeight * heightScale - Math.cos(i * 0.12) * 0.2, z)
        wallRotations.push(0, 0, Math.PI / 2 - Math.cos(i * 0.25) * 0.02)
        wallScales.push(0.15, corridorWidth * widthScale * 2, 2.2)
      }
      
      // Add architectural details every few segments
      if (i % 8 === 0 && i > 0) {
        // Pillar details
        wallPositions.push(-corridorWidth * widthScale * 0.8, 0, z)
        wallRotations.push(0, 0, 0)
        wallScales.push(0.4, corridorHeight * heightScale * 1.2, 0.4)
        
        wallPositions.push(corridorWidth * widthScale * 0.8, 0, z)
        wallRotations.push(0, 0, 0)
        wallScales.push(0.4, corridorHeight * heightScale * 1.2, 0.4)
      }
    }
    
    return {
      positions: new Float32Array(wallPositions),
      rotations: new Float32Array(wallRotations),
      scales: new Float32Array(wallScales),
      count: wallPositions.length / 3
    }
  }, [])

  // Enhanced particle systems
  const particleGeometry = useMemo(() => {
    const count = 150 // Reduced from 300 for better performance
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const velocities = new Float32Array(count * 3)
    
    for (let i = 0; i < count; i++) {
      // Distributed positions within corridor bounds
      const angle = Math.random() * Math.PI * 2
      const radius = Math.random() * 6
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8
      positions[i * 3 + 2] = -Math.random() * 100
      
      // Enhanced color palette with depth variation
      const depth = Math.abs(positions[i * 3 + 2]) / 100
      const colorVariation = Math.random()
      colors[i * 3] = 0.1 + colorVariation * 0.4 + depth * 0.3 // R
      colors[i * 3 + 1] = 0.3 + colorVariation * 0.5 + depth * 0.2 // G
      colors[i * 3 + 2] = 0.7 + colorVariation * 0.3 // B
      
      // Variable particle sizes
      sizes[i] = 0.05 + Math.random() * 0.15
      
      // Initial velocities
      velocities[i * 3] = (Math.random() - 0.5) * 0.01
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01
      velocities[i * 3 + 2] = Math.random() * 0.02
    }
    
    return { positions, colors, sizes, velocities, count }
  }, [])
  
  // Glowing energy particles
  const glowParticleGeometry = useMemo(() => {
    const count = 25 // Reduced from 50 for better performance
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    
    for (let i = 0; i < count; i++) {
      // Concentrated near the mysterious light
      positions[i * 3] = (Math.random() - 0.5) * 20
      positions[i * 3 + 1] = (Math.random() - 0.5) * 15
      positions[i * 3 + 2] = -60 - Math.random() * 40
      
      // Bright energy colors
      colors[i * 3] = 0.3 + Math.random() * 0.7 // R
      colors[i * 3 + 1] = 0.5 + Math.random() * 0.5 // G
      colors[i * 3 + 2] = 1.0 // B
      
      sizes[i] = 0.2 + Math.random() * 0.3
    }
    
    return { positions, colors, sizes, count }
  }, [])
  
  // Corridor lighting points
  const corridorLights = useMemo(() => {
    const lights = []
    for (let i = 0; i < 20; i++) {
      lights.push({
        position: [0, 4, -i * 6],
        color: `hsl(${220 + i * 2}, 70%, ${50 + i}%)`,
        intensity: 0.5 + Math.random() * 0.3
      })
    }
    return lights
  }, [])

  // Animation springs
  const { opacity, scale } = useSpring({
    opacity: visible ? 1 : 0,
    scale: visible ? 1 : 0.8,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Enhanced frame-based animations with performance optimization
  const frameCountRef = useRef(0)
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const progressEased = progress * progress * (3 - 2 * progress) // Smooth step
    frameCountRef.current++
    
    // Animate corridor walls with enhanced movement (optimized with frame skipping)
    if (wallsRef.current && frameCountRef.current % 2 === 0) { // Update every 2nd frame
      const batchSize = Math.ceil(corridorGeometry.count / 4) // Process in batches
      const startIndex = (frameCountRef.current / 2) % 4 * batchSize
      const endIndex = Math.min(startIndex + batchSize, corridorGeometry.count)
      
      for (let i = startIndex; i < endIndex; i++) {
        const matrix = new THREE.Matrix4()
        wallsRef.current.getMatrixAt(i, matrix)
        
        // Extract position
        const position = new THREE.Vector3()
        const quaternion = new THREE.Quaternion()
        const scale = new THREE.Vector3()
        matrix.decompose(position, quaternion, scale)
        
        // Enhanced breathing effect with depth variation
        const depthFactor = Math.abs(position.z) / 100
        const breathe = Math.sin(time * 1.5 + position.z * 0.08 + i * 0.1) * (0.03 + depthFactor * 0.02)
        const pulse = Math.cos(time * 0.8 + i * 0.15) * 0.01
        
        position.x += breathe
        position.y += pulse
        
        // Add rotation based on progress
        const euler = new THREE.Euler().setFromQuaternion(quaternion)
        euler.z += Math.sin(time * 0.5 + i * 0.2) * 0.005 * progressEased
        quaternion.setFromEuler(euler)
        
        // Scale variation
        const scaleVariation = 1 + Math.sin(time * 2 + i * 0.3) * 0.02 * progressEased
        scale.multiplyScalar(scaleVariation)
        
        // Update matrix
        matrix.compose(position, quaternion, scale)
        wallsRef.current.setMatrixAt(i, matrix)
      }
      wallsRef.current.instanceMatrix.needsUpdate = true
    }
    
    // Enhanced particle animations
    if (particlesRef.current) {
      const positions = particlesRef.current.geometry.attributes.position.array
      const colors = particlesRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < particleGeometry.count; i++) {
        // Complex floating movement
        const swirl = time * 0.5 + i * 0.1
        positions[i * 3] += Math.sin(swirl) * 0.002 + Math.cos(time * 0.3 + i) * 0.001
        positions[i * 3 + 1] += Math.cos(swirl * 1.3) * 0.002 + Math.sin(time * 0.4 + i * 0.7) * 0.001
        
        // Progress-based movement toward camera
        const moveSpeed = 0.05 + progressEased * 0.1
        positions[i * 3 + 2] += moveSpeed
        
        // Reset particles with variation
        if (positions[i * 3 + 2] > 15) {
          positions[i * 3 + 2] = -100 - Math.random() * 20
          positions[i * 3] = Math.cos(Math.random() * Math.PI * 2) * (Math.random() * 6)
          positions[i * 3 + 1] = (Math.random() - 0.5) * 8
        }
        
        // Dynamic color changes
        const colorPulse = Math.sin(time * 2 + i * 0.5) * 0.1
        colors[i * 3] = Math.min(1, colors[i * 3] + colorPulse * progressEased)
        colors[i * 3 + 1] = Math.min(1, colors[i * 3 + 1] + colorPulse * 0.5 * progressEased)
      }
      
      particlesRef.current.geometry.attributes.position.needsUpdate = true
      particlesRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate glow particles
    if (glowParticlesRef.current) {
      const positions = glowParticlesRef.current.geometry.attributes.position.array
      const colors = glowParticlesRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < glowParticleGeometry.count; i++) {
        // Orbital movement around the light source
        const orbit = time * 0.3 + i * 0.2
        const radius = 5 + Math.sin(time + i) * 2
        positions[i * 3] = Math.cos(orbit) * radius
        positions[i * 3 + 1] = Math.sin(orbit * 0.7) * 3
        positions[i * 3 + 2] = -80 + Math.sin(orbit * 0.5) * 10
        
        // Pulsing glow effect
        const glow = 0.5 + Math.sin(time * 3 + i) * 0.5
        colors[i * 3] = 0.3 + glow * 0.7
        colors[i * 3 + 1] = 0.5 + glow * 0.5
        colors[i * 3 + 2] = 1.0
      }
      
      glowParticlesRef.current.geometry.attributes.position.needsUpdate = true
      glowParticlesRef.current.geometry.attributes.color.needsUpdate = true
    }
  })

  // Setup instanced mesh matrices
  const setupInstancedMesh = (ref) => {
    if (ref.current) {
      for (let i = 0; i < corridorGeometry.count; i++) {
        const matrix = new THREE.Matrix4()
        const position = new THREE.Vector3(
          corridorGeometry.positions[i * 3],
          corridorGeometry.positions[i * 3 + 1],
          corridorGeometry.positions[i * 3 + 2]
        )
        const rotation = new THREE.Euler(
          corridorGeometry.rotations[i * 3],
          corridorGeometry.rotations[i * 3 + 1],
          corridorGeometry.rotations[i * 3 + 2]
        )
        const scale = new THREE.Vector3(
          corridorGeometry.scales[i * 3],
          corridorGeometry.scales[i * 3 + 1],
          corridorGeometry.scales[i * 3 + 2]
        )
        
        matrix.compose(position, new THREE.Quaternion().setFromEuler(rotation), scale)
        ref.current.setMatrixAt(i, matrix)
      }
      ref.current.instanceMatrix.needsUpdate = true
    }
  }

  React.useEffect(() => {
    setupInstancedMesh(wallsRef)
  }, [])

  if (!visible) return null

  return (
    <animated.group opacity={opacity} scale={scale}>
      {/* Enhanced Corridor Walls */}
      <instancedMesh
        ref={wallsRef}
        args={[null, null, corridorGeometry.count]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color={`hsl(${220 + progress * 20}, 60%, ${25 + progress * 15}%)`}
          metalness={0.4 + progress * 0.3}
          roughness={0.6 - progress * 0.2}
          emissive={`hsl(${240 + progress * 30}, 80%, ${5 + progress * 10}%)`}
          emissiveIntensity={0.15 + progress * 0.25}
        />
      </instancedMesh>
      
      {/* Enhanced Floating Particles */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleGeometry.count}
            array={particleGeometry.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particleGeometry.count}
            array={particleGeometry.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={particleGeometry.count}
            array={particleGeometry.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          vertexColors
          transparent
          opacity={0.7 + progress * 0.3}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Glowing Energy Particles */}
      <points ref={glowParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={glowParticleGeometry.count}
            array={glowParticleGeometry.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={glowParticleGeometry.count}
            array={glowParticleGeometry.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={glowParticleGeometry.count}
            array={glowParticleGeometry.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.3}
          vertexColors
          transparent
          opacity={0.8}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Corridor Point Lights */}
      {corridorLights.map((light, index) => (
        <pointLight
          key={index}
          position={light.position}
          color={light.color}
          intensity={light.intensity * (0.5 + progress * 0.5)}
          distance={12}
          decay={2}
        />
      ))}
      
      {/* Enhanced Mysterious Light */}
      <group position={[0, 0, -90]}>
        {/* Core light sphere */}
        <mesh>
          <sphereGeometry args={[2.5, 32, 32]} />
          <meshBasicMaterial 
            color={`hsl(${200 + progress * 60}, 90%, ${60 + progress * 30}%)`}
            transparent
            opacity={0.4 + progress * 0.3}
          />
        </mesh>
        
        {/* Outer glow */}
        <mesh>
          <sphereGeometry args={[4, 16, 16]} />
          <meshBasicMaterial 
            color={`hsl(${220 + progress * 40}, 70%, ${40 + progress * 20}%)`}
            transparent
            opacity={0.2 + progress * 0.2}
          />
        </mesh>
        
        {/* Pulsing ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3, 5, 32]} />
          <meshBasicMaterial 
            color={`hsl(${240 + progress * 20}, 80%, 70%)`}
            transparent
            opacity={0.3 + Math.sin(progress * Math.PI * 4) * 0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>
      
      {/* Enhanced Light Rays */}
      <group position={[0, 0, -85]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh 
            key={i}
            rotation={[0, 0, (progress * Math.PI * 2) + (i * Math.PI / 2)]}
          >
            <planeGeometry args={[25, 0.15]} />
            <meshBasicMaterial 
              color={`hsl(${200 + i * 10 + progress * 30}, 80%, 60%)`}
              transparent
              opacity={0.3 + Math.sin(progress * Math.PI * 2 + i) * 0.2}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
      
      {/* Atmospheric fog planes */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh 
          key={i}
          position={[0, 0, -20 - i * 15]}
          rotation={[0, 0, i * 0.2]}
        >
          <planeGeometry args={[16 - i, 12 - i]} />
          <meshBasicMaterial 
            color={`hsl(${230 + i * 5}, 60%, ${20 + i * 5}%)`}
            transparent
            opacity={0.05 + progress * 0.1}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </animated.group>
  )
}

export default OpeningScene