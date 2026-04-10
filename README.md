# Drifting Neon

An interactive, AI-enhanced web application that enables users to draw in mid-air using their webcam via hand-tracking or their mouse/touch inputs. The sketches enter a zero-gravity fluid physics simulation where your luminescent lines float, drift, and morph into mesmerizing shapes.

## Highlights
- **Zero-Gravity Physics**: Strokes slowly disperse like vibrant smoke or neon fluid.
- **AI Hand Tracking**: Real-time webcam integration trained to trace your index finger directly on the HTML5 Canvas via MediaPipe.
- **Auto-Enhance GPU Mode**: Toggle the AI mode to amplify the particle effects, sizes, and neon glow mapping algorithm.
- **High Performance Implementation**: Operates smoothly at 60 FPS utilizing decoupled React states and strict inference throttling.

## Getting Started

First, install the prerequisites if you haven't yet:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```

Navigate to `http://localhost:5173`. When prompted by your browser, ensure you **Allow Camera Access** if you'd like to use the AI webcam tracking feature. 

*Designed internally as an engaging responsive experiment.*
