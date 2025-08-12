import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Frustum Culling System
 * Automatically hides objects outside camera view to improve performance
 */
const FrustumCulling = ({ 
  children, 
  margin = 0.1, 
  updateFrequency = 60,
  enableOcclusion = false 
}) => {
  const groupRef = useRef()
  const { camera, scene } = useThree()
  const frustum = useMemo(() => new THREE.Frustum(), [])
  const cameraMatrix = useMemo(() => new THREE.Matrix4(), [])
  const frameCount = useRef(0)
  const culledObjects = useRef(new Set())
  const visibleObjects = useRef(new Set())
  
  // Occlusion culling setup
  const occlusionQuery = useMemo(() => {
    if (!enableOcclusion) return null
    return new Map() // Store occlusion test results
  }, [enableOcclusion])
  
  // Update frustum culling
  useFrame(() => {
    frameCount.current++
    
    // Update at specified frequency to reduce CPU overhead
    if (frameCount.current % Math.floor(60 / updateFrequency) !== 0) return
    
    if (!camera || !groupRef.current) return
    
    // Update camera matrix and frustum
    camera.updateMatrixWorld()
    cameraMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(cameraMatrix)
    
    // Expand frustum by margin
    const planes = frustum.planes
    planes.forEach(plane => {
      plane.constant -= margin
    })
    
    // Test all children
    groupRef.current.traverse((object) => {
      if (object === groupRef.current) return
      
      // Skip if object doesn't have geometry or is already a helper
      if (!object.geometry && !object.isMesh && !object.isPoints && !object.isLine) return
      
      // Calculate bounding sphere in world space
      object.updateMatrixWorld()
      
      let boundingSphere
      if (object.geometry?.boundingSphere) {
        boundingSphere = object.geometry.boundingSphere.clone()
        boundingSphere.applyMatrix4(object.matrixWorld)
      } else {
        // Fallback: create bounding sphere from position
        boundingSphere = new THREE.Sphere()
        object.getWorldPosition(boundingSphere.center)
        boundingSphere.radius = 1
      }
      
      // Test against frustum
      const isVisible = frustum.intersectsSphere(boundingSphere)
      
      // Additional occlusion testing
      let isOccluded = false
      if (enableOcclusion && isVisible && occlusionQuery) {
        isOccluded = performOcclusionTest(object, camera, scene, occlusionQuery)
      }
      
      const shouldBeVisible = isVisible && !isOccluded
      
      // Update visibility
      if (shouldBeVisible && culledObjects.current.has(object)) {
        object.visible = true
        culledObjects.current.delete(object)
        visibleObjects.current.add(object)
      } else if (!shouldBeVisible && visibleObjects.current.has(object)) {
        object.visible = false
        visibleObjects.current.delete(object)
        culledObjects.current.add(object)
      }
    })
  })
  
  return (
    <group ref={groupRef}>
      {children}
    </group>
  )
}

/**
 * Perform basic occlusion testing
 */
function performOcclusionTest(object, camera, scene, occlusionQuery) {
  // Simple occlusion test using raycasting
  const raycaster = new THREE.Raycaster()
  const objectPosition = new THREE.Vector3()
  const cameraPosition = new THREE.Vector3()
  
  object.getWorldPosition(objectPosition)
  camera.getWorldPosition(cameraPosition)
  
  const direction = objectPosition.clone().sub(cameraPosition).normalize()
  const distance = cameraPosition.distanceTo(objectPosition)
  
  raycaster.set(cameraPosition, direction)
  raycaster.far = distance - 0.1 // Stop just before the object
  
  const intersects = raycaster.intersectObjects(scene.children, true)
  
  // If there are intersections before reaching the object, it's occluded
  return intersects.length > 0 && intersects[0].distance < distance - 0.1
}

/**
 * Distance-based Culling
 * Hides objects beyond a certain distance
 */
export const DistanceCulling = ({ 
  children, 
  maxDistance = 100, 
  fadeDistance = 10,
  updateFrequency = 30 
}) => {
  const groupRef = useRef()
  const { camera } = useThree()
  const frameCount = useRef(0)
  
  useFrame(() => {
    frameCount.current++
    
    if (frameCount.current % Math.floor(60 / updateFrequency) !== 0) return
    
    if (!camera || !groupRef.current) return
    
    const cameraPosition = camera.position
    
    groupRef.current.traverse((object) => {
      if (object === groupRef.current) return
      if (!object.isMesh && !object.isPoints && !object.isLine) return
      
      const distance = cameraPosition.distanceTo(object.position)
      
      if (distance > maxDistance) {
        object.visible = false
      } else {
        object.visible = true
        
        // Apply fade effect
        if (distance > maxDistance - fadeDistance) {
          const fadeRatio = 1 - (distance - (maxDistance - fadeDistance)) / fadeDistance
          
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach(mat => {
                mat.opacity = fadeRatio
                mat.transparent = true
              })
            } else {
              object.material.opacity = fadeRatio
              object.material.transparent = true
            }
          }
        } else {
          // Reset opacity
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach(mat => {
                mat.opacity = 1
                mat.transparent = false
              })
            } else {
              object.material.opacity = 1
              object.material.transparent = false
            }
          }
        }
      }
    })
  })
  
  return (
    <group ref={groupRef}>
      {children}
    </group>
  )
}

/**
 * Selective Culling Hook
 * Provides manual control over culling specific objects
 */
export const useSelectiveCulling = (objects = [], cullingRules = {}) => {
  const { camera } = useThree()
  const frameCount = useRef(0)
  
  const {
    maxDistance = 100,
    minDistance = 0.1,
    frustumCulling = true,
    distanceCulling = true,
    updateFrequency = 30
  } = cullingRules
  
  useFrame(() => {
    frameCount.current++
    
    if (frameCount.current % Math.floor(60 / updateFrequency) !== 0) return
    
    if (!camera) return
    
    const frustum = new THREE.Frustum()
    const cameraMatrix = new THREE.Matrix4()
    
    if (frustumCulling) {
      camera.updateMatrixWorld()
      cameraMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(cameraMatrix)
    }
    
    objects.forEach(object => {
      if (!object.current) return
      
      let visible = true
      const distance = camera.position.distanceTo(object.current.position)
      
      // Distance culling
      if (distanceCulling && (distance > maxDistance || distance < minDistance)) {
        visible = false
      }
      
      // Frustum culling
      if (frustumCulling && visible) {
        object.current.updateMatrixWorld()
        
        let boundingSphere
        if (object.current.geometry?.boundingSphere) {
          boundingSphere = object.current.geometry.boundingSphere.clone()
          boundingSphere.applyMatrix4(object.current.matrixWorld)
        } else {
          boundingSphere = new THREE.Sphere()
          object.current.getWorldPosition(boundingSphere.center)
          boundingSphere.radius = 1
        }
        
        visible = frustum.intersectsSphere(boundingSphere)
      }
      
      object.current.visible = visible
    })
  })
}

/**
 * Performance Monitor for Culling
 */
export const CullingPerformanceMonitor = ({ onUpdate }) => {
  const stats = useRef({
    totalObjects: 0,
    visibleObjects: 0,
    culledObjects: 0,
    frameTime: 0
  })
  
  const { scene } = useThree()
  
  useFrame((state, delta) => {
    const startTime = performance.now()
    
    let total = 0
    let visible = 0
    
    scene.traverse((object) => {
      if (object.isMesh || object.isPoints || object.isLine) {
        total++
        if (object.visible) visible++
      }
    })
    
    stats.current = {
      totalObjects: total,
      visibleObjects: visible,
      culledObjects: total - visible,
      frameTime: performance.now() - startTime
    }
    
    if (onUpdate) {
      onUpdate(stats.current)
    }
  })
  
  return null
}

export default FrustumCulling