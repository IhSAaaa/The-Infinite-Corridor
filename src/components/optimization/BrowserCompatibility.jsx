import React, { useEffect, useState } from 'react'
import * as THREE from 'three'

/**
 * Browser Compatibility Checker
 * Detects device capabilities and provides fallbacks
 */
const BrowserCompatibility = ({ children, onCompatibilityCheck }) => {
  const [compatibility, setCompatibility] = useState(null)
  const [showFallback, setShowFallback] = useState(false)
  
  useEffect(() => {
    const checkCompatibility = () => {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      
      if (!gl) {
        return {
          webgl: false,
          webgl2: false,
          compatible: false,
          reason: 'WebGL not supported'
        }
      }
      
      const renderer = new THREE.WebGLRenderer({ canvas, context: gl })
      const capabilities = renderer.capabilities
      
      const result = {
        webgl: true,
        webgl2: !!canvas.getContext('webgl2'),
        maxTextureSize: capabilities.maxTextureSize,
        maxVertexTextures: capabilities.maxVertexTextures,
        maxFragmentUniforms: capabilities.maxFragmentUniforms,
        maxVertexUniforms: capabilities.maxVertexUniforms,
        maxVaryings: capabilities.maxVaryings,
        maxVertexAttribs: capabilities.maxVertexAttribs,
        floatTextures: capabilities.isWebGL2 || gl.getExtension('OES_texture_float'),
        depthTextures: capabilities.isWebGL2 || gl.getExtension('WEBGL_depth_texture'),
        instancedArrays: capabilities.isWebGL2 || gl.getExtension('ANGLE_instanced_arrays'),
        vertexArrayObject: capabilities.isWebGL2 || gl.getExtension('OES_vertex_array_object'),
        devicePixelRatio: window.devicePixelRatio || 1,
        isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),
        isIOS: /iPad|iPhone|iPod/.test(navigator.userAgent),
        memory: navigator.deviceMemory || 'unknown',
        cores: navigator.hardwareConcurrency || 'unknown',
        compatible: true
      }
      
      // Check minimum requirements
      if (result.maxTextureSize < 1024) {
        result.compatible = false
        result.reason = 'Insufficient texture support'
      }
      
      if (result.isMobile && result.memory && result.memory < 2) {
        result.compatible = false
        result.reason = 'Insufficient device memory'
      }
      
      renderer.dispose()
      return result
    }
    
    const result = checkCompatibility()
    setCompatibility(result)
    
    if (!result.compatible) {
      setShowFallback(true)
    }
    
    if (onCompatibilityCheck) {
      onCompatibilityCheck(result)
    }
  }, [onCompatibilityCheck])
  
  if (showFallback) {
    return <CompatibilityFallback compatibility={compatibility} />
  }
  
  return children
}

/**
 * Fallback component for incompatible browsers
 */
const CompatibilityFallback = ({ compatibility }) => {
  const fallbackStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    color: 'white',
    fontFamily: 'Arial, sans-serif',
    textAlign: 'center',
    padding: '20px',
    zIndex: 10000
  }
  
  const titleStyle = {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    marginBottom: '20px',
    color: '#ff6b6b'
  }
  
  const messageStyle = {
    fontSize: '1.2rem',
    marginBottom: '30px',
    maxWidth: '600px',
    lineHeight: '1.6'
  }
  
  const detailsStyle = {
    background: 'rgba(0, 0, 0, 0.3)',
    padding: '20px',
    borderRadius: '10px',
    marginBottom: '30px',
    fontSize: '0.9rem',
    fontFamily: 'monospace'
  }
  
  const buttonStyle = {
    background: '#4ecdc4',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '6px',
    fontSize: '1rem',
    cursor: 'pointer',
    margin: '0 10px',
    textDecoration: 'none',
    display: 'inline-block'
  }
  
  return (
    <div style={fallbackStyle}>
      <h1 style={titleStyle}>Browser Not Supported</h1>
      
      <p style={messageStyle}>
        Your browser doesn't support the advanced 3D features required for this experience.
        {compatibility?.reason && ` Reason: ${compatibility.reason}.`}
      </p>
      
      <div style={detailsStyle}>
        <h3>System Information:</h3>
        <div>WebGL Support: {compatibility?.webgl ? '✓' : '✗'}</div>
        <div>WebGL 2 Support: {compatibility?.webgl2 ? '✓' : '✗'}</div>
        <div>Device Type: {compatibility?.isMobile ? 'Mobile' : 'Desktop'}</div>
        <div>Memory: {compatibility?.memory || 'Unknown'} GB</div>
        <div>CPU Cores: {compatibility?.cores || 'Unknown'}</div>
        <div>Max Texture Size: {compatibility?.maxTextureSize || 'Unknown'}</div>
      </div>
      
      <div>
        <h3 style={{ marginBottom: '15px' }}>Recommended Browsers:</h3>
        <a href="https://www.google.com/chrome/" style={buttonStyle} target="_blank" rel="noopener noreferrer">
          Chrome 90+
        </a>
        <a href="https://www.mozilla.org/firefox/" style={buttonStyle} target="_blank" rel="noopener noreferrer">
          Firefox 88+
        </a>
        <a href="https://www.microsoft.com/edge" style={buttonStyle} target="_blank" rel="noopener noreferrer">
          Edge 90+
        </a>
      </div>
      
      <p style={{ marginTop: '30px', fontSize: '0.9rem', opacity: 0.7 }}>
        For the best experience, please use a modern browser with hardware acceleration enabled.
      </p>
    </div>
  )
}

/**
 * Performance Adapter
 * Automatically adjusts settings based on device capabilities
 */
export const PerformanceAdapter = ({ compatibility, children }) => {
  const getAdaptedSettings = () => {
    if (!compatibility) return {}
    
    const settings = {
      pixelRatio: 1,
      shadowMapSize: 1024,
      antialias: true,
      postProcessing: true,
      particleCount: 1.0,
      textureQuality: 'high'
    }
    
    // Mobile optimizations
    if (compatibility.isMobile) {
      settings.pixelRatio = Math.min(window.devicePixelRatio, 1.5)
      settings.shadowMapSize = 512
      settings.antialias = false
      settings.postProcessing = false
      settings.particleCount = 0.3
      settings.textureQuality = 'medium'
    }
    
    // Low memory optimizations
    if (compatibility.memory && compatibility.memory < 4) {
      settings.shadowMapSize = Math.min(settings.shadowMapSize, 512)
      settings.particleCount *= 0.5
      settings.textureQuality = 'low'
    }
    
    // WebGL 1 fallbacks
    if (!compatibility.webgl2) {
      settings.postProcessing = false
      settings.particleCount *= 0.7
    }
    
    // Low-end GPU optimizations
    if (compatibility.maxTextureSize < 2048) {
      settings.shadowMapSize = 256
      settings.textureQuality = 'low'
      settings.particleCount *= 0.3
    }
    
    return settings
  }
  
  const adaptedSettings = getAdaptedSettings()
  
  return React.cloneElement(children, { adaptedSettings })
}

/**
 * Feature Detection Hook
 */
export const useFeatureDetection = () => {
  const [features, setFeatures] = useState(null)
  
  useEffect(() => {
    const detectFeatures = () => {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
      
      if (!gl) {
        return { supported: false }
      }
      
      const extensions = {
        floatTextures: !!gl.getExtension('OES_texture_float'),
        halfFloatTextures: !!gl.getExtension('OES_texture_half_float'),
        depthTextures: !!gl.getExtension('WEBGL_depth_texture'),
        instancedArrays: !!gl.getExtension('ANGLE_instanced_arrays'),
        vertexArrayObject: !!gl.getExtension('OES_vertex_array_object'),
        standardDerivatives: !!gl.getExtension('OES_standard_derivatives'),
        textureFilterAnisotropic: !!gl.getExtension('EXT_texture_filter_anisotropic'),
        colorBufferFloat: !!gl.getExtension('EXT_color_buffer_float'),
        sRGB: !!gl.getExtension('EXT_sRGB')
      }
      
      const limits = {
        maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
        maxCubeMapTextureSize: gl.getParameter(gl.MAX_CUBE_MAP_TEXTURE_SIZE),
        maxRenderbufferSize: gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),
        maxVertexAttribs: gl.getParameter(gl.MAX_VERTEX_ATTRIBS),
        maxVertexUniformVectors: gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS),
        maxFragmentUniformVectors: gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS),
        maxVaryingVectors: gl.getParameter(gl.MAX_VARYING_VECTORS)
      }
      
      return {
        supported: true,
        webgl2: !!canvas.getContext('webgl2'),
        extensions,
        limits,
        vendor: gl.getParameter(gl.VENDOR),
        renderer: gl.getParameter(gl.RENDERER)
      }
    }
    
    setFeatures(detectFeatures())
  }, [])
  
  return features
}

/**
 * Error Boundary for WebGL errors
 */
export class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('WebGL Error:', error, errorInfo)
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: '#1a1a2e',
          color: 'white',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          fontFamily: 'Arial, sans-serif',
          textAlign: 'center',
          padding: '20px'
        }}>
          <h1 style={{ color: '#ff6b6b', marginBottom: '20px' }}>3D Rendering Error</h1>
          <p style={{ marginBottom: '20px', maxWidth: '600px' }}>
            An error occurred while initializing the 3D experience. This might be due to 
            graphics driver issues or hardware limitations.
          </p>
          <button 
            onClick={() => window.location.reload()}
            style={{
              background: '#4ecdc4',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '6px',
              fontSize: '1rem',
              cursor: 'pointer'
            }}
          >
            Reload Page
          </button>
        </div>
      )
    }
    
    return this.props.children
  }
}

export default BrowserCompatibility