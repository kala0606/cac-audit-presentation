/* ============================================================
   GENERATIVE BACKGROUND — soft white/grey drifting gradient.
   A calm, low-contrast cloud that slowly flows. On every slide
   change the deck calls changeVisualState(), which re-seeds the
   field and rotates the drift direction, so each slide breathes
   a little differently. Greyscale, white-ground, text-safe.
   ============================================================ */
(function () {
  const HOST = document.getElementById('bg');

  const PRESET = {
    speed: 0.10,        // slow continuous drift
    fieldScale: 1.6,    // size of the soft blobs (smaller = larger, calmer shapes)
    contrast: 0.11,     // grey depth (white -> light grey); keep low for legibility
  };

  // live state (angle + seed are nudged per slide by changeVisualState)
  const params = Object.assign({ angle: 0.6, seedX: 0, seedY: 0 }, PRESET);
  let angleAcc = params.angle;
  let currentState = 'default';

  const VERT = `
    varying vec2 vUv;
    void main(){
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`;

  const FRAG = `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime;
    uniform float uAspect;
    uniform float uSpeed;
    uniform float uFieldScale;
    uniform float uContrast;
    uniform float uAngle;
    uniform vec2  uSeed;

    float hash(float n){ return fract(sin(n) * 43758.5453123); }
    float noise(vec2 x){
      vec2 p = floor(x);
      vec2 f = fract(x);
      f = f * f * (3.0 - 2.0 * f);
      float n = p.x + p.y * 57.0;
      float a = hash(n + 0.0);
      float b = hash(n + 1.0);
      float c = hash(n + 57.0);
      float d = hash(n + 58.0);
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }
    float fbm(vec2 p){
      float z = 0.0;
      float amp = 0.5;
      mat2 rot = mat2(1.6, 1.2, -1.2, 1.6);
      for(int i = 0; i < 5; i++){
        z += amp * noise(p);
        p = rot * p * 1.9 + vec2(1.7, 9.2);
        amp *= 0.52;
      }
      return z;
    }

    void main(){
      vec2 uv = vUv;
      vec2 c = uv - 0.5;
      c.x *= uAspect;
      vec2 p = c * uFieldScale + uSeed;
      float t = uTime * uSpeed;
      vec2 dir = vec2(cos(uAngle), sin(uAngle));
      vec2 flow = dir * t;

      // domain-warped fbm -> soft drifting cloud
      vec2 q = vec2(fbm(p + flow), fbm(p + flow + vec2(2.7, 1.3)));
      float f = fbm(p + q * 1.5 + flow * 0.6);

      // greyscale: white -> light grey by the field
      float g = 1.0 - uContrast * smoothstep(0.15, 0.92, f);
      // gentle directional luminance for depth; its slope rotates per slide
      g -= dot(c, dir) * 0.022;

      vec3 color = vec3(clamp(g, 0.0, 1.0));
      gl_FragColor = vec4(color, 1.0);
    }`;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(HOST.clientWidth, HOST.clientHeight);
  renderer.setClearColor(0xffffff, 1);
  HOST.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  const U = {
    uTime: { value: 0 },
    uAspect: { value: HOST.clientWidth / HOST.clientHeight },
    uSpeed: { value: params.speed },
    uFieldScale: { value: params.fieldScale },
    uContrast: { value: params.contrast },
    uAngle: { value: params.angle },
    uSeed: { value: new THREE.Vector2(params.seedX, params.seedY) },
  };

  const material = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: VERT,
    fragmentShader: FRAG,
    depthTest: false,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(mesh);

  let time = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    U.uTime.value = time;
    U.uSpeed.value = params.speed;
    U.uFieldScale.value = params.fieldScale;
    U.uContrast.value = params.contrast;
    U.uAngle.value = params.angle;
    U.uSeed.value.set(params.seedX, params.seedY);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  window.addEventListener('resize', () => {
    renderer.setSize(HOST.clientWidth, HOST.clientHeight);
    U.uAspect.value = HOST.clientWidth / HOST.clientHeight;
  });

  window.generativeBackground = {
    // intentionally a no-op: the field just keeps flowing continuously (no per-slide
    // jump). kept callable so app.js can call it on slide change without breaking.
    changeVisualState() {},
    get state() { return currentState; },
    params,   // live-tunable: generativeBackground.params.contrast / .fieldScale / .speed
    PRESET,
  };
})();
