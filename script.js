/*
  Machina Sacra — The Geometry of God in Motion
  Offline generative art using Canvas. No external libraries.

  Features
  - Evolving sacred geometry: mandalas, spirals, radial polygons
  - Soft glow, deep black background with faint gradients
  - Subtle mouse interaction modulating rotation and hue
  - "Bless the Pattern" freezes current geometry, adds a new evolving layer
  - Optional ambient drone using Web Audio API
  - Save screenshot button
  - Responsive full-screen canvas
*/

(function () {
  const canvas = document.getElementById('sacra');
  const ctx = canvas.getContext('2d', { alpha: false });

  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  const state = {
    t0: performance.now(),
    time: 0,
    center: { x: 0, y: 0 },
    mouse: { x: 0, y: 0, dist: 0 },
    dynamic: null,
    frozen: [],
    fadeAlpha: 1,
    bgSeed: Math.random() * 1000,
    hueBase: 220, // deep blue
    hueGold: 45, // gold
    audio: { enabled: false, ctx: null, gain: null, filter: null, oscillators: [] },
    // Enhanced features
    particles: [],
    currentPalette: 0,
    paletteTransition: 0,
    breathingPhase: 0,
    geometryMode: 0, // 0: Cathedral, 1: Celestial, 2: Mechanical
    modeTransition: 0,
    autoBlessing: false,
    lastBlessingTime: 0,
    screenDistortion: 0,
  };

  // Color palettes
  const PALETTES = [
    { // Sacred Gold
      name: "Sacred",
      bg: [5, 5, 15],
      primary: [255, 215, 0],    // gold
      secondary: [30, 60, 120],  // deep blue
      accent: [180, 140, 70]     // bronze
    },
    { // Celestial Silver
      name: "Celestial", 
      bg: [8, 5, 20],
      primary: [220, 220, 255],  // silver-white
      secondary: [60, 40, 120],  // deep purple
      accent: [140, 180, 255]    // light blue
    },
    { // Emerald Mystique
      name: "Emerald",
      bg: [5, 15, 10],
      primary: [50, 255, 150],   // emerald
      secondary: [20, 80, 60],   // dark green
      accent: [120, 200, 100]    // light green
    },
    { // Ruby Divine
      name: "Ruby",
      bg: [20, 5, 5],
      primary: [255, 50, 100],   // ruby red
      secondary: [80, 20, 40],   // dark red
      accent: [255, 120, 80]     // coral
    }
  ];

  // Utilities
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const map = (v, a1, b1, a2, b2) => a2 + (b2 - a2) * ((v - a1) / (b1 - a1));
  const rand = (min, max) => min + Math.random() * (max - min);
  const hsla = (h, s, l, a = 1) => `hsla(${h}, ${s}%, ${l}%, ${a})`;

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function lerpColor(c1, c2, t) {
    return [
      lerp(c1[0], c2[0], t),
      lerp(c1[1], c2[1], t),
      lerp(c1[2], c2[2], t)
    ];
  }

  function getCurrentPalette() {
    const p1 = PALETTES[state.currentPalette];
    const p2 = PALETTES[(state.currentPalette + 1) % PALETTES.length];
    const t = easeInOut(state.paletteTransition);
    
    return {
      bg: lerpColor(p1.bg, p2.bg, t),
      primary: lerpColor(p1.primary, p2.primary, t),
      secondary: lerpColor(p1.secondary, p2.secondary, t),
      accent: lerpColor(p1.accent, p2.accent, t)
    };
  }

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * DPR);
    canvas.height = Math.floor(h * DPR);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    state.center.x = w / 2;
    state.center.y = h / 2;
  }

  // Background: faint radial gradient and vignette drawn on canvas for richer blacks
  function generateGeometry(palette) {
    const mode = Math.floor(state.geometryMode + state.modeTransition);
    const t = state.modeTransition % 1;
    
    switch(mode % 3) {
      case 0: // Cathedral mode
        drawCathedralGeometry(palette, t);
        break;
      case 1: // Celestial mode
        drawCelestialGeometry(palette, t);
        break;
      case 2: // Mechanical mode
        drawMechanicalGeometry(palette, t);
        break;
    }
  }

  function drawCathedralGeometry(palette, t) {
    const r = 100;
    // Gothic arches and rose windows
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * TAU;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      
      ctx.strokeStyle = `rgba(${palette.primary[0]}, ${palette.primary[1]}, ${palette.primary[2]}, 0.7)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 20, 0, TAU);
      ctx.stroke();
    }
  }

  function drawCelestialGeometry(palette, t) {
    const r = 80;
    // Stellar patterns
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * TAU;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      
      ctx.strokeStyle = `rgba(${palette.accent[0]}, ${palette.accent[1]}, ${palette.accent[2]}, 0.8)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }

  function drawMechanicalGeometry(palette, t) {
    const r = 60;
    // Gear-like patterns
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * TAU;
      const innerR = i % 2 === 0 ? r * 0.8 : r;
      const x = Math.cos(angle) * innerR;
      const y = Math.sin(angle) * innerR;
      
      if (i === 0) {
        ctx.beginPath();
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.closePath();
    ctx.strokeStyle = `rgba(${palette.secondary[0]}, ${palette.secondary[1]}, ${palette.secondary[2]}, 0.9)`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawBackground(time) {
    const { x: cx, y: cy } = state.center;
    const w = canvas.width / DPR;
    const h = canvas.height / DPR;
    const palette = getCurrentPalette();

    // Dynamic background based on current palette
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h));
    const pulse = 0.04 * Math.sin(time * 0.2 + state.bgSeed);
    const bgColor = palette.bg;
    g.addColorStop(0, `rgba(${bgColor[0]}, ${bgColor[1]}, ${bgColor[2]}, ${0.35 + pulse})`);
    g.addColorStop(0.5, 'rgba(0,0,0,0.1)');
    g.addColorStop(1, 'rgba(0,0,0,0.9)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Vignette
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 0, w, 40);
    ctx.fillRect(0, h - 40, w, 40);
    ctx.fillRect(0, 0, 40, h);
    ctx.fillRect(w - 40, 0, 40, h);
  }

  // Particle system
  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.life = 1.0;
      this.decay = 0.002 + Math.random() * 0.003;
      this.size = 1 + Math.random() * 3;
      this.symbol = Math.floor(Math.random() * 4); // 0: dot, 1: cross, 2: star, 3: diamond
      this.rotation = Math.random() * TAU;
      this.rotSpeed = (Math.random() - 0.5) * 0.02;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life -= this.decay;
      this.rotation += this.rotSpeed;
      this.vx *= 0.999;
      this.vy *= 0.999;
    }

    draw(palette) {
      if (this.life <= 0) return;
      
      const alpha = this.life * 0.6;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = alpha;
      
      const color = `rgba(${palette.primary[0]}, ${palette.primary[1]}, ${palette.primary[2]}, ${alpha})`;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      
      switch(this.symbol) {
        case 0: // dot
          ctx.beginPath();
          ctx.arc(0, 0, this.size, 0, TAU);
          ctx.fill();
          break;
        case 1: // cross
          ctx.beginPath();
          ctx.moveTo(-this.size, 0);
          ctx.lineTo(this.size, 0);
          ctx.moveTo(0, -this.size);
          ctx.lineTo(0, this.size);
          ctx.stroke();
          break;
        case 2: // star
          this.drawStar(0, 0, this.size, 5);
          ctx.stroke();
          break;
        case 3: // diamond
          ctx.beginPath();
          ctx.moveTo(0, -this.size);
          ctx.lineTo(this.size, 0);
          ctx.lineTo(0, this.size);
          ctx.lineTo(-this.size, 0);
          ctx.closePath();
          ctx.stroke();
          break;
      }
      ctx.restore();
    }

    drawStar(x, y, radius, points) {
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const angle = (i / (points * 2)) * TAU;
        const r = i % 2 === 0 ? radius : radius * 0.5;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
  }

  function updateParticles() {
    // Add new particles occasionally
    if (Math.random() < 0.1) {
      const angle = Math.random() * TAU;
      const distance = 100 + Math.random() * 200;
      const x = state.center.x + Math.cos(angle) * distance;
      const y = state.center.y + Math.sin(angle) * distance;
      state.particles.push(new Particle(x, y));
    }

    // Update and remove dead particles
    state.particles = state.particles.filter(p => {
      p.update();
      return p.life > 0;
    });

    // Limit particle count
    if (state.particles.length > 50) {
      state.particles = state.particles.slice(-50);
    }
  }

  // Geometry helpers
  function polygonPath(cx, cy, r, sides, rot = 0) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rot + (i / sides) * TAU;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function ring(cx, cy, r, w, color, glow = 8) {
    ctx.save();
    ctx.lineWidth = w;
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  function radialSegments(cx, cy, r, count, color, rot = 0, glow = 10) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < count; i++) {
      const a = rot + (i / count) * TAU;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function spiral(cx, cy, baseR, turns, color, rot = 0, glow = 10) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    const pts = Math.max(400, Math.floor(turns * 280));
    for (let i = 0; i <= pts; i++) {
      const t = i / pts;
      const a = rot + t * turns * TAU;
      const r = baseR * (0.12 + 0.88 * t);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function rosette(cx, cy, r, petals, color, rot = 0, glow = 8) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < petals; i++) {
      const a = rot + (i / petals) * TAU;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.35, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  class Layer {
    constructor(seed = Math.random() * 1000) {
      this.seed = seed;
      this.symmetry = [6, 8, 12][Math.floor(rand(0, 3))];
      this.baseR = Math.min(canvas.width / DPR, canvas.height / DPR) * rand(0.25, 0.38);
      this.rotation = rand(0.02, 0.06); // slow rotation
      this.hueShift = rand(-12, 28); // adjust blues towards golds subtly
      this.goldness = rand(0.38, 0.7);
      this.angleOffset = rand(0, TAU);
      this.frozenAngle = null; // when frozen, we set this
    }

    palette(t, mouseHueOffset) {
      const baseBlue = state.hueBase + this.hueShift + mouseHueOffset * 22;
      const gold = state.hueGold + mouseHueOffset * 10;
      const blueGlow = hsla(baseBlue, 60, 50, 0.6);
      const deepBlue = hsla(baseBlue, 50, 35, 0.9);
      const goldGlow = hsla(gold, 70, 60, 0.7);
      const goldLine = hsla(gold, 80, 50, 0.9);
      return { blueGlow, deepBlue, goldGlow, goldLine };
    }

    draw(t, mouse) {
      const { x: cx, y: cy } = state.center;
      const angle = this.frozenAngle != null ? this.frozenAngle : this.angleOffset + t * this.rotation + mouse.dist * 0.4;
      const mouseHueOffset = clamp(mouse.dist, 0, 1);
      const p = this.palette(t, mouseHueOffset);
      const r = this.baseR;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Concentric rings
      ring(cx, cy, r * 0.35, 1.3, p.deepBlue, 14);
      ring(cx, cy, r * 0.6, 1.6, p.blueGlow, 18);
      ring(cx, cy, r * 0.85, 1.1, p.goldGlow, 16);

      // Mandala polygon layers
      ctx.save();
      polygonPath(cx, cy, r * 0.72, this.symmetry, angle);
      ctx.strokeStyle = p.deepBlue;
      ctx.shadowColor = p.blueGlow;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      polygonPath(cx, cy, r * 0.48, this.symmetry * 2, -angle * 0.9);
      ctx.strokeStyle = p.goldLine;
      ctx.shadowColor = p.goldGlow;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      // Rosette and radial spokes
      rosette(cx, cy, r * 0.52, this.symmetry, p.goldGlow, angle * 0.6, 10);
      radialSegments(cx, cy, r * 0.9, this.symmetry * 2, p.blueGlow, angle * 0.4, 10);

      // Spiral overlay (divine mechanics)
      spiral(cx, cy, r * 0.2, 3.25, p.goldGlow, angle * 0.3, 8);

      ctx.restore();
    }
  }

  function newDynamicLayer() {
    state.dynamic = new Layer();
    state.fadeAlpha = 0; // fade-in for new layer
  }

  function bless() {
    if (!state.dynamic) return;
    // Freeze the current dynamic layer at this instant
    const frozen = new Layer(state.dynamic.seed);
    Object.assign(frozen, state.dynamic);
    frozen.frozenAngle = state.dynamic.angleOffset + state.time * state.dynamic.rotation + state.mouse.dist * 0.4;
    state.frozen.push(frozen);
    newDynamicLayer();
  }

  function renderLayer(layer) {
    const { rotation, scale, alpha } = layer;
    const palette = getCurrentPalette();
    
    // Breathing effect
    const breathScale = 1 + Math.sin(state.breathingPhase) * 0.05;
    
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(state.center.x, state.center.y);
    ctx.rotate(rotation);
    ctx.scale(scale * breathScale, scale * breathScale);
    
    // Generate sacred geometry based on current mode
    generateGeometry(palette);
    
    ctx.restore();
  }

  function drawAll(time) {
    state.time = time;
    state.breathingPhase += 0.02;
    drawBackground(time);

    // Update particles
    updateParticles();
    const palette = getCurrentPalette();

    // Draw particles
    state.particles.forEach(p => p.draw(palette));

    // Draw frozen layers
    for (let i = 0; i < state.frozen.length; i++) {
      const f = state.frozen[i];
      ctx.save();
      ctx.globalAlpha = 0.85 - i * 0.06; // faintly dim deeper layers
      f.draw(time, state.mouse);
      ctx.restore();
    }

    // Draw dynamic layer with fade-in
    if (state.dynamic) {
      state.fadeAlpha = clamp(state.fadeAlpha + 0.01, 0, 1);
      ctx.save();
      ctx.globalAlpha = state.fadeAlpha;
      state.dynamic.draw(time, state.mouse);
      ctx.restore();
    }
  }

  // Mouse interaction: subtle modulation
  function onPointerMove(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    state.mouse.x = x;
    state.mouse.y = y;
    const dx = x - state.center.x;
    const dy = y - state.center.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const maxR = Math.min(rect.width, rect.height) / 2;
    state.mouse.dist = clamp(d / maxR, 0, 1);
  }

  // Audio: faint ambient drone
  function toggleChant() {
    if (!state.audio.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.audio.ctx = new AudioCtx();
      const ctxA = state.audio.ctx;
      const gain = ctxA.createGain();
      gain.gain.value = 0.0;
      const filter = ctxA.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 650;
      filter.Q.value = 0.4;
      gain.connect(filter);
      filter.connect(ctxA.destination);
      state.audio.gain = gain;
      state.audio.filter = filter;
    }

    const button = document.getElementById('chant');
    if (!state.audio.enabled) {
      // Start oscillators
      const freqs = [110, 165, 220, 330]; // soft A-based chord
      state.audio.oscillators = freqs.map((f, i) => {
        const osc = state.audio.ctx.createOscillator();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        const g = state.audio.ctx.createGain();
        g.gain.value = 0.0;
        osc.connect(g);
        g.connect(state.audio.gain);
        osc.start();
        // soft ramp in
        g.gain.linearRampToValueAtTime(0.02, state.audio.ctx.currentTime + 2.0);
        return osc;
      });
      // master gain ramp
      state.audio.gain.gain.cancelScheduledValues(state.audio.ctx.currentTime);
      state.audio.gain.gain.linearRampToValueAtTime(0.25, state.audio.ctx.currentTime + 2.0);
      state.audio.enabled = true;
      button.textContent = 'Chant: On';
    } else {
      // ramp down and stop
      state.audio.gain.gain.cancelScheduledValues(state.audio.ctx.currentTime);
      state.audio.gain.gain.linearRampToValueAtTime(0.0, state.audio.ctx.currentTime + 1.2);
      setTimeout(() => {
        state.audio.oscillators.forEach(o => {
          try { o.stop(); } catch (_) {}
        });
        state.audio.oscillators = [];
      }, 1300);
      state.audio.enabled = false;
      button.textContent = 'Chant: Off';
    }
  }

  // Save screenshot
  function saveScreenshot() {
    try {
      const data = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      const ts = new Date().toISOString().replace(/[:.]/g, '-');
      a.href = data;
      a.download = `Machina-Sacra-${ts}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {
      console.error('Failed to save screenshot:', e);
    }
  }

  function loop(now) {
    const t = (now - state.t0) * 0.001;
    
    // Update palette transition
    state.paletteTransition += 0.003;
    if (state.paletteTransition >= 1) {
      state.paletteTransition = 0;
      state.currentPalette = (state.currentPalette + 1) % PALETTES.length;
    }
    
    // Update geometry mode transition
    state.modeTransition += 0.001;
    if (state.modeTransition >= 1) {
      state.modeTransition = 0;
      state.geometryMode = (state.geometryMode + 1) % 3;
    }
    
    // Auto-blessing feature
    if (state.autoBlessing && t - state.lastBlessingTime > 30) {
      bless();
      state.lastBlessingTime = t;
    }
    
    // Screen distortion effect
    state.screenDistortion = Math.sin(t * 0.5) * 0.002;
    
    drawAll(t);
    requestAnimationFrame(loop);
  }

  function updateUI() {
    const paletteInfo = document.getElementById('palette-info');
    const modeInfo = document.getElementById('mode-info');
    const autoInfo = document.getElementById('auto-info');
    
    if (paletteInfo) {
      paletteInfo.textContent = `${PALETTES[state.currentPalette].name} Palette`;
    }
    
    if (modeInfo) {
      const modes = ['Cathedral', 'Celestial', 'Mechanical'];
      modeInfo.textContent = `${modes[state.geometryMode % 3]} Mode`;
    }
    
    if (autoInfo) {
      autoInfo.textContent = `Auto-Blessing: ${state.autoBlessing ? 'On' : 'Off'}`;
    }
  }

  // Setup
  function init() {
    resize();
    newDynamicLayer();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove);
    
    // Keyboard controls
    window.addEventListener('keydown', (e) => {
        switch(e.key.toLowerCase()) {
            case ' ': // Space - Bless pattern
                e.preventDefault();
                bless();
                break;
            case 'c': // C - Change palette
                 state.currentPalette = (state.currentPalette + 1) % PALETTES.length;
                 state.paletteTransition = 0;
                 updateUI();
                 break;
             case 'm': // M - Change geometry mode
                 state.geometryMode = (state.geometryMode + 1) % 3;
                 state.modeTransition = 0;
                 updateUI();
                 break;
             case 'a': // A - Toggle auto-blessing
                 state.autoBlessing = !state.autoBlessing;
                 state.lastBlessingTime = state.time;
                 updateUI();
                 break;
            case 's': // S - Save screenshot
                saveScreenshot();
                break;
            case 't': // T - Toggle audio
                toggleChant();
                break;
        }
    });
    
    document.getElementById('bless').addEventListener('click', bless);
    document.getElementById('save').addEventListener('click', saveScreenshot);
    document.getElementById('chant').addEventListener('click', toggleChant);
    requestAnimationFrame(loop);
  }

  init();
})();