import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const QuantumField = ({ visible, progress }) => {
  // Refs for animated elements
  const quantumGridRef = useRef()
  const energyNodesRef = useRef()
  const quantumWavesRef = useRef()
  const particleFieldRef = useRef()
  const quantumTunnelsRef = useRef()
  const entanglementLinesRef = useRef()
  const probabilityCloudRef = useRef()
  const quantumVortexRef = useRef()
  const fieldDistortionRef = useRef()
  const quantumFluctuationsRef = useRef()

  // Enhanced quantum grid system
  const quantumGrid = useMemo(() => {
    const gridSize = 50
    const spacing = 1.5
    const positions = []
    const colors = []
    const phases = []
    const amplitudes = []
    const frequencies = []
    
    for (let x = -gridSize; x <= gridSize; x += spacing) {
      for (let y = -gridSize; y <= gridSize; y += spacing) {
        for (let z = -gridSize; z <= gridSize; z += spacing) {
          const distance = Math.sqrt(x * x + y * y + z * z)
          
          if (distance <= gridSize && Math.random() > 0.7) {
            positions.push(x, y, z)
            
            // Quantum field color based on energy levels
            const energyLevel = (distance / gridSize)
            const hue = (240 - energyLevel * 120) % 360 // Blue to purple gradient
            const saturation = 0.8 + Math.random() * 0.2
            const lightness = 0.4 + energyLevel * 0.4
            
            const color = new THREE.Color().setHSL(hue / 360, saturation, lightness)
            colors.push(color.r, color.g, color.b)
            
            phases.push(Math.random() * Math.PI * 2)
            amplitudes.push(0.5 + Math.random() * 1.5)
            frequencies.push(0.5 + Math.random() * 2)
          }
        }
      }
    }
    
    return {
      positions: new Float32Array(positions),
      colors: new Float32Array(colors),
      phases: new Float32Array(phases),
      amplitudes: new Float32Array(amplitudes),
      frequencies: new Float32Array(frequencies),
      count: positions.length / 3
    }
  }, [])

  // Energy nodes system
  const energyNodes = useMemo(() => {
    const nodeCount = 200
    const positions = []
    const colors = []
    const sizes = []
    const energyLevels = []
    const oscillationPhases = []
    
    for (let i = 0; i < nodeCount; i++) {
      // Spherical distribution with quantum clustering
      const radius = 15 + Math.random() * 25
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      const x = radius * Math.sin(phi) * Math.cos(theta)
      const y = radius * Math.sin(phi) * Math.sin(theta)
      const z = radius * Math.cos(phi)
      
      positions.push(x, y, z)
      
      // Energy-based coloring
      const energy = Math.random()
      energyLevels.push(energy)
      
      if (energy > 0.8) {
        colors.push(1, 1, 0.8) // High energy - bright yellow
      } else if (energy > 0.6) {
        colors.push(0.8, 0.6, 1) // Medium energy - purple
      } else if (energy > 0.4) {
        colors.push(0.4, 0.8, 1) // Low-medium energy - cyan
      } else {
        colors.push(0.2, 0.4, 0.8) // Low energy - blue
      }
      
      sizes.push(0.1 + energy * 0.3)
      oscillationPhases.push(Math.random() * Math.PI * 2)
    }
    
    return {
      positions: new Float32Array(positions),
      colors: new Float32Array(colors),
      sizes: new Float32Array(sizes),
      energyLevels: new Float32Array(energyLevels),
      oscillationPhases: new Float32Array(oscillationPhases),
      count: nodeCount
    }
  }, [])

  // Quantum waves system
  const quantumWaves = useMemo(() => {
    const waveCount = 12
    const waves = []
    
    for (let i = 0; i < waveCount; i++) {
      waves.push({
        radius: 5 + i * 3,
        thickness: 0.3 + Math.random() * 0.4,
        speed: 0.5 + Math.random() * 1.5,
        phase: (i / waveCount) * Math.PI * 2,
        amplitude: 0.8 + Math.random() * 0.4,
        frequency: 1 + Math.random() * 2,
        color: new THREE.Color().setHSL((240 + i * 15) / 360, 0.8, 0.6),
        opacity: 0.3 + Math.random() * 0.4
      })
    }
    
    return waves
  }, [])

  // Particle field system
  const particleField = useMemo(() => {
    const particleCount = 3000
    const positions = []
    const velocities = []
    const colors = []
    const sizes = []
    const lifetimes = []
    const types = []
    
    for (let i = 0; i < particleCount; i++) {
      // Random distribution in quantum field
      const radius = Math.random() * 40
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      positions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      )
      
      // Quantum particle velocities
      velocities.push(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02
      )
      
      // Particle type determines behavior
      const particleType = Math.floor(Math.random() * 4)
      types.push(particleType)
      
      switch (particleType) {
        case 0: // Photons - bright white/yellow
          colors.push(1, 1, 0.8)
          sizes.push(0.05)
          break
        case 1: // Electrons - blue
          colors.push(0.2, 0.6, 1)
          sizes.push(0.08)
          break
        case 2: // Quantum fluctuations - purple
          colors.push(0.8, 0.4, 1)
          sizes.push(0.03)
          break
        case 3: // Virtual particles - cyan
          colors.push(0.4, 1, 1)
          sizes.push(0.06)
          break
      }
      
      lifetimes.push(Math.random() * 100)
    }
    
    return {
      positions: new Float32Array(positions),
      velocities: new Float32Array(velocities),
      colors: new Float32Array(colors),
      sizes: new Float32Array(sizes),
      lifetimes: new Float32Array(lifetimes),
      types: new Float32Array(types),
      count: particleCount
    }
  }, [])

  // Quantum tunnels system
  const quantumTunnels = useMemo(() => {
    const tunnelCount = 8
    const tunnels = []
    
    for (let i = 0; i < tunnelCount; i++) {
      const startRadius = 20 + Math.random() * 15
      const endRadius = 20 + Math.random() * 15
      
      const startTheta = Math.random() * Math.PI * 2
      const startPhi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      const endTheta = Math.random() * Math.PI * 2
      const endPhi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      tunnels.push({
        start: [
          startRadius * Math.sin(startPhi) * Math.cos(startTheta),
          startRadius * Math.sin(startPhi) * Math.sin(startTheta),
          startRadius * Math.cos(startPhi)
        ],
        end: [
          endRadius * Math.sin(endPhi) * Math.cos(endTheta),
          endRadius * Math.sin(endPhi) * Math.sin(endTheta),
          endRadius * Math.cos(endPhi)
        ],
        radius: 0.1 + Math.random() * 0.2,
        segments: 32,
        color: new THREE.Color().setHSL((260 + i * 20) / 360, 0.9, 0.5),
        opacity: 0.4 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
        frequency: 0.5 + Math.random() * 1.5
      })
    }
    
    return tunnels
  }, [])

  // Entanglement lines system
  const entanglementLines = useMemo(() => {
    const lineCount = 50
    const positions = []
    const colors = []
    const connections = []
    
    // Create connections between energy nodes
    for (let i = 0; i < lineCount && energyNodes.positions; i++) {
      const nodeA = Math.floor(Math.random() * energyNodes.count)
      const nodeB = Math.floor(Math.random() * energyNodes.count)
      
      if (nodeA !== nodeB && energyNodes.positions.length > nodeB * 3 + 2) {
        const posA = [
          energyNodes.positions[nodeA * 3] || 0,
          energyNodes.positions[nodeA * 3 + 1] || 0,
          energyNodes.positions[nodeA * 3 + 2] || 0
        ]
        const posB = [
          energyNodes.positions[nodeB * 3] || 0,
          energyNodes.positions[nodeB * 3 + 1] || 0,
          energyNodes.positions[nodeB * 3 + 2] || 0
        ]
        
        positions.push(...posA, ...posB)
        
        // Entanglement color - quantum correlation
        const entanglementStrength = Math.random()
        const hue = 280 + entanglementStrength * 40
        const color = new THREE.Color().setHSL(hue / 360, 0.9, 0.6)
        
        colors.push(color.r, color.g, color.b, color.r, color.g, color.b)
        
        connections.push({
          nodeA,
          nodeB,
          strength: entanglementStrength,
          phase: Math.random() * Math.PI * 2,
          frequency: 1 + Math.random() * 3
        })
      }
    }
    
    return {
      positions: new Float32Array(positions),
      colors: new Float32Array(colors),
      connections,
      count: Math.floor(positions.length / 6)
    }
  }, [energyNodes])

  // Probability cloud system
  const probabilityCloud = useMemo(() => {
    const cloudCount = 15
    const clouds = []
    
    for (let i = 0; i < cloudCount; i++) {
      const radius = 8 + Math.random() * 12
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
      
      clouds.push({
        position: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi)
        ],
        scale: 2 + Math.random() * 3,
        density: Math.random(),
        phase: Math.random() * Math.PI * 2,
        frequency: 0.3 + Math.random() * 0.7,
        color: new THREE.Color().setHSL((220 + Math.random() * 60) / 360, 0.7, 0.5),
        opacity: 0.1 + Math.random() * 0.2
      })
    }
    
    return clouds
  }, [])

  // Animation springs
  const { fieldIntensity, quantumCoherence, entanglementStrength, probabilityDensity } = useSpring({
    fieldIntensity: visible ? progress : 0,
    quantumCoherence: visible ? progress * 2 : 0,
    entanglementStrength: visible ? progress * 1.5 : 0,
    probabilityDensity: visible ? progress * 0.8 : 0,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Enhanced frame-based animations
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const progressEased = progress * progress * (3 - 2 * progress)
    
    // Animate quantum grid
    if (quantumGridRef.current) {
      const positions = quantumGridRef.current.geometry.attributes.position.array
      const colors = quantumGridRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < quantumGrid.count; i++) {
        const originalX = quantumGrid.positions[i * 3]
        const originalY = quantumGrid.positions[i * 3 + 1]
        const originalZ = quantumGrid.positions[i * 3 + 2]
        const phase = quantumGrid.phases[i]
        const amplitude = quantumGrid.amplitudes[i]
        const frequency = quantumGrid.frequencies[i]
        
        // Quantum field fluctuations
        const fluctuation = Math.sin(time * frequency + phase) * amplitude * progressEased
        const quantumNoise = (Math.random() - 0.5) * 0.1 * progressEased
        
        positions[i * 3] = originalX + fluctuation + quantumNoise
        positions[i * 3 + 1] = originalY + Math.cos(time * frequency * 0.7 + phase) * amplitude * 0.5 * progressEased
        positions[i * 3 + 2] = originalZ + Math.sin(time * frequency * 1.3 + phase) * amplitude * 0.3 * progressEased
        
        // Dynamic color shifting based on quantum state
        const energyShift = Math.sin(time * 2 + phase) * 0.2 * progressEased
        colors[i * 3] = Math.max(0, Math.min(1, (quantumGrid.colors[i * 3] || 0) + energyShift))
        colors[i * 3 + 1] = Math.max(0, Math.min(1, (quantumGrid.colors[i * 3 + 1] || 0) + energyShift * 0.5))
        colors[i * 3 + 2] = Math.max(0, Math.min(1, (quantumGrid.colors[i * 3 + 2] || 0) - energyShift * 0.3))
      }
      
      quantumGridRef.current.geometry.attributes.position.needsUpdate = true
      quantumGridRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate energy nodes
    if (energyNodesRef.current) {
      energyNodesRef.current.children.forEach((node, index) => {
        const energyLevel = energyNodes.energyLevels[index]
        const phase = energyNodes.oscillationPhases[index]
        
        // Energy-based pulsing
        const pulse = 1 + Math.sin(time * (2 + energyLevel * 3) + phase) * 0.4 * progressEased
        node.scale.setScalar(pulse)
        
        // Quantum tunneling effect
        if (Math.random() < 0.001 * progressEased) {
          const newRadius = 15 + Math.random() * 25
          const newTheta = Math.random() * Math.PI * 2
          const newPhi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
          
          node.position.x = newRadius * Math.sin(newPhi) * Math.cos(newTheta)
          node.position.y = newRadius * Math.sin(newPhi) * Math.sin(newTheta)
          node.position.z = newRadius * Math.cos(newPhi)
        }
      })
    }
    
    // Animate particle field
    if (particleFieldRef.current) {
      const positions = particleFieldRef.current.geometry.attributes.position.array
      const colors = particleFieldRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < particleField.count; i++) {
        const particleType = particleField.types[i]
        
        // Type-specific movement patterns
        switch (particleType) {
          case 0: // Photons - straight line movement
            positions[i * 3] += (particleField.velocities[i * 3] || 0) * progressEased * 2
            positions[i * 3 + 1] += (particleField.velocities[i * 3 + 1] || 0) * progressEased * 2
            positions[i * 3 + 2] += (particleField.velocities[i * 3 + 2] || 0) * progressEased * 2
            break
          case 1: // Electrons - orbital motion
            const electronAngle = time * 2 + i * 0.1
            positions[i * 3] += Math.cos(electronAngle) * 0.05 * progressEased
            positions[i * 3 + 1] += Math.sin(electronAngle) * 0.05 * progressEased
            break
          case 2: // Quantum fluctuations - random walk
            positions[i * 3] += (Math.random() - 0.5) * 0.02 * progressEased
            positions[i * 3 + 1] += (Math.random() - 0.5) * 0.02 * progressEased
            positions[i * 3 + 2] += (Math.random() - 0.5) * 0.02 * progressEased
            break
          case 3: // Virtual particles - wave-like motion
            const waveAngle = time * 3 + i * 0.2
            positions[i * 3] += Math.sin(waveAngle) * 0.03 * progressEased
            positions[i * 3 + 1] += Math.cos(waveAngle * 0.7) * 0.03 * progressEased
            positions[i * 3 + 2] += Math.sin(waveAngle * 1.3) * 0.03 * progressEased
            break
        }
        
        // Boundary wrapping with NaN protection
        const x = positions[i * 3] || 0
        const y = positions[i * 3 + 1] || 0
        const z = positions[i * 3 + 2] || 0
        const distance = Math.sqrt(x * x + y * y + z * z)
        
        if (distance > 50) {
          // Respawn at center with new random direction
          positions[i * 3] = (Math.random() - 0.5) * 2
          positions[i * 3 + 1] = (Math.random() - 0.5) * 2
          positions[i * 3 + 2] = (Math.random() - 0.5) * 2
        }
        
        // Color evolution based on quantum state
        const colorPhase = time * 5 + i * 0.1
        const colorShift = Math.sin(colorPhase) * 0.1 * progressEased
        colors[i * 3] = Math.max(0, Math.min(1, (particleField.colors[i * 3] || 0) + colorShift))
        colors[i * 3 + 1] = Math.max(0, Math.min(1, (particleField.colors[i * 3 + 1] || 0) + colorShift * 0.5))
        colors[i * 3 + 2] = Math.max(0, Math.min(1, (particleField.colors[i * 3 + 2] || 0) - colorShift * 0.3))
      }
      
      particleFieldRef.current.geometry.attributes.position.needsUpdate = true
      particleFieldRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate quantum waves
    if (quantumWavesRef.current) {
      quantumWavesRef.current.children.forEach((wave, index) => {
        const waveData = quantumWaves[index]
        const wavePhase = time * waveData.speed + waveData.phase
        
        // Wave interference patterns
        const amplitude = waveData.amplitude * Math.sin(wavePhase) * progressEased
        const scale = 1 + amplitude * 0.5
        
        wave.scale.setScalar(scale)
        wave.rotation.z = wavePhase * 0.3
        
        // Quantum superposition effect
        wave.material.opacity = waveData.opacity * (0.5 + Math.sin(wavePhase * 2) * 0.5) * progressEased
      })
    }
    
    // Animate entanglement lines
    if (entanglementLinesRef.current && entanglementLines.connections) {
      const colors = entanglementLinesRef.current.geometry.attributes.color.array
      
      entanglementLines.connections.forEach((connection, index) => {
        if (connection && typeof connection.frequency === 'number' && typeof connection.phase === 'number') {
          const phase = time * connection.frequency + connection.phase
          const intensity = connection.strength * (0.5 + Math.sin(phase) * 0.5) * progressEased
          
          // Update line colors based on entanglement strength
          const colorIndex = index * 6
          if (colorIndex + 5 < colors.length) {
            const baseColor = new THREE.Color().setHSL((280 + intensity * 40) / 360, 0.9, 0.6 * intensity)
            
            colors[colorIndex] = baseColor.r
            colors[colorIndex + 1] = baseColor.g
            colors[colorIndex + 2] = baseColor.b
            colors[colorIndex + 3] = baseColor.r
            colors[colorIndex + 4] = baseColor.g
            colors[colorIndex + 5] = baseColor.b
          }
        }
      })
      
      entanglementLinesRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate probability clouds
    if (probabilityCloudRef.current && probabilityCloud) {
      probabilityCloudRef.current.children.forEach((cloud, index) => {
        const cloudData = probabilityCloud[index]
        if (cloudData && cloudData.frequency && cloudData.phase !== undefined) {
          const phase = time * cloudData.frequency + cloudData.phase
          
          // Probability wave function
          const probability = cloudData.density * (0.3 + Math.sin(phase) * 0.7) * progressEased
          const scale = cloudData.scale * (0.8 + probability * 0.4)
          
          cloud.scale.setScalar(scale)
          if (cloud.material) {
            cloud.material.opacity = cloudData.opacity * probability
          }
          
          // Quantum uncertainty principle - position fluctuation
          const uncertainty = 0.5 * progressEased
          if (cloudData.position && cloudData.position.length >= 3) {
            cloud.position.x = cloudData.position[0] + Math.sin(phase * 0.7) * uncertainty
            cloud.position.y = cloudData.position[1] + Math.cos(phase * 0.5) * uncertainty
            cloud.position.z = cloudData.position[2] + Math.sin(phase * 1.1) * uncertainty
          }
        }
      })
    }
  })

  return (
    <animated.group
      scale={fieldIntensity}
      rotation={[0, 0, 0]}
    >
      {/* Enhanced Quantum Grid */}
      <points ref={quantumGridRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={quantumGrid.count}
            array={quantumGrid.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={quantumGrid.count}
            array={quantumGrid.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          vertexColors
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Energy Nodes */}
      <group ref={energyNodesRef}>
        {energyNodes.positions && [...Array(energyNodes.count)].map((_, index) => (
          <mesh
            key={index}
            position={[
              energyNodes.positions[index * 3],
              energyNodes.positions[index * 3 + 1],
              energyNodes.positions[index * 3 + 2]
            ]}
          >
            <sphereGeometry args={[energyNodes.sizes[index], 16, 16]} />
            <meshStandardMaterial
              color={new THREE.Color(
                energyNodes.colors[index * 3],
                energyNodes.colors[index * 3 + 1],
                energyNodes.colors[index * 3 + 2]
              )}
              emissive={new THREE.Color(
                energyNodes.colors[index * 3] * 0.5,
                energyNodes.colors[index * 3 + 1] * 0.5,
                energyNodes.colors[index * 3 + 2] * 0.5
              )}
              emissiveIntensity={quantumCoherence.to(v => v * 2)}
              transparent
              opacity={0.8}
            />
          </mesh>
        ))}
      </group>
      
      {/* Quantum Waves */}
      <group ref={quantumWavesRef}>
        {quantumWaves.map((wave, index) => (
          <mesh key={index} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[wave.radius, wave.radius + wave.thickness, 64]} />
            <meshStandardMaterial
              color={wave.color}
              emissive={wave.color}
              emissiveIntensity={quantumCoherence.to(v => v * 0.8)}
              transparent
              opacity={wave.opacity}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>
      
      {/* Particle Field */}
      <points ref={particleFieldRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleField.count}
            array={particleField.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particleField.count}
            array={particleField.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={particleField.count}
            array={particleField.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          sizeAttenuation
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Quantum Tunnels */}
      <group ref={quantumTunnelsRef}>
        {quantumTunnels.map((tunnel, index) => {
          const direction = new THREE.Vector3(
            tunnel.end[0] - tunnel.start[0],
            tunnel.end[1] - tunnel.start[1],
            tunnel.end[2] - tunnel.start[2]
          )
          const length = direction.length()
          const center = [
            (tunnel.start[0] + tunnel.end[0]) / 2,
            (tunnel.start[1] + tunnel.end[1]) / 2,
            (tunnel.start[2] + tunnel.end[2]) / 2
          ]
          
          return (
            <mesh key={index} position={center}>
              <cylinderGeometry args={[tunnel.radius, tunnel.radius, length, tunnel.segments]} />
              <meshStandardMaterial
                color={tunnel.color}
                emissive={tunnel.color}
                emissiveIntensity={fieldIntensity.to(v => v * 1.5)}
                transparent
                opacity={tunnel.opacity}
                wireframe
              />
            </mesh>
          )
        })}
      </group>
      
      {/* Entanglement Lines */}
      <lineSegments ref={entanglementLinesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={entanglementLines.count * 2}
            array={entanglementLines.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={entanglementLines.count * 2}
            array={entanglementLines.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={entanglementStrength.to(v => v * 0.8)}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
      
      {/* Probability Clouds */}
      <group ref={probabilityCloudRef}>
        {probabilityCloud.map((cloud, index) => (
          <mesh key={index} position={cloud.position}>
            <sphereGeometry args={[cloud.scale, 32, 32]} />
            <meshStandardMaterial
              color={cloud.color}
              emissive={cloud.color}
              emissiveIntensity={probabilityDensity.to(v => v * 0.5)}
              transparent
              opacity={cloud.opacity}
              wireframe
            />
          </mesh>
        ))}
      </group>
      
      {/* Quantum Field Distortion */}
      <mesh ref={fieldDistortionRef}>
        <sphereGeometry args={[45, 64, 64]} />
        <meshStandardMaterial
          color="#1a1a2e"
          emissive="#16213e"
          emissiveIntensity={fieldIntensity.to(v => v * 0.3)}
          transparent
          opacity={fieldIntensity.to(v => v * 0.1)}
          wireframe
          side={THREE.BackSide}
        />
      </mesh>
      
      {/* Quantum Vacuum Fluctuations */}
      <group ref={quantumFluctuationsRef}>
        {[...Array(100)].map((_, index) => {
          const radius = 30 + Math.random() * 20
          const theta = Math.random() * Math.PI * 2
          const phi = Math.acos(Math.max(-1, Math.min(1, 2 * Math.random() - 1)))
          
          return (
            <mesh
              key={index}
              position={[
                radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.sin(phi) * Math.sin(theta),
                radius * Math.cos(phi)
              ]}
            >
              <octahedronGeometry args={[0.05, 0]} />
              <meshBasicMaterial
                color={`hsl(${(index * 137.5) % 360}, 70%, 60%)`}
                transparent
                opacity={fieldIntensity.to(v => v * 0.3)}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          )
        })}
      </group>
    </animated.group>
  )
}

export default QuantumField