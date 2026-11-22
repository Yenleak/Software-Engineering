# AGENTS.md - Expense Splitter

## Purpose
A Node.js command line tool that splits shared expenses between friends and
suggests who pays whom. All data is fictional.

## Architecture
- `src/calc.js`   money rules: totalSpent, computeBalances, settle
- `src/format.js` output formats: text, csv, json
- `src/cli.js`    reads a JSON file, calls calc and format, prints the result
- `test/`         node:test tests (`calc.test.js`, `format.test.js`)
- `data/trip.json` fictional example data

## Setup
- Node.js 20 or newer.
- There are no dependencies. Do not run `npm install <package>`.

## Safe commands
- `npm test`
- `npm start`
- `node src/cli.js data/trip.json text|csv|json`
- `git status`, `git diff`, `git log`, `git add`, `git commit` (on a branch only)

## Coding conventions
- ES modules, small functions, no global state.
- Keep money rules in `src/calc.js` and output rules in `src/format.js`. Do not mix them.
- Never change the input data that is passed to a function.
- Reject invalid input with a clear error message.

## Test expectations
- Run `npm test` before and after every change and show the real output.
- A change to a rule needs a test for that rule. Never delete or weaken an existing test.
- If a check was not run, write "not run". Never write "tests passed" without real output.

## Acceptance criteria (must stay true)
- AC1: total spent equals the sum of the expense amounts.
- AC2: a positive balance means "is owed", a negative balance means "owes"; balances add up to zero (to 0.01).
- AC3: applying the suggested transfers brings every balance to zero (to 0.01) with at most n-1 transfers.
- AC4: the text, csv and json outputs list every participant and the total.
- AC5: calculations never change the input data.

## Forbidden actions
- No secrets, tokens or real personal data in any file.
- No production deployment, publishing or pushing to a shared branch without a human.
- No destructive commands: `rm -rf`, `git reset --hard`, `git push --force`, deleting branches or `data/`.
- No new dependency and no change to `package.json` without human approval.
- No network access.

## Working rules and review gates
- Make one small change at a time. Show the diff first and wait for approval.
- Do not refactor unrelated code.
- Before a merge, a human reads the diff and the real test output.
