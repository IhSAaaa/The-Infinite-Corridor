import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const FractalExplosion = ({ visible, progress }) => {
  const fractalCoreRef = useRef()
  const explosionParticlesRef = useRef()
  const energyWavesRef = useRef()
  const fractalGeometryRef = useRef()
  const lightBurstRef = useRef()
  const shockwaveParticlesRef = useRef()
  const fractalShardsRef = useRef()
  const energyBeamsRef = useRef()
  const vortexParticlesRef = useRef()
  const plasmaBallsRef = useRef()

  // Enhanced fractal geometry with multiple patterns
  const fractalGeometry = useMemo(() => {
    const generateFractalPoints = (center, size, depth, maxDepth, pattern = 'cube') => {
      const points = []
      
      if (depth >= maxDepth) {
        points.push(...center)
        return points
      }
      
      let subdivisions = []
      
      switch (pattern) {
        case 'cube':
          subdivisions = [
            [-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1],
            [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1]
          ]
          break
        case 'octahedron':
          subdivisions = [
            [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]
          ]
          break
        case 'tetrahedron':
          subdivisions = [
            [1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]
          ]
          break
        case 'spiral':
          for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2
            const radius = 0.8
            subdivisions.push([
              Math.cos(angle) * radius,
              Math.sin(angle) * radius,
              (i % 3 - 1) * 0.5
            ])
          }
          break
      }
      
      subdivisions.forEach((offset, index) => {
        const newCenter = [
          center[0] + offset[0] * size * 0.5,
          center[1] + offset[1] * size * 0.5,
          center[2] + offset[2] * size * 0.5
        ]
        const nextPattern = ['cube', 'octahedron', 'tetrahedron', 'spiral'][depth % 4]
        points.push(...generateFractalPoints(newCenter, size * 0.65, depth + 1, maxDepth, nextPattern))
      })
      
      return points
    }
    
    const fractalPoints = generateFractalPoints([0, 0, 0], 10, 0, 3) // Reduced depth from 5 to 3 for performance
    const positions = new Float32Array(fractalPoints)
    const colors = new Float32Array(positions.length)
    const velocities = new Float32Array(positions.length)
    const phases = new Float32Array(positions.length / 3)
    
    // Generate enhanced colors and properties
    for (let i = 0; i < positions.length; i += 3) {
      const posX = positions[i] || 0
      const posY = positions[i + 1] || 0
      const posZ = positions[i + 2] || 0
      const distance = Math.sqrt(posX * posX + posY * posY + posZ * posZ)
      const normalizedDistance = Math.min(distance / 12, 1)
      const angle = Math.atan2(positions[i + 1], positions[i])
      
      // Multi-layered color system
      const hue = (normalizedDistance * 360 + angle * 57.3) % 360
      const saturation = 0.8 + normalizedDistance * 0.2
      const lightness = 0.4 + (1 - normalizedDistance) * 0.4
      
      // Convert HSL to RGB
      const c = (1 - Math.abs(2 * lightness - 1)) * saturation
      const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
      const m = lightness - c / 2
      
      let r, g, b
      if (hue < 60) { r = c; g = x; b = 0 }
      else if (hue < 120) { r = x; g = c; b = 0 }
      else if (hue < 180) { r = 0; g = c; b = x }
      else if (hue < 240) { r = 0; g = x; b = c }
      else if (hue < 300) { r = x; g = 0; b = c }
      else { r = c; g = 0; b = x }
      
      colors[i] = r + m
      colors[i + 1] = g + m
      colors[i + 2] = b + m
      
      // Explosion velocities with division by zero protection
      const explosionDirection = normalizedDistance + 0.1
      const safeDistance = distance || 1 // Prevent division by zero
      velocities[i] = ((positions[i] || 0) / safeDistance) * explosionDirection * 2
      velocities[i + 1] = ((positions[i + 1] || 0) / safeDistance) * explosionDirection * 2
      velocities[i + 2] = ((positions[i + 2] || 0) / safeDistance) * explosionDirection * 2
      
      // Phase for animation variation
      phases[i / 3] = Math.random() * Math.PI * 2
    }
    
    return {
      positions,
      colors,
      velocities,
      phases,
      count: positions.length / 3
    }
  }, [])

  // Enhanced explosion particles with multiple types
  const explosionParticles = useMemo(() => {
    const count = 600 // Reduced from 1500 for better performance
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const lifetimes = new Float32Array(count)
    const types = new Float32Array(count)
    
    for (let i = 0; i < count; i++) {
      // Start all particles at center with slight variation
      const startRadius = Math.random() * 0.5
      const startAngle = Math.random() * Math.PI * 2
      positions[i * 3] = Math.cos(startAngle) * startRadius
      positions[i * 3 + 1] = Math.sin(startAngle) * startRadius
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.2
      
      // Enhanced explosion patterns
      const particleType = Math.floor(Math.random() * 4)
      types[i] = particleType
      
      let phi, theta, speed
      
      switch (particleType) {
        case 0: // Core explosion
          phi = Math.random() * Math.PI * 2
          theta = Math.random() * Math.PI
          speed = 3 + Math.random() * 12
          break
        case 1: // Ring explosion
          phi = Math.random() * Math.PI * 2
          theta = Math.PI / 2 + (Math.random() - 0.5) * 0.3
          speed = 5 + Math.random() * 8
          break
        case 2: // Jet streams
          phi = Math.floor(Math.random() * 8) * (Math.PI / 4)
          theta = Math.PI / 2 + (Math.random() - 0.5) * 0.2
          speed = 8 + Math.random() * 15
          break
        case 3: // Spiral arms
          const armIndex = Math.floor(Math.random() * 6)
          phi = (armIndex * Math.PI / 3) + Math.random() * 0.5
          theta = Math.random() * Math.PI
          speed = 4 + Math.random() * 10
          break
      }
      
      velocities[i * 3] = Math.sin(theta) * Math.cos(phi) * speed
      velocities[i * 3 + 1] = Math.sin(theta) * Math.sin(phi) * speed
      velocities[i * 3 + 2] = Math.cos(theta) * speed
      
      // Enhanced color system based on particle type and energy
      const energy = speed / 20
      let r, g, b
      
      switch (particleType) {
        case 0: // Core - white to yellow to orange
          r = 1
          g = 0.8 + energy * 0.2
          b = Math.max(0.1, 0.8 - energy * 0.7)
          break
        case 1: // Ring - orange to red
          r = 1
          g = Math.max(0.2, 0.7 - energy * 0.5)
          b = Math.max(0.05, 0.3 - energy * 0.25)
          break
        case 2: // Jets - blue to purple
          r = 0.3 + energy * 0.5
          g = Math.max(0.1, 0.4 - energy * 0.3)
          b = 0.8 + energy * 0.2
          break
        case 3: // Spiral - green to cyan
          r = Math.max(0.1, 0.5 - energy * 0.4)
          g = 0.7 + energy * 0.3
          b = 0.6 + energy * 0.4
          break
      }
      
      colors[i * 3] = r
      colors[i * 3 + 1] = g
      colors[i * 3 + 2] = b
      
      sizes[i] = 0.05 + Math.random() * 0.4 + particleType * 0.1
      lifetimes[i] = 0.5 + Math.random() * 2 + particleType * 0.3
    }
    
    return { positions, velocities, colors, sizes, lifetimes, types, count }
  }, [])
  
  // Shockwave particles
  const shockwaveParticles = useMemo(() => {
    const count = 500
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    
    for (let i = 0; i < count; i++) {
      // Ring formation
      const angle = (i / count) * Math.PI * 2 * 3 // Multiple rings
      const radius = 0.1 + (i % 50) * 0.02
      
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = Math.sin(angle) * radius
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.1
      
      // Outward velocity
      const speed = 15 + Math.random() * 10
      velocities[i * 3] = Math.cos(angle) * speed
      velocities[i * 3 + 1] = Math.sin(angle) * speed
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 2
      
      // Shockwave colors - white to blue
      const intensity = 1 - (i % 50) / 50
      colors[i * 3] = 0.8 + intensity * 0.2
      colors[i * 3 + 1] = 0.9 + intensity * 0.1
      colors[i * 3 + 2] = 1
      
      sizes[i] = 0.1 + Math.random() * 0.2
    }
    
    return { positions, velocities, colors, sizes, count }
  }, [])
  
  // Fractal shards
  const fractalShards = useMemo(() => {
    const count = 200
    const positions = new Float32Array(count * 3)
    const rotations = new Float32Array(count * 3)
    const scales = new Float32Array(count)
    const colors = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    
    for (let i = 0; i < count; i++) {
      // Random starting positions near center
      positions[i * 3] = (Math.random() - 0.5) * 2
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2
      positions[i * 3 + 2] = (Math.random() - 0.5) * 2
      
      // Random rotations
      rotations[i * 3] = Math.random() * Math.PI * 2
      rotations[i * 3 + 1] = Math.random() * Math.PI * 2
      rotations[i * 3 + 2] = Math.random() * Math.PI * 2
      
      // Varied scales
      scales[i] = 0.1 + Math.random() * 0.5
      
      // Explosion velocities
      const phi = Math.random() * Math.PI * 2
      const theta = Math.random() * Math.PI
      const speed = 5 + Math.random() * 15
      
      velocities[i * 3] = Math.sin(theta) * Math.cos(phi) * speed
      velocities[i * 3 + 1] = Math.sin(theta) * Math.sin(phi) * speed
      velocities[i * 3 + 2] = Math.cos(theta) * speed
      
      // Crystalline colors
      const hue = Math.random() * 360
      colors[i * 3] = 0.5 + Math.cos(hue * Math.PI / 180) * 0.5
      colors[i * 3 + 1] = 0.5 + Math.cos((hue + 120) * Math.PI / 180) * 0.5
      colors[i * 3 + 2] = 0.5 + Math.cos((hue + 240) * Math.PI / 180) * 0.5
    }
    
    return { positions, rotations, scales, colors, velocities, count }
  }, [])
  
  // Vortex particles
  const vortexParticles = useMemo(() => {
    const count = 800
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const phases = new Float32Array(count)
    const radii = new Float32Array(count)
    
    for (let i = 0; i < count; i++) {
      const t = i / count
      const spiralArm = Math.floor(i / (count / 6)) // 6 spiral arms
      const armAngle = (spiralArm * Math.PI * 2) / 6
      
      radii[i] = t * 20
      phases[i] = armAngle + t * Math.PI * 8
      
      positions[i * 3] = 0
      positions[i * 3 + 1] = 0
      positions[i * 3 + 2] = 0
      
      // Vortex colors - purple to pink
      const intensity = 1 - t
      colors[i * 3] = 0.6 + intensity * 0.4
      colors[i * 3 + 1] = 0.2 + intensity * 0.3
      colors[i * 3 + 2] = 0.8 + intensity * 0.2
    }
    
    return { positions, colors, phases, radii, count }
  }, [])
  
  // Plasma balls
  const plasmaBalls = useMemo(() => {
    const balls = []
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2
      const radius = 3 + Math.random() * 5
      balls.push({
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          (Math.random() - 0.5) * 4
        ],
        scale: 0.3 + Math.random() * 0.7,
        color: `hsl(${Math.random() * 360}, 80%, 60%)`,
        speed: 0.5 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2
      })
    }
    return balls
  }, [])
  
  // Energy beams
  const energyBeams = useMemo(() => {
    const beams = []
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      beams.push({
        rotation: [0, 0, angle],
        length: 15 + Math.random() * 10,
        width: 0.1 + Math.random() * 0.2,
        color: `hsl(${60 + i * 30}, 90%, 70%)`,
        intensity: 0.5 + Math.random() * 0.5
      })
    }
    return beams
  }, [])
  
  // Create energy waves with more variety
  const energyWaves = useMemo(() => {
    const waves = []
    for (let i = 0; i < 15; i++) {
      waves.push({
        radius: i * 1.5,
        speed: 0.8 + i * 0.15,
        opacity: 1 - i * 0.06,
        thickness: 0.3 + (i % 3) * 0.2,
        color: `hsl(${45 + i * 20}, 85%, ${60 + (i % 4) * 10}%)`,
        pattern: i % 4 // Different wave patterns
      })
    }
    return waves
  }, [])
  


  // Enhanced animation springs
  const { explosionIntensity, coreScale, lightIntensity, shockwaveScale, vortexIntensity, plasmaEnergy } = useSpring({
    explosionIntensity: visible ? progress : 0,
    coreScale: visible ? 1 + progress * 4 : 0,
    lightIntensity: visible ? progress * 8 : 0,
    shockwaveScale: visible ? progress * 15 : 0,
    vortexIntensity: visible ? progress * 3 : 0,
    plasmaEnergy: visible ? progress * 2 : 0,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Enhanced frame-based animations with performance optimization
  const frameCountRef = useRef(0)
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const progressEased = progress * progress * (3 - 2 * progress)
    frameCountRef.current++
    
    // Enhanced fractal core animation
    if (fractalCoreRef.current) {
      fractalCoreRef.current.rotation.x = time * 0.8 + progressEased * 2
      fractalCoreRef.current.rotation.y = time * 1.2 + progressEased * 3
      fractalCoreRef.current.rotation.z = time * 0.6 + progressEased * 1.5
      
      // Pulsing effect
      const pulse = 1 + Math.sin(time * 15) * 0.3 * progressEased
      fractalCoreRef.current.scale.setScalar(pulse)
    }
    
    // Enhanced fractal geometry animation (optimized with frame skipping)
    if (fractalGeometryRef.current && frameCountRef.current % 3 === 0) { // Update every 3rd frame
      const positions = fractalGeometryRef.current.geometry.attributes.position.array
      const colors = fractalGeometryRef.current.geometry.attributes.color.array
      
      // Process in batches to spread load
      const batchSize = Math.ceil(fractalGeometry.count / 6)
      const startIndex = ((frameCountRef.current / 3) % 6) * batchSize
      const endIndex = Math.min(startIndex + batchSize, fractalGeometry.count)
      
      for (let i = startIndex; i < endIndex; i++) {
        const originalX = fractalGeometry.positions[i * 3]
        const originalY = fractalGeometry.positions[i * 3 + 1]
        const originalZ = fractalGeometry.positions[i * 3 + 2]
        const phase = fractalGeometry.phases[i]
        
        // Multi-stage explosion
        const explosionFactor = progressEased * 5
        const safeX = originalX || 0
        const safeY = originalY || 0
        const safeZ = originalZ || 0
        const distance = Math.sqrt(safeX * safeX + safeY * safeY + safeZ * safeZ)
        const normalizedDistance = distance / 12
        
        // Primary explosion displacement
        const explosionMultiplier = 1 + explosionFactor * (normalizedDistance + 0.2)
        positions[i * 3] = safeX * explosionMultiplier
        positions[i * 3 + 1] = safeY * explosionMultiplier
        positions[i * 3 + 2] = safeZ * explosionMultiplier
        
        // Secondary velocity-based movement
        positions[i * 3] += (fractalGeometry.velocities[i * 3] || 0) * progressEased * 3
        positions[i * 3 + 1] += (fractalGeometry.velocities[i * 3 + 1] || 0) * progressEased * 3
        positions[i * 3 + 2] += (fractalGeometry.velocities[i * 3 + 2] || 0) * progressEased * 3
        
        // Turbulence and chaos
        const turbulence = progressEased * 2
        positions[i * 3] += Math.sin(time * 8 + phase) * turbulence
        positions[i * 3 + 1] += Math.cos(time * 6 + phase + 1) * turbulence
        positions[i * 3 + 2] += Math.sin(time * 10 + phase + 2) * turbulence
        
        // Dynamic color shifting
        const colorShift = Math.sin(time * 5 + phase) * 0.3 * progressEased
        colors[i * 3] = Math.min(1, colors[i * 3] + colorShift)
        colors[i * 3 + 1] = Math.max(0, colors[i * 3 + 1] - colorShift * 0.5)
        colors[i * 3 + 2] = Math.max(0, colors[i * 3 + 2] + colorShift * 0.8)
      }
      
      fractalGeometryRef.current.geometry.attributes.position.needsUpdate = true
      fractalGeometryRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Enhanced explosion particles animation (optimized with frame skipping)
    if (explosionParticlesRef.current && frameCountRef.current % 2 === 0) { // Update every 2nd frame
      const positions = explosionParticlesRef.current.geometry.attributes.position.array
      const colors = explosionParticlesRef.current.geometry.attributes.color.array
      
      // Process in batches
      const batchSize = Math.ceil(explosionParticles.count / 4)
      const startIndex = ((frameCountRef.current / 2) % 4) * batchSize
      const endIndex = Math.min(startIndex + batchSize, explosionParticles.count)
      
      for (let i = startIndex; i < endIndex; i++) {
        const particleType = explosionParticles.types[i]
        const lifetime = explosionParticles.lifetimes[i]
        
        // Enhanced movement based on particle type
        const speedMultiplier = 1 + progressEased * (2 + particleType * 0.5)
        const turbulenceStrength = progressEased * (0.5 + particleType * 0.3)
        
        // Primary movement
        positions[i * 3] += (explosionParticles.velocities[i * 3] || 0) * speedMultiplier * 0.08
        positions[i * 3 + 1] += (explosionParticles.velocities[i * 3 + 1] || 0) * speedMultiplier * 0.08
        positions[i * 3 + 2] += (explosionParticles.velocities[i * 3 + 2] || 0) * speedMultiplier * 0.08
        
        // Type-specific turbulence
        switch (particleType) {
          case 0: // Core explosion - chaotic
            positions[i * 3] += Math.sin(time * 12 + i) * turbulenceStrength
            positions[i * 3 + 1] += Math.cos(time * 10 + i) * turbulenceStrength
            positions[i * 3 + 2] += Math.sin(time * 15 + i) * turbulenceStrength
            break
          case 1: // Ring - orbital motion
            const ringAngle = time * 3 + i * 0.1
            positions[i * 3] += Math.cos(ringAngle) * turbulenceStrength * 0.5
            positions[i * 3 + 1] += Math.sin(ringAngle) * turbulenceStrength * 0.5
            break
          case 2: // Jets - directional with wobble
            positions[i * 3] += Math.sin(time * 8 + i) * turbulenceStrength * 0.3
            positions[i * 3 + 1] += Math.cos(time * 8 + i) * turbulenceStrength * 0.3
            break
          case 3: // Spiral - helical motion
            const spiralAngle = time * 5 + i * 0.2
            positions[i * 3] += Math.cos(spiralAngle) * turbulenceStrength * 0.4
            positions[i * 3 + 1] += Math.sin(spiralAngle) * turbulenceStrength * 0.4
            positions[i * 3 + 2] += Math.sin(spiralAngle * 2) * turbulenceStrength * 0.2
            break
        }
        
        // Color evolution over time
        const age = progressEased * 5
        const colorEvolution = Math.sin(age + i * 0.1) * 0.2
        colors[i * 3] = Math.min(1, colors[i * 3] + colorEvolution)
        colors[i * 3 + 1] = Math.max(0, colors[i * 3 + 1] - colorEvolution * 0.5)
        colors[i * 3 + 2] = Math.max(0, colors[i * 3 + 2] + colorEvolution * 0.3)
      }
      
      explosionParticlesRef.current.geometry.attributes.position.needsUpdate = true
      explosionParticlesRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate shockwave particles (optimized with frame skipping)
    if (shockwaveParticlesRef.current && frameCountRef.current % 2 === 0) { // Update every 2nd frame
      const positions = shockwaveParticlesRef.current.geometry.attributes.position.array
      
      // Process in batches
      const batchSize = Math.ceil(shockwaveParticles.count / 4)
      const startIndex = ((frameCountRef.current / 2) % 4) * batchSize
      const endIndex = Math.min(startIndex + batchSize, shockwaveParticles.count)
      
      for (let i = startIndex; i < endIndex; i++) {
        // Rapid outward expansion
        const expansionSpeed = 1 + progressEased * 8
        positions[i * 3] += (shockwaveParticles.velocities[i * 3] || 0) * expansionSpeed * 0.15
        positions[i * 3 + 1] += (shockwaveParticles.velocities[i * 3 + 1] || 0) * expansionSpeed * 0.15
        positions[i * 3 + 2] += (shockwaveParticles.velocities[i * 3 + 2] || 0) * expansionSpeed * 0.15
      }
      
      shockwaveParticlesRef.current.geometry.attributes.position.needsUpdate = true
    }
    
    // Animate fractal shards
    if (fractalShardsRef.current) {
      fractalShardsRef.current.children.forEach((shard, index) => {
        const shardData = fractalShards
        const velocityIndex = index * 3
        
        // Movement
        shard.position.x += shardData.velocities[velocityIndex] * progressEased * 0.1
        shard.position.y += shardData.velocities[velocityIndex + 1] * progressEased * 0.1
        shard.position.z += shardData.velocities[velocityIndex + 2] * progressEased * 0.1
        
        // Rotation
        shard.rotation.x += 0.05 + progressEased * 0.1
        shard.rotation.y += 0.03 + progressEased * 0.08
        shard.rotation.z += 0.04 + progressEased * 0.06
        
        // Scale variation
        const scaleVariation = 1 + Math.sin(time * 8 + index) * 0.3 * progressEased
        shard.scale.setScalar(shardData.scales[index] * scaleVariation)
      })
    }
    
    // Animate vortex particles (optimized with frame skipping)
    if (vortexParticlesRef.current && frameCountRef.current % 3 === 0) { // Update every 3rd frame
      const positions = vortexParticlesRef.current.geometry.attributes.position.array
      
      // Process in batches
      const batchSize = Math.ceil(vortexParticles.count / 6)
      const startIndex = ((frameCountRef.current / 3) % 6) * batchSize
      const endIndex = Math.min(startIndex + batchSize, vortexParticles.count)
      
      for (let i = startIndex; i < endIndex; i++) {
        const radius = (vortexParticles.radii[i] || 0) * (1 + progressEased * 2)
        const phase = (vortexParticles.phases[i] || 0) + time * 2
        const height = Math.sin(phase * 0.3) * 8 * progressEased
        
        positions[i * 3] = Math.cos(phase) * radius
        positions[i * 3 + 1] = Math.sin(phase) * radius
        positions[i * 3 + 2] = height
      }
      
      vortexParticlesRef.current.geometry.attributes.position.needsUpdate = true
    }
    
    // Animate plasma balls
    if (plasmaBallsRef.current) {
      plasmaBallsRef.current.children.forEach((ball, index) => {
        const ballData = plasmaBalls[index]
        const orbitTime = time * ballData.speed + ballData.phase
        const orbitRadius = 2 + Math.sin(orbitTime) * 3 * progressEased
        
        ball.position.x = ballData.position[0] + Math.cos(orbitTime) * orbitRadius
        ball.position.y = ballData.position[1] + Math.sin(orbitTime) * orbitRadius
        ball.position.z = ballData.position[2] + Math.sin(orbitTime * 0.7) * 2 * progressEased
        
        // Pulsing scale
        const pulse = ballData.scale * (1 + Math.sin(time * 10 + index) * 0.5 * progressEased)
        ball.scale.setScalar(pulse)
      })
    }
    
    // Animate energy beams
    if (energyBeamsRef.current) {
      energyBeamsRef.current.children.forEach((beam, index) => {
        beam.rotation.z += 0.02 + progressEased * 0.05
        
        // Length pulsing
        const lengthPulse = 1 + Math.sin(time * 6 + index) * 0.4 * progressEased
        beam.scale.z = lengthPulse
        
        // Width variation
        const widthPulse = 1 + Math.sin(time * 8 + index + 1) * 0.3 * progressEased
        beam.scale.x = widthPulse
        beam.scale.y = widthPulse
      })
    }
    
    // Enhanced energy waves animation
    if (energyWavesRef.current) {
      energyWavesRef.current.children.forEach((wave, index) => {
        const waveData = energyWaves[index]
        const waveProgress = (time * waveData.speed + index) % (Math.PI * 2)
        
        // Pattern-based scaling
        let scaleMultiplier = 1
        switch (waveData.pattern) {
          case 0: // Uniform expansion
            scaleMultiplier = 1 + Math.sin(waveProgress) * progressEased * 3
            break
          case 1: // Pulsing
            scaleMultiplier = 1 + Math.sin(waveProgress * 2) * progressEased * 2
            break
          case 2: // Breathing
            scaleMultiplier = 1 + Math.sin(waveProgress * 0.5) * progressEased * 4
            break
          case 3: // Chaotic
            scaleMultiplier = 1 + (Math.sin(waveProgress) + Math.cos(waveProgress * 1.3)) * progressEased * 1.5
            break
        }
        
        wave.scale.setScalar(scaleMultiplier)
        wave.rotation.z = time * (0.3 + index * 0.08) + progressEased * 2
        
        // Dynamic opacity
        const opacityVariation = 0.5 + Math.sin(waveProgress + time) * 0.5
        wave.material.opacity = waveData.opacity * opacityVariation * progressEased
      })
    }
    
    // Animate light burst
    if (lightBurstRef.current) {
      lightBurstRef.current.children.forEach((burst, index) => {
        const burstScale = 1 + Math.sin(time * 20 + index * 2) * progressEased * 2
        burst.scale.setScalar(burstScale)
        burst.rotation.z = time * (3 + index) + progressEased * 5
      })
    }
  })

  if (!visible) return null

  return (
    <animated.group>
      {/* Enhanced Fractal Core */}
      <animated.group ref={fractalCoreRef} scale={coreScale}>
        <mesh>
          <icosahedronGeometry args={[0.8, 3]} />
          <meshStandardMaterial
            color="#ffff00"
            emissive="#ffaa00"
            emissiveIntensity={lightIntensity.to(v => v * 1.5)}
            metalness={0.3}
            roughness={0.1}
            transparent
            opacity={0.9}
          />
        </mesh>
      </animated.group>
      
      {/* Enhanced Fractal Geometry Points */}
      <points ref={fractalGeometryRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={fractalGeometry.count}
            array={fractalGeometry.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={fractalGeometry.count}
            array={fractalGeometry.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          vertexColors
          sizeAttenuation
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Enhanced Explosion Particles */}
      <points ref={explosionParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={explosionParticles.count}
            array={explosionParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={explosionParticles.count}
            array={explosionParticles.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={explosionParticles.count}
            array={explosionParticles.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          sizeAttenuation
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Shockwave Particles */}
      <points ref={shockwaveParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={shockwaveParticles.count}
            array={shockwaveParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={shockwaveParticles.count}
            array={shockwaveParticles.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          vertexColors
          transparent
          opacity={shockwaveScale.to(v => Math.min(1, v * 0.1))}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Fractal Shards */}
      <group ref={fractalShardsRef}>
        {fractalShards.positions && [...Array(fractalShards.count)].map((_, index) => (
          <mesh key={index}>
            <octahedronGeometry args={[0.1, 0]} />
            <meshStandardMaterial
              color={`hsl(${(index * 137.5) % 360}, 80%, 60%)`}
              emissive={`hsl(${(index * 137.5) % 360}, 80%, 30%)`}
              emissiveIntensity={plasmaEnergy.to(v => v * 0.8)}
              metalness={0.7}
              roughness={0.2}
              transparent
              opacity={0.8}
            />
          </mesh>
        ))}
      </group>
      
      {/* Vortex Particles */}
      <points ref={vortexParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={vortexParticles.count}
            array={vortexParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={vortexParticles.count}
            array={vortexParticles.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.06}
          vertexColors
          transparent
          opacity={vortexIntensity.to(v => v * 0.7)}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Plasma Balls */}
      <group ref={plasmaBallsRef}>
        {plasmaBalls.map((ball, index) => (
          <mesh key={index}>
            <sphereGeometry args={[ball.scale, 16, 16]} />
            <meshStandardMaterial
              color={ball.color}
              emissive={ball.color}
              emissiveIntensity={plasmaEnergy.to(v => v * 2)}
              transparent
              opacity={0.7}
            />
          </mesh>
        ))}
      </group>
      
      {/* Energy Beams */}
      <group ref={energyBeamsRef}>
        {energyBeams.map((beam, index) => (
          <mesh key={index} rotation={beam.rotation}>
            <cylinderGeometry args={[0.02, 0.05, beam.length, 8]} />
            <meshStandardMaterial
              color={beam.color}
              emissive={beam.color}
              emissiveIntensity={lightIntensity.to(v => v * 1.5)}
              transparent
              opacity={0.8}
            />
          </mesh>
        ))}
      </group>
      
      {/* Enhanced Energy Waves */}
      <group ref={energyWavesRef}>
        {energyWaves.map((wave, index) => (
          <mesh key={index} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[wave.radius, wave.radius + wave.thickness, 64]} />
            <meshStandardMaterial
              color={wave.color}
              emissive={wave.color}
              emissiveIntensity={lightIntensity.to(v => v * 0.8)}
              transparent
              opacity={wave.opacity}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
      
      {/* Enhanced Light Burst Effect */}
      <group ref={lightBurstRef}>
        {[...Array(4)].map((_, index) => (
          <mesh key={index} rotation={[0, 0, (Math.PI / 4) * index]}>
            <planeGeometry args={[6 + index, 6 + index]} />
            <meshBasicMaterial
              color={`hsl(${60 + index * 30}, 100%, ${70 - index * 10}%)`}
              transparent
              opacity={explosionIntensity.to(v => (0.4 - index * 0.08) * v)}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
      
      {/* Enhanced Shockwave Rings */}
      <animated.group scale={shockwaveScale}>
        {[...Array(6)].map((_, index) => (
          <mesh key={index} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, index * 0.05]}>
            <ringGeometry args={[3 + index * 0.8, 3.8 + index * 0.8, 128]} />
            <meshStandardMaterial
              color={`hsl(${45 - index * 15}, 100%, ${60 + index * 5}%)`}
              emissive={`hsl(${45 - index * 15}, 100%, ${30 + index * 3}%)`}
              emissiveIntensity={shockwaveScale.to(v => v * 0.3)}
              transparent
              opacity={explosionIntensity.to(v => (1 - index * 0.15) * v * 0.6)}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </animated.group>
      
      {/* Enhanced Central Energy Sphere */}
      <group>
        {/* Core sphere */}
        <animated.mesh scale={lightIntensity}>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshStandardMaterial
            color="#ffff00"
            emissive="#ff6600"
            emissiveIntensity={lightIntensity.to(v => v * 3)}
            metalness={0.1}
            roughness={0.0}
            transparent
            opacity={0.8}
          />
        </animated.mesh>
        
        {/* Outer energy shell */}
        <animated.mesh scale={plasmaEnergy}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshStandardMaterial
            color="#ff8800"
            emissive="#ff4400"
            emissiveIntensity={lightIntensity.to(v => v * 2)}
            transparent
            opacity={plasmaEnergy.to(v => v * 0.4)}
          />
        </animated.mesh>
        
        {/* Energy corona */}
        <animated.mesh scale={explosionIntensity}>
          <sphereGeometry args={[0.9, 32, 32]} />
          <meshBasicMaterial
            color="#ffaa00"
            transparent
            opacity={explosionIntensity.to(v => v * 0.2)}
            blending={THREE.AdditiveBlending}
          />
        </animated.mesh>
      </group>
      
      {/* Ambient Energy Field */}
      <animated.mesh scale={explosionIntensity}>
        <sphereGeometry args={[15, 32, 32]} />
        <meshBasicMaterial
          color="#ffff88"
          transparent
          opacity={explosionIntensity.to(v => v * 0.05)}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </animated.mesh>
    </animated.group>
  )
}

export default FractalExplosion