/* ————————————————————————————————————————————————
   Slow fBm wave dissolve (raw WebGL).
   A wide, soft, time-evolving frontier carries the logo
   palette (Manipal maroon → Srishti saffron → gold) across
   the screen, dissolving the outgoing slide to reveal the
   live DOM beneath. Domain-warp + noise lifted from
   ujjwalagarwal.com Background.tsx.

   Swap point for a custom shader: replace FRAG.
   ———————————————————————————————————————————————— */
const Transition = (() => {
  const VERT = `
    attribute vec2 aPos; varying vec2 vUv;
    void main(){ vUv = aPos*0.5+0.5; gl_Position = vec4(aPos,0.0,1.0); }`;

  const FRAG = `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform float uProgress;
    uniform float uScale;
    uniform float uTime;
    uniform vec2  uSeed;
    uniform vec2  uRes;

    vec2 hash2(vec2 p){
      p = vec2(dot(p, vec2(127.1,311.7)), dot(p, vec2(269.5,183.3)));
      return -1.0 + 2.0*fract(sin(p)*43758.5453123);
    }
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
      return mix(mix(dot(hash2(i+vec2(0.0,0.0)), f-vec2(0.0,0.0)),
                     dot(hash2(i+vec2(1.0,0.0)), f-vec2(1.0,0.0)), u.x),
                 mix(dot(hash2(i+vec2(0.0,1.0)), f-vec2(0.0,1.0)),
                     dot(hash2(i+vec2(1.0,1.0)), f-vec2(1.0,1.0)), u.x), u.y);
    }
    float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.02; a*=0.5; } return v; }

    void main(){
      vec2 uv = vUv;
      vec2 p = uv; p.x *= uRes.x/uRes.y; p = p*uScale + uSeed;

      float tt = uTime*0.05;                       // slow living drift
      vec2 q = vec2(fbm(p + tt), fbm(p + vec2(5.2,1.3) - tt));
      vec2 r = vec2(fbm(p + 2.0*q + vec2(1.7,9.2) + 0.10*tt),
                    fbm(p + 2.0*q + vec2(8.3,2.8) - 0.10*tt));
      float f  = fbm(p + 3.0*r);
      float fc = clamp(f*0.5 + 0.5, 0.0, 1.0);

      float m    = fc*0.66 + uv.x*0.34;            // gentle left-to-right wave
      float edge = 0.22;                            // wide, soft frontier
      float alpha = smoothstep(uProgress-edge, uProgress+edge, m);   // 1=old, 0=revealed
      float band  = smoothstep(edge, 0.0, abs(m-uProgress));         // the wave body

      // logo palette flowing through the wave
      vec3 maroon = vec3(0.43,0.10,0.07);
      vec3 saff   = vec3(0.91,0.51,0.05);
      vec3 gold   = vec3(0.97,0.72,0.12);
      vec3 warm = mix(maroon, saff, smoothstep(0.22,0.55,fc));
      warm = mix(warm, gold, smoothstep(0.55,0.88,fc));

      vec4 tex = texture2D(uTex, uv);
      vec3 rgb = tex.rgb + warm*band*1.15;
      float a  = max(tex.a*alpha, band*0.82*(1.0-uProgress));
      gl_FragColor = vec4(rgb, a);
    }`;

  let gl, prog, buf, tex, loc = {}, canvas, host, ready = false, raf = 0;

  function compile(type, src){
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    return s;
  }
  function init(){
    host = document.getElementById('stage');
    canvas = document.createElement('canvas'); canvas.id = 'gl-transition';
    Object.assign(canvas.style, {position:'absolute', inset:'0', zIndex:'5', pointerEvents:'none', display:'none'});
    host.appendChild(canvas);
    gl = canvas.getContext('webgl', {alpha:true, premultipliedAlpha:false, antialias:true, preserveDrawingBuffer:true});
    if(!gl) return false;
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog); gl.useProgram(prog);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(prog,'aPos');
    gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
    ['uTex','uProgress','uScale','uTime','uSeed','uRes'].forEach(n => loc[n]=gl.getUniformLocation(prog,n));
    tex = gl.createTexture();
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    ready = true; return true;
  }
  function upload(src){
    const w = host.clientWidth, h = host.clientHeight, dpr = Math.min(2, window.devicePixelRatio||1);
    canvas.width = w*dpr; canvas.height = h*dpr;
    canvas.style.width = w+'px'; canvas.style.height = h+'px';
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(loc.uTex,0);
    gl.uniform1f(loc.uScale, 2.3);                 // broad features -> calm wave
    gl.uniform2f(loc.uSeed, Math.random()*10, Math.random()*10);
    gl.uniform2f(loc.uRes, canvas.width, canvas.height);
  }
  function frame(p){
    gl.uniform1f(loc.uProgress, p);
    gl.uniform1f(loc.uTime, performance.now()*0.001);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }

  const ease = t => 0.5 - 0.5*Math.cos(Math.PI*t);   // easeInOutSine — wave-like

  function run(src, dur, onDone){
    if(!ready && !init()){ onDone && onDone(); return; }
    upload(src); canvas.style.display='block';
    const t0 = performance.now();
    cancelAnimationFrame(raf);
    (function loop(now){
      const p = Math.min(1, (now-t0)/dur);
      frame(ease(p));
      if(p<1) raf = requestAnimationFrame(loop);
      else { canvas.style.display='none'; onDone && onDone(); }
    })(t0);
  }
  function show(src, p){ if(!ready && !init()) return; upload(src); canvas.style.display='block'; frame(ease(p)); }
  function hide(){ if(canvas) canvas.style.display='none'; }

  return { run, show, hide, get ok(){ return ready || init(); } };
})();
