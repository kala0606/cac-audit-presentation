/* ============================================================
   APP — state engine + input + transitions + BUILD STEPS
   ------------------------------------------------------------
   Navigation model (PowerPoint-style):
   - A slide can declare build steps. Each "next" first advances
     the build step inside the slide; only once all steps are
     revealed does it move to the next slide. "prev" reverses.
   - A slide declares its step count via:
       • elements carrying  data-step="N"  (auto-revealed), and/or
       • the section's       data-steps="N" (for custom diagrams).
   - Generic reveal: a [data-step] element is shown once the
     current step >= its number (engine toggles `.step-shown`).
   - Custom diagrams (SVG / p5) listen for events dispatched on
     the slide element:  'slide-enter', 'slide-step', 'slide-leave'.
   - Background is state-agnostic now (one calm field); we still
     ping changeVisualState() on each slide change to re-settle it.
   ============================================================ */
gsap.registerPlugin(Observer, ScrollTrigger);

const slides   = gsap.utils.toArray('.slide');
const idxEl    = document.getElementById('idx');
const progress = document.getElementById('progress');
const matrixOverlay = document.getElementById('matrix-overlay');

// base content = direct children that animate on slide-enter,
// EXCLUDING stepped elements (those reveal on their own step).
const baseContent = (slide) => slide.querySelectorAll(
  '.slide-inner > *:not(.stagger-group):not([data-step]), .slide-inner > .stagger-group > *:not([data-step])'
);
// the highest step number this slide knows about, across all 3 mechanisms:
//   data-step  → reveal element (cumulative)
//   data-lite  → recolour element in place (cumulative)
//   data-hl    → spotlight element (exact match — a single moving highlight)
//   data-steps → explicit count on the <section> (for custom diagrams)
const maxStepOf = (slide) => {
  const vals = [+slide.dataset.steps || 0];
  slide.querySelectorAll('[data-step]').forEach(el => vals.push(+el.dataset.step || 0));
  slide.querySelectorAll('[data-lite]').forEach(el => vals.push(+el.dataset.lite || 0));
  slide.querySelectorAll('[data-hl]').forEach(el => vals.push(+el.dataset.hl || 0));
  return Math.max(0, ...vals);
};
const resetMarks = (slide) =>
  slide.querySelectorAll('.step-shown, .lit, .hl-active')
    .forEach(el => el.classList.remove('step-shown', 'lit', 'hl-active'));

let currentSlideIndex = 0;
let currentStep = 0;
let isAnimating = false;

const morphBackground = () =>
  window.generativeBackground && window.generativeBackground.changeVisualState();
const emit = (slide, name, detail) =>
  slide.dispatchEvent(new CustomEvent(name, { detail }));

/* apply the 3 declarative build mechanisms for a given step (pure CSS transitions) */
function applySteps(slide, step) {
  slide.querySelectorAll('[data-step]').forEach(el =>
    el.classList.toggle('step-shown', (+el.dataset.step || 0) <= step));
  slide.querySelectorAll('[data-lite]').forEach(el =>
    el.classList.toggle('lit', (+el.dataset.lite || 0) <= step));
  slide.querySelectorAll('[data-hl]').forEach(el =>
    el.classList.toggle('hl-active', (+el.dataset.hl || 0) === step));
}

function updateChrome() {
  const maxS = maxStepOf(slides[currentSlideIndex]);
  if (idxEl) idxEl.textContent =
    String(currentSlideIndex + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
  if (progress) {
    const sub = maxS > 0 ? currentStep / (maxS + 1) : 0;
    progress.style.width = ((currentSlideIndex + sub) / (slides.length - 1) * 100).toFixed(1) + '%';
  }
  if (matrixOverlay) {
    const isThankYouSlide = currentSlideIndex === slides.length - 1;
    matrixOverlay.classList.toggle('is-visible', isThankYouSlide);
  }
}

function enterSlide(slide, dir, revealAll) {
  const maxS = maxStepOf(slide);
  currentStep = revealAll ? maxS : 0;
  applySteps(slide, currentStep);
  emit(slide, 'slide-enter', { dir, step: currentStep, maxStep: maxS, revealAll: !!revealAll });
  updateChrome();
}

function goToSlide(index, direction) {
  if (isAnimating || index < 0 || index >= slides.length || index === currentSlideIndex) return;
  isAnimating = true;
  window.matrixTransition && window.matrixTransition.play();   // digital-rain wipe

  const outgoing = slides[currentSlideIndex];
  const incoming = slides[index];
  emit(outgoing, 'slide-leave', { dir: direction });

  gsap.timeline({ onComplete: () => { isAnimating = false; } })
    // OUTRO — current base text leaves
    .to(baseContent(outgoing), { opacity: 0, y: -16 * direction, duration: 0.32, ease: 'power2.in', stagger: 0.03 })
    // SWAP — flip active slide, re-settle bg, update index + prep build steps NOW
    .add(() => {
      resetMarks(outgoing);
      outgoing.classList.remove('is-active');
      incoming.classList.add('is-active');
      currentSlideIndex = index;
      morphBackground();
      enterSlide(incoming, direction, direction < 0);
    })
    // INTRO — next base text enters
    .fromTo(baseContent(incoming),
      { opacity: 0, y: 18 * direction },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.045 });
}

// short cooldown so trackpad momentum advances one step per gesture, not five
let navReady = true;
function gate() {
  if (!navReady) return false;
  navReady = false;
  setTimeout(() => { navReady = true; }, 320);
  return true;
}

function next() {
  if (isAnimating || !gate()) return;
  const slide = slides[currentSlideIndex];
  const maxS = maxStepOf(slide);
  if (currentStep < maxS) {
    currentStep++;
    applySteps(slide, currentStep);
    emit(slide, 'slide-step', { step: currentStep, dir: 1 });
    updateChrome();
    return;
  }
  goToSlide(currentSlideIndex + 1, 1);
}

function prev() {
  if (isAnimating || !gate()) return;
  const slide = slides[currentSlideIndex];
  if (currentStep > 0) {
    emit(slide, 'slide-step', { step: currentStep, dir: -1 }); // let diagrams undo the last step
    currentStep--;
    applySteps(slide, currentStep);
    updateChrome();
    return;
  }
  goToSlide(currentSlideIndex - 1, -1);
}

/* ---- input ---- */
Observer.create({
  target: window,
  type: 'wheel,touch',
  wheelSpeed: -1,
  tolerance: 12,
  preventDefault: true,
  onUp:   () => next(),
  onDown: () => prev(),
});
window.addEventListener('keydown', (e) => {
  if (['ArrowRight', 'ArrowDown', ' ', 'PageDown'].includes(e.key)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key))      { e.preventDefault(); prev(); }
  else if (e.key === 'Home') { if (currentSlideIndex !== 0) goToSlide(0, -1); }
  else if (e.key === 'End')  { if (currentSlideIndex !== slides.length - 1) goToSlide(slides.length - 1, 1); }
});

/* ---- boot ---- */
slides[0].classList.add('is-active');
morphBackground();
enterSlide(slides[0], 1, false);
gsap.from(baseContent(slides[0]), { opacity: 0, y: 18, duration: 0.7, ease: 'power2.out', stagger: 0.06, delay: 0.2 });
