import { test } from 'node:test';
import assert from 'node:assert/strict';
import { totalSpent, computeBalances, settle } from '../src/calc.js';

const people = ['Aigerim', 'Dana', 'Nurlan', 'Timur'];
const expenses = () => [
  { payer: 'Aigerim', amount: 120.5 },
  { payer: 'Dana', amount: 45.2 },
  { payer: 'Nurlan', amount: 80 },
  { payer: 'Aigerim', amount: 15.3 },
];

test('AC1: total spent is the sum of all expenses', () => {
  assert.ok(Math.abs(totalSpent(expenses()) - 261) < 0.01);
});

test('AC2: the person who paid most is owed money', () => {
  const b = computeBalances(people, expenses());
  assert.ok(b.Aigerim > 0);
  assert.ok(b.Timur < 0);
});

test('AC2: balances add up to zero', () => {
  const b = computeBalances(people, expenses());
  const sum = Object.values(b).reduce((s, x) => s + x, 0);
  assert.ok(Math.abs(sum) < 0.01);
});

test('AC3: applying the transfers brings every balance to zero', () => {
  const b = computeBalances(people, expenses());
  const after = { ...b };
  for (const t of settle(b)) {
    after[t.from] += t.amount;
    after[t.to] -= t.amount;
  }
  for (const v of Object.values(after)) assert.ok(Math.abs(v) < 0.01);
});

test('AC3: at most n-1 transfers are suggested', () => {
  assert.ok(settle(computeBalances(people, expenses())).length <= people.length - 1);
});

test('AC5: calculations do not change the input data', () => {
  const e = expenses();
  const p = [...people];
  const before = JSON.stringify({ e, p });
  const b = computeBalances(p, e);
  settle(b);
  assert.equal(JSON.stringify({ e, p }), before);
});

test('a settled group needs no transfers', () => {
  assert.deepEqual(settle({ A: 0, B: 0 }), []);
});
