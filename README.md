# 🌌 Immersive 3D Portfolio Experience

A cutting-edge, scroll-driven 3D portfolio website built with React Three Fiber, featuring advanced visual effects, performance optimization, and cross-platform compatibility.

## ✨ Features

### 🎨 Visual Effects
- **Advanced Lighting System** - Dynamic lighting with shadows and atmospheric effects
- **Post-Processing Pipeline** - Bloom, depth of field, and color grading
- **Particle Systems** - Interactive quantum fields and atmospheric particles
- **Fractal Geometry** - Procedurally generated complex 3D structures
- **Dimensional Rifts** - Portal effects with distortion and energy fields
- **Interactive Elements** - Hover effects and responsive 3D interactions

### ⚡ Performance Optimization
- **InstancedMesh Rendering** - Efficient rendering for repeated objects
- **Level of Detail (LOD)** - Automatic quality adjustment based on distance
- **Frustum Culling** - Hide objects outside camera view
- **Memory Management** - Automatic cleanup of textures and geometries
- **Adaptive Quality** - Real-time performance adjustment
- **Browser Compatibility** - Fallbacks for older devices

### 📱 Cross-Platform Support
- **Responsive Design** - Optimized for desktop, tablet, and mobile
- **Touch Controls** - Smooth scrolling on touch devices
- **WebGL Fallbacks** - Graceful degradation for unsupported browsers
- **Performance Monitoring** - Real-time FPS and memory usage tracking

## 🛠️ Tech Stack

- **React 18** - UI Framework
- **React Three Fiber** - 3D rendering
- **@react-three/drei** - 3D utilities
- **@react-three/postprocessing** - Visual effects
- **React Spring** - Smooth animations
- **Vite** - Build tool
- **Three.js** - 3D engine

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ 
- pnpm (recommended) atau npm/yarn
- Modern browser dengan WebGL support

### Installation

```bash
# Clone atau download project
cd infinite-corridor

# Install dependencies
pnpm install

# Start development server
pnpm dev

# Open browser
# http://localhost:3000
```

### Build for Production

```bash
# Build optimized version
pnpm build

# Preview production build
pnpm preview
```

## 🎮 Controls

- **Scroll** - Navigate through scenes
- **Arrow Keys** - Alternative navigation
- **Space/Page Down** - Move forward
- **Page Up** - Move backward
- **Home** - Go to beginning
- **End** - Go to end

## 📱 Mobile Support

- Touch scroll navigation
- Adaptive quality settings
- Reduced particle count for performance
- Responsive UI elements

## ⚡ Performance

### Recommended Specs

**Desktop:**
- Modern GPU (GTX 1060+ / RX 580+)
- 8GB+ RAM
- Chrome/Firefox latest

**Mobile:**
- iPhone 12+ / Android flagship
- 4GB+ RAM
- Safari/Chrome mobile

### Performance Features

- Automatic quality adjustment
- FPS monitoring
- Memory usage tracking
- Performance warnings
- Fallback modes for low-end devices

## 🎨 Customization

### Scene Configuration

Edit scene components in `/src/components/scenes/`:

- `OpeningScene.jsx` - Entry corridor
- `CorridorTransformation.jsx` - Morphing effects
- `FractalExplosion.jsx` - Explosion sequence
- `EndingScene.jsx` - Final cube scene

### Visual Settings

Modify lighting and colors in `/src/components/Lighting.jsx`:

```javascript
// Example: Change scene colors
function getDirectionalColor(scene) {
  switch (scene) {
    case 0: return "#your-color" // Opening
    case 1: return "#your-color" // Transformation
    // ...
  }
}
```

### Performance Tuning

Adjust quality settings in `/src/components/PerformanceMonitor.jsx`:

```javascript
// Example: Custom quality settings
getRecommendedSettings: () => {
  return {
    pixelRatio: 1,        // Lower for better performance
    antialias: false,     // Disable for mobile
    shadows: false,       // Disable for low-end devices
    postprocessing: true  // Enable for high-end devices
  }
}
```

## 🐛 Troubleshooting

### Common Issues

**Low FPS / Performance Issues:**
- Check browser hardware acceleration
- Close other tabs/applications
- Try incognito/private mode
- Update graphics drivers

**WebGL Errors:**
- Ensure browser supports WebGL 2.0
- Check if hardware acceleration is enabled
- Try different browser

**Loading Issues:**
- Check network connection
- Clear browser cache
- Disable ad blockers

### Browser Compatibility

✅ **Supported:**
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

❌ **Not Supported:**
- Internet Explorer
- Very old mobile browsers
- Browsers without WebGL support

## 📊 Development

### Project Structure

```
src/
├── components/
│   ├── scenes/           # Individual scene components
│   ├── Experience.jsx    # Main 3D container
│   ├── Lighting.jsx      # Dynamic lighting system
│   ├── ScrollManager.jsx # Scroll handling
│   └── PerformanceMonitor.jsx # Performance tracking
├── App.jsx              # Main app component
├── main.jsx             # Entry point
└── index.css            # Global styles
```

### Development Commands

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Lint code
pnpm lint
```

### Adding New Scenes

1. Create new scene component in `/src/components/scenes/`
2. Import and add to `Experience.jsx`
3. Update scene text in `SceneText.jsx`
4. Adjust lighting in `Lighting.jsx`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) - Amazing 3D library
- [Three.js](https://threejs.org/) - 3D graphics engine
- [React Spring](https://react-spring.dev/) - Animation library
- [Vite](https://vitejs.dev/) - Fast build tool

---

**Made with ❤️ and lots of ☕**

For questions or support, please open an issue on GitHub.