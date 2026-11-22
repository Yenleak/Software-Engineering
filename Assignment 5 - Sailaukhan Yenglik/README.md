# Expense Splitter

A small command line tool that splits shared expenses between friends and
shows who should pay whom. All data in this repository is fictional.

## Requirements
- Node.js 20 or newer (the tests use the built-in `node:test` runner)
- No dependencies and no build step

## Run
```
npm start
```
Use another file or output format:
```
node src/cli.js data/trip.json csv
```
Supported formats: `text` (default), `csv`, `json`.

## Test
```
npm test
```
There is no lint script, no type check and no build step in this project.

## Project map
- `src/calc.js`   money rules (totalSpent, computeBalances, settle); money is counted in whole cents
- `src/format.js` output formats as small strategies (text, csv, json)
- `src/cli.js`    reads a JSON file and prints the summary and the transfers
- `test/`         automated tests
- `data/trip.json` fictional example data
- `AGENTS.md`     rules for coding agents (safe commands, forbidden actions, review gates)

## Acceptance criteria
AC1 total equals the sum of the expenses. AC2 balances add up to zero.
AC3 the suggested transfers settle every balance with at most n-1 transfers.
AC4 every output format lists every participant and the total.
AC5 calculations never change the input data.

## Input rules
Each amount must be a number greater than 0, each payer must be a participant,
and there must be at least one participant. Invalid input is rejected with an error.
