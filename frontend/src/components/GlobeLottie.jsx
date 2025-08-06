// src/components/GlobeLottie.jsx
import React, { useEffect, useRef } from 'react';

export default function GlobeLottie({ width = '100%', height = 250 }) {
  // 1) create a ref with useRef, not a string ref
  const containerRef = useRef(null);

  useEffect(() => {
    // 2) only proceed if lottie is loaded and the ref is attached
    if (window.lottie && containerRef.current) {
      const animation = window.lottie.loadAnimation({
        container: containerRef.current,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'https://assets7.lottiefiles.com/packages/lf20_jcikwtux.json',
      });
      return () => animation.destroy();
    }
  }, []);

  return (
    <div
      // 3) attach the ref object, not a string
      ref={containerRef}
      style={{
        width,
        height,
        margin: '0 auto',
      }}
    />
  );
}
