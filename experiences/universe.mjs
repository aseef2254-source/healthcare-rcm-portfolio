import { createStageNavigation, setEnhanced } from './common.mjs';

const controls = [...document.querySelectorAll('[data-universe-stage]')];
const panels = [...document.querySelectorAll('.universe-stage')];
const explorer = createStageNavigation({
  controls, panels, attribute: 'universeStage', prefix: 'universe-',
  onChange(id) {
    document.querySelectorAll('[data-universe-node]').forEach(node => {
      const selected = node.dataset.universeNode === id;
      node.classList.toggle('is-selected', selected);
      if (selected) node.setAttribute('aria-current', 'step');
      else node.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-edge]').forEach(edge => edge.classList.toggle('is-related', edge.dataset.edge.split(' ').includes(id)));
  }
});
if (explorer) {
  document.querySelectorAll('[data-universe-node], [data-stage-shortcut], [data-stage-next]').forEach(control => {
    control.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      explorer.activate(control.dataset.universeNode || control.dataset.stageShortcut || control.dataset.stageNext, { focusPanel: true });
    });
  });
  setEnhanced();
}
