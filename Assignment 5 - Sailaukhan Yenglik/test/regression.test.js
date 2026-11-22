import { test } from 'node:test';
import assert from 'node:assert/strict';
import { totalSpent, computeBalances, settle } from '../src/calc.js';
import { formatSummary, formatTransfers } from '../src/format.js';

const trip = {
  people: ['Aigerim', 'Dana', 'Nurlan', 'Timur'],
  expenses: [
    { payer: 'Aigerim', amount: 120.5 },
    { payer: 'Dana', amount: 45.2 },
    { payer: 'Nurlan', amount: 80 },
    { payer: 'Aigerim', amount: 15.3 },
  ],
};

// ---------- R1: invalid input must be rejected with a clear error ----------
test('R1: a negative amount is rejected', () => {
  assert.throws(() => computeBalances(['A', 'B'], [{ payer: 'A', amount: -50 }]), /amount/i);
});
test('R1: an amount that is not a number is rejected ("abc", "20", NaN, Infinity)', () => {
  for (const amount of ['abc', '20', NaN, Infinity]) {
    assert.throws(() => computeBalances(['A', 'B'], [{ payer: 'A', amount }]), /amount/i);
  }
});
test('R1: an amount of zero is rejected', () => {
  assert.throws(() => computeBalances(['A', 'B'], [{ payer: 'A', amount: 0 }]), /amount/i);
});
test('R1: an empty list of participants is rejected', () => {
  assert.throws(() => computeBalances([], [{ payer: 'A', amount: 30 }]), /participant/i);
});
test('R1: an unknown payer is rejected', () => {
  assert.throws(() => computeBalances(['A', 'B'], [{ payer: 'Zoe', amount: 30 }]), /payer/i);
});
test('R1: valid input still works (regression)', () => {
  const b = computeBalances(['A', 'B'], [{ payer: 'A', amount: 30 }]);
  assert.deepEqual(b, { A: 15, B: -15 });
});

// ---------- R2: money must be exact to the cent ----------
const isCents = (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;

test('R2: 0.1 + 0.2 is exactly 0.3', () => {
  assert.equal(totalSpent([{ amount: 0.1 }, { amount: 0.2 }]), 0.3);
});
test('R2: 100 shared by 3 gives balances that add up to exactly zero cents', () => {
  const b = computeBalances(['A', 'B', 'C'], [{ payer: 'A', amount: 100 }]);
  assert.equal(Math.round(Object.values(b).reduce((s, x) => s + x, 0) * 100), 0);
  for (const v of Object.values(b)) assert.ok(isCents(v), 'not a cent value: ' + v);
});
test('R2: 100 shared by 3 gives transfers of 33.33 and 33.33 (the extra cent stays with the first person)', () => {
  const t = settle(computeBalances(['A', 'B', 'C'], [{ payer: 'A', amount: 100 }]));
  assert.deepEqual(t, [
    { from: 'B', to: 'A', amount: 33.33 },
    { from: 'C', to: 'A', amount: 33.33 },
  ]);
});
test('R2: csv and json outputs never show more than 2 decimals', () => {
  const b = computeBalances(trip.people, trip.expenses);
  const t = settle(b);
  const total = totalSpent(trip.expenses);
  for (const format of ['csv', 'json']) {
    const out = formatSummary(b, total, format) + '\n' + formatTransfers(t, format);
    assert.ok(!/\d\.\d{3,}/.test(out), format + ' output has a long decimal number');
  }
});
test('R2: AC3 still holds - the transfers settle every balance exactly', () => {
  const b = computeBalances(trip.people, trip.expenses);
  const cents = Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round(v * 100)]));
  for (const t of settle(b)) {
    cents[t.from] += Math.round(t.amount * 100);
    cents[t.to] -= Math.round(t.amount * 100);
  }
  for (const v of Object.values(cents)) assert.equal(v, 0);
});
