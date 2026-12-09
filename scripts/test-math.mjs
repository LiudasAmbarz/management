import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const TaxMath = require('../shared/tax-math.js');
const Data = require('../shared/dad-data.js');
const AI = require('../shared/dad-ai.js');

// 1. 2026 Lithuania Payslip benchmarks
const p1500 = TaxMath.calculatePayslip({ grossMonthly: 1500, applyNpd: true, pensionII: false });
assert.equal(p1500.npd, 576.97, '1500 gross NPD should be 576.97');
assert.equal(p1500.gpm, 184.61, '1500 gross GPM should be 184.61');
assert.equal(p1500.psd, 104.70, '1500 gross PSD should be 104.70');
assert.equal(p1500.vsd, 187.80, '1500 gross VSD should be 187.80');
assert.equal(p1500.net, 1022.89, '1500 gross Neto should be 1022.89');

const p3000 = TaxMath.calculatePayslip({ grossMonthly: 3000, applyNpd: true, pensionII: false });
assert.equal(p3000.npd, 0, '3000 gross NPD should be 0');
assert.equal(p3000.gpm, 600.00, '3000 gross GPM should be 600.00');
assert.equal(p3000.net, 1815.00, '3000 gross Neto should be 1815.00');

const p1153 = TaxMath.calculatePayslip({ grossMonthly: 1153, applyNpd: true, pensionII: false });
assert.equal(p1153.npd, 747.00, '1153 MMA gross NPD should be 747.00');
assert.equal(p1153.net, 846.96, '1153 MMA gross Neto should be 846.96');

// 2. VMI GPM311 Refund & NPD Trap scenarios
const vmiRefund = TaxMath.calculateGpm311({
  annualGross: 18000,
  switchedJobsNpdTrap: false,
  tuitionPaid: 1600,
  pensionIIIPaid: 0,
  sideGigRevenue: 0
});
assert.equal(vmiRefund.status, 'refund');
assert.equal(vmiRefund.netBalance, 320.00, '1600 tuition at 20% GPM should refund 320.00');

const vmiTrap = TaxMath.calculateGpm311({
  annualGross: 19200,
  switchedJobsNpdTrap: true,
  tuitionPaid: 0,
  pensionIIIPaid: 0,
  sideGigRevenue: 0
});
assert.equal(vmiTrap.status, 'due');
assert.equal(vmiTrap.netBalance, -190.00, '950 over-applied NPD at 20% should owe 190.00');

// 3. BNPL APR & Flat Affordability
const bnplTrap = TaxMath.calculateBnpl({ cashPrice: 499, monthlyPayment: 29, months: 24, adminFee: 25 });
assert.equal(bnplTrap.totalPaid, 721.00);
assert.equal(bnplTrap.extraCost, 222.00);
assert.ok(bnplTrap.apr > 30, 'Effective APR for 499 couch trap should exceed 30%');
assert.equal(bnplTrap.verdict, 'trap');

const bnplZero = TaxMath.calculateBnpl({ cashPrice: 499, monthlyPayment: 41.58, months: 12, adminFee: 0 });
assert.equal(bnplZero.verdict, 'zero');

const flatCheck = TaxMath.calculateFlatBudget({ netMonthly: 1022.89, rent: 450, utilities: 140, depositMonths: 2 });
assert.equal(flatCheck.moveInCash, 1350.00);
assert.equal(flatCheck.band, 'danger');

// 4. Offline Context-Aware Dad AI
const aiAnswer = AI.offlineAskDad('Why do I owe VMI money if I switched jobs?', {
  vmi: vmiTrap,
  payslip: p1500,
  bnpl: bnplTrap,
  flat: flatCheck,
  segment: Data.CUSTOMER_SEGMENTS.student
});
assert.ok(aiAnswer.includes('€190.00'), 'AI response should interpolate live €190.00 NPD trap figure');
assert.ok(Data.DAD_JOKES.length >= 20, 'Should include at least 20 dad jokes');

console.log('All Money Dad 2026 tax math, BNPL APR, flat budget & AI tests passed!');
