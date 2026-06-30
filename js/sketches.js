/* ============================================================
   SKETCHES — p5 (WEBGL) isometric 3D builds.
   - CAC Blueprint: Design Principles slab → Computer Science slab
     → Domain cubes rising on top.
   - Equipping Students: DPI / ONDC / Agri Stack cubes.
   Each sketch reads the slide's build step from the engine's
   CustomEvents ('slide-enter' / 'slide-step' / 'slide-leave')
   and lerps geometry toward that target. Sketches sleep
   (noLoop) whenever their slide isn't active.
   ============================================================ */
(function () {
  if (typeof p5 === 'undefined') return;

  const lerp = (a, b, t) => a + (b - a) * t;

  function fit(container) {
    const r = container.getBoundingClientRect();
    return { w: Math.max(320, r.width || 600), h: Math.max(260, r.height || 380) };
  }

  /* ---- CAC Blueprint: stacked slabs + domain cubes ---- */
  function blueprint(container) {
    return new p5((p) => {
      let target = 0;                 // current build target (0..3+)
      const pa = [0, 0, 0];           // animated progress: DP slab, CS slab, domains
      let rot = -0.35, W, H;
      const DOMAINS = 5;
      const domCols = [[232,130,12],[246,178,26],[192,73,47],[74,119,144],[110,26,18]];

      p.setup = () => {
        const d = fit(container);
        W = d.w; H = d.h;
        p.createCanvas(W, H, p.WEBGL);
        p.setAttributes('antialias', true);
        p.noLoop();
      };
      p.windowResized = () => { const d = fit(container); W = d.w; H = d.h; p.resizeCanvas(W, H); };

      p.draw = () => {
        p.clear();
        p.ortho(-W/2, W/2, -H/2, H/2, -4000, 4000);
        const s = Math.min(W/470, H/320);
        p.scale(s);
        rot += 0.004;
        p.rotateX(-0.6);
        p.rotateY(rot);
        p.ambientLight(165);
        p.directionalLight(255, 255, 255, 0.45, 0.8, -0.55);

        const want = [target>=1?1:0, target>=2?1:0, target>=3?1:0];
        for (let i = 0; i < 3; i++) pa[i] = lerp(pa[i], want[i], 0.09);

        const slabW = 300, slabD = 188, slabH = 26;
        slab(p, 60, slabW, slabH, slabD, [58, 52, 46], pa[0]);          // Design Principles (bottom)
        slab(p, 60 - 44, slabW, slabH, slabD, [47, 111, 106], pa[1]);   // Computer Science (above)

        const cube = 50, topY = 60 - 44 - slabH/2 - cube/2 - 5;
        for (let i = 0; i < DOMAINS; i++) {
          const cp = p.constrain(pa[2] * (DOMAINS + 0.5) - i, 0, 1);
          if (cp <= 0.001) continue;
          const x = (i - (DOMAINS - 1) / 2) * ((slabW - 36) / DOMAINS);
          p.push();
          p.translate(x, topY + (1 - cp) * 90, 0);
          p.scale(cp);
          p.stroke(20, 50); p.strokeWeight(1);
          p.fill(domCols[i][0], domCols[i][1], domCols[i][2]);
          p.box(cube);
          p.pop();
        }
      };

      function slab(p, y, w, h, d, col, prog) {
        if (prog <= 0.001) return;
        p.push();
        p.translate(0, y + (1 - prog) * 120, 0);
        p.scale(prog);
        p.stroke(20, 50); p.strokeWeight(1);
        p.fill(col[0], col[1], col[2]);
        p.box(w, h, d);
        p.pop();
      }

      container.__p5 = {
        setTarget(t) { target = t; p.loop(); },
        wake() { p.loop(); },
        sleep() { p.noLoop(); },
      };
    }, container);
  }

  /* ---- Equipping Students: 3 cubes ---- */
  function equip(container) {
    return new p5((p) => {
      let target = 0;
      const pa = [0, 0, 0];
      let rot = -0.3, W, H;
      const cols = [[232, 130, 12], [47, 111, 106], [246, 178, 26]]; // DPI, ONDC, Agri

      p.setup = () => {
        const d = fit(container);
        W = d.w; H = d.h;
        p.createCanvas(W, H, p.WEBGL);
        p.setAttributes('antialias', true);
        p.noLoop();
      };
      p.windowResized = () => { const d = fit(container); W = d.w; H = d.h; p.resizeCanvas(W, H); };

      p.draw = () => {
        p.clear();
        p.ortho(-W/2, W/2, -H/2, H/2, -4000, 4000);
        const s = Math.min(W/520, H/300);
        p.scale(s);
        rot += 0.005;
        p.rotateX(-0.5);
        p.ambientLight(170);
        p.directionalLight(255, 255, 255, 0.4, 0.8, -0.5);

        for (let i = 0; i < 3; i++) pa[i] = lerp(pa[i], target >= (i + 1) ? 1 : 0, 0.09);

        const cube = 92, gap = 150;
        for (let i = 0; i < 3; i++) {
          if (pa[i] <= 0.001) continue;
          const x = (i - 1) * gap;
          p.push();
          p.translate(x, (1 - pa[i]) * 120, 0);
          p.scale(pa[i]);
          p.rotateY(rot + i * 0.7);
          p.stroke(20, 50); p.strokeWeight(1);
          p.fill(cols[i][0], cols[i][1], cols[i][2]);
          p.box(cube);
          p.pop();
        }
      };

      container.__p5 = {
        setTarget(t) { target = t; p.loop(); },
        wake() { p.loop(); },
        sleep() { p.noLoop(); },
      };
    }, container);
  }

  /* ---- wire a canvas to its slide's build events ---- */
  function wire(container) {
    const slide = container.closest('.slide');
    if (!slide) return;
    const ctl = () => container.__p5;
    slide.addEventListener('slide-enter', (e) => {
      ctl() && ctl().wake();
      ctl() && ctl().setTarget(e.detail.revealAll ? 99 : e.detail.step);
    });
    slide.addEventListener('slide-step', (e) => { ctl() && ctl().setTarget(e.detail.step); });
    slide.addEventListener('slide-leave', () => { ctl() && ctl().sleep(); });
  }

  function init() {
    const bp = document.getElementById('bp-canvas');
    const eq = document.getElementById('eq-canvas');
    if (bp) { blueprint(bp); wire(bp); }
    if (eq) { equip(eq); wire(eq); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
