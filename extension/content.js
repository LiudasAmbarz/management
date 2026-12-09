(function () {
  'use strict';

  if (window.__MONEY_DAD_MOUNTED__ || document.querySelector('.mdad-root')) {
    return;
  }

  var Widget = window.MoneyDad && window.MoneyDad.Widget;
  var TaxMath = window.MoneyDad && window.MoneyDad.TaxMath;
  var Data = window.MoneyDad && window.MoneyDad.Data;
  if (!Widget || !TaxMath || !Data) return;

  function detectPageScenario() {
    var host = (location.hostname || '').toLowerCase();
    var text = (document.body ? document.body.innerText : '').slice(0, 5000).toLowerCase();

    if (host.indexOf('vmi.lt') !== -1 || /gpm311|deklaracij|neapmokestinam|valstybinė mokesčių/.test(text)) {
      return 'vmi';
    }
    if (/bruto|neto|sodra|atlyginim|payslip/.test(text)) {
      return 'payslip';
    }
    if (/lizing|išsimokėtinai|nuoma|deposit|bnpl/.test(text)) {
      return 'bnpl';
    }
    return 'vmi';
  }

  function tagVmiFieldsIfPresent() {
    var fieldSelectors = [
      { key: 'annualGross', regex: /pajam|gross|bruto|darbo užmok|metinės pajamos/i },
      { key: 'tuitionPaid', regex: /studij|mokym|tuition|lengvat/i },
      { key: 'pensionIIIPaid', regex: /pensij|iii|gyvyb/i },
      { key: 'sideGigRevenue', regex: /individual|veikl|freelance/i }
    ];
    var inputs = document.querySelectorAll('input:not([data-dad-field]), select:not([data-dad-field])');
    inputs.forEach(function (inp) {
      var labelText = '';
      if (inp.id) {
        var lbl = document.querySelector('label[for="' + inp.id + '"]');
        if (lbl) labelText += ' ' + lbl.textContent;
      }
      labelText += ' ' + (inp.name || '') + ' ' + (inp.placeholder || '') + ' ' + (inp.getAttribute('aria-label') || '');
      fieldSelectors.forEach(function (rule) {
        if (rule.regex.test(labelText)) {
          inp.setAttribute('data-dad-field', rule.key);
        }
      });
    });
  }

  function buildExternalContext(scenario, segmentId) {
    var seg = Data.CUSTOMER_SEGMENTS[segmentId] || Data.CUSTOMER_SEGMENTS.student;
    return function () {
      return {
        scenario: scenario,
        pageUrl: location.href,
        pageTitle: document.title,
        vmi: TaxMath.calculateGpm311({ annualGross: 18000, tuitionPaid: 1600 }),
        payslip: TaxMath.calculatePayslip({ grossMonthly: 1500, applyNpd: true }),
        bnpl: TaxMath.calculateBnpl({ cashPrice: 499, monthlyPayment: 29, months: 24, adminFee: 25 }),
        flat: TaxMath.calculateFlatBudget({ netMonthly: 1022.89, rent: 450, utilities: 140, depositMonths: 2 }),
        segment: { id: seg.id, label: seg.label, payer: seg.payer }
      };
    };
  }

  var defaults = {
    moneyDadEnabled: true,
    moneyDadSegment: 'student',
    moneyDadAiConfig: null
  };

  chrome.storage.local.get(defaults, function (stored) {
    if (stored.moneyDadEnabled === false) return;
    if (window.__MONEY_DAD_MOUNTED__ || document.querySelector('.mdad-root')) return;

    tagVmiFieldsIfPresent();
    var scenario = detectPageScenario();
    var segment = stored.moneyDadSegment || 'student';
    var avatarUrl = chrome.runtime.getURL('assets/dad-avatar.png');

    Widget.mount({
      avatarUrl: avatarUrl,
      scenario: scenario,
      segment: segment,
      aiConfig: stored.moneyDadAiConfig || undefined,
      contextProvider: buildExternalContext(scenario, segment)
    });

    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area !== 'local') return;
      if (changes.moneyDadSegment && changes.moneyDadSegment.newValue) {
        Widget.setSegment(changes.moneyDadSegment.newValue);
      }
      if (changes.moneyDadAiConfig && changes.moneyDadAiConfig.newValue) {
        Widget.setAiConfig(changes.moneyDadAiConfig.newValue);
      }
      if (changes.moneyDadEnabled && changes.moneyDadEnabled.newValue === false) {
        var el = document.querySelector('.mdad-root');
        if (el) el.style.display = 'none';
      } else if (changes.moneyDadEnabled && changes.moneyDadEnabled.newValue === true) {
        var el2 = document.querySelector('.mdad-root');
        if (el2) el2.style.display = 'block';
      }
    });
  });
})();
