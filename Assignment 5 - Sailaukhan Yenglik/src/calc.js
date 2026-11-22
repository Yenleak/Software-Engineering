// Core calculations for splitting shared expenses

// R2: money is counted in whole cents to avoid floating point errors
const toCents = (x) => Math.round(x * 100);

export function totalSpent(expenses) {
  return expenses.reduce((sum, e) => sum + toCents(e.amount), 0) / 100;
}

// R1: reject invalid input with a clear message
function assertValidInput(participants, expenses) {
  if (!Array.isArray(participants) || participants.length === 0) {
    throw new RangeError('At least one participant is required.');
  }
  for (const e of expenses) {
    if (typeof e.amount !== 'number' || !Number.isFinite(e.amount) || e.amount <= 0) {
      throw new RangeError('Each expense amount must be a number greater than 0.');
    }
    if (!participants.includes(e.payer)) {
      throw new RangeError('Unknown payer: ' + e.payer);
    }
  }
}

// balance > 0: the person is owed money; balance < 0: the person owes money
export function computeBalances(participants, expenses) {
  assertValidInput(participants, expenses);
  const totalCents = expenses.reduce((sum, e) => sum + toCents(e.amount), 0);
  const base = Math.floor(totalCents / participants.length);
  const extra = totalCents - base * participants.length; // leftover cents
  const cents = {};
  for (const p of participants) cents[p] = 0;
  for (const e of expenses) cents[e.payer] += toCents(e.amount);
  // the first people in the list carry the leftover cents
  participants.forEach((p, i) => {
    cents[p] -= base + (i < extra ? 1 : 0);
  });
  const balances = {};
  for (const p of participants) balances[p] = cents[p] / 100;
  return balances;
}

// Suggest who pays whom so that every balance becomes zero
export function settle(balances) {
  const debtors = [];
  const creditors = [];
  for (const [name, bal] of Object.entries(balances)) {
    const c = toCents(bal);
    if (c < 0) debtors.push({ name, cents: -c });
    else if (c > 0) creditors.push({ name, cents: c });
  }
  debtors.sort((a, b) => b.cents - a.cents);
  creditors.sort((a, b) => b.cents - a.cents);

  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].cents, creditors[j].cents);
    transfers.push({ from: debtors[i].name, to: creditors[j].name, amount: pay / 100 });
    debtors[i].cents -= pay;
    creditors[j].cents -= pay;
    if (debtors[i].cents === 0) i++;
    if (creditors[j].cents === 0) j++;
  }
  return transfers;
}
