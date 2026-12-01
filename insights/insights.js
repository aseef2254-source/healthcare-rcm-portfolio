const controls = document.querySelector('[data-newsroom-controls]');
const search = document.querySelector('#insights-search');
const category = document.querySelector('#insights-category');
const stories = [...document.querySelectorAll('[data-story]')];
const count = document.querySelector('[data-result-count]');
const empty = document.querySelector('[data-no-results]');
const normalize = (value) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function filterStories() {
  const terms = normalize(search.value).split(/\s+/).filter(Boolean);
  let visible = 0;
  stories.forEach((story) => {
    const searchable = normalize(story.textContent);
    const matches = (category.value === 'all' || story.dataset.category === category.value)
      && terms.every((term) => searchable.includes(term));
    story.hidden = !matches;
    if (matches) visible += 1;
  });
  count.textContent = `${visible} ${visible === 1 ? 'publication' : 'publications'}${terms.length || category.value !== 'all' ? ' matching your filters' : ' in the archive'}`;
  empty.hidden = visible !== 0;
}

function resetFilters() {
  search.value = '';
  category.value = 'all';
  filterStories();
  search.focus();
}

if (controls && search && category && count && empty) {
  controls.hidden = false;
  controls.addEventListener('submit', (event) => { event.preventDefault(); filterStories(); });
  search.addEventListener('input', filterStories);
  category.addEventListener('change', filterStories);
  document.querySelectorAll('[data-reset-filters]').forEach((button) => button.addEventListener('click', resetFilters));
  filterStories();
}
