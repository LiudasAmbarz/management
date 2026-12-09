(function () {
  'use strict';

  var enabledEl = document.getElementById('pop-enabled');
  var segmentEl = document.getElementById('pop-segment');
  var providerEl = document.getElementById('pop-provider');
  var keyWrapEl = document.getElementById('pop-key-wrap');
  var apiKeyEl = document.getElementById('pop-apikey');
  var saveBtn = document.getElementById('pop-save');
  var statusEl = document.getElementById('pop-status');
  var openSandboxBtn = document.getElementById('pop-open-sandbox');

  function toggleKeyField() {
    var p = providerEl.value;
    keyWrapEl.style.display = (p === 'gemini' || p === 'openai' || p === 'openrouter') ? 'block' : 'none';
  }

  chrome.storage.local.get({
    moneyDadEnabled: true,
    moneyDadSegment: 'student',
    moneyDadAiConfig: { provider: 'offline', apiKey: '', model: '', proxyUrl: 'http://localhost:8787/api/ask-dad' }
  }, function (res) {
    enabledEl.checked = res.moneyDadEnabled !== false;
    segmentEl.value = res.moneyDadSegment || 'student';
    var cfg = res.moneyDadAiConfig || {};
    providerEl.value = cfg.provider || 'offline';
    apiKeyEl.value = cfg.apiKey || '';
    toggleKeyField();
  });

  providerEl.addEventListener('change', toggleKeyField);

  saveBtn.addEventListener('click', function () {
    var nextConfig = {
      provider: providerEl.value,
      apiKey: apiKeyEl.value.trim(),
      model: '',
      proxyUrl: 'http://localhost:8787/api/ask-dad'
    };
    chrome.storage.local.set({
      moneyDadEnabled: enabledEl.checked,
      moneyDadSegment: segmentEl.value,
      moneyDadAiConfig: nextConfig
    }, function () {
      statusEl.textContent = 'Saved ✓ Reload VMI tab if needed.';
      setTimeout(function () { statusEl.textContent = ''; }, 2400);
    });
  });

  openSandboxBtn.addEventListener('click', function () {
    chrome.tabs.create({ url: 'https://liudasambarz.github.io/management/' });
  });
})();
