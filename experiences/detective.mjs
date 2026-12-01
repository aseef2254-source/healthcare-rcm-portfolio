import { createStageNavigation, setEnhanced } from './common.mjs';

const panels = [...document.querySelectorAll('.detective-case')];
createStageNavigation({ controls: [...document.querySelectorAll('[data-case]')], panels, attribute: 'case', prefix: 'case-' });
panels.forEach(panel => {
  const items = [...panel.querySelectorAll('[data-evidence]')];
  const count = panel.querySelector('[data-evidence-count]');
  const openButton = panel.querySelector('[data-open-evidence]');
  count.setAttribute('aria-live', 'polite');
  const reviewed = new Set();
  const update = () => {
    count.textContent = `${reviewed.size} of ${items.length} evidence items opened`;
    openButton.textContent = items.every(item => item.open) ? 'Close all evidence' : 'Open all evidence';
  };
  items.forEach((item, index) => item.addEventListener('toggle', () => {
    if (item.open) reviewed.add(index);
    update();
  }));
  openButton.addEventListener('click', () => {
    const open = !items.every(item => item.open);
    items.forEach(item => { item.open = open; });
    update();
  });
  panel.querySelector('[data-reset-evidence]').addEventListener('click', () => {
    reviewed.clear();
    panel.querySelectorAll('details').forEach(item => { item.open = false; });
    update();
  });
});
setEnhanced();
