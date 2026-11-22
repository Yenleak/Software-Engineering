// Output formatting. Each format is a small strategy with two functions.

const text = {
  summary(balances, total) {
    const lines = ['Total spent: ' + total.toFixed(2)];
    for (const [name, bal] of Object.entries(balances)) {
      lines.push(name + ': ' + (bal >= 0 ? 'is owed ' : 'owes ') + Math.abs(bal).toFixed(2));
    }
    return lines.join('\n');
  },
  transfers(list) {
    if (list.length === 0) return 'Everyone is settled.';
    return list.map((t) => t.from + ' pays ' + t.to + ' ' + t.amount.toFixed(2)).join('\n');
  },
};

const csv = {
  summary(balances, total) {
    const lines = ['name,balance'];
    for (const [name, bal] of Object.entries(balances)) lines.push(name + ',' + bal);
    lines.push('TOTAL,' + total);
    return lines.join('\n');
  },
  transfers(list) {
    return ['from,to,amount', ...list.map((t) => t.from + ',' + t.to + ',' + t.amount)].join('\n');
  },
};

const json = {
  summary: (balances, total) => JSON.stringify({ total, balances }, null, 2),
  transfers: (list) => JSON.stringify({ transfers: list }, null, 2),
};

const FORMATTERS = { text, csv, json };

function pick(format) {
  // Object.hasOwn: a name such as "constructor" must not be accepted as a format
  if (!Object.hasOwn(FORMATTERS, format)) throw new Error('Unknown format: ' + format);
  return FORMATTERS[format];
}

export const formatSummary = (balances, total, format) => pick(format).summary(balances, total);
export const formatTransfers = (transfers, format) => pick(format).transfers(transfers);
