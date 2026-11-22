import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatSummary, formatTransfers } from '../src/format.js';

const balances = { Aigerim: 60.5, Dana: -20 };
const transfers = [{ from: 'Dana', to: 'Aigerim', amount: 20 }];

for (const format of ['text', 'csv', 'json']) {
  test('AC4: ' + format + ' summary lists every person and the total', () => {
    const out = formatSummary(balances, 100, format);
    assert.ok(out.includes('Aigerim') && out.includes('Dana') && out.includes('100'));
  });
}

test('AC4: json transfers can be parsed', () => {
  const data = JSON.parse(formatTransfers(transfers, 'json'));
  assert.equal(data.transfers[0].to, 'Aigerim');
});

test('csv transfers have a header and one row per transfer', () => {
  const lines = formatTransfers(transfers, 'csv').split('\n');
  assert.equal(lines[0], 'from,to,amount');
  assert.equal(lines.length, 2);
});

test('an unknown format is rejected', () => {
  assert.throws(() => formatSummary(balances, 100, 'xml'), /Unknown format/);
});

test('the format name "constructor" is rejected as unknown', () => {
  assert.throws(() => formatSummary(balances, 100, 'constructor'), /Unknown format/);
  assert.throws(() => formatTransfers(transfers, 'constructor'), /Unknown format/);
});
