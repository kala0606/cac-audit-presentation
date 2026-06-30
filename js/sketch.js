/* ————————————————————————————————————————————————
   Ambient ground: a clean white field with slow, warm
   rising motes. No literal sun — the warmth is implied.
   ("Srishti" — सृष्टि — creation: things drifting upward,
   coming into being.)
   ———————————————————————————————————————————————— */
window.bgMode = 'light';

const ambient = (p) => {
  let host, W, H, motes = [];

  function newMote(reset){
    return {
      x: Math.random(),
      y: reset ? 1.06 : Math.random(),
      vy: 0.00035 + Math.random()*0.0012,
      drift: (Math.random()-0.5)*0.0004,
      r: 0.6 + Math.random()*1.9,
      a: 0.06 + Math.random()*0.22,
      ph: Math.random()*1000
    };
  }

  p.setup = () => {
    host = document.getElementById('bg');
    const c = p.createCanvas(host.clientWidth, host.clientHeight);
    c.parent('bg');
    p.pixelDensity(Math.min(2, window.devicePixelRatio||1));
    for (let i=0;i<90;i++) motes.push(newMote(false));
  };
  p.windowResized = () => p.resizeCanvas(host.clientWidth, host.clientHeight);

  p.draw = () => {
    W = p.width; H = p.height;
    const ctx = p.drawingContext;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0,0,W,H);

    // a whisper of warmth low on the page (ambient, not a sun)
    const g = ctx.createLinearGradient(0,H,0,H*0.55);
    g.addColorStop(0,'rgba(246,178,26,0.06)');
    g.addColorStop(1,'rgba(246,178,26,0)');
    ctx.fillStyle = g; ctx.fillRect(0,H*0.55,W,H*0.45);

    const tt = p.frameCount*0.02;
    for (const m of motes){
      m.y -= m.vy; m.x += m.drift;
      if (m.y < -0.05) Object.assign(m, newMote(true));
      const fl = 0.6 + 0.4*Math.sin(tt + m.ph);
      ctx.beginPath();
      ctx.arc(m.x*W, m.y*H, m.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(232,130,12,${m.a*fl})`;
      ctx.fill();
    }
  };
};

new p5(ambient);
