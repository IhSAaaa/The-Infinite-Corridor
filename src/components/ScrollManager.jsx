import { useEffect, useRef } from 'react'

const ScrollManager = ({ onScroll }) => {
  const scrollProgressRef = useRef(0)
  const isScrollingRef = useRef(false)
  const scrollTimeoutRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      // Calculate scroll progress (0 to 1)
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
      let progress = Math.min(Math.max(scrollTop / scrollHeight, 0), 1)
      
      // Create seamless loop by modifying progress calculation near the end
      if (progress > 0.95) {
        // Slow down progress increase to give more time for transition
        const endProgress = (progress - 0.95) / 0.05
        progress = 0.95 + (endProgress * endProgress) * 0.05 // Ease out curve
      }
      
      // Only update if progress changed significantly
      if (Math.abs(progress - scrollProgressRef.current) > 0.001) {
        scrollProgressRef.current = progress
        onScroll(progress)
      }
      
      // Handle scroll state
      isScrollingRef.current = true
      
      // Hide scroll indicator after first scroll
      const scrollIndicator = document.getElementById('scroll-indicator')
      if (scrollIndicator && progress > 0.01) {
        scrollIndicator.style.opacity = '0'
      }
      
      // Clear existing timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      
      // Set timeout to detect scroll end
      scrollTimeoutRef.current = setTimeout(() => {
        isScrollingRef.current = false
      }, 150)
    }

    // Throttled scroll handler for better performance
    let ticking = false
    const throttledScrollHandler = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll()
          ticking = false
        })
        ticking = true
      }
    }

    // Add scroll event listener
    window.addEventListener('scroll', throttledScrollHandler, { passive: true })
    
    // Handle wheel events for smooth scrolling
    const handleWheel = (e) => {
      // Prevent default only if we want custom scroll behavior
      // e.preventDefault()
      
      // Optional: Custom smooth scrolling logic here
    }
    
    window.addEventListener('wheel', handleWheel, { passive: true })

    // Handle touch events for mobile
    let touchStartY = 0
    let touchEndY = 0
    
    const handleTouchStart = (e) => {
      touchStartY = e.changedTouches[0].screenY
    }
    
    const handleTouchEnd = (e) => {
      touchEndY = e.changedTouches[0].screenY
      handleSwipe()
    }
    
    const handleSwipe = () => {
      const swipeDistance = touchStartY - touchEndY
      const minSwipeDistance = 50
      
      if (Math.abs(swipeDistance) > minSwipeDistance) {
        // Optional: Custom swipe behavior
        // For now, let default scroll behavior handle it
      }
    }
    
    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchend', handleTouchEnd, { passive: true })

    // Keyboard navigation
    const handleKeyDown = (e) => {
      const currentProgress = scrollProgressRef.current
      let newProgress = currentProgress
      
      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
        case ' ': // Spacebar
          e.preventDefault()
          newProgress = Math.min(currentProgress + 0.1, 1)
          break
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault()
          newProgress = Math.max(currentProgress - 0.1, 0)
          break
        case 'Home':
          e.preventDefault()
          newProgress = 0
          break
        case 'End':
          e.preventDefault()
          newProgress = 1
          break
        default:
          return
      }
      
      // Smooth scroll to new position
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight
      const targetScrollTop = newProgress * scrollHeight
      
      window.scrollTo({
        top: targetScrollTop,
        behavior: 'smooth'
      })
    }
    
    window.addEventListener('keydown', handleKeyDown)

    // Initial call to set initial state
    handleScroll()

    // Cleanup
    return () => {
      window.removeEventListener('scroll', throttledScrollHandler)
      window.removeEventListener('wheel', handleWheel)
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('keydown', handleKeyDown)
      
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [onScroll])

  // This component doesn't render anything
  return null
}

export default ScrollManager