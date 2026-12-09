import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const VmiEngine = require('../vmi.js');

// 1. Refund profile: 18000 gross + 1600 uni tuition -> +320.00 EUR refund
const refundState = VmiEngine.createProfileState('refund');
const refundOut = VmiEngine.calculateDeclaration(refundState);
assert.equal(refundOut.status, 'refund');
assert.equal(refundOut.claimedLengvata, 1600);
assert.equal(refundOut.balance, 320.00, 'Refund profile should yield +320.00 EUR refund');

// 2. NPD recalculation tax-due profile: two employers over-applied NPD by 950 EUR -> -190.00 EUR owed
const dueState = VmiEngine.createProfileState('due');
const dueOut = VmiEngine.calculateDeclaration(dueState);
assert.equal(dueOut.status, 'due');
assert.equal(dueOut.balance, -190.00, 'NPD trap profile should yield -190.00 EUR owed');

// 3. Individuali veikla profile: 6000 EUR revenue, 30% assumed expenses (1800) -> 4200 profit * 5% = 210.00 EUR owed
const ivState = VmiEngine.createProfileState('iv');
const ivOut = VmiEngine.calculateDeclaration(ivState);
assert.equal(ivOut.ivExpenses, 1800.00);
assert.equal(ivOut.ivProfit, 4200.00);
assert.equal(ivOut.ivGpmDue, 210.00);
assert.equal(ivOut.status, 'due');
assert.equal(ivOut.balance, -210.00);

console.log('All Mock VMI GPM311 tax profile tests passed!');
