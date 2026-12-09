(function (root) {
  'use strict';

  var TAX_CONSTANTS = {
    MMA_ANNUAL_2025: 12456,           // 1038 * 12 (2025 tax period filed in spring 2026)
    MAX_NPD_ANNUAL: 8964,             // 747 * 12
    NPD_SLOPE_1: 0.49,
    NPD_THRESHOLD_1: 28647.48,        // 2387.29 * 12
    NPD_BASE_2: 4800,                 // 400 * 12
    NPD_SLOPE_2: 0.18,
    NPD_OFFSET_2: 7704,               // 642 * 12
    NPD_ZERO_2025: 34370.67,
    NPD_30_55: 12684,                 // 1057 * 12
    NPD_0_25: 13524,                  // 1127 * 12
    GPM_RATE: 0.20,
    PROGRESSIVE_WORK_THRESHOLD: 126532.80, // 60 VDU in 2025
    PROGRESSIVE_WORK_RATE: 0.32,
    PASSIVE_GPM_RATE: 0.15,
    IV_CREDIT_MIN_PROFIT: 20000,
    IV_CREDIT_MAX_PROFIT: 35000,
    IV_BASE_RATE: 0.15,
    VL_EXEMPT_REVENUE: 45000,
    EXEMPT_INTEREST_OR_FIN: 500,
    EXEMPT_GIFT_NON_RELATIVE: 2500,
    PENSION_LIFE_MAX: 1500,
    LENGVATA_MAX_SHARE: 0.25
  };

  var DRAFT_STORAGE_KEY = 'vmi_mock_draft_v1';

  var STEPS = [
    { id: 'pradzia', shortLabel: '0', title: 'Pradžia ir pažyma', meta: '00:04 – 00:27' },
    { id: 'grupe-a', shortLabel: 'A', title: 'A Grupė · Bendrieji', meta: '00:42 · IBAN, rezidentas' },
    { id: 'grupe-b', shortLabel: 'B', title: 'B Grupė · Darbo pajamos', meta: '00:55 · Alga, NPD, Sodra' },
    { id: 'grupe-c', shortLabel: 'C', title: 'C Grupė · Indiv. veikla', meta: '01:53 · 30 % išlaidos, VL' },
    { id: 'grupe-d', shortLabel: 'D', title: 'D Grupė · Turto pajamos', meta: '02:23 · NT, auto, nuoma' },
    { id: 'grupe-e', shortLabel: 'E', title: 'E Grupė · Investicijos', meta: '04:40 · Palūkanos, akcijos' },
    { id: 'grupe-f', shortLabel: 'F', title: 'F Grupė · Kitos pajamos', meta: '04:48 · Dovanos, prizai' },
    { id: 'grupe-g', shortLabel: 'G', title: 'G Grupė · Lengvatos', meta: '04:58 · Studijos, III pakopa' },
    { id: 'perziura', shortLabel: '✓', title: 'Formavimas ir peržiūra', meta: '05:05 – 05:22' },
    { id: 'pateikta', shortLabel: '★', title: 'Pateikta · Mokėti / Grąžinti', meta: '05:53 – 06:04' }
  ];

  function round2(n) {
    var v = Number(n) || 0;
    return Math.round((v + Number.EPSILON) * 100) / 100;
  }

  function nonNeg(n) {
    var v = Number(n);
    return Number.isFinite(v) && v > 0 ? v : 0;
  }

  function formatLtEur(n, opts) {
    var o = opts || {};
    var val = Number(n) || 0;
    var absStr = Math.abs(val).toFixed(2).replace('.', ',');
    var parts = absStr.split(',');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    var formatted = parts.join(',') + ' €';
    if (val < -0.004) return '-' + formatted;
    if (o.showSign && val > 0.004) return '+' + formatted;
    return formatted;
  }

  function createProfileState(profileId) {
    var base = {
      profileId: profileId || 'refund',
      currentStep: 'pradzia',
      submitted: false,
      submittedDocId: 'EDS-2026-841920',
      submittedAt: '',
      viispPaid: false,
      groupA: {
        fullName: 'Jonas Jonaitis',
        personalCode: '39905120000',
        email: 'jonas.jonaitis@pavyzdys.lt',
        phone: '+370 600 00000',
        iban: 'LT127300010123456789',
        resident: 'taip',
        married: 'ne',
        disabilityNpd: 'none'
      },
      groupB: {
        employers: [
          { id: 1, employer: 'UAB „Baltijos technologijos“', code: '01', country: 'LT', gross: 18000, gpmWithheld: 2350.51 }
        ],
        hasSodra: 'ne',
        sodraAmount: 0,
        sodraGpmWithheld: 0
      },
      groupC: {
        hasIv: 'ne',
        evrk: '620100',
        accounting: 'pinigu',
        expenseMethod: '30pct',
        vatOver: 'ne',
        ivRevenue: 0,
        ivExpenses: 0,
        hasVl: 'ne',
        vlRevenue: 0
      },
      groupD: {
        hasNt: 'ne',
        ntSale: 0,
        ntBuy: 0,
        nt10Yr: 'taip',
        hasAuto: 'ne',
        autoSale: 0,
        autoBuy: 0,
        hasRent: 'ne',
        rentIncome: 0
      },
      groupE: {
        hasInt: 'ne',
        interest: 0,
        p2pInterest: 0,
        hasFin: 'ne',
        finSale: 0,
        finBuy: 0,
        hasDiv: 'ne',
        divAmount: 0,
        divPaid: 0
      },
      groupF: {
        hasGift: 'ne',
        giftAmount: 0,
        hasOther: 'ne',
        otherAmount: 0,
        otherGpmWithheld: 0
      },
      groupG: {
        hasTuition: 'taip',
        schoolName: 'Vilniaus universitetas',
        tuitionAmount: 1600,
        hasLife: 'ne',
        lifeAmount: 0,
        hasPen3: 'ne',
        pen3Amount: 0
      }
    };

    if (profileId === 'due') {
      base.groupA.fullName = 'Ieva Petraitė';
      base.groupA.personalCode = '49811040000';
      base.groupA.email = 'ieva.petraite@pavyzdys.lt';
      base.groupB.employers = [
        { id: 1, employer: 'UAB „Šiaurės kava“', code: '01', country: 'LT', gross: 7200, gpmWithheld: 450.00 },
        { id: 2, employer: 'MB „Skaitmena“', code: '01', country: 'LT', gross: 12000, gpmWithheld: 2068.11 }
      ];
      base.groupG.hasTuition = 'ne';
      base.groupG.tuitionAmount = 0;
    } else if (profileId === 'iv') {
      base.groupA.fullName = 'Tomas Kazlauskas';
      base.groupA.personalCode = '39708220000';
      base.groupA.email = 'tomas.kazlauskas@pavyzdys.lt';
      base.groupB.employers = [
        { id: 1, employer: 'UAB „Vilniaus logistika“', code: '01', country: 'LT', gross: 14400, gpmWithheld: 1277.71 }
      ];
      base.groupC.hasIv = 'taip';
      base.groupC.evrk = '620100';
      base.groupC.expenseMethod = '30pct';
      base.groupC.ivRevenue = 6000;
      base.groupC.ivExpenses = 1800;
      base.groupG.hasTuition = 'ne';
      base.groupG.tuitionAmount = 0;
    }

    return base;
  }

  /**
   * 2025 Lithuanian Annual NPD (MNPD) formula using total annual taxable income (GMP)
   * and capped at employment gross pay.
   */
  function calculateAnnualNpd(gmp, workGross, disabilityMode, isResident) {
    if (isResident === false) return 0;
    var work = nonNeg(workGross);
    if (work <= 0) return 0;

    if (disabilityMode === '0-25') {
      return round2(Math.min(work, TAX_CONSTANTS.NPD_0_25));
    }
    if (disabilityMode === '30-55') {
      return round2(Math.min(work, TAX_CONSTANTS.NPD_30_55));
    }

    var totalGmp = nonNeg(gmp);
    var raw = 0;
    if (totalGmp <= TAX_CONSTANTS.MMA_ANNUAL_2025) {
      raw = TAX_CONSTANTS.MAX_NPD_ANNUAL;
    } else if (totalGmp <= TAX_CONSTANTS.NPD_THRESHOLD_1) {
      raw = TAX_CONSTANTS.MAX_NPD_ANNUAL - TAX_CONSTANTS.NPD_SLOPE_1 * (totalGmp - TAX_CONSTANTS.MMA_ANNUAL_2025);
    } else if (totalGmp < TAX_CONSTANTS.NPD_ZERO_2025) {
      raw = TAX_CONSTANTS.NPD_BASE_2 - TAX_CONSTANTS.NPD_SLOPE_2 * (totalGmp - TAX_CONSTANTS.NPD_OFFSET_2);
    } else {
      raw = 0;
    }
    return round2(Math.min(work, Math.max(0, raw)));
  }

  function calculateWorkGpm(taxableEmployment) {
    var base = nonNeg(taxableEmployment);
    if (base <= 0) return 0;
    if (base <= TAX_CONSTANTS.PROGRESSIVE_WORK_THRESHOLD) {
      return round2(base * TAX_CONSTANTS.GPM_RATE);
    }
    var basePart = TAX_CONSTANTS.PROGRESSIVE_WORK_THRESHOLD * TAX_CONSTANTS.GPM_RATE;
    var excessPart = (base - TAX_CONSTANTS.PROGRESSIVE_WORK_THRESHOLD) * TAX_CONSTANTS.PROGRESSIVE_WORK_RATE;
    return round2(basePart + excessPart);
  }

  /**
   * 2025 Individuali veikla GPM with statutory tax credit:
   * - profit <= 20,000 -> 5%
   * - 20,000 < profit < 35,000 -> scales smoothly from 5% to 15%
   * - profit >= 35,000 -> 15%
   */
  function calculateIvGpm(profit) {
    var p = nonNeg(profit);
    if (p <= 0) return 0;
    if (p <= TAX_CONSTANTS.IV_CREDIT_MIN_PROFIT) {
      return round2(p * 0.05);
    }
    if (p >= TAX_CONSTANTS.IV_CREDIT_MAX_PROFIT) {
      return round2(p * TAX_CONSTANTS.IV_BASE_RATE);
    }
    var credit = p * (0.10 - (2 / 300000) * (p - TAX_CONSTANTS.IV_CREDIT_MIN_PROFIT));
    return round2(Math.max(0, p * TAX_CONSTANTS.IV_BASE_RATE - credit));
  }

  function calculateDeclaration(s) {
    var isResident = s.groupA.resident !== 'ne';

    // Group B: Employment (20%/32%) + Sodra Sickness (15%)
    var empGross = 0;
    var empWithheld = 0;
    (s.groupB.employers || []).forEach(function (row) {
      empGross += nonNeg(row.gross);
      empWithheld += nonNeg(row.gpmWithheld);
    });
    empGross = round2(empGross);
    empWithheld = round2(empWithheld);

    var sodraGross = s.groupB.hasSodra === 'taip' ? nonNeg(s.groupB.sodraAmount) : 0;
    var sodraWithheld = s.groupB.hasSodra === 'taip' ? nonNeg(s.groupB.sodraGpmWithheld) : 0;

    // Group C: Individuali veikla + Verslo liudijimas (> 45 000 €)
    var ivRevenue = s.groupC.hasIv === 'taip' ? nonNeg(s.groupC.ivRevenue) : 0;
    var ivExpenses = 0;
    if (s.groupC.hasIv === 'taip') {
      ivExpenses = s.groupC.expenseMethod === '30pct'
        ? round2(ivRevenue * 0.30)
        : round2(Math.min(ivRevenue, nonNeg(s.groupC.ivExpenses)));
    }
    var ivProfit = round2(Math.max(0, ivRevenue - ivExpenses));
    var ivGpmDue = calculateIvGpm(ivProfit);

    var vlRevenue = s.groupC.hasVl === 'taip' ? nonNeg(s.groupC.vlRevenue) : 0;
    var vlExcessRevenue = vlRevenue > TAX_CONSTANTS.VL_EXEMPT_REVENUE
      ? round2(vlRevenue - TAX_CONSTANTS.VL_EXEMPT_REVENUE)
      : 0;
    var vlExcessProfit = round2(vlExcessRevenue * 0.70);
    var vlGpmDue = calculateIvGpm(vlExcessProfit);
    var groupCGpmDue = round2(ivGpmDue + vlGpmDue);

    // Group D: Property income (15%)
    var ntSale = s.groupD.hasNt === 'taip' ? nonNeg(s.groupD.ntSale) : 0;
    var ntProfit = (s.groupD.hasNt === 'taip' && s.groupD.nt10Yr !== 'taip')
      ? round2(Math.max(0, ntSale - nonNeg(s.groupD.ntBuy)))
      : 0;
    var autoSale = s.groupD.hasAuto === 'taip' ? nonNeg(s.groupD.autoSale) : 0;
    var autoProfit = s.groupD.hasAuto === 'taip'
      ? round2(Math.max(0, autoSale - nonNeg(s.groupD.autoBuy)))
      : 0;
    var rentIncome = s.groupD.hasRent === 'taip' ? nonNeg(s.groupD.rentIncome) : 0;
    var groupDTaxable = round2(ntProfit + autoProfit + rentIncome);

    // Group E: Deposit interest (500 exempt), P2P interest (0 exempt), shares/ETFs (500 exempt), dividends (15%)
    var depositInterest = s.groupE.hasInt === 'taip' ? nonNeg(s.groupE.interest) : 0;
    var p2pInterest = s.groupE.hasInt === 'taip' ? nonNeg(s.groupE.p2pInterest) : 0;
    var depositInterestTaxable = round2(Math.max(0, depositInterest - TAX_CONSTANTS.EXEMPT_INTEREST_OR_FIN));

    var finSale = s.groupE.hasFin === 'taip' ? nonNeg(s.groupE.finSale) : 0;
    var finProfitRaw = s.groupE.hasFin === 'taip'
      ? round2(Math.max(0, finSale - nonNeg(s.groupE.finBuy)))
      : 0;
    var finTaxable = round2(Math.max(0, finProfitRaw - TAX_CONSTANTS.EXEMPT_INTEREST_OR_FIN));

    var divAmount = s.groupE.hasDiv === 'taip' ? nonNeg(s.groupE.divAmount) : 0;
    var divPaid = s.groupE.hasDiv === 'taip' ? nonNeg(s.groupE.divPaid) : 0;
    var groupETaxable = round2(depositInterestTaxable + p2pInterest + finTaxable + divAmount);

    // Group F: Gifts > 2500 (15%) & other income (15%)
    var giftRaw = s.groupF.hasGift === 'taip' ? nonNeg(s.groupF.giftAmount) : 0;
    var giftTaxable = round2(Math.max(0, giftRaw - TAX_CONSTANTS.EXEMPT_GIFT_NON_RELATIVE));
    var otherAmount = s.groupF.hasOther === 'taip' ? nonNeg(s.groupF.otherAmount) : 0;
    var otherWithheld = s.groupF.hasOther === 'taip' ? nonNeg(s.groupF.otherGpmWithheld) : 0;
    var groupFTaxable = round2(giftTaxable + otherAmount);

    // Total annual taxable income (GMP) used for 2025 MNPD calculation (excludes tax-exempt VL <= 45k)
    var gmpForNpd = round2(empGross + sodraGross + ivProfit + vlExcessProfit + groupDTaxable + groupETaxable + groupFTaxable);
    var annualNpd = calculateAnnualNpd(gmpForNpd, empGross, s.groupA.disabilityNpd, isResident);

    var workTaxableBeforeLengvata = round2(Math.max(0, empGross - annualNpd));
    var nonIvPassiveTaxable = round2(sodraGross + groupDTaxable + groupETaxable + groupFTaxable);
    var totalNonIvTaxable = round2(workTaxableBeforeLengvata + nonIvPassiveTaxable);

    // Group G: Lengvatos (only for LT residents, capped at 25% of taxable base & 1500 for insurance+III pillar)
    var tuition = (isResident && s.groupG.hasTuition === 'taip') ? nonNeg(s.groupG.tuitionAmount) : 0;
    var life = (isResident && s.groupG.hasLife === 'taip') ? nonNeg(s.groupG.lifeAmount) : 0;
    var pen3 = (isResident && s.groupG.hasPen3 === 'taip') ? nonNeg(s.groupG.pen3Amount) : 0;

    var cappedLifeAndPen = round2(Math.min(life + pen3, TAX_CONSTANTS.PENSION_LIFE_MAX));
    var maxTotalLengvata = round2(totalNonIvTaxable * TAX_CONSTANTS.LENGVATA_MAX_SHARE);
    var claimedLengvata = round2(Math.min(tuition + cappedLifeAndPen, maxTotalLengvata));

    // Apply deduction first to 20%/32% employment base, remainder to 15% passive non-IV base
    var lengvataOnWork = round2(Math.min(claimedLengvata, workTaxableBeforeLengvata));
    var lengvataOnPassive = round2(Math.min(claimedLengvata - lengvataOnWork, nonIvPassiveTaxable));

    var gpmWorkBeforeLengvata = calculateWorkGpm(workTaxableBeforeLengvata);
    var gpmPassiveBeforeLengvata = round2(nonIvPassiveTaxable * TAX_CONSTANTS.PASSIVE_GPM_RATE);

    var workGpmDue = calculateWorkGpm(workTaxableBeforeLengvata - lengvataOnWork);
    var sodraGpmDue = round2(sodraGross * TAX_CONSTANTS.PASSIVE_GPM_RATE);
    var groupDGpmDue = round2(groupDTaxable * TAX_CONSTANTS.PASSIVE_GPM_RATE);
    var groupEGpmDue = round2(groupETaxable * TAX_CONSTANTS.PASSIVE_GPM_RATE);
    var groupFGpmDue = round2(groupFTaxable * TAX_CONSTANTS.PASSIVE_GPM_RATE);

    // Total non-IV passive GPM after any remaining lengvata
    var nonIvPassiveGpmAfter = round2(Math.max(0, (nonIvPassiveTaxable - lengvataOnPassive) * TAX_CONSTANTS.PASSIVE_GPM_RATE));
    var lengvataTaxSaved = round2((gpmWorkBeforeLengvata + gpmPassiveBeforeLengvata) - (workGpmDue + nonIvPassiveGpmAfter));

    // Consistent Gross Revenue Total across all groups B–F
    var totalGrossRevenue = round2(
      empGross + sodraGross + ivRevenue + vlRevenue +
      ntSale + autoSale + rentIncome +
      depositInterest + p2pInterest + finSale + divAmount +
      giftRaw + otherAmount
    );

    var totalGpmWithheld = round2(empWithheld + sodraWithheld + divPaid + otherWithheld);
    var totalGpmDue = round2(workGpmDue + nonIvPassiveGpmAfter + groupCGpmDue);

    // Positive = Refund (Grąžintina), Negative = Owed (Mokėtina)
    var balance = round2(totalGpmWithheld - totalGpmDue);

    // Employment NPD recalculation difference (for B-group hint)
    var npdDiff = round2(gpmWorkBeforeLengvata - empWithheld);

    return {
      isResident: isResident,
      totalGrossRevenue: totalGrossRevenue,
      totalWorkGross: round2(empGross + sodraGross),
      empGross: empGross,
      sodraGross: sodraGross,
      sodraGpmDue: sodraGpmDue,
      gmpForNpd: gmpForNpd,
      annualNpd: annualNpd,
      empWithheld: empWithheld,
      sodraWithheld: sodraWithheld,
      npdRecalcDiff: npdDiff > 0.5 ? npdDiff : 0,
      ivRevenue: ivRevenue,
      ivExpenses: ivExpenses,
      ivProfit: ivProfit,
      ivGpmDue: ivGpmDue,
      vlRevenue: vlRevenue,
      vlExcessProfit: vlExcessProfit,
      vlGpmDue: vlGpmDue,
      groupCGpmDue: groupCGpmDue,
      groupDGpmDue: groupDGpmDue,
      groupEGpmDue: groupEGpmDue,
      groupFGpmDue: groupFGpmDue,
      workGpmDue: workGpmDue,
      claimedLengvata: claimedLengvata,
      lengvataTaxSaved: lengvataTaxSaved,
      totalGpmWithheld: totalGpmWithheld,
      totalGpmDue: totalGpmDue,
      balance: balance,
      status: balance > 0.004 ? 'refund' : (balance < -0.004 ? 'due' : 'zero')
    };
  }

  function validateDeclaration(s, calc) {
    var errors = [];
    var warnings = [];

    if (!String(s.groupA.fullName || '').trim()) {
      errors.push('A Grupė: neįrašytas vardas ir pavardė.');
    }
    if (!String(s.groupA.personalCode || '').trim()) {
      errors.push('A Grupė: neįrašytas asmens kodas.');
    }
    var cleanIban = String(s.groupA.iban || '').replace(/\s+/g, '').toUpperCase();
    if (calc.status === 'refund' && !/^[A-Z]{2}[0-9A-Z]{13,32}$/.test(cleanIban)) {
      errors.push('A Grupė: norint susigrąžinti permoką, būtina įvesti galiojantį IBAN sąskaitos numerį (pvz., LT127300010123456789).');
    }
    if (s.groupC.hasIv === 'taip' && s.groupC.expenseMethod === 'actual' && nonNeg(s.groupC.ivExpenses) > nonNeg(s.groupC.ivRevenue)) {
      errors.push('C Grupė: faktiškai patirtos individualios veiklos išlaidos negali viršyti gautų pajamų.');
    }

    if (s.groupA.resident === 'ne') {
      warnings.push('A Grupė: pasirinkote „Ne“ (nenuolatinis gyventojas) — MNPD ir GPMĮ 21 str. lengvatos netaikomi.');
    }

    var emptyTaipChecks = [
      [s.groupB.hasSodra === 'taip' && nonNeg(s.groupB.sodraAmount) === 0, 'B Grupė (Sodros išmokos)'],
      [s.groupC.hasIv === 'taip' && nonNeg(s.groupC.ivRevenue) === 0, 'C Grupė (Individuali veikla)'],
      [s.groupC.hasVl === 'taip' && nonNeg(s.groupC.vlRevenue) === 0, 'C Grupė (Verslo liudijimas)'],
      [s.groupD.hasNt === 'taip' && nonNeg(s.groupD.ntSale) === 0, 'D Grupė (NT pardavimas)'],
      [s.groupD.hasAuto === 'taip' && nonNeg(s.groupD.autoSale) === 0, 'D Grupė (Automobilio pardavimas)'],
      [s.groupD.hasRent === 'taip' && nonNeg(s.groupD.rentIncome) === 0, 'D Grupė (Turto nuoma)'],
      [s.groupE.hasInt === 'taip' && nonNeg(s.groupE.interest) === 0 && nonNeg(s.groupE.p2pInterest) === 0, 'E Grupė (Palūkanos)'],
      [s.groupE.hasFin === 'taip' && nonNeg(s.groupE.finSale) === 0, 'E Grupė (Akcijos / ETF)'],
      [s.groupE.hasDiv === 'taip' && nonNeg(s.groupE.divAmount) === 0, 'E Grupė (Dividendai)'],
      [s.groupF.hasGift === 'taip' && nonNeg(s.groupF.giftAmount) === 0, 'F Grupė (Dovanos)'],
      [s.groupF.hasOther === 'taip' && nonNeg(s.groupF.otherAmount) === 0, 'F Grupė (Kitos pajamos)'],
      [s.groupG.hasTuition === 'taip' && nonNeg(s.groupG.tuitionAmount) === 0, 'G Grupė (Studijų įmokos)'],
      [s.groupG.hasLife === 'taip' && nonNeg(s.groupG.lifeAmount) === 0, 'G Grupė (Gyvybės draudimas)'],
      [s.groupG.hasPen3 === 'taip' && nonNeg(s.groupG.pen3Amount) === 0, 'G Grupė (III pakopos pensija)']
    ];
    var zeroList = [];
    emptyTaipChecks.forEach(function (item) {
      if (item[0]) zeroList.push(item[1]);
    });
    if (zeroList.length > 0) {
      warnings.push('Pažymėta „Taip“, bet įvesta 0,00 €: ' + zeroList.join(', ') + '.');
    }

    return {
      isValid: errors.length === 0,
      errors: errors,
      warnings: warnings
    };
  }

  // Browser Controller
  if (typeof document !== 'undefined') {
    var state = createProfileState('refund');
    var completedSteps = { pradzia: true };

    function $(id) { return document.getElementById(id); }

    function setRadio(name, val) {
      var radios = document.querySelectorAll('input[type="radio"][name="' + name + '"]');
      radios.forEach(function (r) { r.checked = r.value === val; });
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function syncFormInputsFromState() {
      // Group A
      $('a-name').value = state.groupA.fullName;
      $('a-code').value = state.groupA.personalCode;
      $('a-email').value = state.groupA.email;
      $('a-phone').value = state.groupA.phone;
      $('a-iban').value = state.groupA.iban;
      setRadio('a-resident', state.groupA.resident);
      $('a-nonresident-warn').style.display = state.groupA.resident === 'ne' ? 'block' : 'none';
      $('a-married').value = state.groupA.married;
      $('a-disability').value = state.groupA.disabilityNpd;

      // Group B
      setRadio('b-has-sodra', state.groupB.hasSodra);
      $('b-sodra-panel').classList.toggle('is-open', state.groupB.hasSodra === 'taip');
      $('b-sodra-amount').value = state.groupB.sodraAmount;
      $('b-sodra-gpm').value = state.groupB.sodraGpmWithheld;

      // Group C
      setRadio('c-has-iv', state.groupC.hasIv);
      $('c-iv-panel').classList.toggle('is-open', state.groupC.hasIv === 'taip');
      $('c-evrk').value = state.groupC.evrk;
      $('c-accounting').value = state.groupC.accounting;
      $('c-expense-method').value = state.groupC.expenseMethod;
      $('c-vat-over').value = state.groupC.vatOver;
      $('c-iv-revenue').value = state.groupC.ivRevenue;
      $('c-iv-expenses').value = state.groupC.ivExpenses;
      $('c-iv-expenses').readOnly = state.groupC.expenseMethod === '30pct';
      setRadio('c-has-vl', state.groupC.hasVl);
      $('c-vl-panel').classList.toggle('is-open', state.groupC.hasVl === 'taip');
      $('c-vl-revenue').value = state.groupC.vlRevenue;

      // Group D
      setRadio('d-has-nt', state.groupD.hasNt);
      $('d-nt-panel').classList.toggle('is-open', state.groupD.hasNt === 'taip');
      $('d-nt-sale').value = state.groupD.ntSale;
      $('d-nt-buy').value = state.groupD.ntBuy;
      $('d-nt-10yr').value = state.groupD.nt10Yr;
      setRadio('d-has-auto', state.groupD.hasAuto);
      $('d-auto-panel').classList.toggle('is-open', state.groupD.hasAuto === 'taip');
      $('d-auto-sale').value = state.groupD.autoSale;
      $('d-auto-buy').value = state.groupD.autoBuy;
      setRadio('d-has-rent', state.groupD.hasRent);
      $('d-rent-panel').classList.toggle('is-open', state.groupD.hasRent === 'taip');
      $('d-rent-income').value = state.groupD.rentIncome;

      // Group E
      setRadio('e-has-int', state.groupE.hasInt);
      $('e-int-panel').classList.toggle('is-open', state.groupE.hasInt === 'taip');
      $('e-interest').value = state.groupE.interest;
      $('e-p2p-interest').value = state.groupE.p2pInterest;
      setRadio('e-has-fin', state.groupE.hasFin);
      $('e-fin-panel').classList.toggle('is-open', state.groupE.hasFin === 'taip');
      $('e-fin-sale').value = state.groupE.finSale;
      $('e-fin-buy').value = state.groupE.finBuy;
      setRadio('e-has-div', state.groupE.hasDiv);
      $('e-div-panel').classList.toggle('is-open', state.groupE.hasDiv === 'taip');
      $('e-div-amount').value = state.groupE.divAmount;
      $('e-div-paid').value = state.groupE.divPaid;

      // Group F
      setRadio('f-has-gift', state.groupF.hasGift);
      $('f-gift-panel').classList.toggle('is-open', state.groupF.hasGift === 'taip');
      $('f-gift-amount').value = state.groupF.giftAmount;
      setRadio('f-has-other', state.groupF.hasOther);
      $('f-other-panel').classList.toggle('is-open', state.groupF.hasOther === 'taip');
      $('f-other-amount').value = state.groupF.otherAmount;
      $('f-other-gpm').value = state.groupF.otherGpmWithheld;

      // Group G
      setRadio('g-has-tuition', state.groupG.hasTuition);
      $('g-tuition-panel').classList.toggle('is-open', state.groupG.hasTuition === 'taip');
      $('g-school-name').value = state.groupG.schoolName;
      $('g-tuition-amount').value = state.groupG.tuitionAmount;
      setRadio('g-has-life', state.groupG.hasLife);
      $('g-life-panel').classList.toggle('is-open', state.groupG.hasLife === 'taip');
      $('g-life-amount').value = state.groupG.lifeAmount;
      setRadio('g-has-pen3', state.groupG.hasPen3);
      $('g-pen3-panel').classList.toggle('is-open', state.groupG.hasPen3 === 'taip');
      $('g-pen3-amount').value = state.groupG.pen3Amount;
    }

    function renderStepper() {
      var list = $('vmi-stepper');
      list.innerHTML = '';
      STEPS.forEach(function (step) {
        var li = document.createElement('li');
        var isActive = step.id === state.currentStep;
        var isDone = Boolean(completedSteps[step.id]) && !isActive;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vmi-step-btn' + (isActive ? ' is-active' : '') + (isDone ? ' is-done' : '');
        btn.setAttribute('data-step-target', step.id);
        btn.innerHTML = [
          '<span class="vmi-step-dot">' + (isDone ? '✓' : step.shortLabel) + '</span>',
          '<span><span>' + step.title + '</span><span class="vmi-step-meta">' + step.meta + '</span></span>'
        ].join('');
        btn.addEventListener('click', function () {
          if (step.id === 'pateikta' && !state.submitted) {
            goToStep('perziura');
          } else {
            goToStep(step.id);
          }
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    function renderPazymaTable() {
      var tbody = $('pazyma-rows');
      tbody.innerHTML = '';
      (state.groupB.employers || []).forEach(function (row) {
        var tr = document.createElement('tr');
        tr.innerHTML = [
          '<td>' + escapeHtml(row.employer) + '</td>',
          '<td>Su darbo santykiais susijusios pajamos</td>',
          '<td class="mono">' + escapeHtml(row.code) + '</td>',
          '<td class="vmi-num">' + formatLtEur(row.gross) + '</td>',
          '<td class="vmi-num">' + formatLtEur(row.gpmWithheld) + '</td>'
        ].join('');
        tbody.appendChild(tr);
      });
      if (state.groupB.hasSodra === 'taip' && nonNeg(state.groupB.sodraAmount) > 0) {
        var trS = document.createElement('tr');
        trS.innerHTML = [
          '<td>Sodra (VSDFV)</td>',
          '<td>Ligos / motinystės išmokos</td>',
          '<td class="mono">03</td>',
          '<td class="vmi-num">' + formatLtEur(state.groupB.sodraAmount) + '</td>',
          '<td class="vmi-num">' + formatLtEur(state.groupB.sodraGpmWithheld) + '</td>'
        ].join('');
        tbody.appendChild(trS);
      }
      if (state.groupG.hasTuition === 'taip' && nonNeg(state.groupG.tuitionAmount) > 0) {
        var trG = document.createElement('tr');
        trG.innerHTML = [
          '<td>' + escapeHtml(state.groupG.schoolName || 'Aukštoji mokykla') + '</td>',
          '<td>Studijų įmokos (GPMĮ 21 str.)</td>',
          '<td class="mono">L1</td>',
          '<td class="vmi-num">' + formatLtEur(state.groupG.tuitionAmount) + '</td>',
          '<td class="vmi-num">—</td>'
        ].join('');
        tbody.appendChild(trG);
      }
      if (state.groupG.hasLife === 'taip' && nonNeg(state.groupG.lifeAmount) > 0) {
        var trL = document.createElement('tr');
        trL.innerHTML = [
          '<td>Gyvybės draudimo bendrovė</td>',
          '<td>Gyvybės draudimo įmokos</td>',
          '<td class="mono">L2</td>',
          '<td class="vmi-num">' + formatLtEur(state.groupG.lifeAmount) + '</td>',
          '<td class="vmi-num">—</td>'
        ].join('');
        tbody.appendChild(trL);
      }
      if (state.groupG.hasPen3 === 'taip' && nonNeg(state.groupG.pen3Amount) > 0) {
        var trP = document.createElement('tr');
        trP.innerHTML = [
          '<td>III pakopos pensijų fondas</td>',
          '<td>Pensijų kaupimo įmokos</td>',
          '<td class="mono">L3</td>',
          '<td class="vmi-num">' + formatLtEur(state.groupG.pen3Amount) + '</td>',
          '<td class="vmi-num">—</td>'
        ].join('');
        tbody.appendChild(trP);
      }
    }

    function renderGroupBNpdNote(calc) {
      var npdNote = $('b-npd-status-note');
      if (!calc.isResident) {
        npdNote.textContent = 'Nenuolatiniam gyventojui metinis NPD netaikomas (0,00 €).';
        npdNote.style.color = 'var(--warn-ink)';
      } else if (calc.npdRecalcDiff > 0) {
        npdNote.textContent = 'Pritaikytinas metinis NPD (pagal bendrą GMP ' + formatLtEur(calc.gmpForNpd) + '): ' +
          formatLtEur(calc.annualNpd) + ' (susidarė ' + formatLtEur(calc.npdRecalcDiff) + ' NPD perskaičiavimo skirtumas).';
        npdNote.style.color = 'var(--warn-ink)';
      } else {
        npdNote.textContent = 'Pritaikytinas metinis NPD (pagal GMP ' + formatLtEur(calc.gmpForNpd) + '): ' + formatLtEur(calc.annualNpd) + '.';
        npdNote.style.color = 'var(--ink-muted)';
      }
    }

    function renderGroupBTable(calc) {
      var tbody = $('b-income-rows');
      tbody.innerHTML = '';
      state.groupB.employers.forEach(function (row, idx) {
        var tr = document.createElement('tr');
        tr.innerHTML = [
          '<td><input type="text" class="vmi-input" style="height:30px" value="' + escapeHtml(row.employer) + '" data-b-edit="employer" data-idx="' + idx + '"></td>',
          '<td class="mono">' + escapeHtml(row.code) + '</td>',
          '<td>' + escapeHtml(row.country) + '</td>',
          '<td class="vmi-num"><input type="number" class="vmi-input mono" style="height:30px;width:115px;text-align:right" value="' + row.gross + '" min="0" step="50" data-b-edit="gross" data-idx="' + idx + '"></td>',
          '<td class="vmi-num"><input type="number" class="vmi-input mono" style="height:30px;width:115px;text-align:right" value="' + row.gpmWithheld + '" min="0" step="10" data-b-edit="gpm" data-idx="' + idx + '"></td>',
          '<td><button type="button" class="vmi-btn vmi-btn-sm vmi-btn-danger" data-b-del="' + idx + '"' + (state.groupB.employers.length <= 1 ? ' disabled' : '') + '>Šalinti</button></td>'
        ].join('');
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('[data-b-edit]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var idx = Number(inp.dataset.idx);
          var field = inp.dataset.bEdit;
          if (!state.groupB.employers[idx]) return;
          if (field === 'employer') state.groupB.employers[idx].employer = inp.value;
          if (field === 'gross') state.groupB.employers[idx].gross = nonNeg(inp.value);
          if (field === 'gpm') state.groupB.employers[idx].gpmWithheld = nonNeg(inp.value);
          recalculateAndRender({ skipBTable: true });
        });
      });

      tbody.querySelectorAll('[data-b-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = Number(btn.dataset.bDel);
          if (state.groupB.employers.length > 1) {
            state.groupB.employers.splice(idx, 1);
            recalculateAndRender();
          }
        });
      });

      renderGroupBNpdNote(calc);
    }

    function renderValidationBanner(validation) {
      var banner = $('review-validation-banner');
      var nextBtn = $('btn-step-next');

      banner.className = 'vmi-alert';
      if (!validation.isValid) {
        banner.classList.add('is-warn');
        banner.innerHTML = '<strong>Deklaracijoje rasta klaidų (pateikti negalima):</strong><ul class="vmi-val-list">' +
          validation.errors.map(function (e) { return '<li>' + escapeHtml(e) + '</li>'; }).join('') +
          (validation.warnings.length
            ? validation.warnings.map(function (w) { return '<li><em>Įspėjimas:</em> ' + escapeHtml(w) + '</li>'; }).join('')
            : '') +
          '</ul>';
        if (state.currentStep === 'perziura') nextBtn.disabled = true;
      } else if (validation.warnings.length > 0) {
        banner.classList.add('is-amber');
        banner.innerHTML = '<strong>Deklaracija suformuota · Atkreipkite dėmesį:</strong><ul class="vmi-val-list">' +
          validation.warnings.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') +
          '</ul>';
        if (state.currentStep === 'perziura') nextBtn.disabled = false;
      } else {
        banner.classList.add('is-success');
        banner.textContent = 'Deklaracija suformuota sėkmingai · Loginių klaidų nerasta ✓';
        if (state.currentStep === 'perziura') nextBtn.disabled = false;
      }
    }

    function renderSummaryAndOutcomes(calc) {
      var maskedCode = (state.groupA.personalCode || '00000000000').slice(0, 7) + '****';
      $('header-taxpayer-badge').textContent = (state.groupA.fullName || 'Mokesčių mokėtojas') + ' · a. k. ' + maskedCode;

      // Sidebar balance
      var sideCap = $('sidebar-balance-caption');
      var sideVal = $('sidebar-balance-value');
      sideVal.classList.toggle('is-due', calc.status === 'due');
      if (calc.status === 'refund') {
        sideCap.textContent = 'Preliminari grąžintina suma';
        sideVal.textContent = formatLtEur(calc.balance, { showSign: true });
      } else if (calc.status === 'due') {
        sideCap.textContent = 'Preliminari mokėtina suma';
        sideVal.textContent = formatLtEur(Math.abs(calc.balance));
      } else {
        sideCap.textContent = 'Preliminarus rezultatas';
        sideVal.textContent = '0,00 €';
      }

      // Live section hints
      var ivRatePct = calc.ivProfit > 0 ? ((calc.ivGpmDue / calc.ivProfit) * 100).toFixed(1).replace('.', ',') : '5,0';
      $('c-iv-calc-hint').textContent = 'Apmokestinamasis pelnas: ' + formatLtEur(calc.ivProfit) +
        ' · IV GPM (' + ivRatePct + ' %): ' + formatLtEur(calc.ivGpmDue);

      if (calc.vlGpmDue > 0) {
        $('c-vl-calc-hint').textContent = 'Viršyta 45 000 € riba! Papildomas GPM nuo viršijančios dalies: ' + formatLtEur(calc.vlGpmDue);
      } else {
        $('c-vl-calc-hint').textContent = 'Iki 45 000 € fiksuotas mokestis jau sumokėtas iš anksto; viršijanti dalis apmokestinama kaip IV (su 30 % atskaitymais).';
      }

      $('d-calc-hint').textContent = 'D Grupės skaičiuojamas GPM (15 %): ' + formatLtEur(calc.groupDGpmDue);
      $('e-calc-hint').textContent = 'E Grupės apskaičiuotas GPM (15 %): ' + formatLtEur(calc.groupEGpmDue);
      $('f-calc-hint').textContent = 'F Grupės apskaičiuotas GPM (15 %): ' + formatLtEur(calc.groupFGpmDue);
      $('g-calc-hint').textContent = calc.isResident
        ? ('Pritaikyta lengvata: ' + formatLtEur(calc.claimedLengvata) + ' · Sumažina metinį GPM: ' + formatLtEur(calc.lengvataTaxSaved))
        : 'Nenuolatiniam gyventojui lengvatos netaikomos (0,00 €).';

      // Validation & Review step
      var validation = validateDeclaration(state, calc);
      renderValidationBanner(validation);

      var revBox = $('review-outcome-box');
      var revLabel = $('review-outcome-label');
      var revVal = $('review-outcome-val');
      var revNote = $('review-outcome-note');
      revBox.classList.toggle('is-due', calc.status === 'due');

      if (calc.status === 'refund') {
        revLabel.textContent = 'Grąžintina pajamų mokesčio suma (permoka)';
        revVal.textContent = formatLtEur(calc.balance, { showSign: true });
        revNote.textContent = calc.lengvataTaxSaved > 0
          ? 'Pritaikyta GPM lengvata (' + formatLtEur(calc.claimedLengvata) + ') sumažino metinį GPM ' + formatLtEur(calc.lengvataTaxSaved) + ' suma; galutinė permoka bus pervesta į ' + state.groupA.iban + '.'
          : 'Permoka bus pervesta į sąskaitą ' + state.groupA.iban + '.';
      } else if (calc.status === 'due') {
        revLabel.textContent = 'Mokėtina pajamų mokesčio suma (nepriemoka)';
        revVal.textContent = formatLtEur(Math.abs(calc.balance));
        revNote.textContent = calc.lengvataTaxSaved > 0
          ? 'Pritaikyta lengvata sumažino metinį GPM ' + formatLtEur(calc.lengvataTaxSaved) + ' suma. Likusi mokėtina suma iki 2026-05-04 (kodas 1441).'
          : 'Sumokėti reikia iki 2026-05-04 (įmokos kodas 1441).';
      } else {
        revLabel.textContent = 'Deklaracijos rezultatas';
        revVal.textContent = '0,00 €';
        revNote.textContent = 'Išskaičiuotas GPM visiškai atitinka metinę prievolę.';
      }

      var rowsEl = $('review-summary-rows');
      rowsEl.innerHTML = '';
      var summaryItems = [
        ['Visos deklaruotos metinės įplaukos (pajamos)', 'B–F', formatLtEur(calc.totalGrossRevenue)],
        ['Metinis neapmokestinamasis pajamų dydis (MNPD)', 'B', formatLtEur(calc.annualNpd)],
        ['Darbo pajamų GPM (20 % / 32 %)', 'B', formatLtEur(calc.workGpmDue)],
        ['Sodros išmokų GPM (15 %)', 'B', formatLtEur(calc.sodraGpmDue)],
        ['Individualios veiklos / VL GPM (5–15 %)', 'C', formatLtEur(calc.groupCGpmDue)],
        ['Turto, investicijų ir kitų pajamų GPM (15 %)', 'D–F', formatLtEur(round2(calc.groupDGpmDue + calc.groupEGpmDue + calc.groupFGpmDue))],
        ['Pritaikytos lengvatos (sutaupytas GPM: ' + formatLtEur(calc.lengvataTaxSaved) + ')', 'G', formatLtEur(calc.claimedLengvata)],
        ['Per metus jau išskaičiuotas GPM', 'B / E / F', formatLtEur(calc.totalGpmWithheld)],
        ['Visas apskaičiuotas metinis GPM', 'GPM311', formatLtEur(calc.totalGpmDue)]
      ];
      summaryItems.forEach(function (item) {
        var tr = document.createElement('tr');
        tr.innerHTML = '<td>' + item[0] + '</td><td class="mono">' + item[1] + '</td><td class="vmi-num">' + item[2] + '</td>';
        rowsEl.appendChild(tr);
      });

      // Submitted step
      $('submitted-doc-id').textContent = 'Dok. Nr. ' + state.submittedDocId;
      $('submitted-timestamp').textContent = state.submittedAt || new Date().toISOString().slice(0, 16).replace('T', ' ');
      var subBox = $('submitted-outcome-box');
      var subLabel = $('submitted-outcome-label');
      var subVal = $('submitted-outcome-val');
      var subDetails = $('submitted-outcome-details');
      var payBtn = $('btn-open-viisp');

      subBox.classList.toggle('is-due', calc.status === 'due');
      if (calc.status === 'refund') {
        subLabel.textContent = 'Grąžintina pajamų mokesčio suma (permoka)';
        subVal.textContent = formatLtEur(calc.balance, { showSign: true });
        subDetails.textContent = 'Permoka bus pervesta į jūsų nurodytą sąskaitą ' + state.groupA.iban + ' (įprastai iki liepos 31 d.).';
        payBtn.style.display = 'none';
      } else if (calc.status === 'due') {
        subLabel.textContent = 'Mokėtina pajamų mokesčio suma (įmokos kodas 1441)';
        subVal.textContent = formatLtEur(Math.abs(calc.balance));
        subDetails.textContent = 'Sumokėti reikia iki 2026-05-04. Galite atsiskaityti iškart per Elektroninių valdžios vartų (VIISP) sistemą.';
        payBtn.style.display = state.viispPaid ? 'none' : 'inline-flex';
        $('viisp-modal-amount').textContent = formatLtEur(Math.abs(calc.balance));
      } else {
        subLabel.textContent = 'Deklaracijos rezultatas';
        subVal.textContent = '0,00 €';
        subDetails.textContent = 'Mokėti ar grąžinti nieko nereikia.';
        payBtn.style.display = 'none';
      }
      $('viisp-paid-banner').style.display = state.viispPaid ? 'block' : 'none';
    }

    function updateFooterButtons() {
      var idx = STEPS.findIndex(function (s) { return s.id === state.currentStep; });
      var prevBtn = $('btn-step-prev');
      var nextBtn = $('btn-step-next');
      var footerNav = $('wizard-footer-nav');

      // Hide footer on Step 0 (#pradzia has its own 2 method cards) and Step 9 (#pateikta)
      if (state.currentStep === 'pradzia' || state.currentStep === 'pateikta') {
        footerNav.style.display = 'none';
        return;
      }
      footerNav.style.display = 'flex';
      prevBtn.disabled = idx <= 0;

      if (state.currentStep === 'perziura') {
        nextBtn.textContent = 'Pateikti deklaraciją ✓';
        var calc = calculateDeclaration(state);
        nextBtn.disabled = !validateDeclaration(state, calc).isValid;
      } else {
        nextBtn.textContent = 'Tęsti →';
        nextBtn.disabled = false;
      }
    }

    function goToStep(stepId) {
      if (!STEPS.some(function (s) { return s.id === stepId; })) return;
      completedSteps[state.currentStep] = true;
      state.currentStep = stepId;

      document.querySelectorAll('.vmi-step-pane').forEach(function (pane) {
        pane.classList.toggle('is-active', pane.dataset.step === stepId);
      });

      var groupIdx = STEPS.findIndex(function (s) { return s.id === stepId; });
      document.body.dataset.vmiStep = stepId;
      document.body.dataset.vmiGroup = String(groupIdx);

      if (window.location.hash !== '#' + stepId) {
        try {
          history.replaceState(null, '', '#' + stepId);
        } catch (_e) {
          window.location.hash = stepId;
        }
      }

      renderStepper();
      updateFooterButtons();
      emitStateEvent();
    }

    function emitStateEvent() {
      var summary = calculateDeclaration(state);
      root.VMI_MOCK_STATE = {
        step: state.currentStep,
        profileId: state.profileId,
        taxpayer: state.groupA,
        summary: summary
      };
      try {
        window.dispatchEvent(new CustomEvent('vmi:stepchange', {
          detail: {
            step: state.currentStep,
            group: document.body.dataset.vmiGroup,
            summary: summary
          }
        }));
      } catch (_e) {
        // Ignore
      }
    }

    function recalculateAndRender(opts) {
      var o = opts || {};
      var calc = calculateDeclaration(state);
      renderPazymaTable();
      if (!o.skipBTable) {
        renderGroupBTable(calc);
      } else {
        renderGroupBNpdNote(calc);
      }
      renderSummaryAndOutcomes(calc);
      emitStateEvent();
    }

    function resetReviewAndModals() {
      $('review-confirm-check').checked = false;
      $('review-confirm-error').style.display = 'none';
      $('viisp-modal').classList.remove('is-open');
    }

    function bindEvents() {
      // Profile switcher
      $('demo-profile-select').addEventListener('change', function (e) {
        state = createProfileState(e.target.value);
        completedSteps = { pradzia: true };
        resetReviewAndModals();
        syncFormInputsFromState();
        recalculateAndRender();
        goToStep('pradzia');
      });

      // Draft restore & discard
      $('btn-restore-draft').addEventListener('click', function () {
        try {
          var raw = localStorage.getItem(DRAFT_STORAGE_KEY);
          if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && parsed.groupA && parsed.groupB) {
              var fresh = createProfileState(parsed.profileId || 'refund');
              state = Object.assign({}, fresh, parsed);
              state.groupE = Object.assign({}, fresh.groupE, parsed.groupE || {});
              $('demo-profile-select').value = state.profileId || 'refund';
              resetReviewAndModals();
              syncFormInputsFromState();
              recalculateAndRender();
              $('draft-restore-banner').style.display = 'none';
              goToStep(state.currentStep && state.currentStep !== 'pateikta' ? state.currentStep : 'grupe-a');
            }
          }
        } catch (_e) {}
      });

      $('btn-discard-draft').addEventListener('click', function () {
        try { localStorage.removeItem(DRAFT_STORAGE_KEY); } catch (_e) {}
        $('draft-restore-banner').style.display = 'none';
      });

      // Start step actions
      $('btn-toggle-pazyma').addEventListener('click', function () {
        var body = $('pazyma-body');
        var isOpen = body.classList.toggle('is-open');
        $('btn-toggle-pazyma').textContent = isOpen
          ? 'Slėpti 2025 metų pažymos kortelę'
          : 'Peržiūrėti 2025 metų pažymos kortelę';
      });

      $('btn-quick-review').addEventListener('click', function () {
        STEPS.slice(0, 8).forEach(function (s) { completedSteps[s.id] = true; });
        goToStep('perziura');
      });

      $('btn-start-wizard').addEventListener('click', function () {
        goToStep('grupe-a');
      });

      // Help toggles
      document.querySelectorAll('[data-help-toggle]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = $(btn.dataset.helpToggle);
          if (target) target.classList.toggle('is-open');
        });
      });

      // Group A bindings
      $('a-name').addEventListener('input', function (e) { state.groupA.fullName = e.target.value; recalculateAndRender(); });
      $('a-code').addEventListener('input', function (e) { state.groupA.personalCode = e.target.value; recalculateAndRender(); });
      $('a-email').addEventListener('input', function (e) { state.groupA.email = e.target.value; });
      $('a-phone').addEventListener('input', function (e) { state.groupA.phone = e.target.value; });
      $('a-iban').addEventListener('input', function (e) { state.groupA.iban = e.target.value; recalculateAndRender(); });
      document.querySelectorAll('input[name="a-resident"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupA.resident = r.value;
          $('a-nonresident-warn').style.display = r.value === 'ne' ? 'block' : 'none';
          recalculateAndRender();
        });
      });
      $('a-married').addEventListener('change', function (e) { state.groupA.married = e.target.value; });
      $('a-disability').addEventListener('change', function (e) {
        state.groupA.disabilityNpd = e.target.value;
        recalculateAndRender();
      });

      // Group B add row & Sodra
      $('btn-b-add-row').addEventListener('click', function () {
        $('b-add-form').classList.add('is-open');
      });
      $('btn-b-cancel-new').addEventListener('click', function () {
        $('b-add-form').classList.remove('is-open');
      });
      $('btn-b-save-new').addEventListener('click', function () {
        var emp = $('b-new-employer').value.trim() || 'Papildomas darbdavys';
        var gross = nonNeg($('b-new-gross').value);
        var gpm = nonNeg($('b-new-gpm').value);
        state.groupB.employers.push({
          id: Date.now(),
          employer: emp,
          code: '01',
          country: 'LT',
          gross: gross,
          gpmWithheld: gpm
        });
        $('b-new-employer').value = '';
        $('b-add-form').classList.remove('is-open');
        recalculateAndRender();
      });

      document.querySelectorAll('input[name="b-has-sodra"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupB.hasSodra = r.value;
          $('b-sodra-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('b-sodra-amount').addEventListener('input', function (e) { state.groupB.sodraAmount = nonNeg(e.target.value); recalculateAndRender(); });
      $('b-sodra-gpm').addEventListener('input', function (e) { state.groupB.sodraGpmWithheld = nonNeg(e.target.value); recalculateAndRender(); });

      // Group C
      document.querySelectorAll('input[name="c-has-iv"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupC.hasIv = r.value;
          $('c-iv-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('c-evrk').addEventListener('change', function (e) { state.groupC.evrk = e.target.value; });
      $('c-accounting').addEventListener('change', function (e) { state.groupC.accounting = e.target.value; });
      $('c-expense-method').addEventListener('change', function (e) {
        state.groupC.expenseMethod = e.target.value;
        $('c-iv-expenses').readOnly = e.target.value === '30pct';
        if (e.target.value === '30pct') {
          state.groupC.ivExpenses = round2(nonNeg(state.groupC.ivRevenue) * 0.30);
          $('c-iv-expenses').value = state.groupC.ivExpenses;
        }
        recalculateAndRender();
      });
      $('c-vat-over').addEventListener('change', function (e) { state.groupC.vatOver = e.target.value; });
      $('c-iv-revenue').addEventListener('input', function (e) {
        state.groupC.ivRevenue = nonNeg(e.target.value);
        if (state.groupC.expenseMethod === '30pct') {
          state.groupC.ivExpenses = round2(state.groupC.ivRevenue * 0.30);
          $('c-iv-expenses').value = state.groupC.ivExpenses;
        }
        recalculateAndRender();
      });
      $('c-iv-expenses').addEventListener('input', function (e) {
        state.groupC.ivExpenses = nonNeg(e.target.value);
        recalculateAndRender();
      });
      document.querySelectorAll('input[name="c-has-vl"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupC.hasVl = r.value;
          $('c-vl-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('c-vl-revenue').addEventListener('input', function (e) {
        state.groupC.vlRevenue = nonNeg(e.target.value);
        recalculateAndRender();
      });

      // Group D
      document.querySelectorAll('input[name="d-has-nt"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupD.hasNt = r.value;
          $('d-nt-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('d-nt-sale').addEventListener('input', function (e) { state.groupD.ntSale = nonNeg(e.target.value); recalculateAndRender(); });
      $('d-nt-buy').addEventListener('input', function (e) { state.groupD.ntBuy = nonNeg(e.target.value); recalculateAndRender(); });
      $('d-nt-10yr').addEventListener('change', function (e) { state.groupD.nt10Yr = e.target.value; recalculateAndRender(); });

      document.querySelectorAll('input[name="d-has-auto"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupD.hasAuto = r.value;
          $('d-auto-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('d-auto-sale').addEventListener('input', function (e) { state.groupD.autoSale = nonNeg(e.target.value); recalculateAndRender(); });
      $('d-auto-buy').addEventListener('input', function (e) { state.groupD.autoBuy = nonNeg(e.target.value); recalculateAndRender(); });

      document.querySelectorAll('input[name="d-has-rent"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupD.hasRent = r.value;
          $('d-rent-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('d-rent-income').addEventListener('input', function (e) { state.groupD.rentIncome = nonNeg(e.target.value); recalculateAndRender(); });

      // Group E
      document.querySelectorAll('input[name="e-has-int"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupE.hasInt = r.value;
          $('e-int-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('e-interest').addEventListener('input', function (e) { state.groupE.interest = nonNeg(e.target.value); recalculateAndRender(); });
      $('e-p2p-interest').addEventListener('input', function (e) { state.groupE.p2pInterest = nonNeg(e.target.value); recalculateAndRender(); });

      document.querySelectorAll('input[name="e-has-fin"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupE.hasFin = r.value;
          $('e-fin-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('e-fin-sale').addEventListener('input', function (e) { state.groupE.finSale = nonNeg(e.target.value); recalculateAndRender(); });
      $('e-fin-buy').addEventListener('input', function (e) { state.groupE.finBuy = nonNeg(e.target.value); recalculateAndRender(); });

      document.querySelectorAll('input[name="e-has-div"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupE.hasDiv = r.value;
          $('e-div-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('e-div-amount').addEventListener('input', function (e) { state.groupE.divAmount = nonNeg(e.target.value); recalculateAndRender(); });
      $('e-div-paid').addEventListener('input', function (e) { state.groupE.divPaid = nonNeg(e.target.value); recalculateAndRender(); });

      // Group F
      document.querySelectorAll('input[name="f-has-gift"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupF.hasGift = r.value;
          $('f-gift-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('f-gift-amount').addEventListener('input', function (e) { state.groupF.giftAmount = nonNeg(e.target.value); recalculateAndRender(); });

      document.querySelectorAll('input[name="f-has-other"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupF.hasOther = r.value;
          $('f-other-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('f-other-amount').addEventListener('input', function (e) { state.groupF.otherAmount = nonNeg(e.target.value); recalculateAndRender(); });
      $('f-other-gpm').addEventListener('input', function (e) { state.groupF.otherGpmWithheld = nonNeg(e.target.value); recalculateAndRender(); });

      // Group G
      document.querySelectorAll('input[name="g-has-tuition"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupG.hasTuition = r.value;
          $('g-tuition-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('g-school-name').addEventListener('input', function (e) { state.groupG.schoolName = e.target.value; recalculateAndRender(); });
      $('g-tuition-amount').addEventListener('input', function (e) { state.groupG.tuitionAmount = nonNeg(e.target.value); recalculateAndRender(); });

      document.querySelectorAll('input[name="g-has-life"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupG.hasLife = r.value;
          $('g-life-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('g-life-amount').addEventListener('input', function (e) { state.groupG.lifeAmount = nonNeg(e.target.value); recalculateAndRender(); });

      document.querySelectorAll('input[name="g-has-pen3"]').forEach(function (r) {
        r.addEventListener('change', function () {
          state.groupG.hasPen3 = r.value;
          $('g-pen3-panel').classList.toggle('is-open', r.value === 'taip');
          recalculateAndRender();
        });
      });
      $('g-pen3-amount').addEventListener('input', function (e) { state.groupG.pen3Amount = nonNeg(e.target.value); recalculateAndRender(); });

      // Footer navigation
      $('btn-step-prev').addEventListener('click', function () {
        var idx = STEPS.findIndex(function (s) { return s.id === state.currentStep; });
        if (idx > 0) goToStep(STEPS[idx - 1].id);
      });

      $('btn-step-next').addEventListener('click', function () {
        if (state.currentStep === 'perziura') {
          var calc = calculateDeclaration(state);
          var val = validateDeclaration(state, calc);
          if (!val.isValid || !$('review-confirm-check').checked) {
            $('review-confirm-error').style.display = 'block';
            return;
          }
          $('review-confirm-error').style.display = 'none';
          state.submitted = true;
          state.submittedDocId = 'EDS-2026-' + String(Math.floor(100000 + Math.random() * 899999));
          state.submittedAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
          try { localStorage.removeItem(DRAFT_STORAGE_KEY); } catch (_e) {}
          $('draft-restore-banner').style.display = 'none';
          recalculateAndRender();
          goToStep('pateikta');
          return;
        }

        var idx = STEPS.findIndex(function (s) { return s.id === state.currentStep; });
        if (idx < STEPS.length - 1) {
          goToStep(STEPS[idx + 1].id);
        }
      });

      $('btn-save-draft').addEventListener('click', function () {
        try {
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(state));
        } catch (_e) {}
        var btn = $('btn-save-draft');
        btn.textContent = 'Juodraštis išsaugotas ✓';
        setTimeout(function () { btn.textContent = 'Išsaugoti juodraštį'; }, 1800);
      });

      // Submitted page buttons
      $('btn-print-pdf').addEventListener('click', function () {
        window.print();
      });
      $('btn-revise-declaration').addEventListener('click', function () {
        goToStep('grupe-b');
      });
      $('btn-restart-wizard').addEventListener('click', function () {
        goToStep('pradzia');
      });

      // VIISP Payment Modal
      $('btn-open-viisp').addEventListener('click', function () {
        $('viisp-modal').classList.add('is-open');
      });
      $('btn-close-viisp').addEventListener('click', function () {
        $('viisp-modal').classList.remove('is-open');
      });
      $('btn-confirm-viisp').addEventListener('click', function () {
        state.viispPaid = true;
        $('viisp-modal').classList.remove('is-open');
        recalculateAndRender();
      });
    }

    function init() {
      syncFormInputsFromState();
      bindEvents();
      recalculateAndRender();

      try {
        if (localStorage.getItem(DRAFT_STORAGE_KEY)) {
          $('draft-restore-banner').style.display = 'flex';
        }
      } catch (_e) {}

      var initialHash = (window.location.hash || '').replace('#', '');
      if (initialHash && STEPS.some(function (s) { return s.id === initialHash && s.id !== 'pateikta'; })) {
        goToStep(initialHash);
      } else {
        goToStep('pradzia');
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  var exportsObj = {
    STEPS: STEPS,
    TAX_CONSTANTS: TAX_CONSTANTS,
    createProfileState: createProfileState,
    calculateAnnualNpd: calculateAnnualNpd,
    calculateWorkGpm: calculateWorkGpm,
    calculateIvGpm: calculateIvGpm,
    calculateDeclaration: calculateDeclaration,
    validateDeclaration: validateDeclaration,
    formatLtEur: formatLtEur
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  } else {
    root.VmiMockEngine = exportsObj;
  }
})(typeof window !== 'undefined' ? window : globalThis);
