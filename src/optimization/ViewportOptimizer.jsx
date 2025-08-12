import { useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * ViewportOptimizer - Advanced viewport-based rendering optimization
 * Implements frustum culling, LOD (Level of Detail), and distance-based optimization
 */
export const ViewportOptimizer = ({ children, position = [0, 0, 0], maxDistance = 100 }) => {
  const { camera } = useThree();
  const groupRef = useRef();
  
  // Memoized frustum for culling calculations
  const frustum = useMemo(() => new THREE.Frustum(), []);
  const cameraMatrix = useMemo(() => new THREE.Matrix4(), []);
  
  // Calculate if object is in viewport
  const isInViewport = useMemo(() => {
    if (!camera || !groupRef.current) return true;
    
    // Update camera matrix
    cameraMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(cameraMatrix);
    
    // Create bounding sphere for the object
    const sphere = new THREE.Sphere(new THREE.Vector3(...position), 10);
    
    // Check if sphere intersects with frustum
    return frustum.intersectsSphere(sphere);
  }, [camera, position, frustum, cameraMatrix]);
  
  // Calculate distance-based LOD
  const distanceToCamera = useMemo(() => {
    if (!camera) return 0;
    const cameraPos = camera.position;
    const objectPos = new THREE.Vector3(...position);
    return cameraPos.distanceTo(objectPos);
  }, [camera, position]);
  
  // Determine LOD level based on distance
  const lodLevel = useMemo(() => {
    if (distanceToCamera < 20) return 'high';
    if (distanceToCamera < 50) return 'medium';
    if (distanceToCamera < maxDistance) return 'low';
    return 'hidden';
  }, [distanceToCamera, maxDistance]);
  
  // Don't render if too far or outside viewport
  if (lodLevel === 'hidden' || !isInViewport) {
    return null;
  }
  
  return (
    <group ref={groupRef} position={position}>
      {children}
    </group>
  );
};

/**
 * SceneOptimizer - Optimizes entire scene rendering
 */
export const SceneOptimizer = ({ children, currentScene, scrollProgress }) => {
  // Only render scenes that are close to current scene
  const shouldRenderScene = useMemo(() => {
    const sceneProgress = scrollProgress * 5; // 0-5 for 6 scenes
    const currentSceneFloat = sceneProgress;
    
    // Render current scene and adjacent scenes for smooth transitions
    return Math.abs(currentScene - currentSceneFloat) <= 1.5;
  }, [currentScene, scrollProgress]);
  
  if (!shouldRenderScene) {
    return null;
  }
  
  return <>{children}</>;
};

/**
 * PerformanceGate - Conditional rendering based on performance
 */
export const PerformanceGate = ({ children, minFPS = 30, performanceLevel }) => {
  const shouldRender = useMemo(() => {
    if (performanceLevel === 'potato') return false;
    if (performanceLevel === 'low' && Math.random() > 0.7) return false;
    return true;
  }, [performanceLevel]);
  
  if (!shouldRender) {
    return null;
  }
  
  return <>{children}</>;
};

export default ViewportOptimizer;