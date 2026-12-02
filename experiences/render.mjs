import { money, summarize, agingGroups, payerGroups, denialGroups, prioritize, balance, postingDifference, depositDifference } from './finance.mjs';

export const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const e = escapeHTML;
const metric = (name, cents, note) => `<div class="lab-metric"><dt>${name}</dt><dd>${money(cents)}</dd><p>${note}</p></div>`;
export function renderMetrics(rows) {
  const t = summarize(rows);
  return metric('Expected reimbursement', t.expectedCents, 'Charge less contractual adjustment')
    + metric('Remitted by payer', t.eraCents, 'Amount shown on the ERA / EOB')
    + metric('Expected balance', t.balanceCents, 'Expected less remitted; not all collectible')
    + metric('Underpayment review', t.underpaymentCents, 'Partial-payment differences to investigate')
    + metric('Posting differences', t.postingAbsoluteCents, 'Absolute ERA-to-PMS differences')
    + metric('Deposit differences', t.depositAbsoluteCents, 'Absolute ERA-to-bank differences');
}

export function renderAging(rows) {
  const groups = agingGroups(rows);
  const max = Math.max(1, ...groups.map(group => group.cents));
  return groups.map(group => `<button type="button" class="chart-row" data-filter-key="aging" data-filter-value="${e(group.label)}" aria-label="Filter ${e(group.label)} days: ${money(group.cents)} expected balance"><span>${e(group.label)} days</span><svg viewBox="0 0 300 16" aria-hidden="true" preserveAspectRatio="none"><rect class="bar-track" width="300" height="16" rx="2"/><rect class="bar-value" width="${group.cents / max * 300}" height="16" rx="2"/></svg><strong>${money(group.cents)}</strong></button>`).join('');
}

export function renderPayers(rows) {
  const groups = payerGroups(rows);
  const max = Math.max(1, ...groups.map(group => group.expectedCents));
  return groups.length ? groups.map(group => `<button type="button" class="payer-chart-row" data-filter-key="payer" data-filter-value="${e(group.label)}" aria-label="Filter ${e(group.label)}: expected ${money(group.expectedCents)}, remitted ${money(group.eraCents)}"><span>${e(group.label)}</span><svg viewBox="0 0 300 34" aria-hidden="true" preserveAspectRatio="none"><rect class="bar-expected" width="${group.expectedCents / max * 300}" height="12" rx="2"/><rect class="bar-value" y="20" width="${group.eraCents / max * 300}" height="12" rx="2"/></svg><span class="payer-values"><strong>${money(group.expectedCents)}</strong><small>${money(group.eraCents)} remitted</small></span></button>`).join('') : '<p class="empty-state">No payers match these filters.</p>';
}

export function renderDenials(rows) {
  const groups = denialGroups(rows);
  const total = summarize(rows);
  return `<p class="chart-description"><strong>${total.deniedCount} denied ${total.deniedCount === 1 ? 'account' : 'accounts'}</strong> · ${money(total.deniedCents)} expected balance in this selection.</p>`
    + (groups.length ? `<ul class="cause-list">${groups.map(group => `<li><span>${e(group.label)}</span><strong>${money(group.cents)}</strong></li>`).join('')}</ul>` : '<p class="empty-state">No denied accounts in this selection.</p>');
}

export function renderWorkQueue(rows) {
  if (!rows.length) return '<tr><td colspan="7" class="empty-state">No accounts match these filters. Reset the filters to restore all synthetic accounts.</td></tr>';
  return prioritize(rows).map(row => `<tr><th scope="row"><button type="button" class="record-link" data-record="${e(row.id)}" aria-label="Inspect ${e(row.id)}">${e(row.id)}</button></th><td>${e(row.payer)}</td><td><span class="status status-${row.status.toLowerCase()}">${e(row.status)}</span></td><td>${row.agingDays} days</td><td class="numeric">${money(balance(row))}</td><td>${e(row.cause)}</td><td>${e(row.action)}</td></tr>`).join('');
}

export function renderReconciliationRows(rows) {
  if (!rows.length) return '<tr><td colspan="12" class="empty-state">No accounts match these filters.</td></tr>';
  return rows.map(row => `<tr><th scope="row"><button type="button" class="record-link" data-record="${e(row.id)}" aria-label="Inspect ${e(row.id)}">${e(row.id)}</button></th><td>${e(row.payer)}</td>${['chargeCents','adjustmentCents','expectedCents','eraCents','pmsCents','bankCents'].map(key => `<td class="numeric">${money(row[key])}</td>`).join('')}<td class="numeric ${balance(row) ? 'variance' : ''}">${money(balance(row))}</td><td class="numeric ${postingDifference(row) ? 'variance' : ''}">${money(postingDifference(row))}</td><td class="numeric ${depositDifference(row) ? 'variance' : ''}">${money(depositDifference(row))}</td><td>${e(row.status)}</td></tr>`).join('');
}

export function renderReconciliationTotals(rows) {
  const t = summarize(rows);
  return `<tr><th scope="row" colspan="2">Filtered totals</th>${['chargeCents','adjustmentCents','expectedCents','eraCents','pmsCents','bankCents','balanceCents','postingNetCents','depositNetCents'].map(key => `<td class="numeric">${money(t[key])}</td>`).join('')}<td>${t.count} ${t.count === 1 ? 'account' : 'accounts'}</td></tr>`;
}

export function renderRecord(row) {
  if (!row) return '<p class="empty-state">Choose a different filter combination to inspect an account.</p>';
  return `<div class="record-heading"><div><p class="exp-label">RECONCILIATION WALKTHROUGH</p><h3>${e(row.id)} <span>· ${e(row.payer)}</span></h3></div><span class="status status-${row.status.toLowerCase()}">${e(row.status)}</span></div><p class="record-context">${row.agingDays} days since synthetic claim submission · ${e(row.cause)}</p><div class="money-flow"><div><span>Charge less adjustment</span><strong>${money(row.chargeCents)}</strong><small>− ${money(row.adjustmentCents)} contractual</small></div><div><span>Expected reimbursement</span><strong>${money(row.expectedCents)}</strong><small>Scenario-specific baseline</small></div><div><span>ERA / EOB payment</span><strong>${money(row.eraCents)}</strong><small>Actual remitted amount</small></div><div><span>PMS payment record</span><strong>${money(row.pmsCents)}</strong><small>Amount posted to account</small></div><div><span>Bank allocation</span><strong>${money(row.bankCents)}</strong><small>Funds traced to this account</small></div></div><dl class="variance-equations"><div><dt>Expected − ERA</dt><dd>${money(row.expectedCents)} − ${money(row.eraCents)} = <strong>${money(balance(row))}</strong></dd></div><div><dt>ERA − PMS</dt><dd>${money(row.eraCents)} − ${money(row.pmsCents)} = <strong>${money(postingDifference(row))}</strong></dd></div><div><dt>ERA − bank</dt><dd>${money(row.eraCents)} − ${money(row.bankCents)} = <strong>${money(depositDifference(row))}</strong></dd></div></dl><div class="record-next"><div><span class="exp-label">NEXT ACTION</span><p>${e(row.action)}</p></div><div><span class="exp-label">PREVENTIVE CONTROL</span><p>${e(row.control)}</p></div></div>`;
}
