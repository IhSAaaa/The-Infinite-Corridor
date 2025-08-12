import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useSpring, animated } from '@react-spring/three'
import * as THREE from 'three'

const Lighting = ({ currentScene, scrollProgress }) => {
  const directionalLightRef = useRef()
  const pointLight1Ref = useRef()
  const pointLight2Ref = useRef()
  const spotLightRef = useRef()

  // Dynamic lighting based on current scene
  const { 
    ambientIntensity, 
    directionalIntensity, 
    directionalColor,
    pointLight1Color,
    pointLight2Color,
    fogColor,
    fogDensity
  } = useSpring({
    ambientIntensity: getAmbientIntensity(currentScene),
    directionalIntensity: getDirectionalIntensity(currentScene),
    directionalColor: getDirectionalColor(currentScene),
    pointLight1Color: getPointLight1Color(currentScene),
    pointLight2Color: getPointLight2Color(currentScene),
    fogColor: getFogColor(currentScene),
    fogDensity: getFogDensity(currentScene),
    config: { mass: 1, tension: 280, friction: 60 }
  })

  // Animate lights on each frame
  useFrame((state) => {
    const time = state.clock.elapsedTime
    
    // Directional light subtle movement
    if (directionalLightRef.current) {
      directionalLightRef.current.position.x = Math.sin(time * 0.5) * 2
      directionalLightRef.current.position.y = Math.cos(time * 0.3) * 1 + 5
    }
    
    // Point lights animation based on scene
    if (pointLight1Ref.current) {
      if (currentScene === 1) {
        // Floating movement during transformation
        pointLight1Ref.current.position.x = Math.sin(time * 2) * 3
        pointLight1Ref.current.position.y = Math.cos(time * 1.5) * 2
      } else if (currentScene === 2) {
        // Rapid movement during explosion
        pointLight1Ref.current.position.x = Math.sin(time * 5) * 5
        pointLight1Ref.current.position.y = Math.cos(time * 4) * 3
        pointLight1Ref.current.position.z = Math.sin(time * 3) * 2
      }
    }
    
    if (pointLight2Ref.current) {
      if (currentScene === 1) {
        // Counter-movement to point light 1
        pointLight2Ref.current.position.x = Math.cos(time * 2) * -3
        pointLight2Ref.current.position.y = Math.sin(time * 1.5) * 2
      } else if (currentScene === 2) {
        // Chaotic movement during explosion
        pointLight2Ref.current.position.x = Math.cos(time * 6) * -4
        pointLight2Ref.current.position.y = Math.sin(time * 5) * 3
        pointLight2Ref.current.position.z = Math.cos(time * 4) * 2
      }
    }
    
    // Spotlight for ending scene
    if (spotLightRef.current && currentScene === 3) {
      // Focus spotlight on the cube with slight movement
      spotLightRef.current.target.position.set(
        Math.sin(time * 0.5) * 0.1,
        Math.cos(time * 0.3) * 0.1,
        0
      )
    }
  })

  return (
    <>
      {/* Ambient Light */}
      <animated.ambientLight 
        intensity={ambientIntensity}
        color="#1a1a2e"
      />
      
      {/* Main Directional Light */}
      <animated.directionalLight
        ref={directionalLightRef}
        position={[5, 10, 5]}
        intensity={directionalIntensity}
        color={directionalColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      
      {/* Point Light 1 - Left side accent */}
      <animated.pointLight
        ref={pointLight1Ref}
        position={[-5, 2, 0]}
        intensity={currentScene === 0 ? 0.5 : currentScene === 1 ? 1.5 : currentScene === 2 ? 3 : 0.2}
        color={pointLight1Color}
        distance={20}
        decay={2}
      />
      
      {/* Point Light 2 - Right side accent */}
      <animated.pointLight
        ref={pointLight2Ref}
        position={[5, 2, 0]}
        intensity={currentScene === 0 ? 0.5 : currentScene === 1 ? 1.5 : currentScene === 2 ? 3 : 0.2}
        color={pointLight2Color}
        distance={20}
        decay={2}
      />
      
      {/* Corridor end light - mysterious glow */}
      {currentScene < 3 && (
        <pointLight
          position={[0, 0, -30]}
          intensity={currentScene === 0 ? 0.3 : currentScene === 1 ? 0.8 : 2}
          color={currentScene === 0 ? "#4a90e2" : currentScene === 1 ? "#7b68ee" : "#ff6b9d"}
          distance={50}
          decay={1}
        />
      )}
      
      {/* Spotlight for ending scene */}
      {currentScene === 3 && (
        <spotLight
          ref={spotLightRef}
          position={[0, 5, 5]}
          intensity={2}
          color="#00ffff"
          angle={Math.PI / 6}
          penumbra={0.5}
          distance={20}
          decay={2}
          castShadow
        />
      )}
      
      {/* Fractal explosion lights */}
      {currentScene === 2 && (
        <>
          <pointLight
            position={[0, 0, 0]}
            intensity={5}
            color="#ffd93d"
            distance={30}
            decay={1}
          />
          <pointLight
            position={[10, 10, -10]}
            intensity={2}
            color="#ff6b9d"
            distance={25}
            decay={2}
          />
          <pointLight
            position={[-10, -10, -10]}
            intensity={2}
            color="#7b68ee"
            distance={25}
            decay={2}
          />
        </>
      )}
      
      {/* Dynamic fog */}
      <animated.fog 
        attach="fog" 
        color={fogColor}
        near={10} 
        far={100}
      />
    </>
  )
}

// Helper functions for lighting parameters
function getAmbientIntensity(scene) {
  switch (scene) {
    case 0: return 0.1 // Dark and mysterious
    case 1: return 0.2 // Slightly brighter
    case 2: return 0.4 // Bright during explosion
    case 3: return 0.15 // Quantum field ambient
    case 4: return 0.05 // Dark dimensional rift
    case 5: return 0.05 // Very dark for focus
    default: return 0.1
  }
}

function getDirectionalIntensity(scene) {
  switch (scene) {
    case 0: return 0.5
    case 1: return 0.8
    case 2: return 1.2
    case 3: return 0.6 // Quantum field
    case 4: return 0.9 // Dimensional rift
    case 5: return 0.3
    default: return 0.5
  }
}

function getDirectionalColor(scene) {
  switch (scene) {
    case 0: return "#4a90e2" // Blue
    case 1: return "#7b68ee" // Purple
    case 2: return "#ff6b9d" // Pink
    case 3: return "#00ff88" // Quantum green
    case 4: return "#ff4444" // Dimensional red
    case 5: return "#00ffff" // Cyan
    default: return "#ffffff"
  }
}

function getPointLight1Color(scene) {
  switch (scene) {
    case 0: return "#4a90e2"
    case 1: return "#7b68ee"
    case 2: return "#ff6b9d"
    case 3: return "#00ff88" // Quantum green
    case 4: return "#ff4444" // Dimensional red
    case 5: return "#00ffff"
    default: return "#ffffff"
  }
}

function getPointLight2Color(scene) {
  switch (scene) {
    case 0: return "#7b68ee"
    case 1: return "#ff6b9d"
    case 2: return "#ffd93d"
    case 3: return "#88ffff" // Quantum cyan
    case 4: return "#ff8844" // Dimensional orange
    case 5: return "#ffffff"
    default: return "#ffffff"
  }
}

function getFogColor(scene) {
  switch (scene) {
    case 0: return "#000011" // Very dark blue
    case 1: return "#110022" // Dark purple
    case 2: return "#220011" // Dark red
    case 3: return "#001100" // Dark green for quantum
    case 4: return "#110000" // Dark red for dimensional
    case 5: return "#000000" // Pure black
    default: return "#000000"
  }
}

function getFogDensity(scene) {
  switch (scene) {
    case 0: return 0.02
    case 1: return 0.015
    case 2: return 0.01 // Less fog during explosion
    case 3: return 0.025 // More fog for quantum mystery
    case 4: return 0.03 // Dense fog for dimensional rift
    case 5: return 0.035 // Very dense for ending
    default: return 0.02
  }
}

export default Lighting