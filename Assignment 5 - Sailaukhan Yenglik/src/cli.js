import { readFileSync } from 'node:fs';
import { totalSpent, computeBalances, settle } from './calc.js';
import { formatSummary, formatTransfers } from './format.js';

const [file, format = 'text'] = process.argv.slice(2);
const data = JSON.parse(readFileSync(file, 'utf8'));

const total = totalSpent(data.expenses);
const balances = computeBalances(data.participants, data.expenses);

console.log(formatSummary(balances, total, format));
console.log(formatTransfers(settle(balances), format));
