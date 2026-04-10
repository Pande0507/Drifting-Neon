import React from 'react';
import { Sparkles, Trash2, Video, MousePointer2 } from 'lucide-react';

interface FloatingToolbarProps {
  currentColor: string;
  setCurrentColor: (c: string) => void;
  aiMode: boolean;
  setAiMode: (b: boolean) => void;
  trackingMode: 'mouse' | 'webcam';
  setTrackingMode: (m: 'mouse' | 'webcam') => void;
  onClear: () => void;
}

const COLORS = [
  { id: 'cyan', hex: '#00f0ff' },
  { id: 'magenta', hex: '#ff003c' },
  { id: 'amber', hex: '#ffaa00' },
  { id: 'white', hex: '#ffffff' }
];

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  currentColor,
  setCurrentColor,
  aiMode,
  setAiMode,
  trackingMode,
  setTrackingMode,
  onClear
}) => {
  return (
    <div 
      className="glass animate-fade-in" 
      style={{
        position: 'absolute',
        bottom: '30px',
        left: '50%',
        transform: 'translateX(-50%)',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: '24px',
        zIndex: 100
      }}
    >
      {/* Tools Group */}
      <div style={{ display: 'flex', gap: '16px' }}>
        <button 
          onClick={() => setTrackingMode(trackingMode === 'mouse' ? 'webcam' : 'mouse')}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '8px',
            color: 'var(--text-main)', opacity: 0.8,
            transition: 'opacity 0.2s'
          }}
          title={`Switch to ${trackingMode === 'mouse' ? 'Webcam' : 'Mouse'} tracking`}
        >
          {trackingMode === 'mouse' ? <MousePointer2 size={22} /> : <Video size={22} />}
        </button>

        <div style={{ width: '1px', background: 'var(--panel-border)', height: '24px' }} />

        <button 
          onClick={onClear}
          style={{ 
            display: 'flex', alignItems: 'center', gap: '8px',
            color: 'var(--text-main)', opacity: 0.8
          }}
          title="Clear Canvas"
        >
          <Trash2 size={22} />
        </button>
      </div>

      <div style={{ width: '1px', background: 'var(--panel-border)', height: '24px' }} />

      {/* Color Picker Group */}
      <div style={{ display: 'flex', gap: '12px' }}>
        {COLORS.map(c => (
          <button
            key={c.id}
            onClick={() => setCurrentColor(c.hex)}
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              backgroundColor: c.hex,
              border: currentColor === c.hex ? '2px solid white' : '2px solid transparent',
              boxShadow: currentColor === c.hex ? `0 0 10px ${c.hex}` : 'none',
              transition: 'all 0.2s ease'
            }}
          />
        ))}
      </div>

      <div style={{ width: '1px', background: 'var(--panel-border)', height: '24px' }} />

      {/* AI Enhance Toggle */}
      <button
        onClick={() => setAiMode(!aiMode)}
        className={`glass ${aiMode ? 'ai-enhance-active' : ''}`}
        style={{
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: aiMode ? '#00f0ff' : 'var(--text-main)',
          fontWeight: 600,
          transition: 'all 0.3s ease'
        }}
      >
        <Sparkles size={20} className={aiMode ? 'pulse' : ''} />
        <span>AI Auto-Enhance</span>
      </button>
    </div>
  );
};
