(function () {
  'use strict';

  var TaxMath = window.MoneyDad.TaxMath;
  var Data = window.MoneyDad.Data;
  var Widget = window.MoneyDad.Widget;

  var TESTS_STORAGE_KEY = 'money_dad_user_tests_v1';

  var appState = {
    activeTab: 'vmi',
    segment: 'student',
    segmentVolume: 1,
    vmi: {
      annualGross: 18000,
      switchedJobsNpdTrap: false,
      tuitionPaid: 1600,
      pensionIIIPaid: 0,
      sideGigRevenue: 0
    },
    payslip: {
      grossMonthly: 1500,
      applyNpd: true,
      pensionII: false
    },
    bnpl: {
      cashPrice: 499,
      monthlyPayment: 29,
      months: 24,
      adminFee: 25
    },
    flat: {
      netMonthly: 1022.89,
      rent: 450,
      utilities: 140,
      depositMonths: 2
    },
    rogers: {
      relativeAdvantage: true, // Live € counters rendered immediately
      compatibility: false,
      lowComplexity: false,
      trialability: false,
      observability: false
    },
    userTests: []
  };

  function $(id) { return document.getElementById(id); }

  function loadUserTests() {
    try {
      var raw = localStorage.getItem(TESTS_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) appState.userTests = parsed;
      }
    } catch (_e) {
      appState.userTests = [];
    }
  }

  function saveUserTests() {
    try {
      localStorage.setItem(TESTS_STORAGE_KEY, JSON.stringify(appState.userTests));
    } catch (_e) {
      // Ignore
    }
  }

  function markRogers(factorKey) {
    if (!appState.rogers[factorKey]) {
      appState.rogers[factorKey] = true;
      renderRogers();
    }
  }

  function getComputedBundle() {
    var vmiOut = TaxMath.calculateGpm311(appState.vmi);
    var payOut = TaxMath.calculatePayslip(appState.payslip);
    var bnplOut = TaxMath.calculateBnpl(appState.bnpl);
    var flatOut = TaxMath.calculateFlatBudget(appState.flat);
    var segObj = Data.CUSTOMER_SEGMENTS[appState.segment];

    return {
      scenario: appState.activeTab,
      vmi: vmiOut,
      payslip: payOut,
      bnpl: bnplOut,
      flat: flatOut,
      segment: {
        id: segObj.id,
        label: segObj.label,
        payer: segObj.payer
      }
    };
  }

  function renderVmi() {
    var out = TaxMath.calculateGpm311(appState.vmi);
    var hero = $('vmi-result-hero');
    var statusTag = $('vmi-status-tag');
    var label = $('vmi-result-label');
    var amount = $('vmi-result-amount');
    var note = $('vmi-result-note');

    hero.classList.remove('is-warn', 'is-amber');
    statusTag.className = 'tag';

    if (out.status === 'refund') {
      statusTag.classList.add('tag-sage');
      statusTag.textContent = 'Refund Expected';
      label.textContent = 'Estimated VMI Tax Refund (Grąžintina)';
      amount.textContent = TaxMath.formatEur(out.netBalance, { showSign: true });
      note.textContent = out.totalDeductions > 0
        ? 'Your ' + TaxMath.formatEur(out.totalDeductions) + ' claimed relief recovers ' + TaxMath.formatEur(out.lengvataTaxRefundValue) + ' in 20% GPM.'
        : 'Employer withheld more GPM than required across the year.';
    } else if (out.status === 'due') {
      hero.classList.add('is-warn');
      statusTag.classList.add('tag-warn');
      statusTag.textContent = 'Tax Balance Due';
      label.textContent = 'Estimated Amount Owed to VMI (Mokėtina)';
      amount.textContent = TaxMath.formatEur(out.netBalance);
      var reasons = [];
      if (out.npdAdjustmentTax > 0) reasons.push(TaxMath.formatEur(out.npdAdjustmentTax) + ' from NPD over-application');
      if (out.sideGigGpm > 0) reasons.push(TaxMath.formatEur(out.sideGigGpm) + ' from side gig');
      note.textContent = reasons.length
        ? 'Caught early: ' + reasons.join(' + ') + '. Add tuition/pension relief or plan before May 4!'
        : 'Additional tax owed on annual recalculation.';
    } else {
      hero.classList.add('is-amber');
      statusTag.classList.add('tag-amber');
      statusTag.textContent = 'Balanced €0';
      label.textContent = 'Estimated VMI Balance';
      amount.textContent = '€0.00';
      note.textContent = 'Your payroll withholding matches your annual GPM obligation exactly.';
    }

    $('vmi-out-npd').textContent = TaxMath.formatEur(out.annualNpdEligible);
    $('vmi-out-withheld').textContent = TaxMath.formatEur(out.gpmWithheld);
    $('vmi-out-deductions').textContent = TaxMath.formatEur(out.totalDeductions);
    $('vmi-out-npd-trap').textContent = TaxMath.formatEur(out.npdAdjustmentTax);
    $('vmi-out-gig-gpm').textContent = TaxMath.formatEur(out.sideGigGpm);
    $('vmi-out-due').textContent = TaxMath.formatEur(out.totalGpmDue);
  }

  function renderPayslip() {
    var out = TaxMath.calculatePayslip(appState.payslip);
    var netPct = out.grossMonthly > 0 ? (out.net / out.grossMonthly) * 100 : 0;
    var gpmPct = out.grossMonthly > 0 ? (out.gpm / out.grossMonthly) * 100 : 0;
    var psdPct = out.grossMonthly > 0 ? (out.psd / out.grossMonthly) * 100 : 0;
    var vsdPct = out.grossMonthly > 0 ? (out.vsd / out.grossMonthly) * 100 : 0;
    var penPct = out.grossMonthly > 0 ? (out.pension / out.grossMonthly) * 100 : 0;

    $('pay-effective-tag').textContent = 'Neto ' + netPct.toFixed(1) + '%';
    $('pay-out-net').textContent = TaxMath.formatEur(out.net);
    $('pay-annual-net').textContent = TaxMath.formatEur(out.annualNet);
    $('pay-employer-cost').textContent = TaxMath.formatEur(out.totalEmployerCost);

    $('pay-npd-note').textContent = out.npd > 0
      ? 'Your ' + TaxMath.formatEur(out.npd) + ' NPD shield saves ' + TaxMath.formatEur(out.npd * 0.20) + '/mo in GPM.'
      : (appState.payslip.applyNpd
        ? 'Above €2,677.49 Bruto, 2026 monthly NPD tapers to €0.00.'
        : 'NPD unchecked (correct choice if this is your 2nd job!).');

    $('bar-net').style.width = netPct.toFixed(2) + '%';
    $('bar-gpm').style.width = gpmPct.toFixed(2) + '%';
    $('bar-psd').style.width = psdPct.toFixed(2) + '%';
    $('bar-vsd').style.width = vsdPct.toFixed(2) + '%';
    $('bar-pen').style.width = penPct.toFixed(2) + '%';

    $('pay-out-npd').textContent = TaxMath.formatEur(out.npd);
    $('pay-out-gpm').textContent = '-' + TaxMath.formatEur(out.gpm);
    $('pay-out-psd').textContent = '-' + TaxMath.formatEur(out.psd);
    $('pay-out-vsd').textContent = '-' + TaxMath.formatEur(out.vsd);
    $('pay-out-pension').textContent = out.pension > 0 ? '-' + TaxMath.formatEur(out.pension) : '€0.00';

    // Sync default net monthly into First Flat checker when user updates payslip
    appState.flat.netMonthly = out.net;
    $('flat-neto').value = out.net.toFixed(2);
    renderFlat();
  }

  function renderBnpl() {
    var out = TaxMath.calculateBnpl(appState.bnpl);
    var hero = $('bnpl-hero');
    var tag = $('bnpl-verdict-tag');

    hero.classList.remove('is-warn', 'is-amber');
    tag.className = 'tag';

    if (out.verdict === 'trap') {
      hero.classList.add('is-warn');
      tag.classList.add('tag-warn');
      tag.textContent = 'Expensive Credit Trap';
    } else if (out.verdict === 'costly') {
      hero.classList.add('is-amber');
      tag.classList.add('tag-amber');
      tag.textContent = 'Costs Extra Interest';
    } else {
      tag.classList.add('tag-sage');
      tag.textContent = 'True 0% Deal';
    }

    $('bnpl-extra').textContent = '+' + TaxMath.formatEur(out.extraCost) + ' (+' + out.extraPct.toFixed(1) + '%)';
    $('bnpl-note').textContent = 'Total repaid: ' + TaxMath.formatEur(out.totalPaid) +
      ' · Effective APR: ~' + out.apr.toFixed(1) + '% · Equal to ' + out.kebabEquivalent + ' kebabs!';
    $('bnpl-invested').textContent = TaxMath.formatEur(out.invested10Yr);
    $('bnpl-inflation').textContent = '-' + TaxMath.formatEur(out.inflation3YrLossOnCash);
  }

  function renderFlat() {
    var out = TaxMath.calculateFlatBudget(appState.flat);
    var hero = $('flat-hero');
    var tag = $('flat-verdict-tag');

    hero.classList.remove('is-warn', 'is-amber');
    tag.className = 'tag';

    if (out.band === 'danger') {
      hero.classList.add('is-warn');
      tag.classList.add('tag-warn');
      tag.textContent = 'Too Tight (>45%)';
      $('flat-note').textContent = "Dad's verdict: above 45% squeezes food & emergency savings. Aim for ≤ " +
        TaxMath.formatEur(out.recommendedMaxHousing) + ' (or split a 2-bed flat)!';
    } else if (out.band === 'tight') {
      hero.classList.add('is-amber');
      tag.classList.add('tag-amber');
      tag.textContent = 'Manageable (35–45%)';
      $('flat-note').textContent = 'Doable if winter heating is capped, though keeping housing under 35% (' +
        TaxMath.formatEur(out.recommendedMaxHousing) + ') builds savings faster.';
    } else {
      tag.classList.add('tag-sage');
      tag.textContent = 'Dad Approved (≤35%)';
      $('flat-note').textContent = 'Healthy ratio! Leaves ' + TaxMath.formatEur(out.leftAfterHousing) +
        '/mo for groceries, investing, and emergencies.';
    }

    $('flat-share').textContent = out.housingSharePct.toFixed(1) + '%';
    $('flat-movein').textContent = TaxMath.formatEur(out.moveInCash);
    $('flat-left').textContent = TaxMath.formatEur(out.leftAfterHousing);
    $('flat-rec-max').textContent = TaxMath.formatEur(out.recommendedMaxHousing);
  }

  function renderCourseModel() {
    var scenarioKey = appState.activeTab === 'course' ? 'vmi' : appState.activeTab;
    var vpc = Data.VALUE_PROP_BY_SCENARIO[scenarioKey] || Data.VALUE_PROP_BY_SCENARIO.vmi;
    var scObj = Data.SCENARIOS[scenarioKey] || Data.SCENARIOS.vmi;

    $('vpc-active-scenario-tag').textContent = 'Synced: ' + scObj.title;
    $('vpc-job').textContent = vpc.job;

    function fillList(id, items) {
      var ul = $(id);
      ul.innerHTML = '';
      items.forEach(function (txt) {
        var li = document.createElement('li');
        li.textContent = txt;
        ul.appendChild(li);
      });
    }

    fillList('vpc-pains', vpc.pains);
    fillList('vpc-gains', vpc.gains);
    fillList('vpc-relievers', vpc.painRelievers);
    fillList('vpc-creators', vpc.gainCreators);
    fillList('vpc-features', vpc.features);

    var wState = Widget.getState();
    var bundle = getComputedBundle();
    var euroText = TaxMath.formatEur(bundle.vmi.netBalance, { showSign: true });
    if (scenarioKey === 'payslip') euroText = TaxMath.formatEur(bundle.payslip.net) + '/mo';
    if (scenarioKey === 'bnpl') euroText = TaxMath.formatEur(bundle.bnpl.extraCost) + ' spotted';

    $('tel-euro').textContent = euroText;
    $('tel-steps').textContent = String(wState.stepsGuidedCount);
    $('tel-questions').textContent = String(wState.questionsAskedCount);
    $('tel-jokes').textContent = String(wState.jokesHeardCount);

    // Segment Sponsor ROI math
    var seg = Data.CUSTOMER_SEGMENTS[appState.segment];
    var vol = appState.segmentVolume;
    var annualRev = Math.round(vol * seg.sponsorCostPerUser);
    var totalVal = Math.round(vol * seg.unitValueEur);

    $('seg-volume-label').textContent = seg.volumeLabel;
    $('seg-volume-val').textContent = vol.toLocaleString('en-US');
    $('seg-pitch-text').textContent = seg.pitch;
    $('seg-annual-revenue').textContent = '€' + annualRev.toLocaleString('en-US') + '/yr';
    $('seg-total-value').textContent = '€' + totalVal.toLocaleString('en-US') + '/yr';
  }

  function renderRogers() {
    var grid = $('rogers-grid');
    if (!grid) return;
    grid.innerHTML = '';
    var doneCount = 0;

    Data.ROGERS_FACTORS.forEach(function (factor) {
      var isDone = Boolean(appState.rogers[factor.id]);
      if (isDone) doneCount += 1;

      var card = document.createElement('div');
      card.className = 'rogers-card' + (isDone ? ' is-done' : '');
      card.innerHTML = [
        '<div>',
        '  <h4 class="rogers-title">' + factor.name + '</h4>',
        '  <p class="rogers-text">' + factor.theory + '</p>',
        '</div>',
        '<div>',
        '  <p class="rogers-text" style="margin-bottom:8px"><strong>In App:</strong> ' + factor.inAppProof + '</p>',
        '  <span class="rogers-status">' + (isDone ? 'Demonstrated ✓' : factor.triggerLabel) + '</span>',
        '</div>'
      ].join('');
      grid.appendChild(card);
    });

    var summary = doneCount + ' / ' + Data.ROGERS_FACTORS.length + ' Demonstrated Live';
    $('rogers-summary-tag').textContent = summary;
    $('rogers-nav-pill').textContent = doneCount + '/5 Rogers';
  }

  function renderSegmentUI() {
    var seg = Data.CUSTOMER_SEGMENTS[appState.segment];
    document.querySelectorAll('[data-segment]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.segment === appState.segment);
    });
    document.querySelectorAll('[data-course-seg]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.courseSeg === appState.segment);
    });

    $('sponsor-banner-payer').textContent = seg.label + ':';
    $('sponsor-banner-copy').textContent = seg.priceModel + ' — ' + seg.payer;
    $('sponsor-banner-metric').textContent = 'Est. value/user: €' + seg.unitValueEur + '/yr';

    Widget.setSegment(appState.segment);
    renderCourseModel();
  }

  function setSegment(segmentId) {
    if (!Data.CUSTOMER_SEGMENTS[segmentId]) return;
    appState.segment = segmentId;
    appState.segmentVolume = Data.CUSTOMER_SEGMENTS[segmentId].defaultVolume;
    $('seg-volume-slider').value = String(appState.segmentVolume);
    renderSegmentUI();
  }

  function switchTab(tabId) {
    if (tabId !== appState.activeTab) {
      markRogers('compatibility');
    }
    appState.activeTab = tabId;
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach(function (panel) {
      panel.classList.toggle('is-active', panel.id === 'panel-' + tabId);
    });

    Widget.setScenario(tabId);
    Widget.refresh();
    renderCourseModel();
  }

  function renderUserTests() {
    var list = $('test-log-list');
    var tests = appState.userTests;
    $('test-count').textContent = String(tests.length);

    if (tests.length === 0) {
      $('test-avgs').textContent = '— / —';
      list.innerHTML = '<div class="test-empty">No user tests logged yet. Have 3–5 classmates test the VMI sandbox &amp; Ask Dad before 12:40 and record their real scores here!</div>';
      return;
    }

    var sumClarity = 0;
    var sumAdopt = 0;
    tests.forEach(function (t) {
      sumClarity += Number(t.clarity) || 0;
      sumAdopt += Number(t.adopt) || 0;
    });
    $('test-avgs').textContent = (sumClarity / tests.length).toFixed(1) + ' / ' + (sumAdopt / tests.length).toFixed(1);

    list.innerHTML = '';
    tests.slice().reverse().forEach(function (t) {
      var item = document.createElement('div');
      item.className = 'test-log-item';
      item.innerHTML = [
        '<div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">',
        '  <strong>' + escapeHtml(t.name) + ' <span style="font-weight:500;color:var(--ink-muted)">(' + escapeHtml(t.role) + ')</span></strong>',
        '  <span class="mono" style="font-size:12px">Clarity ' + t.clarity + '/5 · Use ' + t.adopt + '/5</span>',
        '</div>',
        '<div style="font-size:13px;color:var(--ink)">' + escapeHtml(t.note) + '</div>'
      ].join('');
      list.appendChild(item);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    // Top navigation
    document.querySelectorAll('.nav-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.dataset.tab);
      });
    });

    // Segment switchers (Header + Course Model)
    document.querySelectorAll('[data-segment]').forEach(function (btn) {
      btn.addEventListener('click', function () { setSegment(btn.dataset.segment); });
    });
    document.querySelectorAll('[data-course-seg]').forEach(function (btn) {
      btn.addEventListener('click', function () { setSegment(btn.dataset.courseSeg); });
    });

    $('seg-volume-slider').addEventListener('input', function (e) {
      appState.segmentVolume = Number(e.target.value) || 1;
      renderCourseModel();
    });

    // VMI inputs
    function syncVmi() {
      appState.vmi.annualGross = Number($('vmi-annual-gross').value) || 0;
      appState.vmi.switchedJobsNpdTrap = $('vmi-npd-trap').checked;
      appState.vmi.tuitionPaid = Number($('vmi-tuition').value) || 0;
      appState.vmi.pensionIIIPaid = Number($('vmi-pension3').value) || 0;
      appState.vmi.sideGigRevenue = Number($('vmi-side-gig').value) || 0;
      renderVmi();
      Widget.refresh();
      renderCourseModel();
    }

    ['vmi-annual-gross', 'vmi-tuition', 'vmi-pension3', 'vmi-side-gig'].forEach(function (id) {
      $(id).addEventListener('input', syncVmi);
    });
    $('vmi-npd-trap').addEventListener('change', syncVmi);

    // VMI personas
    var personas = {
      refund: { annualGross: 18000, switchedJobsNpdTrap: false, tuitionPaid: 1600, pensionIIIPaid: 0, sideGigRevenue: 0 },
      trap: { annualGross: 19200, switchedJobsNpdTrap: true, tuitionPaid: 0, pensionIIIPaid: 0, sideGigRevenue: 0 },
      gig: { annualGross: 15000, switchedJobsNpdTrap: false, tuitionPaid: 1100, pensionIIIPaid: 300, sideGigRevenue: 2400 }
    };

    document.querySelectorAll('[data-persona]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-persona]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        var p = personas[btn.dataset.persona];
        if (!p) return;
        $('vmi-annual-gross').value = p.annualGross;
        $('vmi-npd-trap').checked = p.switchedJobsNpdTrap;
        $('vmi-tuition').value = p.tuitionPaid;
        $('vmi-pension3').value = p.pensionIIIPaid;
        $('vmi-side-gig').value = p.sideGigRevenue;
        markRogers('trialability');
        syncVmi();
      });
    });

    $('btn-submit-practice-vmi').addEventListener('click', function () {
      markRogers('trialability');
      $('vmi-submit-toast').classList.add('is-open');
    });

    $('btn-jump-user-test').addEventListener('click', function () {
      switchTab('course');
      setTimeout(function () {
        var el = $('user-testing-section');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    });

    $('btn-vmi-joke').addEventListener('click', function () {
      Widget.setOpen(true);
      Widget.setTab('jokes');
    });

    // Payslip inputs
    function syncPayslip() {
      appState.payslip.grossMonthly = Number($('pay-gross').value) || 0;
      appState.payslip.applyNpd = $('pay-apply-npd').checked;
      appState.payslip.pensionII = $('pay-pension2').checked;
      renderPayslip();
      Widget.refresh();
      renderCourseModel();
    }

    $('pay-gross').addEventListener('input', syncPayslip);
    $('pay-apply-npd').addEventListener('change', syncPayslip);
    $('pay-pension2').addEventListener('change', syncPayslip);

    document.querySelectorAll('[data-pay-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-pay-preset]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        $('pay-gross').value = btn.dataset.payPreset;
        syncPayslip();
      });
    });

    document.querySelectorAll('[data-explain]').forEach(function (row) {
      row.addEventListener('click', function () {
        Widget.setOpen(true);
        Widget.setTab('ask');
        var input = document.querySelector('[data-mdad="chatInput"]');
        if (input) {
          input.value = row.dataset.explain;
          input.focus();
        }
      });
    });

    // BNPL & Flat inputs
    function syncBnplAndFlat() {
      appState.bnpl.cashPrice = Number($('bnpl-cash').value) || 0;
      appState.bnpl.monthlyPayment = Number($('bnpl-monthly').value) || 0;
      appState.bnpl.months = Number($('bnpl-months').value) || 1;
      appState.bnpl.adminFee = Number($('bnpl-fee').value) || 0;

      appState.flat.netMonthly = Number($('flat-neto').value) || 0;
      appState.flat.rent = Number($('flat-rent').value) || 0;
      appState.flat.utilities = Number($('flat-utils').value) || 0;
      appState.flat.depositMonths = Number($('flat-deposit').value) || 0;

      renderBnpl();
      renderFlat();
      Widget.refresh();
      renderCourseModel();
    }

    ['bnpl-cash', 'bnpl-monthly', 'bnpl-months', 'bnpl-fee', 'flat-neto', 'flat-rent', 'flat-utils', 'flat-deposit'].forEach(function (id) {
      $(id).addEventListener('input', syncBnplAndFlat);
    });

    var bnplPresets = {
      couch: { cash: 499, monthly: 29, months: 24, fee: 25 },
      laptop: { cash: 999, monthly: 52, months: 24, fee: 35 },
      zero: { cash: 499, monthly: 41.58, months: 12, fee: 0 }
    };

    document.querySelectorAll('[data-bnpl-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.querySelectorAll('[data-bnpl-preset]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        var p = bnplPresets[btn.dataset.bnplPreset];
        if (!p) return;
        $('bnpl-cash').value = p.cash;
        $('bnpl-monthly').value = p.monthly;
        $('bnpl-months').value = p.months;
        $('bnpl-fee').value = p.fee;
        syncBnplAndFlat();
      });
    });

    // Open Dad Ask buttons
    ['btn-open-dad-vmi', 'btn-open-dad-payslip', 'btn-open-dad-bnpl'].forEach(function (id) {
      $(id).addEventListener('click', function () {
        Widget.setOpen(true);
        Widget.setTab('ask');
      });
    });

    // User testing form
    $('user-test-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var entry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        name: $('test-name').value.trim(),
        role: $('test-role').value,
        clarity: Number($('test-clarity').value),
        adopt: Number($('test-adopt').value),
        note: $('test-note').value.trim(),
        segmentActive: appState.segment
      };
      if (!entry.name || !entry.note) return;
      appState.userTests.push(entry);
      saveUserTests();
      renderUserTests();
      $('test-name').value = '';
      $('test-note').value = '';
    });

    $('btn-export-tests-json').addEventListener('click', function () {
      downloadFile('money-dad-user-tests.json', JSON.stringify(appState.userTests, null, 2), 'application/json');
    });

    $('btn-export-tests-csv').addEventListener('click', function () {
      var rows = ['timestamp,name,role,clarity,adopt,segmentActive,note'];
      appState.userTests.forEach(function (t) {
        rows.push([
          t.timestamp,
          '"' + String(t.name).replace(/"/g, '""') + '"',
          '"' + String(t.role).replace(/"/g, '""') + '"',
          t.clarity,
          t.adopt,
          t.segmentActive,
          '"' + String(t.note).replace(/"/g, '""') + '"'
        ].join(','));
      });
      downloadFile('money-dad-user-tests.csv', rows.join('\n'), 'text/csv');
    });

    $('btn-clear-tests').addEventListener('click', function () {
      appState.userTests = [];
      saveUserTests();
      renderUserTests();
    });
  }

  function init() {
    loadUserTests();

    Widget.mount({
      avatarUrl: 'assets/dad-avatar.png',
      scenario: appState.activeTab,
      segment: appState.segment,
      contextProvider: getComputedBundle
    });

    Widget.onEvent(function (evName) {
      if (evName === 'field_spotlighted' || evName === 'step_advanced') {
        markRogers('compatibility');
      }
      if (evName === 'question_asked') {
        markRogers('lowComplexity');
      }
      if (evName === 'joke_cracked' || evName === 'badge_copied') {
        markRogers('observability');
      }
      renderCourseModel();
    });

    bindEvents();
    renderVmi();
    renderPayslip();
    renderBnpl();
    renderFlat();
    renderSegmentUI();
    renderRogers();
    renderUserTests();
    Widget.refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
