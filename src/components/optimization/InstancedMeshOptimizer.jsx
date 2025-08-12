import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * InstancedMesh Optimizer for corridor scenes
 * Reduces draw calls by batching similar geometries
 */
const InstancedMeshOptimizer = ({ 
  geometry, 
  material, 
  instances, 
  visible = true,
  frustumCulled = true,
  castShadow = false,
  receiveShadow = false
}) => {
  const meshRef = useRef()
  const matrixRef = useRef(new THREE.Matrix4())
  const colorRef = useRef(new THREE.Color())
  const tempObject = useMemo(() => new THREE.Object3D(), [])
  
  // Initialize instanced mesh
  const instancedMesh = useMemo(() => {
    if (!geometry || !material || !instances?.length) return null
    
    const mesh = new THREE.InstancedMesh(geometry, material, instances.length)
    mesh.frustumCulled = frustumCulled
    mesh.castShadow = castShadow
    mesh.receiveShadow = receiveShadow
    
    return mesh
  }, [geometry, material, instances?.length, frustumCulled, castShadow, receiveShadow])
  
  // Update instance matrices and colors
  useEffect(() => {
    if (!instancedMesh || !instances?.length) return
    
    instances.forEach((instance, i) => {
      const { position, rotation, scale, color } = instance
      
      // Set transform
      tempObject.position.set(
        position?.x || 0,
        position?.y || 0, 
        position?.z || 0
      )
      tempObject.rotation.set(
        rotation?.x || 0,
        rotation?.y || 0,
        rotation?.z || 0
      )
      tempObject.scale.set(
        scale?.x || 1,
        scale?.y || 1,
        scale?.z || 1
      )
      
      tempObject.updateMatrix()
      instancedMesh.setMatrixAt(i, tempObject.matrix)
      
      // Set color if provided
      if (color && instancedMesh.instanceColor) {
        colorRef.current.set(color)
        instancedMesh.setColorAt(i, colorRef.current)
      }
    })
    
    instancedMesh.instanceMatrix.needsUpdate = true
    if (instancedMesh.instanceColor) {
      instancedMesh.instanceColor.needsUpdate = true
    }
  }, [instancedMesh, instances, tempObject])
  
  // Animation frame updates for dynamic instances
  useFrame((state, delta) => {
    if (!instancedMesh || !instances?.length) return
    
    let needsUpdate = false
    
    instances.forEach((instance, i) => {
      if (instance.animate) {
        const { position, rotation, scale, animationSpeed = 1 } = instance
        const time = state.clock.elapsedTime * animationSpeed
        
        // Apply animations
        if (instance.animationType === 'float') {
          tempObject.position.set(
            position?.x || 0,
            (position?.y || 0) + Math.sin(time + i * 0.5) * 0.2,
            position?.z || 0
          )
        } else if (instance.animationType === 'rotate') {
          tempObject.rotation.set(
            rotation?.x || 0,
            (rotation?.y || 0) + time * 0.5,
            rotation?.z || 0
          )
        } else if (instance.animationType === 'pulse') {
          const pulseScale = 1 + Math.sin(time * 2 + i) * 0.1
          tempObject.scale.set(
            (scale?.x || 1) * pulseScale,
            (scale?.y || 1) * pulseScale,
            (scale?.z || 1) * pulseScale
          )
        }
        
        tempObject.updateMatrix()
        instancedMesh.setMatrixAt(i, tempObject.matrix)
        needsUpdate = true
      }
    })
    
    if (needsUpdate) {
      instancedMesh.instanceMatrix.needsUpdate = true
    }
  })
  
  if (!instancedMesh || !visible) return null
  
  return <primitive object={instancedMesh} ref={meshRef} />
}

/**
 * Hook for creating optimized instanced geometries
 */
export const useInstancedGeometry = (baseGeometry, instances) => {
  return useMemo(() => {
    if (!baseGeometry || !instances?.length) return null
    
    // Clone geometry to avoid mutations
    const geometry = baseGeometry.clone()
    
    // Optimize geometry
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    
    return geometry
  }, [baseGeometry, instances?.length])
}

/**
 * Hook for creating optimized instanced materials
 */
export const useInstancedMaterial = (baseMaterial, options = {}) => {
  return useMemo(() => {
    if (!baseMaterial) return null
    
    const material = baseMaterial.clone()
    
    // Enable instancing features
    if (options.enableInstancedColor) {
      material.vertexColors = true
    }
    
    // Optimize material properties
    material.side = options.side || THREE.FrontSide
    material.transparent = options.transparent || false
    material.alphaTest = options.alphaTest || 0
    
    return material
  }, [baseMaterial, options])
}

export default InstancedMeshOptimizer