import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Level of Detail (LOD) System
 * Automatically switches between different detail levels based on distance
 */
const LODSystem = ({ 
  children, 
  distances = [10, 25, 50], 
  position = [0, 0, 0],
  visible = true 
}) => {
  const lodRef = useRef()
  const { camera } = useThree()
  
  // Create LOD object
  const lodObject = useMemo(() => {
    const lod = new THREE.LOD()
    lod.position.set(...position)
    return lod
  }, [position])
  
  // Add LOD levels
  useEffect(() => {
    if (!lodObject || !children) return
    
    // Clear existing levels
    while (lodObject.children.length > 0) {
      lodObject.remove(lodObject.children[0])
    }
    
    // Add new levels
    React.Children.forEach(children, (child, index) => {
      if (child && distances[index] !== undefined) {
        const distance = distances[index]
        lodObject.addLevel(child.ref?.current || new THREE.Object3D(), distance)
      }
    })
  }, [lodObject, children, distances])
  
  // Update LOD based on camera distance
  useFrame(() => {
    if (lodObject && camera && visible) {
      lodObject.update(camera)
    }
  })
  
  if (!visible) return null
  
  return <primitive object={lodObject} ref={lodRef} />
}

/**
 * Smart LOD Component for automatic detail reduction
 */
export const SmartLOD = ({ 
  highDetail, 
  mediumDetail, 
  lowDetail, 
  distances = [15, 35, 75],
  position = [0, 0, 0],
  visible = true 
}) => {
  const lodRef = useRef()
  const { camera } = useThree()
  const [currentLevel, setCurrentLevel] = React.useState(0)
  
  const lodObject = useMemo(() => {
    const lod = new THREE.LOD()
    lod.position.set(...position)
    
    // Add detail levels
    if (highDetail) lod.addLevel(highDetail, distances[0])
    if (mediumDetail) lod.addLevel(mediumDetail, distances[1])
    if (lowDetail) lod.addLevel(lowDetail, distances[2])
    
    return lod
  }, [highDetail, mediumDetail, lowDetail, distances, position])
  
  useFrame(() => {
    if (lodObject && camera && visible) {
      const distance = camera.position.distanceTo(lodObject.position)
      
      let newLevel = 0
      if (distance > distances[2]) newLevel = 2
      else if (distance > distances[1]) newLevel = 1
      else if (distance > distances[0]) newLevel = 0
      
      if (newLevel !== currentLevel) {
        setCurrentLevel(newLevel)
      }
      
      lodObject.update(camera)
    }
  })
  
  if (!visible) return null
  
  return <primitive object={lodObject} ref={lodRef} />
}

/**
 * Geometry LOD Generator
 * Creates multiple detail levels from a base geometry
 */
export const useGeometryLOD = (baseGeometry, levels = [1, 0.5, 0.25]) => {
  return useMemo(() => {
    if (!baseGeometry) return []
    
    return levels.map(level => {
      const geometry = baseGeometry.clone()
      
      // Reduce detail based on level
      if (level < 1 && geometry.attributes.position) {
        const positions = geometry.attributes.position.array
        const indices = geometry.index?.array
        
        if (indices && level < 0.8) {
          // Simplify by reducing triangles
          const targetTriangles = Math.floor(indices.length / 3 * level)
          const newIndices = new Uint16Array(targetTriangles * 3)
          
          for (let i = 0; i < targetTriangles * 3; i += 3) {
            const step = Math.floor(1 / level)
            const sourceIndex = (i / 3) * step * 3
            
            if (sourceIndex + 2 < indices.length) {
              newIndices[i] = indices[sourceIndex]
              newIndices[i + 1] = indices[sourceIndex + 1]
              newIndices[i + 2] = indices[sourceIndex + 2]
            }
          }
          
          geometry.setIndex(new THREE.BufferAttribute(newIndices, 1))
        }
      }
      
      geometry.computeBoundingBox()
      geometry.computeBoundingSphere()
      
      return geometry
    })
  }, [baseGeometry, levels])
}

/**
 * Material LOD Generator
 * Creates materials with different quality levels
 */
export const useMaterialLOD = (baseMaterial, options = {}) => {
  return useMemo(() => {
    if (!baseMaterial) return []
    
    const {
      levels = ['high', 'medium', 'low'],
      textureResolutions = [1, 0.5, 0.25]
    } = options
    
    return levels.map((level, index) => {
      const material = baseMaterial.clone()
      const resolution = textureResolutions[index] || 1
      
      switch (level) {
        case 'high':
          // Keep all features
          break
          
        case 'medium':
          // Reduce some features
          if (material.normalMap) {
            material.normalScale?.multiplyScalar(0.7)
          }
          if (material.roughnessMap) {
            material.roughness = Math.min(material.roughness * 1.2, 1)
          }
          break
          
        case 'low':
          // Minimal features
          material.normalMap = null
          material.roughnessMap = null
          material.metalnessMap = null
          material.aoMap = null
          material.roughness = 0.8
          material.metalness = 0.1
          break
      }
      
      return material
    })
  }, [baseMaterial, options])
}

/**
 * Particle LOD System
 * Reduces particle count based on distance
 */
export const ParticleLOD = ({ 
  maxParticles = 1000, 
  position = [0, 0, 0],
  material,
  geometry,
  distances = [20, 40, 80],
  particleCounts = [1000, 500, 100]
}) => {
  const particlesRef = useRef()
  const { camera } = useThree()
  const [currentCount, setCurrentCount] = React.useState(maxParticles)
  
  useFrame(() => {
    if (!camera || !particlesRef.current) return
    
    const distance = camera.position.distanceTo(new THREE.Vector3(...position))
    
    let newCount = particleCounts[0]
    if (distance > distances[2]) newCount = particleCounts[2]
    else if (distance > distances[1]) newCount = particleCounts[1]
    else if (distance > distances[0]) newCount = particleCounts[0]
    
    if (newCount !== currentCount) {
      setCurrentCount(newCount)
      
      // Update particle system
      if (particlesRef.current.geometry.attributes.position) {
        const positions = particlesRef.current.geometry.attributes.position
        positions.count = newCount * 3 // 3 components per vertex
        positions.needsUpdate = true
      }
    }
  })
  
  return (
    <points ref={particlesRef} position={position}>
      <primitive object={geometry} />
      <primitive object={material} />
    </points>
  )
}

export default LODSystem