import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Vmi = require('../vmi.js');

// 1. Refund profile: 18000 gross + 1600 uni tuition -> +320.00 EUR refund
const refundState = Vmi.createProfileState('refund');
const refundOut = Vmi.calculateDeclaration(refundState);
assert.equal(refundOut.status, 'refund');
assert.equal(refundOut.claimedLengvata, 1600);
assert.equal(refundOut.lengvataTaxSaved, 320.00);
assert.equal(refundOut.balance, 320.00);

// 2. NPD recalculation tax-due profile: two employers over-applied NPD by 950 EUR -> -190.00 EUR owed
const dueState = Vmi.createProfileState('due');
const dueOut = Vmi.calculateDeclaration(dueState);
assert.equal(dueOut.status, 'due');
assert.equal(dueOut.balance, -190.00);

// 3. Individuali veikla profile: 14400 work + 4200 IV profit -> GMP 18600 -> MNPD 5953.44 -> balance -621.60
const ivState = Vmi.createProfileState('iv');
const ivOut = Vmi.calculateDeclaration(ivState);
assert.equal(ivOut.ivExpenses, 1800.00);
assert.equal(ivOut.ivProfit, 4200.00);
assert.equal(ivOut.ivGpmDue, 210.00);
assert.equal(ivOut.annualNpd, 5953.44);
assert.equal(ivOut.workGpmDue, 1689.31);
assert.equal(ivOut.balance, -621.60);

// 4. 2025 2nd MNPD bracket (28647.48 < GMP < 34370.67) and zero threshold (>= 34370.67)
assert.equal(Vmi.calculateAnnualNpd(30000, 30000, 'none', true), 786.72);
assert.equal(Vmi.calculateAnnualNpd(35000, 35000, 'none', true), 0);

// 5. 2025 progressive Individuali veikla tax credit (5% <= 20k, midpoint 10% at 27.5k, 15% >= 35k)
assert.equal(Vmi.calculateIvGpm(10000), 500.00);
assert.equal(Vmi.calculateIvGpm(27500), 2750.00);
assert.equal(Vmi.calculateIvGpm(40000), 6000.00);

// 6. Sodra sickness benefit taxed at 15% (not 20%)
const sodraState = Vmi.createProfileState('refund');
sodraState.groupB.employers = [{ id: 1, employer: 'UAB', code: '01', country: 'LT', gross: 0, gpmWithheld: 0 }];
sodraState.groupB.hasSodra = 'taip';
sodraState.groupB.sodraAmount = 450;
sodraState.groupB.sodraGpmWithheld = 67.50;
sodraState.groupG.hasTuition = 'ne';
sodraState.groupG.tuitionAmount = 0;
const sodraOut = Vmi.calculateDeclaration(sodraState);
assert.equal(sodraOut.sodraGpmDue, 67.50);
assert.equal(sodraOut.balance, 0.00);

// 7. Group E P2P interest (15% from €1) vs Deposit interest (€500 exempt)
const intState = Vmi.createProfileState('refund');
intState.groupG.hasTuition = 'ne';
intState.groupG.tuitionAmount = 0;
intState.groupE.hasInt = 'taip';
intState.groupE.interest = 200; // exempt
intState.groupE.p2pInterest = 200; // 15% = 30.00
const intOut = Vmi.calculateDeclaration(intState);
assert.equal(intOut.groupEGpmDue, 30.00);

// 8. Group F other income taxed at 15% (not 20%)
const otherState = Vmi.createProfileState('refund');
otherState.groupG.hasTuition = 'ne';
otherState.groupG.tuitionAmount = 0;
otherState.groupF.hasOther = 'taip';
otherState.groupF.otherAmount = 1000;
otherState.groupF.otherGpmWithheld = 0;
const otherOut = Vmi.calculateDeclaration(otherState);
assert.equal(otherOut.groupFGpmDue, 150.00);

// 9. Non-resident gets 0 MNPD and 0 lengvatos + validation warning; empty IBAN blocks refund submission
const nonResState = Vmi.createProfileState('refund');
nonResState.groupA.resident = 'ne';
nonResState.groupA.iban = '';
const nonResOut = Vmi.calculateDeclaration(nonResState);
assert.equal(nonResOut.annualNpd, 0);
assert.equal(nonResOut.claimedLengvata, 0);
const valRes = Vmi.validateDeclaration(nonResState, nonResOut);
assert.ok(valRes.warnings.length >= 1, 'Non-resident should produce warning');

const missingIbanState = Vmi.createProfileState('refund');
missingIbanState.groupA.iban = '';
const missingIbanVal = Vmi.validateDeclaration(missingIbanState, Vmi.calculateDeclaration(missingIbanState));
assert.equal(missingIbanVal.isValid, false, 'Empty IBAN on refund must block submission');

console.log('All 9 comprehensive 2025 Lithuanian GPM311 audit tests passed!');
