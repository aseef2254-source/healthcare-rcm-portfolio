export function readData() {
  return JSON.parse(document.getElementById('experience-data').textContent);
}

export function createStageNavigation({ controls, panels, attribute, prefix, onChange = () => {} }) {
  const nav = controls[0]?.parentElement;
  if (!nav || !controls.length || controls.length !== panels.length) return null;
  nav.setAttribute('role', 'tablist');
  nav.setAttribute('aria-orientation', 'vertical');
  const ids = controls.map(control => control.dataset[attribute]);
  let selected = ids.includes(location.hash.slice(prefix.length + 1)) ? location.hash.slice(prefix.length + 1) : ids[0];
  controls.forEach((control, index) => {
    control.id = `${prefix}control-${ids[index]}`;
    control.setAttribute('role', 'tab');
    control.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', control.id);
    panels[index].tabIndex = 0;
  });
  const activate = (id, { focusControl = false, focusPanel = false, updateHash = true } = {}) => {
    if (!ids.includes(id)) return;
    selected = id;
    controls.forEach((control, index) => {
      const active = ids[index] === id;
      control.setAttribute('aria-selected', String(active));
      control.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
    const index = ids.indexOf(id);
    if (updateHash) history.replaceState(null, '', `#${prefix}${id}`);
    onChange(id, index);
    if (focusControl) controls[index].focus();
    if (focusPanel) panels[index].focus({ preventScroll: true });
  };
  controls.forEach((control, index) => {
    control.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activate(ids[index]);
    });
    control.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % ids.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + ids.length) % ids.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = ids.length - 1;
      else return;
      event.preventDefault();
      activate(ids[next], { focusControl: true });
    });
  });
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith(`#${prefix}`)) activate(location.hash.slice(prefix.length + 1), { updateHash: false });
  });
  activate(selected, { updateHash: false });
  return { activate, current: () => selected };
}

export function setEnhanced() {
  document.documentElement.classList.add('exp-enhanced');
}
