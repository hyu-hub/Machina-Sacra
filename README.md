# Machina Sacra — The Geometry of God in Motion

A fully offline, meditative, generative art experience — a digital cathedral of light, symmetry, and motion. The app renders evolving sacred geometric patterns with a cyber‑medieval aesthetic: deep black, luminous blue, and gold glow.

Tagline: “Machina Sacra — The Geometry of God in Motion.”

## Overview
- Runs entirely offline in your browser; no backend, no network.
- Built with HTML, CSS, and JavaScript using the Canvas API.
- Evolving mandalas, rosettes, spirals, rings, and radial symmetry.
- Subtle interaction via mouse movement (hue and rotation modulation).
- Optional ambient drone using the Web Audio API.
- “Bless the Pattern” freezes the current geometry and layers a new one.
- Screenshot capture for saving holy patterns.

## Quick Start
- Option 1: Double‑click `index.html` to open it in your browser.
- Option 2 (local server for best results):
  - Using Node.js: `node -e "require('http').createServer((req,res)=>{const fs=require('fs'),path=require('path');const root=process.cwd();let p=decodeURI(req.url.split('?')[0]);if(p==='/'||p==='')p='/index.html';const f=path.join(root,p);fs.stat(f,(e,s)=>{if(e||!s.isFile()){res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not Found');return;}fs.createReadStream(f).pipe(res);});}).listen(5501,()=>console.log('http://localhost:5501/'));"`
  - Then open `http://localhost:5501/`.

Note: Audio playback requires a user gesture; click the `Chant` button or press `T` to enable.

## Controls
- Mouse movement: subtly alters rotation speed and hue.
- Buttons:
  - `Bless the Pattern` — freeze current geometry and add a new evolving layer.
  - `Save Screenshot` — download a PNG of the current canvas.
  - `Chant: On/Off` — toggle faint ambient drone.
- Keyboard:
  - `Space` — Bless the pattern.
  - `C` — Cycle color palette.
  - `M` — Cycle geometry mode (Cathedral / Celestial / Mechanical).
  - `A` — Toggle Auto‑Blessing (periodic freeze + new layer).
  - `S` — Save screenshot.
  - `T` — Toggle ambient audio (Chant).

## Features
- Sacred geometry renderer combining:
  - Concentric rings with glow
  - Polygonal mandalas and rose‑window motifs
  - Radial spokes and rosettes
  - Spirals (divine mechanical motion)
- Dynamic palettes blending deep blues, golds, and optional themes (Celestial, Emerald, Ruby).
- Breathing/pulsing effect for organic motion.
- Multi‑layer composition with fade‑in transitions.
- Particle system of floating sacred symbols (dots, crosses, stars, diamonds).

## Tech Notes
- Canvas rendering with `requestAnimationFrame` for smooth animation.
- Responsive scaling with device pixel ratio awareness.
- No external libraries required; pure HTML/CSS/JS.
- Optional audio uses the Web Audio API; gently filtered and ramped to avoid harshness.

## Project Structure
```
index.html   # Entry point with canvas and HUD
style.css    # Cyber‑medieval aesthetic styling
script.js    # Canvas engine, geometry, interactions, audio, screenshot
```

## Contributing
Suggestions for new motifs (e.g., rose‑window tracery, gear meshes, sacred ratios) are welcome. Feel free to open issues or PRs with parameter sets, geometry modules, or palette ideas.

## Credits
Art and concept by Machina Sacra. Built as an offline, contemplative experience.