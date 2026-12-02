import { sitePageUrl } from '../scripts/site-config.mjs';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { AGING_BUCKETS, STATUSES, validateRecord, filterRecords, summarize, agingGroups, payerGroups, denialGroups, balance, postingDifference, depositDifference, prioritize } from './finance.mjs';
import { renderMetrics, renderWorkQueue, renderReconciliationRows, renderRecord } from './render.mjs';

const data = JSON.parse(await readFile(new URL('../content/v2-experiences.json', import.meta.url), 'utf8'));
const rows = data.ledger;
assert.equal(data.universe.length, 17, 'The complete cycle must contain 17 stages');
assert.equal(data.journey.length, 7, 'The claim journey must retain all seven complications');
assert.equal(data.detective.length, 7, 'All seven investigation cases must be available');
assert.equal(rows.length, 18, 'Ledger reference fixture has 18 synthetic accounts');
assert.equal(new Set(rows.map(row => row.id)).size, rows.length, 'Account IDs must be unique');
assert.equal(new Set(data.universe.map(stage => stage.id)).size, data.universe.length, 'Stage IDs must be unique');
for (const stage of data.universe) {
  for (const key of ['purpose','challenge','risk','expertise','control','next']) assert.ok(stage[key]?.length > 20, `${stage.id}: missing substantive ${key}`);
  for (const connection of stage.connects) assert.ok(data.universe.some(item => item.id === connection), `${stage.id}: unknown connection`);
}
for (const scenario of data.detective) {
  assert.ok(scenario.evidence.length >= 6, `${scenario.id}: investigation needs multiple evidence sources`);
  for (const key of ['cause','resolution','prevention','uncertainty']) assert.ok(scenario[key]?.length > 40, `${scenario.id}: missing reasoning`);
}
rows.forEach(validateRecord);

const totals = summarize(rows);
assert.equal(totals.chargeCents, 2875000);
assert.equal(totals.adjustmentCents, 885000);
assert.equal(totals.expectedCents, 1990000);
assert.equal(totals.eraCents, 1065000);
assert.equal(totals.pmsCents, 1062000);
assert.equal(totals.bankCents, 960000);
assert.equal(totals.balanceCents, 925000);
assert.equal(totals.underpaymentCents, 75000);
assert.equal(totals.deniedCents, 610000);
assert.equal(totals.deniedCount, 5);
assert.equal(totals.postingNetCents, 3000, 'Opposing posting differences must net to $30');
assert.equal(totals.postingAbsoluteCents, 7000, 'Absolute posting differences must retain $70 of mismatches');
assert.equal(totals.depositAbsoluteCents, 105000);
assert.equal(postingDifference(rows.find(row => row.id === 'SYN-113')), -2000, 'Posting excess must preserve its negative sign');
assert.equal(depositDifference(rows.find(row => row.id === 'SYN-117')), 100000, 'Deposit-timing difference must remain separate from expected AR');
assert.deepEqual(agingGroups(rows).map(group => group.cents), [150000,120000,245000,410000]);
assert.deepEqual(payerGroups(rows).map(group => group.balanceCents), [255000,400000,270000]);

let combinations = 0;
for (const payer of ['all','Cedar','Harbor','Meridian']) {
  for (const status of ['all', ...STATUSES]) {
    for (const aging of ['all', ...AGING_BUCKETS]) {
      const selected = filterRecords(rows, { payer, status, aging });
      const t = summarize(selected);
      assert.equal(t.chargeCents - t.adjustmentCents, t.expectedCents, 'Filtered contractual identity');
      assert.equal(t.expectedCents - t.eraCents, t.balanceCents, 'Filtered expected balance identity');
      assert.equal(t.eraCents - t.pmsCents, t.postingNetCents, 'Filtered posting identity');
      assert.equal(t.eraCents - t.bankCents, t.depositNetCents, 'Filtered deposit identity');
      assert.ok(t.postingAbsoluteCents >= Math.abs(t.postingNetCents), 'Net differences must not overstate gross mismatch');
      assert.equal(agingGroups(selected).reduce((n, group) => n + group.cents, 0), t.balanceCents, 'Aging chart must reconcile to filtered balance');
      assert.equal(payerGroups(selected).reduce((n, group) => n + group.expectedCents, 0), t.expectedCents, 'Payer chart must reconcile to filtered expected total');
      assert.equal(payerGroups(selected).reduce((n, group) => n + group.eraCents, 0), t.eraCents, 'Payer chart must reconcile to filtered remittance');
      assert.equal(denialGroups(selected).reduce((n, group) => n + group.cents, 0), t.deniedCents, 'Denial breakdown must reconcile to denied balance');
      assert.equal(prioritize(selected).length, selected.length, 'Work queue must retain all filtered rows');
      assert.ok(Object.values(t).every(Number.isSafeInteger), 'All totals must remain integer cents or counts');
      combinations += 1;
    }
  }
}
assert.deepEqual(filterRecords(rows, { payer:'Cedar', status:'Denied', aging:'91+' }).map(row => row.id), ['SYN-107'], 'Filters combine using AND');
const empty = filterRecords(rows, { payer:'Harbor', status:'Underpaid' });
assert.equal(empty.length, 0);
assert.equal(summarize(empty).expectedCents, 0);
assert.match(renderMetrics(empty), /\$0\.00/);
assert.match(renderWorkQueue(empty), /No accounts match/);
assert.match(renderReconciliationRows(empty), /No accounts match/);
assert.match(renderRecord(undefined), /Choose a different filter/);
assert.ok(!renderRecord(rows[3]).includes('NaN'));
assert.equal(balance(rows[3]), 0, 'A posting discrepancy must not be counted as expected AR');

const routes = ['index.html','revenue-universe.html','claim-journey.html','denial-detective.html','integrity-lab.html'];
for (const route of routes) {
  const html = await readFile(new URL(route, import.meta.url), 'utf8');
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, `${route}: exactly one primary heading`);
  assert.ok(html.includes(sitePageUrl('experiences/' + route)), `${route}: base-path-safe canonical`);
  assert.ok(html.includes('mailto:saiyad.aseef@gmail.com') && html.includes('tel:+19718371034'), `${route}: static contact links`);
  assert.ok(html.includes('content="width=device-width, initial-scale=1"'), `${route}: responsive viewport`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, `${route}: IDs must be unique`);
  for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const href = match[1];
    if (/^(?:https?:|mailto:|tel:|data:)/.test(href)) continue;
    const target = href.split(/[?#]/)[0];
    if (target.startsWith('../')) continue; // The integrated site checker owns routes outside this directory.
    await stat(new URL(target, import.meta.url));
  }
}
const universe = await readFile(new URL('revenue-universe.html', import.meta.url), 'utf8');
assert.equal((universe.match(/class="universe-stage"/g) || []).length, 17, 'All stage information must exist without JavaScript');
const journey = await readFile(new URL('claim-journey.html', import.meta.url), 'utf8');
assert.equal((journey.match(/class="journey-chapter"/g) || []).length, 7, 'All story chapters must exist without JavaScript');
const detective = await readFile(new URL('denial-detective.html', import.meta.url), 'utf8');
assert.equal((detective.match(/class="detective-case"/g) || []).length, 7, 'All scenario reasoning must exist without JavaScript');
const lab = await readFile(new URL('integrity-lab.html', import.meta.url), 'utf8');
for (const row of rows) assert.ok(lab.includes(row.id), `Static ledger must retain ${row.id}`);
console.log(`Experience checks passed: 5 static routes, 17 stages, 7 journey chapters, 7 investigations, 18 financial records, ${combinations} filter combinations. Financial identities, chart totals, empty states and source reconciliation verified.`);
