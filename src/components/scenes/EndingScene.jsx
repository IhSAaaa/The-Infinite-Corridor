import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

const EndingScene = ({ visible, progress }) => {
  const cubeRef = useRef()
  const innerCubeRef = useRef()
  const auraRef = useRef()
  const textRef = useRef()
  const particleRingRef = useRef()

  // Animation springs
  const { 
    cubeScale, 
    cubeOpacity, 
    textOpacity, 
    auraIntensity,
    backgroundDarkness 
  } = useSpring({
    cubeScale: visible ? 1 + progress * 0.5 : 0,
    cubeOpacity: visible ? 0.9 : 0,
    textOpacity: visible && progress > 0.5 ? 1 : 0,
    auraIntensity: visible ? progress : 0,
    backgroundDarkness: visible ? progress : 0,
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Frame-based animations
  useFrame((state) => {
    const time = state.clock.elapsedTime
    
    // Main cube pulsing animation with loop transition
    if (cubeRef.current) {
      const pulse = 1 + Math.sin(time * 2) * 0.1
      cubeRef.current.scale.setScalar(pulse)
      
      // Slow rotation
      cubeRef.current.rotation.x = time * 0.2
      cubeRef.current.rotation.y = time * 0.3
      cubeRef.current.rotation.z = time * 0.1
      
      // Floating motion
      cubeRef.current.position.y = Math.sin(time * 1.5) * 0.2
      
      // Create seamless transition effect when progress approaches 1
      if (progress > 0.9) {
        const transitionProgress = (progress - 0.9) / 0.1
        // Gradually fade and move cube to create corridor entrance illusion
        cubeRef.current.position.z = -transitionProgress * 50
        cubeRef.current.scale.setScalar(pulse * (1 + transitionProgress * 10))
      }
    }
    
    // Inner cube counter-rotation
    if (innerCubeRef.current) {
      innerCubeRef.current.rotation.x = -time * 0.3
      innerCubeRef.current.rotation.y = -time * 0.2
      innerCubeRef.current.rotation.z = -time * 0.4
      
      // Inner pulsing
      const innerPulse = 1 + Math.sin(time * 3 + Math.PI) * 0.15
      innerCubeRef.current.scale.setScalar(innerPulse)
    }
    
    // Aura effect with transition enhancement
    if (auraRef.current) {
      auraRef.current.rotation.z = time * 0.5
      
      // Aura pulsing
      const auraPulse = 1 + Math.sin(time * 1.5) * 0.3
      auraRef.current.scale.setScalar(auraPulse)
      
      // Update aura opacity with transition effect
      let baseOpacity = 0.3 + Math.sin(time * 2) * 0.2
      if (progress > 0.9) {
        const transitionProgress = (progress - 0.9) / 0.1
        // Intensify aura to create bright light effect
        baseOpacity = baseOpacity + transitionProgress * 2
        auraRef.current.scale.setScalar(auraPulse * (1 + transitionProgress * 5))
      }
      auraRef.current.material.opacity = Math.min(baseOpacity, 1)
    }
    
    // Text subtle animation
    if (textRef.current) {
      textRef.current.position.y = -3 + Math.sin(time * 0.8) * 0.1
    }
    
    // Particle ring rotation
    if (particleRingRef.current) {
      particleRingRef.current.rotation.y = time * 0.3
      particleRingRef.current.rotation.z = Math.sin(time * 0.5) * 0.1
    }
  })

  if (!visible) return null

  return (
    <animated.group>
      {/* Background Darkness Overlay */}
      <mesh position={[0, 0, -10]}>
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial 
          color="#000000"
          transparent
          opacity={backgroundDarkness.to(v => v * 0.8)}
        />
      </mesh>
      
      {/* Transition Tunnel Effect */}
      {progress > 0.85 && (
        <group>
          {/* Create corridor walls that emerge from the cube */}
          {[...Array(20)].map((_, i) => {
            const z = -i * 3
            const scale = 1 + i * 0.1
            const opacity = Math.max(0, 1 - i * 0.1) * ((progress - 0.85) / 0.15)
            
            return (
              <group key={i} position={[0, 0, z]}>
                {/* Left wall */}
                <mesh position={[-scale * 2, 0, 0]}>
                  <boxGeometry args={[0.2, scale * 4, 2]} />
                  <meshBasicMaterial 
                    color={`hsl(${220 + i * 5}, 70%, ${30 + i * 2}%)`}
                    transparent
                    opacity={opacity}
                  />
                </mesh>
                {/* Right wall */}
                <mesh position={[scale * 2, 0, 0]}>
                  <boxGeometry args={[0.2, scale * 4, 2]} />
                  <meshBasicMaterial 
                    color={`hsl(${220 + i * 5}, 70%, ${30 + i * 2}%)`}
                    transparent
                    opacity={opacity}
                  />
                </mesh>
                {/* Top wall */}
                <mesh position={[0, scale * 2, 0]}>
                  <boxGeometry args={[scale * 4, 0.2, 2]} />
                  <meshBasicMaterial 
                    color={`hsl(${220 + i * 5}, 70%, ${30 + i * 2}%)`}
                    transparent
                    opacity={opacity}
                  />
                </mesh>
                {/* Bottom wall */}
                <mesh position={[0, -scale * 2, 0]}>
                  <boxGeometry args={[scale * 4, 0.2, 2]} />
                  <meshBasicMaterial 
                    color={`hsl(${220 + i * 5}, 70%, ${30 + i * 2}%)`}
                    transparent
                    opacity={opacity}
                  />
                </mesh>
              </group>
            )
          })}
        </group>
      )}
      
      {/* Main Cube */}
      <animated.group scale={cubeScale}>
        <mesh ref={cubeRef}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color="#00ffff"
            metalness={0.8}
            roughness={0.2}
            emissive="#004444"
            emissiveIntensity={0.5}
            transparent
            opacity={cubeOpacity}
          />
        </mesh>
        
        {/* Inner Cube */}
        <mesh ref={innerCubeRef} scale={0.6}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.4}
          />
        </mesh>
        
        {/* Cube Core */}
        <mesh scale={0.3}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial
            color="#00ffff"
            transparent
            opacity={0.9}
          />
        </mesh>
      </animated.group>
      
      {/* Aura Effect */}
      <mesh ref={auraRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2, 3, 32]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Particle Ring */}
      <group ref={particleRingRef}>
        {[...Array(12)].map((_, i) => {
          const angle = (i / 12) * Math.PI * 2
          const radius = 4
          const x = Math.cos(angle) * radius
          const z = Math.sin(angle) * radius
          
          return (
            <mesh key={i} position={[x, 0, z]}>
              <sphereGeometry args={[0.05, 8, 8]} />
              <meshBasicMaterial
                color="#00ffff"
                transparent
                opacity={0.6}
              />
            </mesh>
          )
        })}
      </group>
      
      {/* Vertical Light Beams */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.1, 20]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.3}
        />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.1, 20]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.3}
        />
      </mesh>
      
      {/* Horizontal Light Beams */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 0.1]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.2}
        />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[20, 0.1]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.2}
        />
      </mesh>
      
      {/* Floating Energy Orbs */}
      {[...Array(6)].map((_, i) => {
        const angle = (i / 6) * Math.PI * 2
        const radius = 6 + Math.sin(i) * 2
        const height = Math.cos(i) * 3
        
        return (
          <mesh 
            key={i} 
            position={[
              Math.cos(angle) * radius,
              height,
              Math.sin(angle) * radius
            ]}
          >
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? "#00ffff" : "#ffffff"}
              transparent
              opacity={0.7}
            />
          </mesh>
        )
      })}
      
      {/* End Text */}
      <animated.group ref={textRef} opacity={textOpacity}>
        <Text
          position={[0, -3, 0]}
          fontSize={0.5}
          color="#00ffff"
          anchorX="center"
          anchorY="middle"
        >
          End of Corridor
        </Text>
        
        {/* Subtitle */}
        <Text
          position={[0, -3.8, 0]}
          fontSize={0.2}
          color="rgba(255, 255, 255, 0.7)"
          anchorX="center"
          anchorY="middle"
        >
          The journey concludes, but the mystery remains
        </Text>
      </animated.group>
      
      {/* Ambient Particles */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={50}
            array={new Float32Array([
              ...Array(150).fill().map(() => (Math.random() - 0.5) * 30)
            ])}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.02}
          color="#00ffff"
          transparent
          opacity={0.4}
          sizeAttenuation
        />
      </points>
      
      {/* Final Glow Effect */}
      <mesh>
        <sphereGeometry args={[8, 32, 32]} />
        <meshBasicMaterial
          color="#00ffff"
          transparent
          opacity={0.05}
        />
      </mesh>
    </animated.group>
  )
}

export default EndingScene