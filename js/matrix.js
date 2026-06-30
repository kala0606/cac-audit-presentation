/* ============================================================
   MATRIX TRANSITION — digital-rain wipe between slides.
   Adapted from the user's matrix.js (global p5 katakana rain)
   into an instance-mode overlay, recoloured for the light deck:
   dark glyphs raining on cream with saffron heads.
   Exposed as window.matrixTransition.play(); app.js fires it on
   every slide change. Paused (noLoop) except during a wipe.
   ============================================================ */
(function () {
  if (typeof p5 === 'undefined') return;

  const SYM = 16;                                   // glyph cell size
  const randGlyph = () => String.fromCharCode(0x30A0 + Math.floor(Math.random() * 96));

  const overlay = document.createElement('div');
  overlay.id = 'matrix-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  (document.body || document.documentElement).appendChild(overlay);

  let streams = [], H = 0;

  function buildStreams(W, h) {
    H = h;
    const cols = Math.ceil(W / SYM);
    streams = [];
    for (let i = 0; i < cols; i++) streams.push(newStream(i * SYM + SYM / 2, h));
  }
  function newStream(x, h) {
    const len = 10 + Math.floor(Math.random() * 40);
    const glyphs = [];
    for (let i = 0; i < len; i++) glyphs.push(randGlyph());
    return { x, len, glyphs, y: Math.random() * -h, speed: 0.3 + Math.random() * 1.0, tick: Math.random() };
  }
  function updateStream(s) {
    s.tick += s.speed;
    if (s.tick >= 1) {
      s.tick -= 1;
      s.y += SYM;
      s.glyphs.unshift(randGlyph());
      s.glyphs.pop();
    }
    if (Math.random() < 0.06) s.glyphs[Math.floor(Math.random() * s.len)] = randGlyph();
    if (s.y - s.len * SYM > H + SYM) {
      s.y = -Math.random() * H * 0.4 - SYM;
      s.speed = 0.3 + Math.random() * 1.0;
    }
  }

  const inst = new p5((p) => {
    p.setup = () => {
      p.createCanvas(window.innerWidth, window.innerHeight);
      p.textAlign(p.CENTER, p.CENTER);
      p.textFont('monospace');
      p.textSize(SYM);
      buildStreams(window.innerWidth, window.innerHeight);
      p.noLoop();
    };
    p.windowResized = () => {
      p.resizeCanvas(window.innerWidth, window.innerHeight);
      buildStreams(window.innerWidth, window.innerHeight);
    };
    p.draw = () => {
      p.background(250, 250, 251);                 // near-white cover (overlay opacity controls reveal)
      p.textSize(SYM);
      for (const s of streams) {
        updateStream(s);
        for (let i = 0; i < s.len; i++) {
          const y = s.y - i * SYM;
          if (y < -SYM || y > H + SYM) continue;
          if (i === 0)      p.fill(232, 130, 12);          // saffron head (brand accent)
          else if (i < 3)   p.fill(60, 56, 52);            // near-black, just behind head
          else              p.fill(120, 118, 114, Math.max(18, 190 - i * 6)); // fading grey trail
          p.text(s.glyphs[i], s.x, y);
        }
      }
    };
  }, overlay);

  let busy = false;
  function play() {
    if (busy || !window.gsap) return;
    busy = true;
    inst.loop();
    window.gsap.timeline({ onComplete: () => { inst.noLoop(); busy = false; } })
      .set(overlay, { display: 'block', opacity: 0 })
      .to(overlay, { opacity: 0.95, duration: 0.30, ease: 'power2.in' })
      .to(overlay, { opacity: 0.95, duration: 0.55 })                       // hold — more screen time
      .to(overlay, { opacity: 0, duration: 0.55, ease: 'power2.out' })
      .set(overlay, { display: 'none' });
  }

  window.matrixTransition = { play, instance: inst };
})();
