import { readData, setEnhanced } from './common.mjs';

const chapters = [...document.querySelectorAll('[data-chapter]')];
const links = [...document.querySelectorAll('[data-chapter-link]')];
const data = readData();
const nodes = [...document.querySelectorAll('[data-claim-node]')];
const progress = document.getElementById('journey-progress');
const path = document.querySelector('.claim-path-progress');
const motionButton = document.getElementById('journey-motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
let queued = false;
let current = -1;
function motionState() {
  document.body.classList.toggle('journey-motion-paused', paused || reduced.matches);
  motionButton.setAttribute('aria-pressed', String(paused || reduced.matches));
  motionButton.textContent = reduced.matches ? 'Reduced motion enabled' : paused ? 'Resume visual motion' : 'Pause visual motion';
  motionButton.disabled = reduced.matches;
}
motionButton.addEventListener('click', () => { paused = !paused; motionState(); });
reduced.addEventListener('change', () => { paused = reduced.matches; motionState(); });
function update() {
  queued = false;
  const threshold = Math.max(170, innerHeight * .38);
  let index = 0;
  for (let i = 0; i < chapters.length; i += 1) {
    if (chapters[i].getBoundingClientRect().top <= threshold) index = i;
  }
  const firstTop = chapters[0].getBoundingClientRect().top + scrollY;
  const lastBottom = chapters.at(-1).getBoundingClientRect().bottom + scrollY;
  const progressFraction = Math.min(1, Math.max(0, (scrollY + threshold - firstTop) / Math.max(1, lastBottom - firstTop - innerHeight * .45)));
  progress.style.width = `${progressFraction * 100}%`;
  if (index === current) return;
  current = index;
  document.getElementById('journey-counter').textContent = `${String(index + 1).padStart(2, '0')} / 07`;
  document.getElementById('journey-state').textContent = data[index].state;
  document.getElementById('journey-visual-label').textContent = data[index].visual;
  links.forEach((link, i) => {
    if (i === index) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  });
  nodes.forEach((node, i) => {
    node.classList.toggle('is-current', i === index);
    node.classList.toggle('is-past', i < index);
  });
  path.style.strokeDashoffset = String(350 * (1 - index / (chapters.length - 1)));
}
function queueUpdate() {
  if (!queued) { queued = true; requestAnimationFrame(update); }
}
window.addEventListener('scroll', queueUpdate, { passive: true });
window.addEventListener('resize', queueUpdate, { passive: true });
window.addEventListener('hashchange', queueUpdate);
motionState();
update();
setEnhanced();
