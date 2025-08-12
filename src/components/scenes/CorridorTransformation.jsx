import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const CorridorTransformation = ({ visible, progress }) => {
  const floatingGeometryRef = useRef()
  const morphingWallsRef = useRef()
  const particleStreamRef = useRef()
  const energyRingsRef = useRef()
  const waveGeometryRef = useRef()
  const spiralParticlesRef = useRef()
  const morphingLightsRef = useRef()

  // Enhanced floating geometry pieces with more variety
  const floatingPieces = useMemo(() => {
    const pieces = []
    const count = 45
    
    for (let i = 0; i < count; i++) {
      const layer = Math.floor(i / 15) // 3 layers of geometry
      const layerOffset = layer * 20
      
      pieces.push({
        id: i,
        position: [
          (Math.random() - 0.5) * (25 + layer * 5),
          (Math.random() - 0.5) * (18 + layer * 3),
          -Math.random() * 80 - layerOffset
        ],
        rotation: [
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2,
          Math.random() * Math.PI * 2
        ],
        scale: (0.3 + Math.random() * 1.2) * (1 + layer * 0.3),
        type: Math.floor(Math.random() * 5), // 0: cube, 1: sphere, 2: torus, 3: octahedron, 4: tetrahedron
        speed: (0.3 + Math.random() * 1.2) * (1 + layer * 0.2),
        morphFactor: Math.random(),
        colorPhase: Math.random() * Math.PI * 2
      })
    }
    
    return pieces
  }, [])

  // Enhanced morphing corridor walls with complex geometry
  const morphingWalls = useMemo(() => {
    const segments = 60
    const sidesPerSegment = 12
    const positions = []
    const normals = []
    const colors = []
    const morphTargets = []
    
    for (let i = 0; i < segments; i++) {
      const z = -i * 1.5
      const segmentProgress = i / segments
      const twist = segmentProgress * Math.PI * 6 // More complex twisting
      
      // Create multiple morphing patterns
      const wavePattern = Math.sin(segmentProgress * Math.PI * 3) * 2
      const spiralPattern = segmentProgress * Math.PI * 4
      
      for (let side = 0; side < sidesPerSegment; side++) {
        const sideAngle = (side / sidesPerSegment) * Math.PI * 2 + twist
        
        // Complex radius calculation with multiple influences
        const baseRadius = 7
        const waveInfluence = Math.sin(sideAngle * 2 + spiralPattern) * 1.5
        const breatheInfluence = Math.sin(segmentProgress * Math.PI * 2) * 0.8
        const radius = baseRadius + waveInfluence + breatheInfluence + wavePattern
        
        const x = Math.cos(sideAngle) * radius
        const y = Math.sin(sideAngle) * radius
        
        positions.push(x, y, z)
        
        // Calculate normals for proper lighting
        const normal = new THREE.Vector3(x, y, 0).normalize()
        normals.push(normal.x, normal.y, normal.z)
        
        // Enhanced color transition with multiple phases
        const hue = 220 + segmentProgress * 60 + side * 2 // Blue to purple to pink
        const saturation = 70 + Math.sin(segmentProgress * Math.PI) * 20
        const lightness = 30 + segmentProgress * 40 + Math.sin(sideAngle) * 10
        
        // Convert HSL to RGB
        const color = new THREE.Color().setHSL(hue / 360, saturation / 100, lightness / 100)
        colors.push(color.r, color.g, color.b)
        
        // Morph targets for animation
        morphTargets.push({
          original: [x, y, z],
          target1: [x * 1.3, y * 0.7, z], // Stretch horizontally
          target2: [x * 0.7, y * 1.3, z], // Stretch vertically
          target3: [x + Math.sin(sideAngle * 3) * 2, y + Math.cos(sideAngle * 3) * 2, z] // Wave pattern
        })
      }
    }
    
    return {
      positions: new Float32Array(positions),
      normals: new Float32Array(normals),
      colors: new Float32Array(colors),
      morphTargets,
      count: positions.length / 3
    }
  }, [])

  // Enhanced particle stream with multiple systems
  const particleStream = useMemo(() => {
    const count = 400 // Reduced from 800 for better performance
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const lifetimes = new Float32Array(count)
    
    for (let i = 0; i < count; i++) {
      // Multiple particle spawn patterns
      const pattern = i % 4
      
      switch (pattern) {
        case 0: // Central stream
          positions[i * 3] = (Math.random() - 0.5) * 8
          positions[i * 3 + 1] = (Math.random() - 0.5) * 8
          break
        case 1: // Spiral pattern
          const spiralAngle = (i / count) * Math.PI * 8
          const spiralRadius = 5 + Math.random() * 10
          positions[i * 3] = Math.cos(spiralAngle) * spiralRadius
          positions[i * 3 + 1] = Math.sin(spiralAngle) * spiralRadius
          break
        case 2: // Ring pattern
          const ringAngle = Math.random() * Math.PI * 2
          const ringRadius = 12 + Math.random() * 8
          positions[i * 3] = Math.cos(ringAngle) * ringRadius
          positions[i * 3 + 1] = Math.sin(ringAngle) * ringRadius
          break
        default: // Random distribution
          positions[i * 3] = (Math.random() - 0.5) * 35
          positions[i * 3 + 1] = (Math.random() - 0.5) * 25
      }
      
      positions[i * 3 + 2] = Math.random() * 120 - 60
      
      // Enhanced velocity patterns
      const speed = 0.1 + Math.random() * 0.4
      velocities[i * 3] = (Math.random() - 0.5) * 0.15
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.15
      velocities[i * 3 + 2] = speed
      
      // Enhanced color palette with more variation
      const colorPhase = (i / count) * Math.PI * 2
      colors[i * 3] = 0.3 + Math.sin(colorPhase) * 0.4 + Math.random() * 0.2     // R
      colors[i * 3 + 1] = 0.1 + Math.cos(colorPhase * 1.3) * 0.3 + Math.random() * 0.3 // G
      colors[i * 3 + 2] = 0.7 + Math.sin(colorPhase * 0.7) * 0.3 + Math.random() * 0.2 // B
      
      // Variable sizes and lifetimes
      sizes[i] = 0.05 + Math.random() * 0.2
      lifetimes[i] = Math.random() * 100
    }
    
    return {
      positions,
      velocities,
      colors,
      sizes,
      lifetimes,
      count
    }
  }, [])
  
  // Spiral particle system
  const spiralParticles = useMemo(() => {
    const count = 200
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    
    for (let i = 0; i < count; i++) {
      const t = i / count
      const spiralAngle = t * Math.PI * 12
      const spiralRadius = t * 15
      const spiralHeight = t * 80
      
      positions[i * 3] = Math.cos(spiralAngle) * spiralRadius
      positions[i * 3 + 1] = Math.sin(spiralAngle) * spiralRadius
      positions[i * 3 + 2] = -spiralHeight
      
      // Gradient colors along spiral
      const hue = 260 + t * 80 // Purple to pink
      const color = new THREE.Color().setHSL(hue / 360, 0.8, 0.6)
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
      
      sizes[i] = 0.1 + t * 0.3
    }
    
    return { positions, colors, sizes, count }
  }, [])
  
  // Wave geometry for morphing effects
  const waveGeometry = useMemo(() => {
    const width = 40
    const height = 30
    const widthSegments = 32
    const heightSegments = 24
    
    const positions = []
    const colors = []
    const indices = []
    
    for (let i = 0; i <= heightSegments; i++) {
      for (let j = 0; j <= widthSegments; j++) {
        const x = (j / widthSegments - 0.5) * width
        const y = (i / heightSegments - 0.5) * height
        const z = -40 - Math.random() * 20
        
        positions.push(x, y, z)
        
        // Color based on position
        const hue = 240 + (j / widthSegments) * 60
        const color = new THREE.Color().setHSL(hue / 360, 0.7, 0.5)
        colors.push(color.r, color.g, color.b)
        
        // Create indices for triangles
        if (i < heightSegments && j < widthSegments) {
          const a = i * (widthSegments + 1) + j
          const b = a + widthSegments + 1
          const c = a + 1
          const d = b + 1
          
          indices.push(a, b, c)
          indices.push(c, b, d)
        }
      }
    }
    
    return {
      positions: new Float32Array(positions),
      colors: new Float32Array(colors),
      indices: new Uint16Array(indices)
    }
  }, [])

  // Enhanced animation springs
  const { opacity, intensity, morphStrength, colorShift } = useSpring({
    opacity: visible ? 1 : 0,
    intensity: visible ? progress : 0,
    morphStrength: visible ? progress * 2 : 0,
    colorShift: visible ? progress * 360 : 0,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Enhanced frame-based animations
  useFrame((state) => {
    const time = state.clock.elapsedTime
    const progressEased = progress * progress * (3 - 2 * progress)
    
    // Enhanced floating geometry animation
    if (floatingGeometryRef.current) {
      floatingGeometryRef.current.children.forEach((child, index) => {
        const piece = floatingPieces[index]
        if (piece) {
          // Complex orbital motion
          const orbit = time * piece.speed * 0.3 + piece.colorPhase
          const radius = 3 + Math.sin(time + index) * 2
          
          child.position.x = piece.position[0] + Math.cos(orbit) * radius + Math.sin(time * 0.5 + index) * 1.5
          child.position.y = piece.position[1] + Math.sin(orbit * 0.7) * radius + Math.cos(time * 0.3 + index) * 1.2
          child.position.z = piece.position[2] + progressEased * 30 + Math.sin(time * 0.2 + index) * 5
          
          // Enhanced rotation with morphing influence
          child.rotation.x += 0.008 * piece.speed * (1 + progressEased)
          child.rotation.y += 0.012 * piece.speed * (1 + progressEased * 0.5)
          child.rotation.z += 0.006 * piece.speed * (1 + Math.sin(time + index) * 0.3)
          
          // Dynamic scaling with morphing
          const morphScale = 1 + piece.morphFactor * progressEased * Math.sin(time * 2 + index) * 0.5
          const pulsing = 1 + Math.sin(time * 3 + piece.colorPhase) * 0.3
          child.scale.setScalar(piece.scale * morphScale * pulsing * (0.3 + progressEased * 0.7))
        }
      })
    }
    
    // Enhanced morphing walls animation
    if (morphingWallsRef.current) {
      const positions = morphingWallsRef.current.geometry.attributes.position.array
      const colors = morphingWallsRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < morphingWalls.count; i++) {
        const target = morphingWalls.morphTargets[i]
        const segmentIndex = Math.floor(i / 12)
        const sideIndex = i % 12
        
        // Multi-target morphing
        const morphPhase1 = Math.sin(time * 1.5 + segmentIndex * 0.2) * progressEased
        const morphPhase2 = Math.cos(time * 2.2 + sideIndex * 0.3) * progressEased * 0.5
        const morphPhase3 = Math.sin(time * 0.8 + i * 0.1) * progressEased * 0.3
        
        // Blend between original and morph targets
        positions[i * 3] = target.original[0] + 
          target.target1[0] * morphPhase1 * 0.3 +
          target.target2[0] * morphPhase2 * 0.2 +
          target.target3[0] * morphPhase3 * 0.5
          
        positions[i * 3 + 1] = target.original[1] + 
          target.target1[1] * morphPhase1 * 0.3 +
          target.target2[1] * morphPhase2 * 0.2 +
          target.target3[1] * morphPhase3 * 0.5
          
        positions[i * 3 + 2] = target.original[2]
        
        // Dynamic color morphing
        const colorPulse = Math.sin(time * 3 + i * 0.1) * 0.2
        colors[i * 3] = Math.min(1, colors[i * 3] + colorPulse * progressEased)
        colors[i * 3 + 1] = Math.max(0, colors[i * 3 + 1] - colorPulse * 0.5 * progressEased)
        colors[i * 3 + 2] = Math.max(0.3, colors[i * 3 + 2] - colorPulse * 0.3 * progressEased)
      }
      
      morphingWallsRef.current.geometry.attributes.position.needsUpdate = true
      morphingWallsRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Enhanced particle stream animation
    if (particleStreamRef.current) {
      const positions = particleStreamRef.current.geometry.attributes.position.array
      const colors = particleStreamRef.current.geometry.attributes.color.array
      
      for (let i = 0; i < particleStream.count; i++) {
        // Enhanced movement patterns
        const swirl = time * 0.5 + i * 0.01
        const turbulence = Math.sin(time * 2 + i * 0.1) * 0.1 * progressEased
        
        positions[i * 3] += (particleStream.velocities[i * 3] || 0) + Math.sin(swirl) * turbulence
        positions[i * 3 + 1] += (particleStream.velocities[i * 3 + 1] || 0) + Math.cos(swirl * 1.3) * turbulence
        positions[i * 3 + 2] += (particleStream.velocities[i * 3 + 2] || 0) * (1 + progressEased * 2)
        
        // Enhanced particle recycling with pattern preservation
        if (positions[i * 3 + 2] > 30) {
          const pattern = i % 4
          switch (pattern) {
            case 0:
              positions[i * 3] = (Math.random() - 0.5) * 8
              positions[i * 3 + 1] = (Math.random() - 0.5) * 8
              break
            case 1:
              const angle = Math.random() * Math.PI * 2
              const radius = 5 + Math.random() * 10
              positions[i * 3] = Math.cos(angle) * radius
              positions[i * 3 + 1] = Math.sin(angle) * radius
              break
            default:
              positions[i * 3] = (Math.random() - 0.5) * 35
              positions[i * 3 + 1] = (Math.random() - 0.5) * 25
          }
          positions[i * 3 + 2] = -60 - Math.random() * 40
        }
        
        // Dynamic color shifting
        const colorShift = Math.sin(time * 2 + i * 0.05) * 0.1 * progressEased
        colors[i * 3] = Math.min(1, colors[i * 3] + colorShift)
        colors[i * 3 + 1] = Math.max(0, colors[i * 3 + 1] - colorShift * 0.5)
      }
      
      particleStreamRef.current.geometry.attributes.position.needsUpdate = true
      particleStreamRef.current.geometry.attributes.color.needsUpdate = true
    }
    
    // Animate spiral particles
    if (spiralParticlesRef.current) {
      const positions = spiralParticlesRef.current.geometry.attributes.position.array
      
      for (let i = 0; i < spiralParticles.count; i++) {
        const t = (i / spiralParticles.count + time * 0.1) % 1
        const spiralAngle = t * Math.PI * 12 + time
        const spiralRadius = t * 15 * (1 + progressEased * 0.5)
        const spiralHeight = t * 80
        
        positions[i * 3] = Math.cos(spiralAngle) * spiralRadius
        positions[i * 3 + 1] = Math.sin(spiralAngle) * spiralRadius
        positions[i * 3 + 2] = -spiralHeight + progressEased * 20
      }
      
      spiralParticlesRef.current.geometry.attributes.position.needsUpdate = true
    }
    
    // Animate wave geometry
    if (waveGeometryRef.current) {
      const positions = waveGeometryRef.current.geometry.attributes.position.array
      
      for (let i = 0; i < positions.length / 3; i++) {
        const x = positions[i * 3]
        const y = positions[i * 3 + 1]
        const originalZ = positions[i * 3 + 2]
        
        // Wave distortion
        const wave1 = Math.sin(time * 2 + x * 0.1 + y * 0.05) * 3 * progressEased
        const wave2 = Math.cos(time * 1.5 + x * 0.05 + y * 0.1) * 2 * progressEased
        
        positions[i * 3 + 2] = originalZ + wave1 + wave2
      }
      
      waveGeometryRef.current.geometry.attributes.position.needsUpdate = true
    }
    
    // Enhanced energy rings animation
    if (energyRingsRef.current) {
      energyRingsRef.current.children.forEach((ring, index) => {
        const rotationSpeed = 1 + index * 0.3 + progressEased
        ring.rotation.z = time * rotationSpeed
        
        const scaleVariation = 1 + Math.sin(time * 2 + index * 0.5) * 0.4 * progressEased
        ring.scale.setScalar(scaleVariation)
        
        // Move rings based on progress
        ring.position.z = -10 - index * 8 + progressEased * 15
      })
    }
  })

  if (!visible) return null

  return (
    <animated.group opacity={opacity}>
      {/* Enhanced Floating Geometry Pieces */}
      <group ref={floatingGeometryRef}>
        {floatingPieces.map((piece) => {
          const GeometryComponent = piece.type === 0 ? 'boxGeometry' : 
                                   piece.type === 1 ? 'sphereGeometry' : 
                                   piece.type === 2 ? 'torusGeometry' :
                                   piece.type === 3 ? 'octahedronGeometry' : 'tetrahedronGeometry'
          const args = piece.type === 0 ? [1, 1, 1] :
                      piece.type === 1 ? [0.5, 16, 16] : 
                      piece.type === 2 ? [0.5, 0.2, 16, 32] :
                      piece.type === 3 ? [0.8] : [0.6]
          
          return (
            <mesh key={piece.id} position={piece.position}>
              <GeometryComponent args={args} />
              <meshStandardMaterial
                color={piece.type === 0 ? "#7b68ee" : piece.type === 1 ? "#ff6b9d" : 
                       piece.type === 2 ? "#4a90e2" : piece.type === 3 ? "#9d4edd" : "#f72585"}
                metalness={0.7 + piece.morphFactor * 0.2}
                roughness={0.3 - piece.morphFactor * 0.2}
                emissive={piece.type === 0 ? "#3a2a7a" : piece.type === 1 ? "#7a2a4a" : 
                         piece.type === 2 ? "#2a4a7a" : piece.type === 3 ? "#4a2a7a" : "#7a2a4a"}
                emissiveIntensity={intensity * (0.2 + piece.morphFactor * 0.3)}
                transparent
                opacity={opacity * (0.8 + piece.morphFactor * 0.2)}
              />
            </mesh>
          )
        })}
      </group>
      
      {/* Enhanced Morphing Corridor Walls */}
      <points ref={morphingWallsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={morphingWalls.count}
            array={morphingWalls.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={morphingWalls.count}
            array={morphingWalls.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-normal"
            count={morphingWalls.count}
            array={morphingWalls.normals}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.3 + morphStrength * 0.2}
          vertexColors
          transparent
          opacity={opacity * 0.9}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Enhanced Particle Stream */}
      <points ref={particleStreamRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleStream.count}
            array={particleStream.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particleStream.count}
            array={particleStream.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={particleStream.count}
            array={particleStream.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08 + morphStrength * 0.05}
          vertexColors
          transparent
          opacity={opacity * 0.85}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Spiral Particles */}
      <points ref={spiralParticlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={spiralParticles.count}
            array={spiralParticles.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={spiralParticles.count}
            array={spiralParticles.colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-size"
            count={spiralParticles.count}
            array={spiralParticles.sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          vertexColors
          transparent
          opacity={opacity * 0.7}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Wave Geometry */}
      <points ref={waveGeometryRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={waveGeometry.positions.length / 3}
            array={waveGeometry.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={waveGeometry.colors.length / 3}
            array={waveGeometry.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          vertexColors
          transparent
          opacity={opacity * 0.6}
          blending={THREE.AdditiveBlending}
        />
      </points>
      
      {/* Enhanced Energy Rings */}
      <group ref={energyRingsRef}>
        {[...Array(7)].map((_, i) => (
          <mesh key={i} position={[0, 0, -10 - i * 8]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[4 + i * 1.2, 0.15 + i * 0.05, 8, 32]} />
            <meshStandardMaterial
              color={`hsl(${220 + i * 20 + colorShift * 0.1}, 80%, ${50 + i * 5}%)`}
              transparent
              opacity={opacity * (0.4 - i * 0.04)}
              emissive={`hsl(${220 + i * 20 + colorShift * 0.1}, 80%, ${25 + i * 3}%)`}
              emissiveIntensity={intensity * (0.4 + morphStrength * 0.3)}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>
      
      {/* Morphing Lights */}
      <group ref={morphingLightsRef}>
        {[...Array(4)].map((_, i) => {
          const angle = (i / 4) * Math.PI * 2
          const radius = 15 + morphStrength * 8
          return (
            <pointLight
              key={i}
              position={[
                Math.cos(angle) * radius,
                Math.sin(angle) * radius,
                -25 + i * 12
              ]}
              color={`hsl(${200 + i * 40 + colorShift * 0.15}, 75%, 65%)`}
              intensity={intensity * (0.6 + morphStrength * 0.4)}
              distance={30}
              decay={2}
            />
          )
        })}
      </group>
      
      {/* Enhanced Transformation Portal Effect */}
      <mesh position={[0, 0, -35]} rotation={[0, 0, progress * Math.PI * 3]}>
        <ringGeometry args={[5, 8, 48]} />
        <meshStandardMaterial
          color={`hsl(${280 + colorShift * 0.2}, 85%, 60%)`}
          transparent
          opacity={opacity * 0.5}
          side={THREE.DoubleSide}
          emissive={`hsl(${280 + colorShift * 0.2}, 85%, 30%)`}
          emissiveIntensity={intensity * 0.4}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
      
      {/* Additional Portal Rings */}
      {[...Array(3)].map((_, i) => (
        <mesh 
          key={`portal-${i}`} 
          position={[0, 0, -35 - i * 5]} 
          rotation={[0, 0, -progress * Math.PI * (2 + i)]}
        >
          <ringGeometry args={[3 + i * 2, 4 + i * 2.5, 32]} />
          <meshBasicMaterial
            color={`hsl(${260 + i * 30 + colorShift * 0.1}, 70%, 50%)`}
            transparent
            opacity={opacity * (0.3 - i * 0.08)}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </animated.group>
  )
}

export default CorridorTransformation