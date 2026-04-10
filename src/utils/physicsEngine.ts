export interface Point {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export class PhysicsEngine {
  points: Point[] = [];
  
  constructor() {
    this.points = [];
  }
  
  addPoint(x: number, y: number, color: string, baseSize = 2) {
    // Add jitter to velocity for drift effect
    const vx = (Math.random() - 0.5) * 0.5;
    const vy = (Math.random() - 0.5) * 0.5 - 0.2; // Slight upward drift like smoke/water
    
    this.points.push({
      x,
      y,
      vx,
      vy,
      life: 1.0, 
      color,
      size: baseSize + Math.random() * 2
    });

    if (this.points.length > 2000) {
      this.points.shift();
    }
  }
  
  update(width: number, height: number, aiMode: boolean) {
    for (let i = this.points.length - 1; i >= 0; i--) {
      const p = this.points[i];
      
      // Update position based on velocity
      p.x += p.vx;
      p.y += p.vy;
      
      if (aiMode) {
        // More erratic, dynamic movement in AI mode
        p.vx += (Math.random() - 0.5) * 0.1;
        p.vy += (Math.random() - 0.5) * 0.1;
        p.life -= 0.002; // Fade out slightly slower in AI mode to form trails
      } else {
        // Standard fade
        p.life -= 0.005;
      }
      
      // Add slight drag
      p.vx *= 0.99;
      p.vy *= 0.98;

      if (p.life <= 0 || p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
        this.points.splice(i, 1);
      }
    }
  }
  
  clear() {
    this.points = [];
  }
}
