import { useState, useCallback, useEffect, useRef } from 'react';
import './App.css';
import { WebcamTracker } from './components/WebcamTracker';
import { ZeroGravityCanvas } from './components/ZeroGravityCanvas';
import { FloatingToolbar } from './components/FloatingToolbar';

function App() {
  const [currentColor, setCurrentColor] = useState('#00f0ff');
  const [aiMode, setAiMode] = useState(false);
  const [trackingMode, setTrackingMode] = useState<'mouse' | 'webcam'>('mouse');
  const [clearTrigger, setClearTrigger] = useState(0);
  
  const inputCoordsRef = useRef<{x: number, y: number, isDrawing: boolean} | null>(null);

  // Helper for tracking mouse/touch inputs
  const handlePointerDown = (e: React.PointerEvent) => {
    if (trackingMode === 'mouse') {
      inputCoordsRef.current = { x: e.clientX, y: e.clientY, isDrawing: true };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (trackingMode === 'mouse' && inputCoordsRef.current?.isDrawing) {
      inputCoordsRef.current = { x: e.clientX, y: e.clientY, isDrawing: true };
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (trackingMode === 'mouse') {
      if (inputCoordsRef.current) inputCoordsRef.current.isDrawing = false;
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    }
  };

  const handleWebcamCoordinate = useCallback((x: number, y: number) => {
    if (trackingMode === 'webcam') {
      inputCoordsRef.current = { x, y, isDrawing: true };
      // To end a stroke with webcam, one would typically implement a pinch gesture or similar.
      // For simplicity in this base version, we assume continuous drawing when hand is detected.
    }
  }, [trackingMode]);

  // When switching modes, ensure we aren't stuck drawing
  useEffect(() => {
    if (inputCoordsRef.current) inputCoordsRef.current.isDrawing = false;
  }, [trackingMode]);

  return (
    <div 
      style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Background Effect */}
      <div className="ambient-glow" style={{ background: `radial-gradient(circle, ${currentColor}11 0%, rgba(5, 5, 8, 0) 70%)` }} />
      
      <ZeroGravityCanvas 
        currentColor={currentColor}
        aiMode={aiMode}
        clearCanvasTrigger={clearTrigger}
        inputCoordsRef={inputCoordsRef}
      />
      
      <WebcamTracker 
        isActive={trackingMode === 'webcam'}
        onCoordinateUpdate={handleWebcamCoordinate}
      />
      
      <FloatingToolbar 
        currentColor={currentColor}
        setCurrentColor={setCurrentColor}
        aiMode={aiMode}
        setAiMode={setAiMode}
        trackingMode={trackingMode}
        setTrackingMode={setTrackingMode}
        onClear={() => setClearTrigger(prev => prev + 1)}
      />
      
      {/* Instructions Overlay */}
      <div style={{ position: 'absolute', top: '24px', left: '24px', zIndex: 50, pointerEvents: 'none' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>Drifting Neon</h1>
        <p style={{ opacity: 0.6, fontSize: '14px', marginTop: '4px' }}>
          {trackingMode === 'mouse' ? 'Click and drag to draw' : 'Move your index finger to draw'}
        </p>
      </div>
    </div>
  );
}

export default App;
