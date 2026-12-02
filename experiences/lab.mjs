import { readData, setEnhanced } from './common.mjs';
import { filterRecords, summarize, money, AGING_BUCKETS, STATUSES } from './finance.mjs';
import { escapeHTML as e, renderMetrics, renderAging, renderPayers, renderDenials, renderWorkQueue, renderReconciliationRows, renderReconciliationTotals, renderRecord } from './render.mjs';

const { ledger } = readData();
const form = document.getElementById('lab-filters');
const selects = { payer: document.getElementById('filter-payer'), status: document.getElementById('filter-status'), aging: document.getElementById('filter-aging') };
const recordSelect = document.getElementById('record-select');
const recordDetail = document.getElementById('record-detail');
const validValues = { payer: ['all', ...new Set(ledger.map(row => row.payer))], status: ['all', ...STATUSES], aging: ['all', ...AGING_BUCKETS] };
let selectedRecord = ledger[0]?.id;
let filtered = ledger;
const initialParams = new URLSearchParams(location.search);
Object.keys(selects).forEach(key => {
  if (validValues[key].includes(initialParams.get(key))) selects[key].value = initialParams.get(key);
});
function inspect(id, moveFocus = false) {
  const row = filtered.find(item => item.id === id);
  selectedRecord = row?.id;
  recordSelect.value = row?.id || '';
  recordDetail.innerHTML = renderRecord(row);
  if (moveFocus) {
    recordDetail.tabIndex = -1;
    recordDetail.focus({ preventScroll: true });
    recordDetail.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  }
}
function update(writeURL = true) {
  const filters = Object.fromEntries(Object.entries(selects).map(([key, select]) => [key, select.value]));
  filtered = filterRecords(ledger, filters);
  const totals = summarize(filtered);
  document.getElementById('lab-result-count').textContent = `${totals.count} synthetic ${totals.count === 1 ? 'account' : 'accounts'} · ${totals.exceptionCount} open ${totals.exceptionCount === 1 ? 'exception' : 'exceptions'}`;
  document.getElementById('lab-metrics').innerHTML = renderMetrics(filtered);
  document.getElementById('aging-chart').innerHTML = renderAging(filtered);
  document.getElementById('payer-chart').innerHTML = renderPayers(filtered);
  document.getElementById('denial-summary').innerHTML = renderDenials(filtered);
  document.getElementById('leakage-value').textContent = money(totals.underpaymentCents);
  const underpaidCount = filtered.filter(row => row.status === 'Underpaid').length;
  document.getElementById('leakage-count').textContent = `${underpaidCount} ${underpaidCount === 1 ? 'account' : 'accounts'} awaiting payment review.`;
  document.getElementById('workqueue-body').innerHTML = renderWorkQueue(filtered);
  document.getElementById('reconciliation-body').innerHTML = renderReconciliationRows(filtered);
  document.getElementById('reconciliation-totals').innerHTML = renderReconciliationTotals(filtered);
  recordSelect.innerHTML = filtered.length ? filtered.map(row => `<option value="${e(row.id)}">${e(row.id)} · ${e(row.payer)} · ${e(row.status)}</option>`).join('') : '<option value="">No matching accounts</option>';
  recordSelect.disabled = filtered.length === 0;
  inspect(filtered.some(row => row.id === selectedRecord) ? selectedRecord : filtered[0]?.id);
  document.querySelectorAll('[data-filter-key]').forEach(button => {
    button.setAttribute('aria-pressed', String(filters[button.dataset.filterKey] === button.dataset.filterValue));
  });
  if (writeURL) {
    const url = new URL(location.href);
    for (const [key, value] of Object.entries(filters)) {
      if (value === 'all') url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    history.replaceState(null, '', url);
  }
}
form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('change', () => update());
form.addEventListener('reset', event => {
  event.preventDefault();
  Object.values(selects).forEach(select => { select.value = 'all'; });
  update();
});
document.querySelector('.lab-workspace').addEventListener('click', event => {
  const filter = event.target.closest('[data-filter-key]');
  if (filter) {
    const { filterKey, filterValue } = filter.dataset;
    if (validValues[filterKey]?.includes(filterValue)) {
      const alreadySelected = selects[filterKey].value === filterValue;
      selects[filterKey].value = alreadySelected ? 'all' : filterValue;
      update();
      const nextButton = [...document.querySelectorAll('[data-filter-key]')].find(button => button.dataset.filterKey === filterKey && button.dataset.filterValue === filterValue);
      (nextButton || selects[filterKey]).focus({ preventScroll: true });
    }
  }
  const account = event.target.closest('[data-record]');
  if (account) inspect(account.dataset.record, true);
});
recordSelect.addEventListener('change', () => inspect(recordSelect.value));
window.addEventListener('popstate', () => {
  const params = new URLSearchParams(location.search);
  for (const key of Object.keys(selects)) selects[key].value = validValues[key].includes(params.get(key)) ? params.get(key) : 'all';
  update(false);
});
update(false);
setEnhanced();
