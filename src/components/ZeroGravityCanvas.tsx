import React, { useRef, useEffect, useState } from 'react';
import { PhysicsEngine } from '../utils/physicsEngine';

interface ZeroGravityCanvasProps {
  currentColor: string;
  aiMode: boolean;
  clearCanvasTrigger: number;
  inputCoordsRef: React.MutableRefObject<{ x: number, y: number, isDrawing: boolean } | null>;
}

export const ZeroGravityCanvas: React.FC<ZeroGravityCanvasProps> = ({
  currentColor,
  aiMode,
  clearCanvasTrigger,
  inputCoordsRef
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef(new PhysicsEngine());
  const animationRef = useRef<number>(0);
  
  // Track previous coordinates to interpolate smooth lines between frames
  const lastCoordRef = useRef<{x: number, y: number} | null>(null);

  // Resize canvas handler
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial size
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Clear canvas trigger effect
  useEffect(() => {
    if (clearCanvasTrigger > 0) {
      engineRef.current.clear();
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx && canvasRef.current) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  }, [clearCanvasTrigger]);

  // Main drawing and physics render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const renderLoop = () => {
      // Handle external input (Mouse / Touch / Webcam) inline
      const currentInput = inputCoordsRef.current;
      if (currentInput && currentInput.isDrawing) {
        const { x, y } = currentInput;
        
        // Interpolate points if we have a last known coordinate to avoid dotted lines
        if (lastCoordRef.current) {
          const dx = x - lastCoordRef.current.x;
          const dy = y - lastCoordRef.current.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          // Add a point every ~3 pixels to create a smooth stroke
          const steps = Math.max(1, Math.min(50, Math.floor(distance / 3))); // Cap steps at 50 to prevent freezing
          
          for (let i = 0; i <= steps; i++) {
            const interpX = lastCoordRef.current.x + dx * (i / steps);
            const interpY = lastCoordRef.current.y + dy * (i / steps);
            engineRef.current.addPoint(interpX, interpY, currentColor, aiMode ? 4 : 2);
          }
        } else {
          engineRef.current.addPoint(x, y, currentColor, aiMode ? 4 : 2);
        }
        
        lastCoordRef.current = { x, y };
      } else {
        lastCoordRef.current = null; // Reset when not drawing
      }

      // Clear with slight opacity for motion blur effect
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(5, 5, 8, 0.4)'; // Matches --bg-color vaguely but lets trails show
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.globalCompositeOperation = 'lighter'; // Additive blending for neon glow

      // Update and draw all points
      engineRef.current.update(canvas.width, canvas.height, aiMode);
      
      const points = engineRef.current.points;
      
      // Draw points
      points.forEach(p => {
        // Dynamic opacity based on life
        const alpha = Math.max(0, p.life);
        const hexAlpha = Math.floor(alpha * 255).toString(16).padStart(2, '0');
        const colorWithAlpha = `${currentColor}${hexAlpha}`;
        
        ctx.beginPath();
        if (aiMode) {
          // AI Mode: larger dynamic core
          const radius = p.size * (1 + (1 - p.life) * 2);
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = colorWithAlpha;
          ctx.fill();

          // Outer halo without gradient for extreme performance boost
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 2.5, 0, Math.PI * 2);
          const haloAlpha = Math.floor(alpha * 60).toString(16).padStart(2, '0'); // ~25% relative opacity
          ctx.fillStyle = `${currentColor}${haloAlpha}`;
          ctx.fill();
        } else {
          // Normal mode
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = colorWithAlpha;
          ctx.fill();
        }
      });

      animationRef.current = requestAnimationFrame(renderLoop);
    };

    animationRef.current = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(animationRef.current);
  }, [currentColor, aiMode]);

  return (
    <canvas 
      ref={canvasRef} 
      className="main-canvas"
      style={{ filter: aiMode ? 'contrast(1.2)' : 'none' }}
    />
  );
};
