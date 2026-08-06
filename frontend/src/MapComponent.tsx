import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Define style options
const STYLES = {
  'Dark OSINT': 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  'Default': 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json'
};


export default function MapComponent() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const starCanvasRef = useRef<HTMLCanvasElement>(null);
  const [currentStyle, setCurrentStyle] = useState<keyof typeof STYLES>('Dark OSINT');
  const [backendStatus, setBackendStatus] = useState<'online' | 'offline' | 'checking'>('checking');

  // Space starfield background animation
  useEffect(() => {
    const canvas = starCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Generate twinkling stars
    const stars = Array.from({ length: 280 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.4 + 0.4,
      alpha: Math.random(),
      speed: Math.random() * 0.015 + 0.005,
      color: ['#ffffff', '#e0f2fe', '#bae6fd', '#ddd6fe', '#c084fc'][Math.floor(Math.random() * 5)]
    }));

    const drawSpace = () => {
      ctx.clearRect(0, 0, width, height);

      // Pure pitch-black space background
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);


      // Render stars
      stars.forEach(star => {
        star.alpha += star.speed;
        if (star.alpha > 1 || star.alpha < 0.15) {
          star.speed = -star.speed;
        }
        ctx.save();
        ctx.globalAlpha = Math.abs(star.alpha);
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        if (star.size > 1.2) {
          ctx.shadowBlur = 4;
          ctx.shadowColor = star.color;
        }
        ctx.restore();
      });

      animationId = requestAnimationFrame(drawSpace);
    };

    drawSpace();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ok') setBackendStatus('online');
        else setBackendStatus('offline');
      })
      .catch(() => setBackendStatus('offline'));
  }, []);


  useEffect(() => {
    if (!mapContainer.current) return;

    // Initialize map using current selected style
    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: STYLES[currentStyle] as any,
      center: [0, 0], // starting position [lng, lat]
      zoom: 1, // starting default zoom
      minZoom: 1, // minimum zoom limit set to default globe view
      maxZoom: 18
    });


    mapRef.current = map;

    let userInteracting = false;
    let animationFrameId: number;

    const rotateGlobe = () => {
      if (mapRef.current && !userInteracting) {
        const zoom = map.getZoom();
        // Rotate globe horizontally along longitude axis when zoomed out (< 5 zoom level)
        if (zoom < 5) {
          const center = map.getCenter();
          let newLng = center.lng + 0.04;
          if (newLng > 180) newLng -= 360;
          map.setCenter([newLng, center.lat]);
        }
      }
      animationFrameId = requestAnimationFrame(rotateGlobe);
    };


    // Pause rotation during user interaction
    map.on('mousedown', () => { userInteracting = true; });
    map.on('mouseup', () => { userInteracting = false; });
    map.on('dragstart', () => { userInteracting = true; });
    map.on('dragend', () => { userInteracting = false; });
    map.on('touchstart', () => { userInteracting = true; });
    map.on('touchend', () => { userInteracting = false; });

    // Apply the 3D globe projection initially and every time a style completes loading
    map.on('style.load', () => {
      map.setProjection({
        type: 'globe'
      });
      rotateGlobe();
    });

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      map.remove();
    };
  }, []);


  // Update map style dynamically
  const selectStyle = (styleName: keyof typeof STYLES) => {
    setCurrentStyle(styleName);
    if (mapRef.current) {
      mapRef.current.setStyle(STYLES[styleName] as any);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', background: '#000000' }}>
      {/* Animated Deep Space Canvas with Stars */}

      <canvas 
        ref={starCanvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0
        }}
      />

      {/* MapLibre 3D Globe Container */}
      <div 
        ref={mapContainer} 
        style={{ width: '100%', height: '100%', position: 'relative', zIndex: 1, background: 'transparent' }} 
      />


      {/* Floating Modern Selector in top-right corner */}
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        padding: '10px',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        zIndex: 10,
        fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{ 
          fontSize: '11px', 
          fontWeight: 600, 
          color: 'rgba(255, 255, 255, 0.5)', 
          textTransform: 'uppercase',
          letterSpacing: '0.7px',
          marginBottom: '6px',
          paddingLeft: '4px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>Map Style</span>
          <span style={{
            fontSize: '10px',
            padding: '2px 6px',
            borderRadius: '10px',
            background: backendStatus === 'online' ? 'rgba(34, 197, 94, 0.2)' : backendStatus === 'offline' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(234, 179, 8, 0.2)',
            color: backendStatus === 'online' ? '#4ade80' : backendStatus === 'offline' ? '#f87171' : '#facc15',
            border: `1px solid ${backendStatus === 'online' ? 'rgba(34, 197, 94, 0.4)' : backendStatus === 'offline' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(234, 179, 8, 0.4)'}`
          }}>
            API: {backendStatus}
          </span>
        </div>

        
        {(Object.keys(STYLES) as Array<keyof typeof STYLES>).map((styleName) => (
          <button
            key={styleName}
            onClick={() => selectStyle(styleName)}
            style={{
              background: currentStyle === styleName ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
              color: currentStyle === styleName ? '#60a5fa' : 'rgba(255, 255, 255, 0.85)',
              border: currentStyle === styleName ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid transparent',
              borderRadius: '6px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.15s ease',
              outline: 'none'
            }}
            onMouseEnter={(e) => {
              if (currentStyle !== styleName) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
              }
            }}
            onMouseLeave={(e) => {
              if (currentStyle !== styleName) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            {styleName}
          </button>
        ))}
      </div>
    </div>
  );
}
