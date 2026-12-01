export const AGING_BUCKETS = ['0–30', '31–60', '61–90', '91+'];
export const STATUSES = ['Open', 'Denied', 'Underpaid', 'Reconciling', 'Reconciled'];
export const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(cents / 100);
export const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);
export const agingBucket = days => days <= 30 ? '0–30' : days <= 60 ? '31–60' : days <= 90 ? '61–90' : '91+';
export const balance = row => row.expectedCents - row.eraCents;
export const postingDifference = row => row.eraCents - row.pmsCents;
export const depositDifference = row => row.eraCents - row.bankCents;
export function filterRecords(rows, filters = {}) {
  return rows.filter(row => (!filters.payer || filters.payer === 'all' || row.payer === filters.payer)
    && (!filters.status || filters.status === 'all' || row.status === filters.status)
    && (!filters.aging || filters.aging === 'all' || agingBucket(row.agingDays) === filters.aging));
}
export function summarize(rows) {
  const totals = Object.fromEntries(['chargeCents', 'adjustmentCents', 'expectedCents', 'eraCents', 'pmsCents', 'bankCents'].map(key => [key, sum(rows, key)]));
  return {
    ...totals,
    count: rows.length,
    balanceCents: rows.reduce((total, row) => total + balance(row), 0),
    deniedCount: rows.filter(row => row.status === 'Denied').length,
    deniedCents: rows.filter(row => row.status === 'Denied').reduce((total, row) => total + balance(row), 0),
    underpaymentCents: rows.filter(row => row.status === 'Underpaid').reduce((total, row) => total + balance(row), 0),
    postingNetCents: rows.reduce((total, row) => total + postingDifference(row), 0),
    postingAbsoluteCents: rows.reduce((total, row) => total + Math.abs(postingDifference(row)), 0),
    depositNetCents: rows.reduce((total, row) => total + depositDifference(row), 0),
    depositAbsoluteCents: rows.reduce((total, row) => total + Math.abs(depositDifference(row)), 0),
    exceptionCount: rows.filter(row => row.status !== 'Reconciled').length
  };
}
export function agingGroups(rows) {
  return AGING_BUCKETS.map(label => ({ label, cents: rows.filter(row => agingBucket(row.agingDays) === label).reduce((total, row) => total + balance(row), 0) }));
}
export function payerGroups(rows) {
  return [...new Set(rows.map(row => row.payer))].sort().map(label => {
    const payerRows = rows.filter(row => row.payer === label);
    return { label, expectedCents: sum(payerRows, 'expectedCents'), eraCents: sum(payerRows, 'eraCents'), balanceCents: summarize(payerRows).balanceCents };
  });
}
export function denialGroups(rows) {
  const denied = rows.filter(row => row.status === 'Denied');
  return [...new Set(denied.map(row => row.cause))].map(label => ({ label, cents: denied.filter(row => row.cause === label).reduce((total, row) => total + balance(row), 0) })).sort((a, b) => b.cents - a.cents);
}
export function prioritize(rows) {
  const rank = { Denied: 0, Underpaid: 1, Reconciling: 2, Open: 3, Reconciled: 4 };
  return [...rows].sort((a, b) => rank[a.status] - rank[b.status] || b.agingDays - a.agingDays || a.id.localeCompare(b.id));
}
export function validateRecord(row) {
  const financialKeys = ['chargeCents', 'adjustmentCents', 'expectedCents', 'eraCents', 'pmsCents', 'bankCents'];
  if (!financialKeys.every(key => Number.isSafeInteger(row[key]) && row[key] >= 0)) throw new Error(`${row.id}: amounts must be nonnegative integer cents`);
  if (row.chargeCents !== row.adjustmentCents + row.expectedCents) throw new Error(`${row.id}: charge must equal contractual adjustment plus expected reimbursement`);
  if (row.eraCents > row.expectedCents) throw new Error(`${row.id}: this dataset does not model reimbursement overpayments`);
  if (!STATUSES.includes(row.status)) throw new Error(`${row.id}: unrecognized status`);
  if (!Number.isSafeInteger(row.agingDays) || row.agingDays < 0) throw new Error(`${row.id}: invalid age`);
  if (row.status === 'Reconciled' && (balance(row) !== 0 || postingDifference(row) !== 0 || depositDifference(row) !== 0)) throw new Error(`${row.id}: reconciled sources must agree`);
  if (row.status === 'Reconciling' && (balance(row) !== 0 || (postingDifference(row) === 0 && depositDifference(row) === 0))) throw new Error(`${row.id}: reconciling must isolate a source difference`);
  if (row.status === 'Underpaid' && !(row.eraCents > 0 && balance(row) > 0)) throw new Error(`${row.id}: underpaid needs a partial remittance`);
  return true;
}
