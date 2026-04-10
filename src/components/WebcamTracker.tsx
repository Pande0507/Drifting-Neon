import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface WebcamTrackerProps {
  onCoordinateUpdate: (x: number, y: number) => void;
  isActive: boolean;
}

export const WebcamTracker: React.FC<WebcamTrackerProps> = ({ onCoordinateUpdate, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);
  const [isLoaded, setIsLoaded] = useState(false);
  
  useEffect(() => {
    let active = true;

    const initMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.34/wasm"
        );
        const handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        
        if (active) {
          landmarkerRef.current = handLandmarker;
          setIsLoaded(true);
        }
      } catch (err) {
        console.error("Failed to load MediaPipe model", err);
      }
    };
    
    initMediaPipe();
    
    return () => {
      active = false;
      if (landmarkerRef.current) {
        landmarkerRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!isActive || !isLoaded || !videoRef.current) return;

    let stream: MediaStream | null = null;
    let video = videoRef.current;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" } 
        });
        video.srcObject = stream;
        video.play();
      } catch (err) {
        console.error("Camera access denied or unavailable", err);
      }
    };

    startCamera();

    let lastVideoTime = -1;

    const predictLoop = async () => {
      if (video.currentTime > 0 && video.currentTime !== lastVideoTime && landmarkerRef.current) {
        lastVideoTime = video.currentTime;
        const results = landmarkerRef.current.detectForVideo(video, performance.now());
        if (results.landmarks && results.landmarks.length > 0) {
          // Index finger tip is landmark 8
          const indexFingerTip = results.landmarks[0][8];
          
          // MediaPipe coords are normalized 0..1. The image is mirrored.
          // Map to window coordinates. Mirroring across X.
          const x = (1 - indexFingerTip.x) * window.innerWidth;
          const y = indexFingerTip.y * window.innerHeight;
          
          onCoordinateUpdate(x, y);
        }
      }
      
      if (isActive) {
        requestRef.current = requestAnimationFrame(predictLoop);
      }
    };

    video.addEventListener('loadeddata', predictLoop);

    return () => {
      video.removeEventListener('loadeddata', predictLoop);
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isActive, isLoaded, onCoordinateUpdate]);

  if (!isActive) return null;

  return (
    <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 10, opacity: 0.5, borderRadius: 12, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: '160px',
          height: '120px',
          objectFit: 'cover',
          transform: 'scaleX(-1)' // Mirror video explicitly for user view
        }}
      />
      {!isLoaded && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', color: 'white', fontSize: 12 }}>Loading AI...</div>}
    </div>
  );
};
