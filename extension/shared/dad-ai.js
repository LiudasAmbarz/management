(function (root) {
  'use strict';

  var STORAGE_KEY = 'money_dad_ai_config';

  var DEFAULT_CONFIG = {
    provider: 'offline', // 'offline' | 'gemini' | 'openai' | 'openrouter' | 'proxy'
    apiKey: '',
    model: '',
    proxyUrl: 'http://localhost:8787/api/ask-dad'
  };

  function getStoredConfig() {
    try {
      if (typeof localStorage !== 'undefined') {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          return Object.assign({}, DEFAULT_CONFIG, JSON.parse(raw));
        }
      }
    } catch (_err) {
      // Ignore storage errors in restricted frames
    }
    return Object.assign({}, DEFAULT_CONFIG);
  }

  function saveStoredConfig(nextConfig) {
    var merged = Object.assign({}, DEFAULT_CONFIG, nextConfig || {});
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      }
    } catch (_err) {
      // Ignore
    }
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ moneyDadAiConfig: merged });
      }
    } catch (_err2) {
      // Ignore
    }
    return merged;
  }

  function buildSystemPrompt(context) {
    var ctxJson = JSON.stringify(context || {}, null, 2);
    return [
      'You are Money Dad (Tėtis Finance), a warm, funny, supportive Lithuanian dad helping a young person understand taxes, first payslips, VMI GPM311, BNPL credit traps, and renting their first apartment.',
      'Style rules:',
      '- Keep answers practical, encouraging, and concise (3 to 6 short sentences or crisp bullets).',
      '- Reference the user\'s LIVE numbers from the JSON context below whenever relevant.',
      '- Translate scary Lithuanian terms (Bruto, Neto, NPD, GPM, PSD, VSD, Sodra, GPM311, Lengvata, Individuali veikla) into plain English.',
      '- Sprinkle in at most one tasteful dad pun or warm remark—never forced.',
      '- Include a brief reminder when giving tax guidance that this is an educational guide and official figures should be verified on vmi.lt.',
      '',
      'LIVE USER CONTEXT:',
      ctxJson
    ].join('\n');
  }

  function fmt(n) {
    var val = Number(n) || 0;
    return '€' + Math.abs(val).toFixed(2);
  }

  function offlineAskDad(question, context) {
    var q = String(question || '').toLowerCase();
    var ctx = context || {};
    var vmi = ctx.vmi || {};
    var pay = ctx.payslip || {};
    var bnpl = ctx.bnpl || {};
    var flat = ctx.flat || {};
    var seg = ctx.segment || {};

    if (/joke|funny|laugh|humor|bored/.test(q)) {
      var Data = root.MoneyDad && root.MoneyDad.Data;
      var jokes = (Data && Data.DAD_JOKES) || ["Bruto is the movie trailer, Neto is the actual runtime!"];
      var picked = jokes[Math.floor(Math.random() * jokes.length)];
      return picked + "\n\n(Alright, back to business—ask me about NPD, your payslip, or that apartment rent anytime!)";
    }

    if (/who pays|business model|university|employer|customer segment|rogers|value prop|course model/.test(q)) {
      return [
        "Great question—here's how Money Dad sustains itself without charging broke students:",
        "• Students get the Chrome extension & sandbox 100% free (Zero complexity, instant Trialability).",
        "• Universities (€2.50/student/yr) and Junior-Hiring Employers (€6/hire/yr) sponsor it to cut student/HR payroll confusion.",
        "• Right now you're viewing: " + (seg.label || 'Student Free') + " mode. Switch segments in the top bar to watch the live ROI model update!"
      ].join('\n');
    }

    if (/switch|two job|2 job|owe|debt|trap|perskai|raise/.test(q)) {
      var npdTrapTax = Number(vmi.npdAdjustmentTax || 0);
      var balanceLine = vmi.netBalance < 0
        ? "Right now your sandbox shows " + fmt(vmi.netBalance) + " owed to VMI."
        : "Even with deductions, watch that NPD adjustment line closely.";
      return [
        "Aha—you spotted the classic Lithuanian spring tax trap! Here's why it happens:",
        "• Monthly NPD can only be applied at ONE employer at a time. If you worked two overlapping jobs or got a big raise mid-year, too much tax-free NPD was applied each month.",
        "• When VMI sums your full-year income in spring (" + fmt(vmi.annualGross || 18000) + "), your real annual NPD shrinks—creating roughly " + fmt(npdTrapTax > 0 ? npdTrapTax : 190) + " in unpaid 20% GPM.",
        "• Fix next year: tell your second employer NOT to apply NPD, or ask HR to recalculate if you expect a big bonus. " + balanceLine,
        "(Educational estimate—always check your official pre-filled GPM311 on vmi.lt.)"
      ].join('\n');
    }

    if (/tuition|uni|study|studij|lengvat|refund|grąžin|grazin/.test(q)) {
      var tuition = Number(vmi.tuitionPaid || 0);
      var tuitionBack = tuition * 0.20;
      return [
        "University tuition is one of the best student tax breaks in Lithuania!",
        "• If you paid formal higher-education or vocational tuition yourself (or started repaying a study loan), you can deduct it on GPM311—up to 25% of your taxable employment income.",
        "• At 20% GPM, your current " + fmt(tuition) + " tuition entry gives back roughly " + fmt(vmi.lengvataTaxRefundValue || tuitionBack) + " (combined with III-pillar limits).",
        "• Keep bank payment confirmations ready in case VMI asks, and never leave free study tax credits on the table, kiddo!"
      ].join('\n');
    }

    if (/pillar|pensij|iii|3rd|2nd|ii-pillar|opt out/.test(q)) {
      return [
        "Let's untangle the pension pillars without putting you to sleep:",
        "• II-pillar (3% on your payslip): deducts " + fmt(pay.pension || (pay.grossMonthly ? pay.grossMonthly * 0.03 : 45)) + "/mo from gross pay into an investment fund, boosted by a state contribution. Great for long-term compounding, though it trims today's Neto slightly.",
        "• III-pillar (voluntary): legacy eligible contracts up to €1,500/yr can unlock a 20% GPM tax relief on GPM311 (your current entry: " + fmt(vmi.cappedPensionIII || 0) + ").",
        "(Check current Sodra opt-out/contribution windows and VMI transition rules before signing a contract.)"
      ].join('\n');
    }

    if (/individual|freelance|wolt|bolt|side gig|veikl/.test(q)) {
      var gig = Number(vmi.sideGigRevenue || 0);
      return [
        "Got a side hustle like Wolt, design, or tutoring? Smart—just declare it cleanly under Individuali veikla:",
        "• Easiest trick for starters: pick the automatic 30% assumed expenses method so you don't have to hoard every fuel or laptop receipt.",
        "• On your current " + fmt(gig) + " side-gig revenue, 30% (" + fmt(vmi.sideGigAssumedExpenses || gig * 0.3) + ") is deducted automatically, leaving " + fmt(vmi.sideGigTaxable || gig * 0.7) + " taxable profit.",
        "• Note: VMI estimates ~5%–15% GPM depending on total profit (plus Sodra PSD/VSD if you exceed thresholds)—always double-check your annual declaration on vmi.lt!"
      ].join('\n');
    }

    if (/deadline|when|may|gegu|date|due/.test(q)) {
      return [
        "Circle May 1st (or the next business day—e.g., May 4 when May 1 falls on a weekend) in red ink, kiddo!",
        "• VMI opens annual GPM311 declarations in spring (usually March), and the deadline to file and pay any balance due is early May.",
        "• Pro tip: file early even if you expect a refund—VMI usually pays refunds out in waves starting in spring, and you beat the server rush!"
      ].join('\n');
    }

    if (/npd/.test(q)) {
      return [
        "Think of NPD (Neapmokestinamasis pajamų dydis) as your tax-free shield before 20% GPM kicks in:",
        "• In 2026, max monthly NPD is €747 if your Bruto is at or below €1,153 (MMA).",
        "• Above €1,153, it shrinks by 0.49× every extra euro until hitting €0 at €2,677.49.",
        "• On your current " + fmt(pay.grossMonthly || 1500) + " monthly Bruto, your NPD shield is " + fmt(pay.npd || 576.97) + ", saving you " + fmt((pay.npd || 576.97) * 0.20) + "/mo in income tax!"
      ].join('\n');
    }

    if (/psd|vsd|sodra|health|social/.test(q)) {
      return [
        "Sodra takes 19.5% of your Bruto before you see it, split into two buckets:",
        "• PSD (6.98% = " + fmt(pay.psd || 104.70) + "/mo on your current salary): public health insurance—covers doctor visits and hospitals.",
        "• VSD (12.52% = " + fmt(pay.vsd || 187.80) + "/mo): state pension, sick leave, unemployment, and parental benefits.",
        "• Bonus fact: your employer ALSO pays 1.77% (" + fmt(pay.employerSodra || 26.55) + "/mo) on top of your Bruto!"
      ].join('\n');
    }

    if (/payslip|bruto|neto|net|gross|salary|paycheck|offer/.test(q)) {
      return [
        "Let's read your live " + fmt(pay.grossMonthly || 1500) + " Bruto payslip together:",
        "• Tax-free NPD shield: " + fmt(pay.npd) + " → remaining taxable base: " + fmt(pay.taxableBase),
        "• 20% Income Tax (GPM): -" + fmt(pay.gpm),
        "• Sodra Health (6.98% PSD) + Social (12.52% VSD): -" + fmt(pay.psd) + " & -" + fmt(pay.vsd) + (pay.pension > 0 ? (" (plus -" + fmt(pay.pension) + " II-pillar)") : ""),
        "• Net cash hitting your bank: " + fmt(pay.net) + " (" + (pay.effectiveTaxPct || 31.8) + "% effective deduction). Always budget around Neto, never Bruto!"
      ].join('\n');
    }

    if (/bnpl|lizing|credit|apr|installment|couch|buy now|phone|interest/.test(q)) {
      return [
        "Let's do Dad's checkout reality check on that " + fmt(bnpl.cashPrice || 499) + " purchase:",
        "• Paying " + fmt(bnpl.monthlyPayment || 29) + "/mo for " + (bnpl.months || 24) + " months + " + fmt(bnpl.adminFee || 25) + " fee totals " + fmt(bnpl.totalPaid || 721) + ".",
        "• That's " + fmt(bnpl.extraCost || 222) + " extra (" + (bnpl.extraPct || 44.5) + "% markup, ~" + (bnpl.apr || 38.7) + "% effective APR) — basically " + (bnpl.kebabEquivalent || 34) + " kebabs handed to a finance company!",
        "• If you invested that extra " + fmt(bnpl.extraCost || 222) + " at 7% for 10 years instead, it could grow to " + fmt(bnpl.invested10Yr || 437) + ". Wait a month and buy in cash if you can!"
      ].join('\n');
    }

    if (/flat|rent|apartment|deposit|utilities|housing|move|butas/.test(q)) {
      return [
        "Here's Dad's check on your first apartment numbers:",
        "• Rent + utilities total " + fmt(flat.housingTotal || 590) + "/mo, which is " + (flat.housingSharePct || 57.7) + "% of your " + fmt(flat.netMonthly || 1022.89) + " Neto.",
        "• Dad's rule of thumb: keep total housing ≤ 35% of Neto (for you, around " + fmt(flat.recommendedMaxHousing || 358) + " or split a 2-bedroom with a roommate!).",
        "• Move-in cash needed upfront (1st month + " + (flat.depositMonths || 2) + "× deposit): " + fmt(flat.moveInCash || 1350) + ". Never borrow a deposit!"
      ].join('\n');
    }

    if (/inflat|saving|invest|etf|emergency/.test(q)) {
      return [
        "Inflation is sneaky: at ~3.5%/year, €1,000 sitting idle in cash loses roughly €98 of real buying power in just 3 years.",
        "• Step 1: Build a 1–3 month emergency buffer in a high-yield savings account so you never touch 35% APR credit.",
        "• Step 2: Once debt-free, automate even €50–€100/mo into a diversified low-fee index fund—compounding works best when you start in your 20s!"
      ].join('\n');
    }

    if (/vmi|gpm311|deklar|tax/.test(q)) {
      var bal = Number(vmi.netBalance || 0);
      var balTxt = bal >= 0 ? ("a " + fmt(bal) + " refund coming back!") : ("a " + fmt(bal) + " balance owed.");
      return [
        "Right now in your VMI GPM311 sandbox (Annual Gross " + fmt(vmi.annualGross || 18000) + "):",
        "• Eligible annual NPD: " + fmt(vmi.annualNpdEligible) + " | Claimed deductions (Lengvatos): " + fmt(vmi.totalDeductions),
        "• Employer GPM withheld: " + fmt(vmi.gpmWithheld) + " vs Total GPM due: " + fmt(vmi.totalGpmDue) + " → " + balTxt,
        "Ask me specifically about NPD traps, tuition relief, side gigs, or your payslip! (Educational guide—verify final filing on vmi.lt.)"
      ].join('\n');
    }

    return [
      "Good question, kiddo! Looking at your live numbers right now (Net pay " + fmt(pay.net || 1022.89) + "/mo, VMI balance " + (vmi.netBalance >= 0 ? "+" : "-") + fmt(vmi.netBalance || 0) + "):",
      "• Want to dig into **NPD traps** when switching jobs, **tuition tax refunds**, **Bruto vs Neto**, **BNPL true APR**, or **first-flat rent limits**?",
      "• Tip: You can also plug a free Gemini or OpenAI API key into the Settings gear above to chat with Live AI Dad!"
    ].join('\n');
  }

  async function callGemini(question, context, history, config) {
    var model = config.model || 'gemini-2.5-flash';
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
      encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(config.apiKey);

    var contents = [];
    (history || []).slice(-6).forEach(function (msg) {
      contents.push({
        role: msg.role === 'dad' ? 'model' : 'user',
        parts: [{ text: String(msg.text || '') }]
      });
    });
    contents.push({ role: 'user', parts: [{ text: question }] });

    var res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt(context) }] },
        contents: contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 450 }
      })
    });
    if (!res.ok) {
      var errText = await res.text();
      throw new Error('Gemini HTTP ' + res.status + ': ' + errText.slice(0, 160));
    }
    var data = await res.json();
    var text = data && data.candidates && data.candidates[0] &&
      data.candidates[0].content && data.candidates[0].content.parts &&
      data.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
    if (!text) throw new Error('Empty Gemini response');
    return text.trim();
  }

  async function callOpenAiCompatible(endpoint, question, context, history, config, defaultModel) {
    var model = config.model || defaultModel;
    var messages = [{ role: 'system', content: buildSystemPrompt(context) }];
    (history || []).slice(-6).forEach(function (msg) {
      messages.push({
        role: msg.role === 'dad' ? 'assistant' : 'user',
        content: String(msg.text || '')
      });
    });
    messages.push({ role: 'user', content: question });

    var headers = {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + config.apiKey
    };
    if (endpoint.indexOf('openrouter.ai') !== -1) {
      headers['HTTP-Referer'] = (typeof location !== 'undefined' && location.origin) ? location.origin : 'https://github.com';
      headers['X-Title'] = 'Money Dad Lithuania';
    }

    var res = await fetch(endpoint, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.6,
        max_tokens: 450
      })
    });
    if (!res.ok) {
      var errText = await res.text();
      throw new Error('API HTTP ' + res.status + ': ' + errText.slice(0, 160));
    }
    var data = await res.json();
    var text = data && data.choices && data.choices[0] &&
      data.choices[0].message && data.choices[0].message.content;
    if (!text) throw new Error('Empty AI completion');
    return text.trim();
  }

  async function callLocalProxy(question, context, history, config) {
    var proxyUrl = config.proxyUrl || DEFAULT_CONFIG.proxyUrl;
    var res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: question,
        context: context,
        history: (history || []).slice(-6),
        systemPrompt: buildSystemPrompt(context)
      })
    });
    if (!res.ok) {
      var errText = await res.text();
      throw new Error('Proxy HTTP ' + res.status + ': ' + errText.slice(0, 140));
    }
    var data = await res.json();
    if (!data || !data.reply) throw new Error('Proxy returned no reply');
    return String(data.reply).trim();
  }

  async function askDad(params) {
    var opts = params || {};
    var question = String(opts.question || '').trim();
    var context = opts.context || {};
    var history = opts.history || [];
    var config = Object.assign({}, getStoredConfig(), opts.config || {});

    if (!question) {
      return {
        reply: "Ask me anything about VMI GPM311, NPD, your first payslip, BNPL traps, or renting your first flat!",
        mode: 'offline'
      };
    }

    if (config.provider === 'offline' || (config.provider !== 'proxy' && !config.apiKey)) {
      return {
        reply: offlineAskDad(question, context),
        mode: 'offline'
      };
    }

    try {
      var reply = '';
      if (config.provider === 'gemini') {
        reply = await callGemini(question, context, history, config);
      } else if (config.provider === 'openai') {
        reply = await callOpenAiCompatible('https://api.openai.com/v1/chat/completions', question, context, history, config, 'gpt-4o-mini');
      } else if (config.provider === 'openrouter') {
        reply = await callOpenAiCompatible('https://openrouter.ai/api/v1/chat/completions', question, context, history, config, 'google/gemini-2.5-flash');
      } else if (config.provider === 'proxy') {
        reply = await callLocalProxy(question, context, history, config);
      } else {
        reply = offlineAskDad(question, context);
        return { reply: reply, mode: 'offline' };
      }
      return { reply: reply, mode: 'live', provider: config.provider };
    } catch (err) {
      var fallback = offlineAskDad(question, context);
      return {
        reply: fallback + "\n\n[Live AI note: " + (err && err.message ? err.message : 'Request failed') + " — fell back to Smart Demo AI so Dad never leaves you hanging.]",
        mode: 'fallback',
        error: err && err.message ? err.message : String(err)
      };
    }
  }

  var api = {
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    getStoredConfig: getStoredConfig,
    saveStoredConfig: saveStoredConfig,
    buildSystemPrompt: buildSystemPrompt,
    offlineAskDad: offlineAskDad,
    askDad: askDad
  };

  root.MoneyDad = root.MoneyDad || {};
  root.MoneyDad.AI = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
