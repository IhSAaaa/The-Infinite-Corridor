import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';

/**
 * Memory Manager - Handles memory optimization and cleanup
 */
export class MemoryManager {
  constructor() {
    this.disposables = new Set();
    this.textures = new Map();
    this.geometries = new Map();
    this.materials = new Map();
    this.memoryThreshold = 100 * 1024 * 1024; // 100MB threshold
  }
  
  // Register disposable objects
  register(object, type = 'general') {
    this.disposables.add({ object, type, timestamp: Date.now() });
  }
  
  // Dispose of objects by type or age
  cleanup(maxAge = 30000, types = ['geometry', 'material', 'texture']) {
    const now = Date.now();
    const toDispose = [];
    
    this.disposables.forEach(item => {
      const age = now - item.timestamp;
      if (age > maxAge && types.includes(item.type)) {
        toDispose.push(item);
      }
    });
    
    toDispose.forEach(item => {
      try {
        if (item.object && typeof item.object.dispose === 'function') {
          item.object.dispose();
        }
        this.disposables.delete(item);
      } catch (error) {
        console.warn('Error disposing object:', error);
      }
    });
    
    return toDispose.length;
  }
  
  // Force garbage collection hint
  forceGC() {
    if (window.gc) {
      window.gc();
    }
  }
  
  // Get memory usage estimate
  getMemoryUsage() {
    if (performance.memory) {
      return {
        used: performance.memory.usedJSHeapSize,
        total: performance.memory.totalJSHeapSize,
        limit: performance.memory.jsHeapSizeLimit
      };
    }
    return null;
  }
  
  // Check if memory cleanup is needed
  needsCleanup() {
    const memory = this.getMemoryUsage();
    if (memory) {
      return memory.used > this.memoryThreshold;
    }
    return this.disposables.size > 100;
  }
}

// Global memory manager instance
const globalMemoryManager = new MemoryManager();

/**
 * Hook for automatic memory management
 */
export const useMemoryManager = (performanceLevel = 'medium') => {
  const cleanupInterval = useRef();
  const lastCleanup = useRef(0);
  
  // Cleanup intervals based on performance level
  const getCleanupInterval = useCallback(() => {
    switch (performanceLevel) {
      case 'potato': return 5000;  // 5 seconds
      case 'low': return 10000;    // 10 seconds
      case 'medium': return 15000; // 15 seconds
      case 'high': return 30000;   // 30 seconds
      default: return 15000;
    }
  }, [performanceLevel]);
  
  // Register object for disposal
  const registerDisposable = useCallback((object, type = 'general') => {
    globalMemoryManager.register(object, type);
  }, []);
  
  // Manual cleanup trigger
  const triggerCleanup = useCallback(() => {
    const now = Date.now();
    if (now - lastCleanup.current > 1000) { // Prevent too frequent cleanups
      const disposed = globalMemoryManager.cleanup();
      lastCleanup.current = now;
      
      if (disposed > 10) {
        globalMemoryManager.forceGC();
      }
      
      return disposed;
    }
    return 0;
  }, []);
  
  // Setup automatic cleanup
  useEffect(() => {
    const interval = getCleanupInterval();
    
    cleanupInterval.current = setInterval(() => {
      if (globalMemoryManager.needsCleanup()) {
        triggerCleanup();
      }
    }, interval);
    
    return () => {
      if (cleanupInterval.current) {
        clearInterval(cleanupInterval.current);
      }
    };
  }, [getCleanupInterval, triggerCleanup]);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      triggerCleanup();
    };
  }, [triggerCleanup]);
  
  return {
    registerDisposable,
    triggerCleanup,
    memoryManager: globalMemoryManager
  };
};

/**
 * Optimized texture loader with caching
 */
export const useOptimizedTexture = (url, performanceLevel = 'medium') => {
  const { registerDisposable } = useMemoryManager(performanceLevel);
  
  const loadTexture = useCallback((textureUrl) => {
    // Check cache first
    if (globalMemoryManager.textures.has(textureUrl)) {
      return globalMemoryManager.textures.get(textureUrl);
    }
    
    const loader = new THREE.TextureLoader();
    const texture = loader.load(textureUrl);
    
    // Optimize texture based on performance level
    switch (performanceLevel) {
      case 'potato':
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        break;
      case 'low':
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        break;
      case 'medium':
      case 'high':
      default:
        // Use default settings
        break;
    }
    
    // Cache and register for disposal
    globalMemoryManager.textures.set(textureUrl, texture);
    registerDisposable(texture, 'texture');
    
    return texture;
  }, [performanceLevel, registerDisposable]);
  
  return loadTexture(url);
};

/**
 * Optimized geometry creation with pooling
 */
export const useOptimizedGeometry = (type, params, performanceLevel = 'medium') => {
  const { registerDisposable } = useMemoryManager(performanceLevel);
  
  const createGeometry = useCallback(() => {
    const key = `${type}_${JSON.stringify(params)}`;
    
    // Check cache first
    if (globalMemoryManager.geometries.has(key)) {
      return globalMemoryManager.geometries.get(key);
    }
    
    let geometry;
    
    // Adjust geometry complexity based on performance
    const adjustedParams = { ...params };
    
    if (performanceLevel === 'potato') {
      // Reduce complexity significantly
      if (adjustedParams.widthSegments) adjustedParams.widthSegments = Math.max(1, Math.floor(adjustedParams.widthSegments * 0.25));
      if (adjustedParams.heightSegments) adjustedParams.heightSegments = Math.max(1, Math.floor(adjustedParams.heightSegments * 0.25));
      if (adjustedParams.radialSegments) adjustedParams.radialSegments = Math.max(3, Math.floor(adjustedParams.radialSegments * 0.3));
    } else if (performanceLevel === 'low') {
      // Reduce complexity moderately
      if (adjustedParams.widthSegments) adjustedParams.widthSegments = Math.max(1, Math.floor(adjustedParams.widthSegments * 0.5));
      if (adjustedParams.heightSegments) adjustedParams.heightSegments = Math.max(1, Math.floor(adjustedParams.heightSegments * 0.5));
      if (adjustedParams.radialSegments) adjustedParams.radialSegments = Math.max(4, Math.floor(adjustedParams.radialSegments * 0.6));
    }
    
    // Create geometry based on type
    switch (type) {
      case 'sphere':
        geometry = new THREE.SphereGeometry(
          adjustedParams.radius || 1,
          adjustedParams.widthSegments || 8,
          adjustedParams.heightSegments || 6
        );
        break;
      case 'box':
        geometry = new THREE.BoxGeometry(
          adjustedParams.width || 1,
          adjustedParams.height || 1,
          adjustedParams.depth || 1,
          adjustedParams.widthSegments || 1,
          adjustedParams.heightSegments || 1,
          adjustedParams.depthSegments || 1
        );
        break;
      case 'plane':
        geometry = new THREE.PlaneGeometry(
          adjustedParams.width || 1,
          adjustedParams.height || 1,
          adjustedParams.widthSegments || 1,
          adjustedParams.heightSegments || 1
        );
        break;
      default:
        geometry = new THREE.BufferGeometry();
    }
    
    // Cache and register for disposal
    globalMemoryManager.geometries.set(key, geometry);
    registerDisposable(geometry, 'geometry');
    
    return geometry;
  }, [type, params, performanceLevel, registerDisposable]);
  
  return createGeometry();
};

export default {
  MemoryManager,
  useMemoryManager,
  useOptimizedTexture,
  useOptimizedGeometry
};