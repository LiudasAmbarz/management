(function (root) {
  'use strict';

  var CONSTANTS = {
    YEAR: 2026,
    MMA_MONTHLY: 1153,
    MMA_ANNUAL: 13836,
    MAX_NPD_MONTHLY: 747,
    MAX_NPD_ANNUAL: 8964,
    NPD_SLOPE: 0.49,
    NPD_ZERO_THRESHOLD_MONTHLY: 2677.49,
    GPM_RATE: 0.20,
    PSD_RATE: 0.0698,
    VSD_RATE: 0.1252,
    PENSION_II_RATE: 0.03,
    EMPLOYER_SODRA_RATE: 0.0177,
    PENSION_III_CAP: 1500,
    LENGVATA_INCOME_CAP_RATIO: 0.25,
    SIDE_GIG_EXPENSE_DEDUCTION: 0.30,
    SIDE_GIG_GPM_SIMPLIFIED_RATE: 0.05,
    KEBAB_PRICE_EUR: 6.5
  };

  function round2(n) {
    var num = Number(n) || 0;
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function clampNonNeg(n) {
    var num = Number(n);
    if (!Number.isFinite(num) || num < 0) return 0;
    return num;
  }

  function formatEur(n, opts) {
    var options = opts || {};
    var val = Number(n) || 0;
    var showSign = Boolean(options.showSign);
    var decimals = typeof options.decimals === 'number' ? options.decimals : 2;
    var absFormatted = Math.abs(val).toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
    if (val < -0.004) return '-€' + absFormatted;
    if (showSign && val > 0.004) return '+€' + absFormatted;
    return '€' + absFormatted;
  }

  function calculateMonthlyNpd(grossMonthly, applyNpd) {
    if (applyNpd === false) return 0;
    var gross = clampNonNeg(grossMonthly);
    if (gross === 0) return 0;
    if (gross <= CONSTANTS.MMA_MONTHLY) {
      return round2(Math.min(gross, CONSTANTS.MAX_NPD_MONTHLY));
    }
    var raw = CONSTANTS.MAX_NPD_MONTHLY - CONSTANTS.NPD_SLOPE * (gross - CONSTANTS.MMA_MONTHLY);
    return round2(Math.max(0, raw));
  }

  function calculateAnnualNpd(annualGross) {
    var gross = clampNonNeg(annualGross);
    if (gross === 0) return 0;
    if (gross <= CONSTANTS.MMA_ANNUAL) {
      return round2(Math.min(gross, CONSTANTS.MAX_NPD_ANNUAL));
    }
    var raw = CONSTANTS.MAX_NPD_ANNUAL - CONSTANTS.NPD_SLOPE * (gross - CONSTANTS.MMA_ANNUAL);
    return round2(Math.max(0, raw));
  }

  function calculatePayslip(input) {
    var opts = input || {};
    var grossMonthly = clampNonNeg(opts.grossMonthly);
    var applyNpd = opts.applyNpd !== false;
    var pensionII = Boolean(opts.pensionII);

    var npd = calculateMonthlyNpd(grossMonthly, applyNpd);
    var taxableBase = round2(Math.max(0, grossMonthly - npd));
    var gpm = round2(taxableBase * CONSTANTS.GPM_RATE);
    var psd = round2(grossMonthly * CONSTANTS.PSD_RATE);
    var vsd = round2(grossMonthly * CONSTANTS.VSD_RATE);
    var pension = pensionII ? round2(grossMonthly * CONSTANTS.PENSION_II_RATE) : 0;
    var totalEmployeeTaxes = round2(gpm + psd + vsd + pension);
    var net = round2(grossMonthly - totalEmployeeTaxes);
    var employerSodra = round2(grossMonthly * CONSTANTS.EMPLOYER_SODRA_RATE);
    var totalEmployerCost = round2(grossMonthly + employerSodra);
    var effectiveTaxPct = grossMonthly > 0 ? round2((totalEmployeeTaxes / grossMonthly) * 100) : 0;

    return {
      grossMonthly: round2(grossMonthly),
      applyNpd: applyNpd,
      pensionII: pensionII,
      npd: npd,
      taxableBase: taxableBase,
      gpm: gpm,
      psd: psd,
      vsd: vsd,
      pension: pension,
      totalEmployeeTaxes: totalEmployeeTaxes,
      net: net,
      employerSodra: employerSodra,
      totalEmployerCost: totalEmployerCost,
      effectiveTaxPct: effectiveTaxPct,
      annualGross: round2(grossMonthly * 12),
      annualNet: round2(net * 12)
    };
  }

  function calculateGpm311(input) {
    var opts = input || {};
    var annualGross = clampNonNeg(opts.annualGross);
    var switchedJobsNpdTrap = Boolean(opts.switchedJobsNpdTrap);
    var tuitionPaid = clampNonNeg(opts.tuitionPaid);
    var pensionIIIPaid = clampNonNeg(opts.pensionIIIPaid);
    var sideGigRevenue = clampNonNeg(opts.sideGigRevenue);

    var annualNpdEligible = calculateAnnualNpd(annualGross);

    // If switched jobs / mid-year raise / two employers applied NPD simultaneously,
    // employers withheld too little GPM during the year.
    var appliedNpdByEmployers = switchedJobsNpdTrap
      ? round2(Math.min(annualGross, annualNpdEligible + 950))
      : annualNpdEligible;

    var gpmWithheld = round2(Math.max(0, annualGross - appliedNpdByEmployers) * CONSTANTS.GPM_RATE);

    var cappedPensionIII = round2(Math.min(pensionIIIPaid, CONSTANTS.PENSION_III_CAP));
    var taxableEmploymentBeforeLengvata = round2(Math.max(0, annualGross - annualNpdEligible));
    var maxTotalLengvata = round2(taxableEmploymentBeforeLengvata * CONSTANTS.LENGVATA_INCOME_CAP_RATIO);
    var requestedLengvata = round2(tuitionPaid + cappedPensionIII);
    var totalDeductions = round2(Math.min(requestedLengvata, maxTotalLengvata));

    var finalTaxableEmployment = round2(Math.max(0, taxableEmploymentBeforeLengvata - totalDeductions));
    var employmentGpmDue = round2(finalTaxableEmployment * CONSTANTS.GPM_RATE);

    var sideGigAssumedExpenses = round2(sideGigRevenue * CONSTANTS.SIDE_GIG_EXPENSE_DEDUCTION);
    var sideGigTaxable = round2(Math.max(0, sideGigRevenue - sideGigAssumedExpenses));
    var sideGigGpm = round2(sideGigTaxable * CONSTANTS.SIDE_GIG_GPM_SIMPLIFIED_RATE);

    var totalGpmDue = round2(employmentGpmDue + sideGigGpm);
    var netBalance = round2(gpmWithheld - totalGpmDue);

    var npdAdjustmentTax = round2(Math.max(0, appliedNpdByEmployers - annualNpdEligible) * CONSTANTS.GPM_RATE);
    var lengvataTaxRefundValue = round2(totalDeductions * CONSTANTS.GPM_RATE);

    return {
      annualGross: round2(annualGross),
      switchedJobsNpdTrap: switchedJobsNpdTrap,
      tuitionPaid: round2(tuitionPaid),
      pensionIIIPaid: round2(pensionIIIPaid),
      cappedPensionIII: cappedPensionIII,
      sideGigRevenue: round2(sideGigRevenue),
      sideGigAssumedExpenses: sideGigAssumedExpenses,
      sideGigTaxable: sideGigTaxable,
      sideGigGpm: sideGigGpm,
      annualNpdEligible: annualNpdEligible,
      appliedNpdByEmployers: appliedNpdByEmployers,
      npdAdjustmentTax: npdAdjustmentTax,
      maxTotalLengvata: maxTotalLengvata,
      totalDeductions: totalDeductions,
      lengvataTaxRefundValue: lengvataTaxRefundValue,
      gpmWithheld: gpmWithheld,
      employmentGpmDue: employmentGpmDue,
      totalGpmDue: totalGpmDue,
      netBalance: netBalance,
      status: netBalance > 0.004 ? 'refund' : (netBalance < -0.004 ? 'due' : 'balanced')
    };
  }

  function solveMonthlyRate(cashPrice, monthlyPayment, months) {
    if (cashPrice <= 0 || monthlyPayment <= 0 || months <= 0) return 0;
    if (monthlyPayment * months <= cashPrice) return 0;

    // Solve PV(r) = monthlyPayment * (1 - (1+r)^-months) / r = cashPrice
    var low = 0.000001;
    var high = 1.0; // up to 100%/mo
    for (var i = 0; i < 60; i++) {
      var mid = (low + high) / 2;
      var pv = monthlyPayment * (1 - Math.pow(1 + mid, -months)) / mid;
      if (pv > cashPrice) {
        low = mid;
      } else {
        high = mid;
      }
    }
    return (low + high) / 2;
  }

  function calculateBnpl(input) {
    var opts = input || {};
    var cashPrice = clampNonNeg(opts.cashPrice);
    var monthlyPayment = clampNonNeg(opts.monthlyPayment);
    var months = Math.max(1, Math.round(clampNonNeg(opts.months) || 1));
    var adminFee = clampNonNeg(opts.adminFee);

    var totalPaid = round2(monthlyPayment * months + adminFee);
    var extraCost = round2(Math.max(0, totalPaid - cashPrice));
    var extraPct = cashPrice > 0 ? round2((extraCost / cashPrice) * 100) : 0;

    var apr = 0;
    if (totalPaid > cashPrice && cashPrice > 0 && monthlyPayment > 0) {
      // Include admin fee amortized via effective cash received (cashPrice - adminFee if positive) or solve on monthly cashflow
      var effectivePrincipal = Math.max(1, cashPrice - adminFee);
      var rMonth = solveMonthlyRate(effectivePrincipal, monthlyPayment, months);
      apr = round2(rMonth * 12 * 100);
    }

    var kebabEquivalent = Math.round(extraCost / CONSTANTS.KEBAB_PRICE_EUR);
    var invested10Yr = round2(extraCost * Math.pow(1.07, 10));
    var inflation3YrLossOnCash = round2(cashPrice * (1 - Math.pow(1 / 1.035, 3)));

    var verdict = 'zero';
    if (apr >= 25 || extraPct >= 20) verdict = 'trap';
    else if (extraCost > 0) verdict = 'costly';

    return {
      cashPrice: round2(cashPrice),
      monthlyPayment: round2(monthlyPayment),
      months: months,
      adminFee: round2(adminFee),
      totalPaid: totalPaid,
      extraCost: extraCost,
      extraPct: extraPct,
      apr: apr,
      kebabEquivalent: kebabEquivalent,
      invested10Yr: invested10Yr,
      inflation3YrLossOnCash: inflation3YrLossOnCash,
      verdict: verdict
    };
  }

  function calculateFlatBudget(input) {
    var opts = input || {};
    var netMonthly = clampNonNeg(opts.netMonthly);
    var rent = clampNonNeg(opts.rent);
    var utilities = clampNonNeg(opts.utilities);
    var depositMonths = clampNonNeg(opts.depositMonths !== undefined ? opts.depositMonths : 2);

    var housingTotal = round2(rent + utilities);
    var housingSharePct = netMonthly > 0 ? round2((housingTotal / netMonthly) * 100) : 0;
    var moveInCash = round2(rent + rent * depositMonths);
    var leftAfterHousing = round2(netMonthly - housingTotal);

    var band = 'dad-safe';
    if (housingSharePct > 45) band = 'danger';
    else if (housingSharePct >= 35) band = 'tight';

    return {
      netMonthly: round2(netMonthly),
      rent: round2(rent),
      utilities: round2(utilities),
      depositMonths: depositMonths,
      housingTotal: housingTotal,
      housingSharePct: housingSharePct,
      moveInCash: moveInCash,
      leftAfterHousing: leftAfterHousing,
      recommendedMaxHousing: round2(netMonthly * 0.35),
      wantsTarget20: round2(netMonthly * 0.30),
      savingsTarget20: round2(netMonthly * 0.20),
      band: band
    };
  }

  var api = {
    CONSTANTS: CONSTANTS,
    round2: round2,
    formatEur: formatEur,
    calculateMonthlyNpd: calculateMonthlyNpd,
    calculateAnnualNpd: calculateAnnualNpd,
    calculatePayslip: calculatePayslip,
    calculateGpm311: calculateGpm311,
    calculateBnpl: calculateBnpl,
    calculateFlatBudget: calculateFlatBudget
  };

  root.MoneyDad = root.MoneyDad || {};
  root.MoneyDad.TaxMath = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
