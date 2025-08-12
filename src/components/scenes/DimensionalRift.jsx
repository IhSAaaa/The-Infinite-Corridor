import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const DimensionalRift = ({ visible, progress }) => {
  // Refs for animated elements
  const riftCoreRef = useRef()
  const spacetimeGridRef = useRef()
  const dimensionalPortalsRef = useRef()
  const realityFragmentsRef = useRef()
  const voidParticlesRef = useRef()
  const temporalWavesRef = useRef()
  const gravityWellsRef = useRef()
  const dimensionalBridgesRef = useRef()
  const cosmicDebrisRef = useRef()
  const singularityRef = useRef()
  const eventHorizonRef = useRef()
  const hawkingRadiationRef = useRef()
  const fieldDistortionRef = useRef()

  // Enhanced spacetime grid system
  const spacetimeGrid = useMemo(() => {
    const gridResolution = 40
    const gridSize = 30
    const positions = []
    const colors = []
    const distortions = []
    const phases = []
    
    for (let x = 0; x <= gridResolution; x++) {
      for (let y = 0; y <= gridResolution; y++) {
        const u = (x / gridResolution - 0.5) * gridSize
        const v = (y / gridResolution - 0.5) * gridSize
        
        // Create curved spacetime around the rift
        const distanceFromCenter = Math.sqrt(u * u + v * v)
        const curvature = Math.exp(-distanceFromCenter / 10) * 5
        const z = Math.sin(distanceFromCenter * 0.3) * curvature
        
        positions.push(u, v, z)
        
        // Color based on spacetime curvature
        const intensity = curvature / 5
        const hue = (280 - intensity * 80) % 360 // Purple to red gradient
        const color = new THREE.Color().setHSL(hue / 360, 0.8, 0.4 + intensity * 0.4)
        colors.push(color.r, color.g, color.b)
        
        distortions.push(curvature)
        phases.push(Math.random() * Math.PI * 2)
      }
    }
    
    // Create grid indices for wireframe
    const indices = []
    for (let x = 0; x < gridResolution; x++) {
      for (let y = 0; y < gridResolution; y++) {
        const a = x * (gridResolution + 1) + y
        const b = a + 1
        const c = a + gridResolution + 1
        const d = c + 1
        
        // Horizontal lines
        if (y < gridResolution) {
          indices.push(a, b)
        }
        // Vertical lines
        if (x < gridResolution) {
          indices.push(a, c)
        }
      }
    }
    
    return {
      positions: new Float32Array(positions),
      colors: new Float32Array(colors),
      distortions: new Float32Array(distortions),
      phases: new Float32Array(phases),
      indices: new Uint16Array(indices),
      count: positions.length / 3
    }
  }, [])

  // Dimensional portals system
  const dimensionalPortals = useMemo(() => {
    const portalCount = 8
    const portals = []
    
    for (let i = 0; i < portalCount; i++) {
      const angle = (i / portalCount) * Math.PI * 2
      const radius = 12 + Math.random() * 8
      const height = (Math.random() - 0.5) * 10
      
      portals.push({
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          height
        ],
        scale: 1 + Math.random() * 2,
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        dimension: i, // Different dimensional signatures
        phase: Math.random() * Math.PI * 2,
        frequency: 0.5 + Math.random() * 1.5,
        color: new THREE.Color().setHSL((i * 45) / 360, 0.9, 0.6),
        opacity: 0.4 + Math.random() * 0.4
      })
    }
    
    return portals
  }, [])

  // Reality fragments system
  const realityFragments = useMemo(() => {
    const fragmentCount = 150
    const positions = []
    const velocities = []
    const rotations = []
    const scales = []
    const colors = []
    const types = []
    const ages = []
    
    for (let i = 0; i < fragmentCount; i++) {
      // Fragments scattered around the rift
      const radius = 5 + Math.random() * 25
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      positions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      )
      
      // Fragment velocities - being pulled toward the rift
      const pullStrength = 1 / (radius + 1)
      velocities.push(
        -positions[i * 3] * pullStrength * 0.01,
        -positions[i * 3 + 1] * pullStrength * 0.01,
        -positions[i * 3 + 2] * pullStrength * 0.01
      )
      
      rotations.push(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      )
      
      scales.push(0.1 + Math.random() * 0.5)
      
      // Fragment type determines appearance
      const fragmentType = Math.floor(Math.random() * 4)
      types.push(fragmentType)
      
      switch (fragmentType) {
        case 0: // Space fragments - dark blue
          colors.push(0.1, 0.2, 0.6)
          break
        case 1: // Time fragments - golden
          colors.push(0.8, 0.6, 0.2)
          break
        case 2: // Matter fragments - silver
          colors.push(0.7, 0.7, 0.8)
          break
        case 3: // Energy fragments - bright white
          colors.push(1, 0.9, 0.8)
          break
      }
      
      ages.push(Math.random() * 100)
    }
    
    return {
      positions: new Float32Array(positions),
      velocities: new Float32Array(velocities),
      rotations: new Float32Array(rotations),
      scales: new Float32Array(scales),
      colors: new Float32Array(colors),
      types: new Float32Array(types),
      ages: new Float32Array(ages),
      count: fragmentCount
    }
  }, [])

  // Void particles system
  const voidParticles = useMemo(() => {
    const particleCount = 2000
    const positions = []
    const velocities = []
    const colors = []
    const sizes = []
    const lifetimes = []
    
    for (let i = 0; i < particleCount; i++) {
      // Particles emerging from the void
      const radius = Math.random() * 40
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      positions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      )
      
      // Void particles have chaotic movement
      velocities.push(
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05
      )
      
      // Void colors - very dark with occasional bright flashes
      const brightness = Math.random() < 0.1 ? 0.8 : 0.1
      const hue = Math.random() * 360
      const color = new THREE.Color().setHSL(hue / 360, 0.5, brightness)
      colors.push(color.r, color.g, color.b)
      
      sizes.push(0.02 + Math.random() * 0.08)
      lifetimes.push(Math.random() * 200)
    }
    
    return {
      positions: new Float32Array(positions),
      velocities: new Float32Array(velocities),
      colors: new Float32Array(colors),
      sizes: new Float32Array(sizes),
      lifetimes: new Float32Array(lifetimes),
      count: particleCount
    }
  }, [])

  // Temporal waves system
  const temporalWaves = useMemo(() => {
    const waveCount = 15
    const waves = []
    
    for (let i = 0; i < waveCount; i++) {
      waves.push({
        radius: 3 + i * 2.5,
        thickness: 0.2 + Math.random() * 0.3,
        speed: 0.3 + Math.random() * 1.2,
        phase: (i / waveCount) * Math.PI * 2,
        amplitude: 0.5 + Math.random() * 0.8,
        frequency: 0.8 + Math.random() * 1.5,
        timeDistortion: Math.random(),
        color: new THREE.Color().setHSL((300 + i * 10) / 360, 0.8, 0.5),
        opacity: 0.2 + Math.random() * 0.3
      })
    }
    
    return waves
  }, [])

  // Gravity wells system
  const gravityWells = useMemo(() => {
    const wellCount = 6
    const wells = []
    
    for (let i = 0; i < wellCount; i++) {
      const radius = 8 + Math.random() * 12
      const angle = (i / wellCount) * Math.PI * 2 + Math.random() * 0.5
      
      wells.push({
        position: [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius,
          (Math.random() - 0.5) * 8
        ],
        strength: 0.5 + Math.random() * 1.5,
        radius: 2 + Math.random() * 3,
        phase: Math.random() * Math.PI * 2,
        frequency: 0.4 + Math.random() * 0.8,
        color: new THREE.Color().setHSL((240 + Math.random() * 60) / 360, 0.9, 0.4)
      })
    }
    
    return wells
  }, [])

  // Dimensional bridges system
  const dimensionalBridges = useMemo(() => {
    const bridgeCount = 12
    const bridges = []
    
    for (let i = 0; i < bridgeCount; i++) {
      const startRadius = 15 + Math.random() * 10
      const endRadius = 15 + Math.random() * 10
      const startAngle = Math.random() * Math.PI * 2
      const endAngle = Math.random() * Math.PI * 2
      
      bridges.push({
        start: [
          Math.cos(startAngle) * startRadius,
          Math.sin(startAngle) * startRadius,
          (Math.random() - 0.5) * 10
        ],
        end: [
          Math.cos(endAngle) * endRadius,
          Math.sin(endAngle) * endRadius,
          (Math.random() - 0.5) * 10
        ],
        thickness: 0.05 + Math.random() * 0.1,
        segments: 32,
        stability: Math.random(),
        phase: Math.random() * Math.PI * 2,
        frequency: 0.6 + Math.random() * 1.4,
        color: new THREE.Color().setHSL((320 + Math.random() * 40) / 360, 0.8, 0.6)
      })
    }
    
    return bridges
  }, [])

  // Cosmic debris system
  const cosmicDebris = useMemo(() => {
    const debrisCount = 80
    const debris = []
    
    for (let i = 0; i < debrisCount; i++) {
      const radius = 20 + Math.random() * 20
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      debris.push({
        position: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi)
        ],
        velocity: [
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02
        ],
        rotation: [
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2
        ],
        rotationSpeed: [
          (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.1,
          (Math.random() - 0.5) * 0.1
        ],
        scale: 0.2 + Math.random() * 0.8,
        type: Math.floor(Math.random() * 3), // Different debris types
        color: new THREE.Color().setHSL((Math.random() * 60 + 200) / 360, 0.6, 0.4)
      })
    }
    
    return debris
  }, [])

  // Hawking radiation system
  const hawkingRadiation = useMemo(() => {
    const radiationCount = 500
    const positions = []
    const velocities = []
    const colors = []
    const energies = []
    
    for (let i = 0; i < radiationCount; i++) {
      // Radiation emerges from near the event horizon
      const radius = 2 + Math.random() * 3
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      positions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      )
      
      // Radiation moves outward from the black hole
      const direction = new THREE.Vector3(
        positions[i * 3],
        positions[i * 3 + 1],
        positions[i * 3 + 2]
      ).normalize()
      
      const speed = 0.05 + Math.random() * 0.1
      velocities.push(
        direction.x * speed,
        direction.y * speed,
        direction.z * speed
      )
      
      // High-energy radiation colors
      const energy = Math.random()
      energies.push(energy)
      
      if (energy > 0.8) {
        colors.push(1, 1, 1) // Gamma rays - white
      } else if (energy > 0.6) {
        colors.push(0.8, 0.4, 1) // X-rays - purple
      } else if (energy > 0.4) {
        colors.push(0.4, 0.8, 1) // UV - blue
      } else {
        colors.push(1, 0.6, 0.2) // Infrared - orange
      }
    }
    
    return {
      positions: new Float32Array(positions),
      velocities: new Float32Array(velocities),
      colors: new Float32Array(colors),
      energies: new Float32Array(energies),
      count: radiationCount
    }
  }, [])

  // Animation springs
  const { riftIntensity, spacetimeDistortion, dimensionalStability, gravitationalForce, radiationIntensity } = useSpring({
    riftIntensity: visible ? progress : 0,
    spacetimeDistortion: visible ? progress * 3 : 0,
    dimensionalStability: visible ? 1 - progress * 0.8 : 1,
    gravitationalForce: visible ? progress * 2 : 0,
    radiationIntensity: visible ? progress * 1.5 : 0,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Enhanced frame-based animations
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const progressEased = progress * progress * (3 - 2 * progress)
    
    // Animate rift core
    if (riftCoreRef.current) {
      // Chaotic rotation representing dimensional instability
      riftCoreRef.current.rotation.x = time * 2 + Math.sin(time * 5) * 0.5 * progressEased
      riftCoreRef.current.rotation.y = time * 1.5 + Math.cos(time * 3) * 0.3 * progressEased
      riftCoreRef.current.rotation.z = time * 0.8 + Math.sin(time * 7) * 0.4 * progressEased
      
      // Pulsing scale representing energy fluctuations
      const pulse = 1 + Math.sin(time * 10) * 0.3 * progressEased
      riftCoreRef.current.scale.setScalar(pulse)
    }
    
    // Animate spacetime grid
    if (spacetimeGridRef.current) {
      const positions = spacetimeGridRef.current.geometry.attributes.position.array
      const colors = spacetimeGridRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < spacetimeGrid.count; i++) {
        const originalX = spacetimeGrid.positions[i * 3]
        const originalY = spacetimeGrid.positions[i * 3 + 1]
        const originalZ = spacetimeGrid.positions[i * 3 + 2]
        const distortion = spacetimeGrid.distortions[i]
        const phase = spacetimeGrid.phases[i]
        
        // Spacetime curvature animation
        const distanceFromCenter = Math.sqrt(originalX * originalX + originalY * originalY)
        const gravitationalEffect = Math.exp(-distanceFromCenter / 8) * progressEased * 3
        const timeWarp = Math.sin(time * 2 + phase) * gravitationalEffect
        
        positions[i * 3] = originalX
        positions[i * 3 + 1] = originalY
        positions[i * 3 + 2] = originalZ + timeWarp + Math.sin(time * 3 + distanceFromCenter * 0.2) * distortion * progressEased
        
        // Color shifting based on curvature
        const curvatureIntensity = Math.abs(timeWarp) / 3
        colors[i * 3] = Math.min(1, (spacetimeGrid.colors[i * 3] || 0) + curvatureIntensity)
        colors[i * 3 + 1] = Math.max(0, (spacetimeGrid.colors[i * 3 + 1] || 0) - curvatureIntensity * 0.5)
        colors[i * 3 + 2] = Math.max(0, (spacetimeGrid.colors[i * 3 + 2] || 0) + curvatureIntensity * 0.3)
      }
      
      spacetimeGridRef.current.geometry.attributes.position.needsUpdate = true
      spacetimeGridRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate dimensional portals
    if (dimensionalPortalsRef.current) {
      dimensionalPortalsRef.current.children.forEach((portal, index) => {
        const portalData = dimensionalPortals[index]
        const phase = time * portalData.frequency + portalData.phase
        
        // Portal instability
        const instability = (1 - progressEased) * 0.5
        const scale = portalData.scale * (1 + Math.sin(phase) * instability)
        portal.scale.setScalar(scale)
        
        // Dimensional rotation
        portal.rotation.x += 0.01 + progressEased * 0.02
        portal.rotation.y += 0.008 + progressEased * 0.015
        portal.rotation.z += 0.012 + progressEased * 0.018
        
        // Portal flickering
        portal.material.opacity = portalData.opacity * (0.5 + Math.sin(phase * 2) * 0.5) * progressEased
      })
    }
    
    // Animate reality fragments
    if (realityFragmentsRef.current) {
      realityFragmentsRef.current.children.forEach((fragment, index) => {
        const fragmentData = realityFragments
        
        // Gravitational pull toward the rift
        const currentPos = fragment.position
        const distanceToRift = currentPos.length()
        const pullStrength = progressEased / (distanceToRift + 1) * 0.02
        
        fragment.position.x -= currentPos.x * pullStrength
        fragment.position.y -= currentPos.y * pullStrength
        fragment.position.z -= currentPos.z * pullStrength
        
        // Chaotic rotation
        fragment.rotation.x += 0.02 + progressEased * 0.05
        fragment.rotation.y += 0.015 + progressEased * 0.04
        fragment.rotation.z += 0.018 + progressEased * 0.03
        
        // Scale variation based on distance
        const scaleVariation = 1 + Math.sin(time * 5 + index) * 0.3 * progressEased
        fragment.scale.setScalar(fragmentData.scales[index] * scaleVariation)
        
        // Reset if too close to center
        if (distanceToRift < 1) {
          const newRadius = 20 + Math.random() * 10
          const newTheta = Math.random() * Math.PI * 2
          const newPhi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
          
          fragment.position.set(
            newRadius * Math.sin(newPhi) * Math.cos(newTheta),
            newRadius * Math.sin(newPhi) * Math.sin(newTheta),
            newRadius * Math.cos(newPhi)
          )
        }
      })
    }
    
    // Animate void particles
    if (voidParticlesRef.current) {
      const positions = voidParticlesRef.current.geometry.attributes.position.array
      const colors = voidParticlesRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < voidParticles.count; i++) {
        // Chaotic void movement
        positions[i * 3] += (voidParticles.velocities[i * 3] || 0) * progressEased
        positions[i * 3 + 1] += (voidParticles.velocities[i * 3 + 1] || 0) * progressEased
        positions[i * 3 + 2] += (voidParticles.velocities[i * 3 + 2] || 0) * progressEased
        
        // Add dimensional turbulence
        positions[i * 3] += Math.sin(time * 8 + i) * 0.01 * progressEased
        positions[i * 3 + 1] += Math.cos(time * 6 + i) * 0.01 * progressEased
        positions[i * 3 + 2] += Math.sin(time * 10 + i) * 0.01 * progressEased
        
        // Void color fluctuations
        const fluctuation = Math.sin(time * 15 + i) * 0.2 * progressEased
        colors[i * 3] = Math.max(0, Math.min(1, (voidParticles.colors[i * 3] || 0) + fluctuation))
        colors[i * 3 + 1] = Math.max(0, Math.min(1, (voidParticles.colors[i * 3 + 1] || 0) + fluctuation * 0.5))
        colors[i * 3 + 2] = Math.max(0, Math.min(1, (voidParticles.colors[i * 3 + 2] || 0) + fluctuation * 0.8))
        
        // Boundary wrapping with NaN protection
        const x = positions[i * 3] || 0
        const y = positions[i * 3 + 1] || 0
        const z = positions[i * 3 + 2] || 0
        const distance = Math.sqrt(x * x + y * y + z * z)
        
        if (distance > 50) {
          positions[i * 3] = (Math.random() - 0.5) * 80
          positions[i * 3 + 1] = (Math.random() - 0.5) * 80
          positions[i * 3 + 2] = (Math.random() - 0.5) * 80
        }
      }
      
      voidParticlesRef.current.geometry.attributes.position.needsUpdate = true
      voidParticlesRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate temporal waves
    if (temporalWavesRef.current) {
      temporalWavesRef.current.children.forEach((wave, index) => {
        const waveData = temporalWaves[index]
        const phase = time * waveData.speed + waveData.phase
        
        // Temporal distortion effects
        const timeDistortion = waveData.timeDistortion * progressEased
        const scale = 1 + Math.sin(phase) * waveData.amplitude * timeDistortion
        
        wave.scale.setScalar(scale)
        wave.rotation.z = phase * 0.2
        
        // Time dilation opacity effects
        wave.material.opacity = waveData.opacity * (0.3 + Math.sin(phase * 1.5) * 0.7) * progressEased
      })
    }
    
    // Animate Hawking radiation
    if (hawkingRadiationRef.current) {
      const positions = hawkingRadiationRef.current.geometry.attributes.position.array
      const colors = hawkingRadiationRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < hawkingRadiation.count; i++) {
        // Radiation movement away from singularity
        positions[i * 3] += (hawkingRadiation.velocities[i * 3] || 0) * progressEased
        positions[i * 3 + 1] += (hawkingRadiation.velocities[i * 3 + 1] || 0) * progressEased
        positions[i * 3 + 2] += (hawkingRadiation.velocities[i * 3 + 2] || 0) * progressEased
        
        // Energy decay over distance
        const distance = Math.sqrt(
          positions[i * 3] ** 2 + 
          positions[i * 3 + 1] ** 2 + 
          positions[i * 3 + 2] ** 2
        )
        
        const energyDecay = Math.max(0, 1 - distance / 30)
        colors[i * 3] = (hawkingRadiation.colors[i * 3] || 0) * energyDecay
        colors[i * 3 + 1] = (hawkingRadiation.colors[i * 3 + 1] || 0) * energyDecay
        colors[i * 3 + 2] = (hawkingRadiation.colors[i * 3 + 2] || 0) * energyDecay
        
        // Respawn near event horizon when too far
        if (distance > 25) {
          const newRadius = 2 + Math.random() * 2
          const newTheta = Math.random() * Math.PI * 2
          const newPhi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
          
          positions[i * 3] = newRadius * Math.sin(newPhi) * Math.cos(newTheta)
          positions[i * 3 + 1] = newRadius * Math.sin(newPhi) * Math.sin(newTheta)
          positions[i * 3 + 2] = newRadius * Math.cos(newPhi)
        }
      }
      
      hawkingRadiationRef.current.geometry.attributes.position.needsUpdate = true
      hawkingRadiationRef.current.geometry.attributes.color.needsUpdate = true
    }
  })

  return (
    <animated.group
      scale={riftIntensity}
      rotation={[0, 0, 0]}
    >
      {/* Rift Core - The Singularity */}
      <mesh ref={riftCoreRef}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial
          color="#000000"
          emissive="#330066"
          emissiveIntensity={riftIntensity.to(v => v * 3)}
          metalness={1}
          roughness={0}
        />
      </mesh>
      
      {/* Event Horizon */}
      <mesh ref={eventHorizonRef}>
        <sphereGeometry args={[2, 64, 64]} />
        <meshStandardMaterial
          color="#110022"
          emissive="#220044"
          emissiveIntensity={riftIntensity.to(v => v * 2)}
          transparent
          opacity={riftIntensity.to(v => v * 0.3)}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Spacetime Grid */}
      <lineSegments ref={spacetimeGridRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={spacetimeGrid.count}
            array={spacetimeGrid.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={spacetimeGrid.count}
            array={spacetimeGrid.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="index"
            array={spacetimeGrid.indices}
          />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={spacetimeDistortion.to(v => Math.min(1, v * 0.8))}
        />
      </lineSegments>
      
      {/* Dimensional Portals */}
      <group ref={dimensionalPortalsRef}>
        {dimensionalPortals.map((portal, index) => (
          <mesh key={index} position={portal.position} rotation={portal.rotation}>
            <ringGeometry args={[portal.scale * 0.8, portal.scale, 32]} />
            <meshStandardMaterial
              color={portal.color}
              emissive={portal.color}
              emissiveIntensity={dimensionalStability.to(v => (1 - v) * 2)}
              transparent
              opacity={portal.opacity}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
      
      {/* Reality Fragments */}
      <group ref={realityFragmentsRef}>
        {realityFragments.positions && [...Array(realityFragments.count)].map((_, index) => {
          const fragmentType = realityFragments.types[index]
          let geometry
          
          switch (fragmentType) {
            case 0: // Space fragments
              geometry = <boxGeometry args={[0.2, 0.2, 0.2]} />
              break
            case 1: // Time fragments
              geometry = <octahedronGeometry args={[0.15]} />
              break
            case 2: // Matter fragments
              geometry = <tetrahedronGeometry args={[0.18]} />
              break
            case 3: // Energy fragments
              geometry = <icosahedronGeometry args={[0.12]} />
              break
            default:
              geometry = <sphereGeometry args={[0.1]} />
          }
          
          return (
            <mesh
              key={index}
              position={[
                realityFragments.positions[index * 3],
                realityFragments.positions[index * 3 + 1],
                realityFragments.positions[index * 3 + 2]
              ]}
              rotation={[
                realityFragments.rotations[index * 3],
                realityFragments.rotations[index * 3 + 1],
                realityFragments.rotations[index * 3 + 2]
              ]}
            >
              {geometry}
              <meshStandardMaterial
                color={new THREE.Color(
                  realityFragments.colors[index * 3],
                  realityFragments.colors[index * 3 + 1],
                  realityFragments.colors[index * 3 + 2]
                )}
                emissive={new THREE.Color(
                  realityFragments.colors[index * 3] * 0.3,
                  realityFragments.colors[index * 3 + 1] * 0.3,
                  realityFragments.colors[index * 3 + 2] * 0.3
                )}
                emissiveIntensity={gravitationalForce.to(v => v * 1.5)}
                metalness={0.8}
                roughness={0.2}
                transparent
                opacity={0.8}
              />
            </mesh>
          )
        })}
      </group>
      
      {/* Void Particles */}
      <points ref={voidParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={voidParticles.count}
            array={voidParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={voidParticles.count}
            array={voidParticles.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={voidParticles.count}
            array={voidParticles.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          sizeAttenuation
          transparent
          opacity={riftIntensity.to(v => v * 0.7)}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Temporal Waves */}
      <group ref={temporalWavesRef}>
        {temporalWaves.map((wave, index) => (
          <mesh key={index} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[wave.radius, wave.radius + wave.thickness, 64]} />
            <meshStandardMaterial
              color={wave.color}
              emissive={wave.color}
              emissiveIntensity={spacetimeDistortion.to(v => v * 0.8)}
              transparent
              opacity={wave.opacity}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
      
      {/* Gravity Wells */}
      <group ref={gravityWellsRef}>
        {gravityWells.map((well, index) => (
          <mesh key={index} position={well.position}>
            <sphereGeometry args={[well.radius, 32, 32]} />
            <meshStandardMaterial
              color={well.color}
              emissive={well.color}
              emissiveIntensity={gravitationalForce.to(v => v * well.strength)}
              transparent
              opacity={gravitationalForce.to(v => v * 0.3)}
              wireframe
            />
          </mesh>
        ))}
      </group>
      
      {/* Dimensional Bridges */}
      <group ref={dimensionalBridgesRef}>
        {dimensionalBridges.map((bridge, index) => {
          const direction = new THREE.Vector3(
            bridge.end[0] - bridge.start[0],
            bridge.end[1] - bridge.start[1],
            bridge.end[2] - bridge.start[2]
          )
          const length = direction.length()
          const center = [
            (bridge.start[0] + bridge.end[0]) / 2,
            (bridge.start[1] + bridge.end[1]) / 2,
            (bridge.start[2] + bridge.end[2]) / 2
          ]
          
          return (
            <mesh key={index} position={center}>
              <cylinderGeometry args={[bridge.thickness, bridge.thickness, length, bridge.segments]} />
              <meshStandardMaterial
                color={bridge.color}
                emissive={bridge.color}
                emissiveIntensity={dimensionalStability.to(v => (1 - v) * bridge.stability * 2)}
                transparent
                opacity={dimensionalStability.to(v => v * 0.6)}
                wireframe
              />
            </mesh>
          )
        })}
      </group>
      
      {/* Cosmic Debris */}
      <group ref={cosmicDebrisRef}>
        {cosmicDebris.map((debris, index) => {
          let geometry
          switch (debris.type) {
            case 0:
              geometry = <boxGeometry args={[debris.scale, debris.scale, debris.scale]} />
              break
            case 1:
              geometry = <octahedronGeometry args={[debris.scale * 0.8]} />
              break
            case 2:
              geometry = <dodecahedronGeometry args={[debris.scale * 0.6]} />
              break
            default:
              geometry = <sphereGeometry args={[debris.scale * 0.5]} />
          }
          
          return (
            <mesh
              key={index}
              position={debris.position}
              rotation={debris.rotation}
            >
              {geometry}
              <meshStandardMaterial
                color={debris.color}
                emissive={debris.color}
                emissiveIntensity={riftIntensity.to(v => v * 0.5)}
                metalness={0.6}
                roughness={0.4}
                transparent
                opacity={0.7}
              />
            </mesh>
          )
        })}
      </group>
      
      {/* Hawking Radiation */}
      <points ref={hawkingRadiationRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={hawkingRadiation.count}
            array={hawkingRadiation.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={hawkingRadiation.count}
            array={hawkingRadiation.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.03}
          vertexColors
          transparent
          opacity={radiationIntensity.to(v => v * 0.9)}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Accretion Disk */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3, 8, 128]} />
        <meshStandardMaterial
          color="#ff4400"
          emissive="#ff2200"
          emissiveIntensity={riftIntensity.to(v => v * 2)}
          transparent
          opacity={riftIntensity.to(v => v * 0.4)}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Dimensional Distortion Field */}
      <mesh ref={fieldDistortionRef}>
        <sphereGeometry args={[35, 64, 64]} />
        <meshStandardMaterial
          color="#0a0a1a"
          emissive="#1a0a2a"
          emissiveIntensity={spacetimeDistortion.to(v => v * 0.2)}
          transparent
          opacity={spacetimeDistortion.to(v => v * 0.05)}
          wireframe
          side={THREE.BackSide}
        />
      </mesh>
    </animated.group>
  )
}

export default DimensionalRift