(function (root) {
  'use strict';

  var Data = function () { return root.MoneyDad && root.MoneyDad.Data; };
  var AI = function () { return root.MoneyDad && root.MoneyDad.AI; };
  var TaxMath = function () { return root.MoneyDad && root.MoneyDad.TaxMath; };

  var state = {
    mounted: false,
    isOpen: false,
    activeTab: 'guide',
    scenario: 'vmi',
    segment: 'student',
    stepIndex: 0,
    jokeIndex: 0,
    groans: 0,
    stepsGuidedCount: 1,
    questionsAskedCount: 0,
    jokesHeardCount: 0,
    badgeCopied: false,
    teaserDismissed: false,
    avatarUrl: 'assets/dad-avatar.png',
    contextProvider: null,
    eventListeners: [],
    chatHistory: [],
    aiConfig: null,
    spotlightTimer: null,
    activeSpotlightEl: null
  };

  var els = {};

  function emit(eventName, payload) {
    state.eventListeners.forEach(function (fn) {
      try {
        fn(eventName, payload);
      } catch (_err) {
        // Ignore listener errors
      }
    });
  }

  function getContext() {
    if (typeof state.contextProvider === 'function') {
      try {
        return state.contextProvider() || {};
      } catch (_err) {
        return {};
      }
    }
    return { scenario: state.scenario };
  }

  function getScenarioObj() {
    var d = Data();
    if (!d || !d.SCENARIOS) return null;
    return d.SCENARIOS[state.scenario] || d.SCENARIOS.vmi;
  }

  function getSegmentObj() {
    var d = Data();
    if (!d || !d.CUSTOMER_SEGMENTS) return null;
    return d.CUSTOMER_SEGMENTS[state.segment] || d.CUSTOMER_SEGMENTS.student;
  }

  function clearSpotlight() {
    if (state.spotlightTimer) {
      clearTimeout(state.spotlightTimer);
      state.spotlightTimer = null;
    }
    if (state.activeSpotlightEl) {
      state.activeSpotlightEl.classList.remove('mdad-field-spotlight');
      state.activeSpotlightEl = null;
    }
  }

  function focusField(fieldKey) {
    clearSpotlight();
    if (!fieldKey) return false;
    var target = document.querySelector('[data-dad-field="' + fieldKey + '"]');
    if (!target) return false;

    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.add('mdad-field-spotlight');
    state.activeSpotlightEl = target;

    var focusable = target.matches('input, select, button, textarea')
      ? target
      : target.querySelector('input, select, button, textarea');
    if (focusable && typeof focusable.focus === 'function') {
      try {
        focusable.focus({ preventScroll: true });
      } catch (_e) {
        focusable.focus();
      }
    }

    state.spotlightTimer = setTimeout(clearSpotlight, 3200);
    emit('field_spotlighted', { field: fieldKey, scenario: state.scenario });
    return true;
  }

  function computeImpactSummary(ctx) {
    var tm = TaxMath();
    var fmt = tm ? tm.formatEur : function (v) { return '€' + Number(v || 0).toFixed(2); };
    if (state.scenario === 'vmi' && ctx.vmi) {
      var bal = Number(ctx.vmi.netBalance || 0);
      return {
        label: bal >= 0 ? 'Estimated VMI Refund' : 'Estimated Tax Due (Catch Early!)',
        value: fmt(bal, { showSign: true }),
        warn: bal < 0
      };
    }
    if (state.scenario === 'payslip' && ctx.payslip) {
      return {
        label: 'Net Take-Home (Neto)',
        value: fmt(ctx.payslip.net) + ' / mo',
        warn: false
      };
    }
    if (state.scenario === 'bnpl' && ctx.bnpl) {
      return {
        label: 'Hidden BNPL Extra Cost',
        value: fmt(ctx.bnpl.extraCost) + ' (' + ctx.bnpl.apr + '% APR)',
        warn: ctx.bnpl.extraCost > 0
      };
    }
    return {
      label: 'Avg. Annual Savings Protected',
      value: '+€185.00',
      warn: false
    };
  }

  function renderHeader() {
    if (!els.subtitle) return;
    var seg = getSegmentObj();
    var cfg = state.aiConfig || (AI() ? AI().getStoredConfig() : { provider: 'offline' });
    var isLive = cfg.provider !== 'offline' && (cfg.provider === 'proxy' || Boolean(cfg.apiKey));

    els.subtitle.textContent = seg ? seg.label : 'Student Free';
    els.aiPill.textContent = isLive ? ('Live AI · ' + cfg.provider.toUpperCase()) : 'Smart Demo AI';
    els.aiPill.classList.toggle('mdad-live', isLive);
  }

  function renderTeaser() {
    if (!els.teaser || !els.teaserLabel || !els.teaserText) return;
    var sc = getScenarioObj();
    var step = sc && sc.steps && sc.steps[state.stepIndex];
    els.teaserLabel.textContent = sc ? sc.badge : 'Money Dad';
    els.teaserText.textContent = step
      ? step.title + ' — click Dad for a walkthrough or ask AI!'
      : 'Got a VMI, payslip, or BNPL question? Ask Dad!';
    if (els.stepBadge) {
      els.stepBadge.textContent = String((state.stepIndex || 0) + 1);
    }
  }

  function renderGuide() {
    var sc = getScenarioObj();
    if (!sc || !els.guideTitle) return;
    var steps = sc.steps || [];
    if (state.stepIndex >= steps.length) state.stepIndex = 0;
    if (state.stepIndex < 0) state.stepIndex = 0;
    var step = steps[state.stepIndex] || steps[0];

    els.guideTag.textContent = sc.title;
    els.stepCounter.textContent = 'Step ' + (state.stepIndex + 1) + ' of ' + steps.length;

    var impact = computeImpactSummary(getContext());
    els.impactLabel.textContent = impact.label;
    els.impactValue.textContent = impact.value;
    els.impactValue.classList.toggle('mdad-warn', Boolean(impact.warn));

    if (step) {
      els.guideTitle.textContent = step.title;
      els.guideTip.textContent = step.tip;
      els.guideQuote.textContent = '"' + step.dadQuote + '"';
      var hasField = Boolean(document.querySelector('[data-dad-field="' + step.field + '"]'));
      els.btnSpotlight.style.display = hasField ? 'inline-block' : 'none';
    }

    els.btnPrev.disabled = state.stepIndex <= 0;
    els.btnNext.textContent = state.stepIndex >= steps.length - 1 ? 'Restart Steps ↺' : 'Next Step →';
  }

  function renderChips() {
    if (!els.chips) return;
    var sc = getScenarioObj();
    var questions = (sc && sc.quickQuestions) || [
      'Why do I owe VMI money?',
      'Explain Bruto vs Neto',
      'Crack a dad joke!'
    ];
    els.chips.innerHTML = '';
    questions.forEach(function (qText) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mdad-chip';
      btn.textContent = qText;
      btn.addEventListener('click', function () {
        handleAskSubmit(qText);
      });
      els.chips.appendChild(btn);
    });
  }

  function appendChatBubble(role, text, metaLabel) {
    if (!els.chatMessages) return;
    var div = document.createElement('div');
    div.className = 'mdad-msg ' + (role === 'user' ? 'mdad-msg-user' : 'mdad-msg-dad');
    div.textContent = text;
    if (metaLabel) {
      var meta = document.createElement('span');
      meta.className = 'mdad-msg-meta';
      meta.textContent = metaLabel;
      div.appendChild(meta);
    }
    els.chatMessages.appendChild(div);
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
  }

  function renderJokesAndBadge() {
    var d = Data();
    var jokes = (d && d.DAD_JOKES) || ["Bruto is the movie trailer, Neto is the actual runtime."];
    var joke = jokes[state.jokeIndex % jokes.length];
    if (els.jokeText) els.jokeText.textContent = '"' + joke + '"';
    if (els.groanCount) els.groanCount.textContent = state.groans + (state.groans === 1 ? ' groan' : ' groans');

    var ctx = getContext();
    var impact = computeImpactSummary(ctx);
    var seg = getSegmentObj();
    if (els.badgeEdition) els.badgeEdition.textContent = seg ? seg.label : 'Student';
    if (els.badgeImpact) els.badgeImpact.textContent = impact.value;
    if (els.badgeSteps) els.badgeSteps.textContent = String(state.stepsGuidedCount);
    if (els.badgeQuestions) els.badgeQuestions.textContent = String(state.questionsAskedCount);
    if (els.badgeJokes) els.badgeJokes.textContent = String(state.jokesHeardCount);
  }

  async function handleAskSubmit(rawText) {
    var question = String(rawText || '').trim();
    if (!question) return;

    appendChatBubble('user', question);
    state.chatHistory.push({ role: 'user', text: question });
    state.questionsAskedCount += 1;
    emit('question_asked', { question: question, count: state.questionsAskedCount });
    renderJokesAndBadge();

    var typingEl = document.createElement('div');
    typingEl.className = 'mdad-msg mdad-msg-dad';
    typingEl.textContent = 'Dad is adjusting his glasses & checking the math...';
    els.chatMessages.appendChild(typingEl);
    els.chatMessages.scrollTop = els.chatMessages.scrollHeight;

    var aiApi = AI();
    var result = aiApi
      ? await aiApi.askDad({
          question: question,
          context: getContext(),
          history: state.chatHistory,
          config: state.aiConfig
        })
      : { reply: 'TaxMath/AI module not loaded.', mode: 'offline' };

    if (typingEl.parentNode) typingEl.parentNode.removeChild(typingEl);

    var modeLabel = result.mode === 'live'
      ? ('Money Dad · Live ' + (result.provider || '').toUpperCase())
      : (result.mode === 'fallback' ? 'Money Dad · Smart Demo Fallback' : 'Money Dad · Smart Demo AI');

    appendChatBubble('dad', result.reply, modeLabel);
    state.chatHistory.push({ role: 'dad', text: result.reply });
  }

  function setTab(tabName) {
    state.activeTab = tabName;
    ['guide', 'ask', 'jokes'].forEach(function (name) {
      var tabBtn = els['tab_' + name];
      var pane = els['pane_' + name];
      if (tabBtn) tabBtn.classList.toggle('mdad-active', name === tabName);
      if (pane) pane.classList.toggle('mdad-active', name === tabName);
    });
    if (tabName === 'jokes') renderJokesAndBadge();
    if (tabName === 'guide') renderGuide();
  }

  function setOpen(open) {
    state.isOpen = Boolean(open);
    if (els.panel) els.panel.classList.toggle('mdad-open', state.isOpen);
    if (els.dock) els.dock.classList.toggle('mdad-hidden', state.isOpen);
    if (state.isOpen) {
      renderHeader();
      renderGuide();
      renderJokesAndBadge();
    }
  }

  function setScenario(scenarioId) {
    var d = Data();
    if (d && d.SCENARIOS && d.SCENARIOS[scenarioId]) {
      state.scenario = scenarioId;
      state.stepIndex = 0;
      renderTeaser();
      renderGuide();
      renderChips();
      renderJokesAndBadge();
    }
  }

  function setSegment(segmentId) {
    var d = Data();
    if (d && d.CUSTOMER_SEGMENTS && d.CUSTOMER_SEGMENTS[segmentId]) {
      state.segment = segmentId;
      renderHeader();
      renderJokesAndBadge();
    }
  }

  function refresh() {
    renderHeader();
    renderTeaser();
    renderGuide();
    renderJokesAndBadge();
  }

  function syncSettingsInputsFromConfig() {
    var cfg = state.aiConfig || (AI() ? AI().getStoredConfig() : {});
    if (els.cfgProvider) els.cfgProvider.value = cfg.provider || 'offline';
    if (els.cfgApiKey) els.cfgApiKey.value = cfg.apiKey || '';
    if (els.cfgModel) els.cfgModel.value = cfg.model || '';
    if (els.cfgProxyUrl) els.cfgProxyUrl.value = cfg.proxyUrl || 'http://localhost:8787/api/ask-dad';
    updateProviderFieldVisibility();
  }

  function updateProviderFieldVisibility() {
    if (!els.cfgProvider) return;
    var p = els.cfgProvider.value;
    if (els.cfgKeyWrap) els.cfgKeyWrap.style.display = (p === 'gemini' || p === 'openai' || p === 'openrouter') ? 'block' : 'none';
    if (els.cfgModelWrap) els.cfgModelWrap.style.display = (p === 'gemini' || p === 'openai' || p === 'openrouter') ? 'block' : 'none';
    if (els.cfgProxyWrap) els.cfgProxyWrap.style.display = p === 'proxy' ? 'block' : 'none';
  }

  function buildDom() {
    var rootEl = document.createElement('aside');
    rootEl.className = 'mdad-root';
    rootEl.setAttribute('aria-label', 'Money Dad financial guide');

    rootEl.innerHTML = [
      '<div class="mdad-dock" data-mdad="dock">',
      '  <div class="mdad-teaser" data-mdad="teaser" role="button" tabindex="0">',
      '    <button type="button" class="mdad-teaser-close" data-mdad="teaserClose" aria-label="Hide hint">×</button>',
      '    <span class="mdad-teaser-label" data-mdad="teaserLabel">Hero Flow</span>',
      '    <span class="mdad-teaser-text" data-mdad="teaserText">Click Dad for a step-by-step VMI guide!</span>',
      '  </div>',
      '  <button type="button" class="mdad-avatar-btn" data-mdad="avatarBtn" aria-label="Open Money Dad assistant">',
      '    <img src="' + state.avatarUrl + '" alt="Money Dad portrait" data-mdad="dockImg">',
      '    <span class="mdad-online-dot"></span>',
      '    <span class="mdad-step-badge" data-mdad="stepBadge">1</span>',
      '  </button>',
      '</div>',
      '<div class="mdad-panel" data-mdad="panel">',
      '  <div class="mdad-header">',
      '    <div class="mdad-header-left">',
      '      <img class="mdad-header-avatar" src="' + state.avatarUrl + '" alt="Money Dad" data-mdad="headerImg">',
      '      <div class="mdad-title-wrap">',
      '        <h3 class="mdad-title">Money Dad</h3>',
      '        <div class="mdad-subtitle" data-mdad="subtitle">Student Free</div>',
      '      </div>',
      '    </div>',
      '    <div class="mdad-header-actions">',
      '      <span class="mdad-ai-pill" data-mdad="aiPill">Smart Demo AI</span>',
      '      <button type="button" class="mdad-icon-btn" data-mdad="settingsBtn" title="AI Provider Settings" aria-label="AI Settings">⚙</button>',
      '      <button type="button" class="mdad-icon-btn" data-mdad="minBtn" title="Minimize Money Dad" aria-label="Minimize">−</button>',
      '    </div>',
      '  </div>',
      '  <div class="mdad-tabs">',
      '    <button type="button" class="mdad-tab mdad-active" data-mdad="tabGuide">Guide</button>',
      '    <button type="button" class="mdad-tab" data-mdad="tabAsk">Ask Dad (AI)</button>',
      '    <button type="button" class="mdad-tab" data-mdad="tabJokes">Jokes & Badge</button>',
      '  </div>',
      '  <div class="mdad-body">',
      '    <div class="mdad-pane mdad-active" data-mdad="paneGuide">',
      '      <div class="mdad-guide-meta">',
      '        <span class="mdad-scenario-tag" data-mdad="guideTag">VMI Taxes</span>',
      '        <span class="mdad-step-counter" data-mdad="stepCounter">Step 1 of 4</span>',
      '      </div>',
      '      <div class="mdad-impact-strip">',
      '        <span class="mdad-impact-label" data-mdad="impactLabel">Estimated VMI Refund</span>',
      '        <span class="mdad-impact-value" data-mdad="impactValue">+€0.00</span>',
      '      </div>',
      '      <div class="mdad-step-card">',
      '        <h4 class="mdad-step-title" data-mdad="guideTitle"></h4>',
      '        <p class="mdad-step-tip" data-mdad="guideTip"></p>',
      '        <div class="mdad-dad-quote" data-mdad="guideQuote"></div>',
      '      </div>',
      '      <div class="mdad-guide-controls">',
      '        <button type="button" class="mdad-btn mdad-btn-accent" data-mdad="btnSpotlight">Spotlight Field</button>',
      '        <button type="button" class="mdad-btn" data-mdad="btnPrev">← Prev</button>',
      '        <button type="button" class="mdad-btn mdad-btn-primary" data-mdad="btnNext">Next Step →</button>',
      '      </div>',
      '      <div class="mdad-disclaimer">Educational guide only — always verify official numbers on vmi.lt.</div>',
      '    </div>',
      '    <div class="mdad-pane" data-mdad="paneAsk">',
      '      <div class="mdad-chat-wrap">',
      '        <div class="mdad-chat-messages" data-mdad="chatMessages"></div>',
      '        <div class="mdad-chips" data-mdad="chips"></div>',
      '        <form class="mdad-chat-form" data-mdad="chatForm">',
      '          <input type="text" class="mdad-input" data-mdad="chatInput" placeholder="Ask Dad about NPD, VMI, payslip, rent...">',
      '          <button type="submit" class="mdad-btn mdad-btn-primary">Ask</button>',
      '        </form>',
      '      </div>',
      '    </div>',
      '    <div class="mdad-pane" data-mdad="paneJokes">',
      '      <div class="mdad-joke-box">',
      '        <p class="mdad-joke-text" data-mdad="jokeText"></p>',
      '        <div class="mdad-joke-footer">',
      '          <button type="button" class="mdad-btn mdad-btn-accent" data-mdad="btnJoke">Crack a Dad Joke</button>',
      '          <span class="mdad-groan-count" data-mdad="groanCount">0 groans</span>',
      '        </div>',
      '      </div>',
      '      <div class="mdad-badge-card">',
      '        <div class="mdad-badge-header">',
      '          <h4 class="mdad-badge-title">Dad Approved Adulting</h4>',
      '          <span class="mdad-badge-stamp" data-mdad="badgeEdition">Student Free</span>',
      '        </div>',
      '        <div class="mdad-badge-stats">',
      '          <div class="mdad-stat"><span class="mdad-stat-k">Live Outcome</span><span class="mdad-stat-v" data-mdad="badgeImpact">+€0</span></div>',
      '          <div class="mdad-stat"><span class="mdad-stat-k">Steps Guided</span><span class="mdad-stat-v" data-mdad="badgeSteps">1</span></div>',
      '          <div class="mdad-stat"><span class="mdad-stat-k">Questions Asked</span><span class="mdad-stat-v" data-mdad="badgeQuestions">0</span></div>',
      '          <div class="mdad-stat"><span class="mdad-stat-k">Dad Jokes Heard</span><span class="mdad-stat-v" data-mdad="badgeJokes">0</span></div>',
      '        </div>',
      '        <button type="button" class="mdad-btn mdad-btn-primary" style="width:100%" data-mdad="btnCopyBadge">Copy Shareable Summary</button>',
      '      </div>',
      '    </div>',
      '  </div>',
      '  <div class="mdad-settings-modal" data-mdad="settingsModal">',
      '    <div class="mdad-settings-head">',
      '      <h4>Ask Dad AI Settings</h4>',
      '      <button type="button" class="mdad-btn" data-mdad="btnCloseSettings">Close</button>',
      '    </div>',
      '    <div class="mdad-field-group">',
      '      <label for="mdad-cfg-provider">AI Mode / Provider</label>',
      '      <select id="mdad-cfg-provider" class="mdad-select" data-mdad="cfgProvider">',
      '        <option value="offline">Smart Demo AI (Built-in, No Key Needed)</option>',
      '        <option value="gemini">Google Gemini API (Live)</option>',
      '        <option value="openai">OpenAI API (Live)</option>',
      '        <option value="openrouter">OpenRouter API (Live)</option>',
      '        <option value="proxy">Local Proxy (http://localhost:8787)</option>',
      '      </select>',
      '    </div>',
      '    <div class="mdad-field-group" data-mdad="cfgKeyWrap">',
      '      <label for="mdad-cfg-key">API Key (stored locally in your browser only)</label>',
      '      <input id="mdad-cfg-key" type="password" class="mdad-input" style="width:100%" data-mdad="cfgApiKey" placeholder="AIza... or sk-...">',
      '    </div>',
      '    <div class="mdad-field-group" data-mdad="cfgModelWrap">',
      '      <label for="mdad-cfg-model">Model Override (optional)</label>',
      '      <input id="mdad-cfg-model" type="text" class="mdad-input" style="width:100%" data-mdad="cfgModel" placeholder="Default: gemini-2.5-flash / gpt-4o-mini">',
      '    </div>',
      '    <div class="mdad-field-group" data-mdad="cfgProxyWrap">',
      '      <label for="mdad-cfg-proxy">Local Proxy Endpoint</label>',
      '      <input id="mdad-cfg-proxy" type="text" class="mdad-input" style="width:100%" data-mdad="cfgProxyUrl" value="http://localhost:8787/api/ask-dad">',
      '    </div>',
      '    <div style="display:flex;gap:8px;margin-top:8px">',
      '      <button type="button" class="mdad-btn" data-mdad="btnTestAi">Test Connection</button>',
      '      <button type="button" class="mdad-btn mdad-btn-primary" style="flex:1" data-mdad="btnSaveSettings">Save & Close</button>',
      '    </div>',
      '    <div class="mdad-test-status" data-mdad="testStatus"></div>',
      '    <p class="mdad-disclaimer" style="text-align:left;margin-top:12px">',
      '      Smart Demo AI runs 100% locally with your live sandbox numbers. Adding a Gemini/OpenAI key upgrades Ask Dad to open-ended LLM answers.',
      '    </p>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(rootEl);

    function q(attr) { return rootEl.querySelector('[data-mdad="' + attr + '"]'); }

    els = {
      root: rootEl,
      dock: q('dock'),
      teaser: q('teaser'),
      teaserClose: q('teaserClose'),
      teaserLabel: q('teaserLabel'),
      teaserText: q('teaserText'),
      avatarBtn: q('avatarBtn'),
      stepBadge: q('stepBadge'),
      panel: q('panel'),
      subtitle: q('subtitle'),
      aiPill: q('aiPill'),
      settingsBtn: q('settingsBtn'),
      minBtn: q('minBtn'),
      tab_guide: q('tabGuide'),
      tab_ask: q('tabAsk'),
      tab_jokes: q('tabJokes'),
      pane_guide: q('paneGuide'),
      pane_ask: q('paneAsk'),
      pane_jokes: q('paneJokes'),
      guideTag: q('guideTag'),
      stepCounter: q('stepCounter'),
      impactLabel: q('impactLabel'),
      impactValue: q('impactValue'),
      guideTitle: q('guideTitle'),
      guideTip: q('guideTip'),
      guideQuote: q('guideQuote'),
      btnSpotlight: q('btnSpotlight'),
      btnPrev: q('btnPrev'),
      btnNext: q('btnNext'),
      chatMessages: q('chatMessages'),
      chips: q('chips'),
      chatForm: q('chatForm'),
      chatInput: q('chatInput'),
      jokeText: q('jokeText'),
      btnJoke: q('btnJoke'),
      groanCount: q('groanCount'),
      badgeEdition: q('badgeEdition'),
      badgeImpact: q('badgeImpact'),
      badgeSteps: q('badgeSteps'),
      badgeQuestions: q('badgeQuestions'),
      badgeJokes: q('badgeJokes'),
      btnCopyBadge: q('btnCopyBadge'),
      settingsModal: q('settingsModal'),
      btnCloseSettings: q('btnCloseSettings'),
      cfgProvider: q('cfgProvider'),
      cfgKeyWrap: q('cfgKeyWrap'),
      cfgApiKey: q('cfgApiKey'),
      cfgModelWrap: q('cfgModelWrap'),
      cfgModel: q('cfgModel'),
      cfgProxyWrap: q('cfgProxyWrap'),
      cfgProxyUrl: q('cfgProxyUrl'),
      btnTestAi: q('btnTestAi'),
      btnSaveSettings: q('btnSaveSettings'),
      testStatus: q('testStatus')
    };

    els.avatarBtn.addEventListener('click', function () { setOpen(true); });
    els.teaser.addEventListener('click', function (e) {
      if (e.target === els.teaserClose) return;
      setOpen(true);
    });
    els.teaserClose.addEventListener('click', function (e) {
      e.stopPropagation();
      state.teaserDismissed = true;
      els.teaser.style.display = 'none';
    });
    els.minBtn.addEventListener('click', function () { setOpen(false); });

    els.tab_guide.addEventListener('click', function () { setTab('guide'); });
    els.tab_ask.addEventListener('click', function () { setTab('ask'); });
    els.tab_jokes.addEventListener('click', function () { setTab('jokes'); });

    els.btnSpotlight.addEventListener('click', function () {
      var sc = getScenarioObj();
      var step = sc && sc.steps && sc.steps[state.stepIndex];
      if (step && step.field) focusField(step.field);
    });

    els.btnPrev.addEventListener('click', function () {
      if (state.stepIndex > 0) {
        state.stepIndex -= 1;
        renderGuide();
        renderTeaser();
      }
    });

    els.btnNext.addEventListener('click', function () {
      var sc = getScenarioObj();
      var len = (sc && sc.steps && sc.steps.length) || 1;
      if (state.stepIndex >= len - 1) {
        state.stepIndex = 0;
      } else {
        state.stepIndex += 1;
      }
      state.stepsGuidedCount += 1;
      emit('step_advanced', { stepIndex: state.stepIndex, totalStepsGuided: state.stepsGuidedCount });
      renderGuide();
      renderTeaser();
      var step = sc && sc.steps && sc.steps[state.stepIndex];
      if (step && step.field) focusField(step.field);
    });

    els.chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = els.chatInput.value;
      els.chatInput.value = '';
      handleAskSubmit(text);
    });

    els.btnJoke.addEventListener('click', function () {
      var d = Data();
      var jokes = (d && d.DAD_JOKES) || [];
      if (jokes.length > 0) {
        state.jokeIndex = (state.jokeIndex + 1) % jokes.length;
      }
      state.groans += 1;
      state.jokesHeardCount += 1;
      emit('joke_cracked', { jokesHeard: state.jokesHeardCount });
      renderJokesAndBadge();
    });

    els.btnCopyBadge.addEventListener('click', function () {
      var impact = computeImpactSummary(getContext());
      var seg = getSegmentObj();
      var summary = [
        'Money Dad Adulting Check (' + (seg ? seg.label : 'Student Free') + ')',
        '• Outcome: ' + impact.value + ' (' + impact.label + ')',
        '• Steps guided: ' + state.stepsGuidedCount + ' | Questions asked: ' + state.questionsAskedCount + ' | Dad jokes survived: ' + state.jokesHeardCount,
        '• Practicing Lithuanian VMI GPM311, payslips & BNPL reality checks before making real money moves!'
      ].join('\n');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).catch(function () {});
      }
      state.badgeCopied = true;
      emit('badge_copied', { summary: summary });
      els.btnCopyBadge.textContent = 'Copied Shareable Summary ✓';
      setTimeout(function () {
        els.btnCopyBadge.textContent = 'Copy Shareable Summary';
      }, 2200);
    });

    els.settingsBtn.addEventListener('click', function () {
      syncSettingsInputsFromConfig();
      els.testStatus.className = 'mdad-test-status';
      els.settingsModal.classList.add('mdad-open');
    });

    els.btnCloseSettings.addEventListener('click', function () {
      els.settingsModal.classList.remove('mdad-open');
    });

    els.cfgProvider.addEventListener('change', updateProviderFieldVisibility);

    els.btnTestAi.addEventListener('click', async function () {
      var draftConfig = {
        provider: els.cfgProvider.value,
        apiKey: els.cfgApiKey.value.trim(),
        model: els.cfgModel.value.trim(),
        proxyUrl: els.cfgProxyUrl.value.trim() || 'http://localhost:8787/api/ask-dad'
      };
      els.testStatus.textContent = 'Testing connection...';
      els.testStatus.className = 'mdad-test-status mdad-show';
      var res = await AI().askDad({
        question: 'Give me a 1-sentence greeting and quick check on my salary.',
        context: getContext(),
        history: [],
        config: draftConfig
      });
      if (res.mode === 'live') {
        els.testStatus.textContent = 'Connected to Live ' + res.provider.toUpperCase() + ' ✓ "' + res.reply.slice(0, 90) + '..."';
      } else if (res.mode === 'offline') {
        els.testStatus.textContent = 'Smart Demo AI ready ✓ (select Gemini/OpenAI/Proxy above if you want live LLM calls).';
      } else {
        els.testStatus.textContent = 'Live test failed: ' + (res.error || 'Check key/URL') + ' (offline fallback still works).';
      }
    });

    els.btnSaveSettings.addEventListener('click', function () {
      var next = {
        provider: els.cfgProvider.value,
        apiKey: els.cfgApiKey.value.trim(),
        model: els.cfgModel.value.trim(),
        proxyUrl: els.cfgProxyUrl.value.trim() || 'http://localhost:8787/api/ask-dad'
      };
      state.aiConfig = AI() ? AI().saveStoredConfig(next) : next;
      els.settingsModal.classList.remove('mdad-open');
      renderHeader();
    });
  }

  function mount(options) {
    var opts = options || {};
    if (state.mounted || root.__MONEY_DAD_MOUNTED__) {
      if (opts.scenario) setScenario(opts.scenario);
      if (opts.segment) setSegment(opts.segment);
      if (typeof opts.contextProvider === 'function') state.contextProvider = opts.contextProvider;
      refresh();
      return api;
    }

    if (opts.avatarUrl) state.avatarUrl = opts.avatarUrl;
    if (opts.scenario) state.scenario = opts.scenario;
    if (opts.segment) state.segment = opts.segment;
    if (typeof opts.contextProvider === 'function') state.contextProvider = opts.contextProvider;
    state.aiConfig = opts.aiConfig || (AI() ? AI().getStoredConfig() : null);

    buildDom();

    var seg = getSegmentObj();
    appendChatBubble(
      'dad',
      (seg ? seg.dadGreeting : "Hey kiddo! Ask me anything about VMI GPM311, NPD, payslips, or your first flat.") +
        "\n\nClick a quick question below or type your own!",
      'Money Dad'
    );

    renderHeader();
    renderTeaser();
    renderGuide();
    renderChips();
    renderJokesAndBadge();

    if (opts.defaultOpen) {
      setOpen(true);
    }

    state.mounted = true;
    root.__MONEY_DAD_MOUNTED__ = true;
    return api;
  }

  function onEvent(fn) {
    if (typeof fn === 'function') state.eventListeners.push(fn);
  }

  var api = {
    mount: mount,
    setOpen: setOpen,
    setTab: setTab,
    setScenario: setScenario,
    setSegment: setSegment,
    focusField: focusField,
    setContextProvider: function (fn) { state.contextProvider = fn; },
    setAiConfig: function (cfg) {
      state.aiConfig = Object.assign({}, state.aiConfig || {}, cfg || {});
      renderHeader();
    },
    refresh: refresh,
    onEvent: onEvent,
    getState: function () {
      return {
        scenario: state.scenario,
        segment: state.segment,
        stepsGuidedCount: state.stepsGuidedCount,
        questionsAskedCount: state.questionsAskedCount,
        jokesHeardCount: state.jokesHeardCount,
        badgeCopied: state.badgeCopied
      };
    }
  };

  root.MoneyDad = root.MoneyDad || {};
  root.MoneyDad.Widget = api;
})(typeof window !== 'undefined' ? window : globalThis);
