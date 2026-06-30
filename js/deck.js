/* ——— Deck controller: slow fBm wave → imperceptible text entrance ———
   Sequence: outgoing fully dissolves to white, THEN incoming resolves.
   Entrance: the headline FADES in first (slow); supporting elements
   drift up underneath while it appears. Nothing slides bluntly. */
const slides   = [...document.querySelectorAll('.slide')];
const idxEl    = document.getElementById('idx');
const progress = document.getElementById('progress');
const stage    = document.getElementById('stage');
const G   = window.gsap;
const dpr = Math.min(2, window.devicePixelRatio || 1);
let cur = 0, busy = false;
const DUR = 2400;   // dissolve ms — a slow wave, easy to tune

function setMode(i){ window.bgMode = slides[i].dataset.bg || 'light'; stage.dataset.mode = window.bgMode; }
function paintIdx(){
  idxEl.textContent = String(cur+1).padStart(2,'0') + ' / ' + String(slides.length).padStart(2,'0');
  progress.style.width = (cur/(slides.length-1)*100).toFixed(1) + '%';
}

const leadOf = s => s.querySelectorAll('[data-lead]');
const fadeOf = s => s.querySelectorAll('[data-fade]');

function prepHidden(s){
  if(!G) return;
  G.set(leadOf(s), { opacity:0, y:8 });
  G.set(fadeOf(s), { opacity:0, y:14 });
}
function forceShow(s){
  if(G) G.killTweensOf([...leadOf(s), ...fadeOf(s)]);
  leadOf(s).forEach(e => { e.style.opacity='1'; e.style.transform='none'; });
  fadeOf(s).forEach(e => { e.style.opacity='1'; e.style.transform='none'; });
}
function animateIn(s){
  if(s.dataset.name === 'intake') drawIntake();
  if(!G){ forceShow(s); return; }
  const tl = G.timeline({ defaults:{ ease:'power2.out' } });
  tl.to(leadOf(s), { opacity:1, y:0, duration:1.5, overwrite:true }, 0)          // headline: slow fade, leads
    .to(fadeOf(s), { opacity:1, y:0, duration:0.9, stagger:0.09, overwrite:true }, 0.25); // others drift in while it appears
  setTimeout(() => { if (s.classList.contains('is-active')) forceShow(s); }, 2800); // watchdog
}

async function go(i){
  if (i < 0 || i >= slides.length || i === cur || busy) return;
  busy = true;
  let snap = null;
  try { snap = await html2canvas(slides[cur], { backgroundColor:null, scale:dpr, logging:false }); } catch(e){}

  slides[cur].classList.remove('is-active');
  cur = i; setMode(cur);
  prepHidden(slides[cur]);
  slides[cur].classList.add('is-active');
  paintIdx();

  if (snap && Transition.ok) Transition.run(snap, DUR, () => { animateIn(slides[cur]); busy = false; });
  else { animateIn(slides[cur]); busy = false; }
}
window.deck = { go, next: () => go(cur+1), prev: () => go(cur-1) };

document.addEventListener('keydown', (e) => {
  if (['ArrowRight',' ','PageDown'].includes(e.key)) { e.preventDefault(); go(cur+1); }
  else if (['ArrowLeft','PageUp'].includes(e.key))   { e.preventDefault(); go(cur-1); }
  else if (e.key === 'Home') go(0);
  else if (e.key === 'End')  go(slides.length-1);
});

/* first paint */
setMode(0); paintIdx();
prepHidden(slides[0]);
setTimeout(() => animateIn(slides[0]), 350);

/* —— debug hooks for screenshots —— */
window.__dissolve = async (p=0.5) => {
  const snap = await html2canvas(slides[cur], { backgroundColor:null, scale:1, logging:false });
  slides[cur].classList.remove('is-active');
  cur = (cur+1) % slides.length; setMode(cur);
  prepHidden(slides[cur]); slides[cur].classList.add('is-active');
  Transition.show(snap, p); return 'dissolve@'+p;
};
window.__entrance = (idx=0, time=0.5) => {
  slides.forEach(s => s.classList.remove('is-active'));
  cur = idx; setMode(cur); prepHidden(slides[cur]); slides[cur].classList.add('is-active');
  Transition.hide();
  if (slides[cur].dataset.name === 'intake') drawIntake();
  G.killTweensOf([...leadOf(slides[cur]), ...fadeOf(slides[cur])]);
  const tl = G.timeline({ paused:true, defaults:{ ease:'power2.out' } });
  tl.to(leadOf(slides[cur]), { opacity:1, y:0, duration:1.5, overwrite:true }, 0)
    .to(fadeOf(slides[cur]), { opacity:1, y:0, duration:0.9, stagger:0.09, overwrite:true }, 0.25);
  tl.seek(time); return 'entrance@'+time;
};

/* ——— d3 · Annual Student Intake ——— */
let intakeDrawn = false;
function drawIntake(){
  if (intakeDrawn) return; intakeDrawn = true;
  const data = [[2019,11],[2020,9],[2021,18],[2022,25],[2023,21],[2024,21],[2025,21],[2026,33]]
    .map(d => ({ year:d[0], v:d[1] }));

  const host = document.getElementById('intake-chart');
  const W = host.clientWidth, H = host.clientHeight;
  const m = { t:24, r:28, b:34, l:30 }, iw = W-m.l-m.r, ih = H-m.t-m.b;

  const svg = d3.select(host).append('svg').attr('width',W).attr('height',H);
  const g = svg.append('g').attr('transform',`translate(${m.l},${m.t})`);
  const x = d3.scaleLinear().domain([2018.6,2026.6]).range([0,iw]);
  const y = d3.scaleLinear().domain([0,36]).range([ih,0]);

  g.append('g').attr('class','grid').call(d3.axisLeft(y).ticks(4).tickSize(-iw).tickFormat(''));

  const defs = svg.append('defs');
  const grad = defs.append('linearGradient').attr('id','area-grad').attr('x1',0).attr('y1',0).attr('x2',0).attr('y2',1);
  grad.append('stop').attr('offset','0%').attr('stop-color','#e8820c').attr('stop-opacity',.30);
  grad.append('stop').attr('offset','100%').attr('stop-color','#e8820c').attr('stop-opacity',0);

  const area = d3.area().x(d=>x(d.year)).y0(ih).y1(d=>y(d.v)).curve(d3.curveMonotoneX);
  const line = d3.line().x(d=>x(d.year)).y(d=>y(d.v)).curve(d3.curveMonotoneX);

  g.append('path').datum(data).attr('fill','url(#area-grad)').attr('d',area).attr('opacity',0)
    .transition().delay(250).duration(700).attr('opacity',1);

  const xs = data.map((d,i)=>i), ys = data.map(d=>d.v), n = data.length;
  const sx=d3.sum(xs), sy=d3.sum(ys), sxy=d3.sum(xs.map((xi,i)=>xi*ys[i])), sxx=d3.sum(xs.map(xi=>xi*xi));
  const slope=(n*sxy-sx*sy)/(n*sxx-sx*sx), b=(sy-slope*sx)/n;
  g.append('line').attr('class','trend')
    .attr('x1',x(2019)).attr('y1',y(b)).attr('x2',x(2026)).attr('y2',y(b+slope*(n-1)));

  const path = g.append('path').datum(data).attr('class','series-line').attr('d',line);
  const L = path.node().getTotalLength();
  path.attr('stroke-dasharray',`${L} ${L}`).attr('stroke-dashoffset',L)
    .transition().duration(1100).ease(d3.easeCubicInOut).attr('stroke-dashoffset',0);

  const pt = g.selectAll('.pt').data(data).enter().append('g').attr('class','pt')
    .attr('transform',d=>`translate(${x(d.year)},${y(d.v)})`).attr('opacity',0);
  pt.append('circle').attr('class','dot').attr('r',4.5);
  pt.append('text').attr('class','val-label').attr('y',-12).attr('text-anchor','middle').text(d=>d.v);
  pt.transition().delay((d,i)=>500+i*90).duration(420).attr('opacity',1);
}
