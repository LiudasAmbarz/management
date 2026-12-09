// Money Dad, built into the declaration trainer (no extension needed).
// Listens to the wizard's hooks (vmi:stepchange, VMI_MOCK_STATE, data-vmi-field) and coaches step by step.
// Needs strings.js and coach-strings.js first. Nothing leaves the page.
(() => {
  const STR = self.MONEYDAD_STR;
  const ROOT = document.documentElement;

  // ---------- storage (this browser only; works without it too) ----------
  const KEY = 'taxdad:';
  const store = {
    get(defaults) {
      const out = { ...defaults };
      try { for (const k in defaults) { const v = localStorage.getItem(KEY + k); if (v !== null) out[k] = JSON.parse(v); } } catch (_) {}
      return out;
    },
    set(obj) { try { for (const k in obj) localStorage.setItem(KEY + k, JSON.stringify(obj[k])); } catch (_) {} },
  };
  const DEFAULTS = { lang: 'lt', belt: 3, log: [], snoozeUntil: 0, sound: true };
  let S = store.get(DEFAULTS);

  // ---------- helpers ----------
  const t = (k) => { const d = STR[S.lang] || STR.en; return d[k] !== undefined ? d[k] : STR.en[k]; };
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function fmt(v) {
    const n = Math.abs(Number(v) || 0);
    const o = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    return S.lang === 'lt' ? n.toLocaleString('lt-LT', o) + ' €' : '€' + n.toLocaleString('en-US', o);
  }
  const summary = () => (self.VMI_MOCK_STATE && self.VMI_MOCK_STATE.summary) || {};
  const currentStep = () => document.body.dataset.vmiStep || 'pradzia';
  const byId = (id) => document.getElementById(id);

  // ---------- Dad drawing ----------
  function dadSVG(belt, mood) {
    const bw = 46 + belt * 3, bx = 70 - bw / 2;
    const shirt = '#3f7fd9', skin = '#f3c9a2', pants = '#2d3a55', hair = '#6e5a48', strap = '#5b3a1e';
    const angry = mood === 'angry';
    const mouth = mood === 'happy' ? 'M62 71 Q70 79 78 71' : mood === 'worried' ? 'M63 76 Q70 70 77 76' : angry ? 'M61 75 Q70 68 79 75 Z' : 'M63 72 Q70 75 77 72';
    const brows = mood === 'worried' ? 'M53 41 L64 38 M76 38 L87 41' : mood === 'happy' ? 'M53 39 Q59 36 65 39 M75 39 Q81 36 87 39' : angry ? 'M52 36 L66 43 M74 43 L88 36' : 'M53 40 L65 39 M75 39 L87 40';
    let holes = '';
    for (let i = 0; i < 6; i++) { const x = 80 + i * 3.2; if (x < bx + bw - 2) holes += `<circle cx="${x}" cy="144.5" r="1.1" fill="#2b1a0c"/>`; }
    const tight = belt <= 1 && !angry;
    // Angry Dad: belt off the waist and in his hand (drawn in the arm's own, un-rotated coordinates).
    const handBelt = angry ? `<g class="lash">
        <path d="M99 142 C 118 134, 132 156, 152 146 S 176 136, 190 146" stroke="${strap}" stroke-width="7" stroke-linecap="round" fill="none"/>
        <rect x="92" y="136" width="13" height="12" rx="2" fill="none" stroke="#e3b341" stroke-width="2.6"/>
      </g>` : '';
    const waistBelt = angry
      ? `<rect x="49" y="142" width="42" height="6" rx="2" fill="#1f2a40"/><rect x="58" y="140" width="4" height="9" fill="${pants}"/><rect x="78" y="140" width="4" height="9" fill="${pants}"/>`
      : `<rect x="${bx}" y="140" width="${bw}" height="9" rx="3" fill="${strap}"/>
      ${holes}
      <rect x="63" y="138.5" width="13" height="12" rx="2" fill="none" stroke="#e3b341" stroke-width="2.6"/>
      <line x1="69.5" y1="140" x2="69.5" y2="149" stroke="#e3b341" stroke-width="1.6"/>`;
    return `<svg viewBox="0 0 140 210" xmlns="http://www.w3.org/2000/svg" class="dad" aria-hidden="true">
      <ellipse cx="70" cy="204" rx="40" ry="5" fill="rgba(0,0,0,.18)"/>
      <rect x="52" y="148" width="15" height="48" rx="4" fill="${pants}"/>
      <rect x="73" y="148" width="15" height="48" rx="4" fill="${pants}"/>
      <ellipse cx="57" cy="198" rx="12" ry="6" fill="#4a2c17"/><ellipse cx="83" cy="198" rx="12" ry="6" fill="#4a2c17"/>
      <rect x="49" y="144" width="42" height="16" rx="5" fill="${pants}"/>
      <rect x="63" y="70" width="14" height="14" fill="${skin}"/>
      <path d="M47 90 Q38 98 36 106" stroke="${shirt}" stroke-width="13" stroke-linecap="round" fill="none"/>
      <path d="M36 106 Q31 124 43 137" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M46 84 Q70 77 94 84 L101 118 L39 118 Z" fill="${shirt}"/>
      <ellipse cx="70" cy="122" rx="${tight ? 35 : 33}" ry="26" fill="${shirt}"/>
      <path d="M61 82 L70 93 L79 82 Z" fill="#fff"/><circle cx="70" cy="99" r="1.4" fill="#fff"/><circle cx="70" cy="106" r="1.4" fill="#fff"/>
      <circle cx="43" cy="138" r="5" fill="${skin}"/>
      ${waistBelt}
      ${tight ? `<path d="M${bx - 3} 137 l-6 -4 M${bx - 3} 147 l-6 3 M${bx + bw + 3} 137 l6 -4 M${bx + bw + 3} 147 l6 3" stroke="#e0533d" stroke-width="2" stroke-linecap="round"/>` : ''}
      <g class="arm-r">
        <path d="M93 90 Q102 98 104 106" stroke="${shirt}" stroke-width="13" stroke-linecap="round" fill="none"/>
        <path d="M104 106 Q109 124 98 137" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/>
        <circle cx="98" cy="138" r="5" fill="${skin}"/>
        ${angry ? '' : `<rect class="finger" x="96" y="140" width="3.4" height="8" rx="1.7" fill="${skin}"/>`}
        ${handBelt}
        ${angry ? `<circle cx="98" cy="138" r="5.5" fill="${skin}"/>` : ''}
      </g>
      ${angry ? `<g class="crack"><path d="M18 -14 l6 9 l7 -8 l1 10 l9 -3 l-6 8 l8 5 l-10 1 l2 9 l-8 -6 l-5 8 l-1 -10 l-9 2 l6 -8 l-7 -6 l10 0 Z" fill="#ffd23f" stroke="#e0533d" stroke-width="1.5"/><text x="31" y="-27" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-weight="900" font-size="15" fill="#e0533d" stroke="#fff" stroke-width=".6">${esc(t('check').crack)}</text></g>` : ''}
      <circle cx="47" cy="54" r="6" fill="${skin}"/><circle cx="93" cy="54" r="6" fill="${skin}"/>
      <ellipse cx="70" cy="50" rx="23" ry="25" fill="${skin}"/>
      ${tight || angry ? `<ellipse cx="70" cy="50" rx="23" ry="25" fill="#e0533d" opacity="${angry ? '.35' : '.22'}"/>` : ''}
      ${angry ? '<path d="M40 22 l-6 -6 M46 16 l-2 -8 M100 22 l6 -6 M94 16 l2 -8" stroke="#e0533d" stroke-width="2.4" stroke-linecap="round"/>' : ''}
      <ellipse cx="49" cy="42" rx="6" ry="11" fill="${hair}"/><ellipse cx="91" cy="42" rx="6" ry="11" fill="${hair}"/>
      <ellipse cx="63" cy="33" rx="6" ry="3" fill="#fff" opacity=".5"/>
      <path d="${brows}" stroke="${hair}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <g class="eyes"><circle cx="60" cy="50" r="2.2" fill="#222"/><circle cx="80" cy="50" r="2.2" fill="#222"/></g>
      <rect x="52" y="44" width="15" height="12" rx="4" fill="rgba(255,255,255,.25)" stroke="#333" stroke-width="2"/>
      <rect x="73" y="44" width="15" height="12" rx="4" fill="rgba(255,255,255,.25)" stroke="#333" stroke-width="2"/>
      <line x1="67" y1="49" x2="73" y2="49" stroke="#333" stroke-width="2"/>
      <path d="M70 53 Q75 60 69 62" stroke="#c98d6a" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M57 66 Q63 60 70 64 Q77 60 83 66 Q77 70 70 67 Q63 70 57 66 Z" fill="${hair}"/>
      <path d="${mouth}" stroke="#7a3b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      ${mood === 'happy' ? '<circle cx="54" cy="62" r="4" fill="#f08a7a" opacity=".45"/><circle cx="86" cy="62" r="4" fill="#f08a7a" opacity=".45"/>' : ''}
      ${mood === 'worried' || tight ? '<path class="sweat" d="M95 30 Q99 37 95 40 Q91 37 95 30 Z" fill="#7cc4ff"/>' : ''}
    </svg>`;
  }

  // ---------- UI ----------
  const CSS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .wrap { position: fixed; right: 14px; bottom: 0; width: 120px; height: 180px; z-index: 2147483646;
      transform: translateY(118px); transition: transform .55s cubic-bezier(.34,1.56,.64,1); cursor: pointer; }
    .wrap.up { transform: translateY(-4px); }
    .wrap:not(.up):hover { transform: translateY(104px); }
    .dad { width: 100%; height: 100%; animation: bob 3s ease-in-out infinite; overflow: visible; }
    @keyframes bob { 50% { transform: translateY(2px); } }
    .wrap.shake .dad { animation: shake .45s ease 3; }
    @keyframes shake { 25% { transform: translateX(-4px) rotate(-2deg); } 75% { transform: translateX(4px) rotate(2deg); } }
    .wrap.cheer .dad { animation: hop .5s ease 2; }
    @keyframes hop { 50% { transform: translateY(-10px); } }
    .eyes { animation: blink 4.5s infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes blink { 0%, 94%, 100% { transform: scaleY(1); } 97% { transform: scaleY(.1); } }
    .arm-r { transform-box: view-box; transform-origin: 93px 90px; }
    .finger { display: none; }
    .wrap.talk .arm-r { animation: lecture 1.1s ease-in-out infinite; }
    .wrap.talk .finger { display: block; }
    @keyframes lecture { 0%, 100% { transform: rotate(-158deg); } 50% { transform: rotate(-145deg); } }
    .crack { opacity: 0; transform-box: fill-box; transform-origin: center; }
    .wrap.angry .arm-r { transform: rotate(-150deg); }
    .wrap.angry.whip .arm-r { animation: lashArm .32s ease-in-out 6 alternate; }
    @keyframes lashArm { from { transform: rotate(-175deg); } to { transform: rotate(-112deg); } }
    .wrap.angry.whip .lash { animation: lashBelt .32s ease-in-out 6 alternate; transform-box: view-box; transform-origin: 99px 142px; }
    @keyframes lashBelt { from { transform: rotate(-22deg) scaleY(1.05); } to { transform: rotate(18deg) scaleY(.95); } }
    .wrap.angry.whip .crack { animation: crack .64s linear 2; }
    @keyframes crack { 0%, 42% { opacity: 0; transform: scale(.6); } 48%, 80% { opacity: 1; transform: scale(1.15); } 88%, 100% { opacity: 0; transform: scale(1); } }
    .wrap.angry.whip .dad { animation: shake .3s ease 4; }
    .sweat { animation: drip 1.6s ease-in infinite; }
    @keyframes drip { 0% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(10px); opacity: 0; } }

    .bubble { position: fixed; right: 146px; bottom: 64px; width: 370px; max-width: calc(100vw - 170px);
      background: #fffdf7; color: #1f2430; border: 2.5px solid #1f2430; border-radius: 16px;
      box-shadow: 5px 5px 0 #1f2430; padding: 14px 16px 12px; z-index: 2147483647;
      font: 14px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      opacity: 0; transform: translateY(10px) scale(.96); transform-origin: bottom right;
      transition: opacity .2s, transform .25s; pointer-events: none; }
    .bubble.show { opacity: 1; transform: none; pointer-events: auto; }
    .bubble::after { content: ""; position: absolute; right: -14px; bottom: 34px; width: 22px; height: 22px;
      background: #fffdf7; border-right: 2.5px solid #1f2430; border-top: 2.5px solid #1f2430; transform: rotate(45deg) skew(12deg, 12deg); }
    .name { font-weight: 800; font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #3f7fd9; margin-bottom: 4px; padding-right: 20px; }
    .name .prog { color: #8a6d3b; margin-left: 6px; }
    .quip { font-size: 15.5px; font-weight: 650; margin-bottom: 8px; }
    .fact { background: #eef4ff; border-radius: 10px; padding: 9px 11px; margin-bottom: 10px; font-size: 13.5px; max-height: 40vh; overflow: auto; }
    .fact:empty { display: none; }
    .fact b { color: #1d4fa3; }
    .fact dl { margin: 0; } .fact dt { font-weight: 800; color: #1d4fa3; margin-top: 6px; } .fact dt:first-child { margin-top: 0; } .fact dd { margin: 0; }
    .note { display: block; margin-top: 8px; font-size: 11.5px; color: #5b6478; }
    .btns { display: flex; gap: 8px; flex-wrap: wrap; }
    .btns:empty { display: none; }
    button { font: inherit; cursor: pointer; }
    .btn { border: 2px solid #1f2430; background: #fff; color: #1f2430; border-radius: 999px; padding: 6px 13px; font-weight: 700; font-size: 13.5px; min-height: 36px; }
    .btn.primary { background: #3f7fd9; color: #fff; }
    .btn:hover { transform: translateY(-1px); box-shadow: 0 2px 0 #1f2430; }
    .btn:focus-visible, .link:focus-visible, .x:focus-visible { outline: 3px solid #e3b341; outline-offset: 2px; }
    .foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 10px; font-size: 12px; color: #5b6478; flex-wrap: wrap; }
    .belt i { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: #d8cbb8; margin-right: 2px; }
    .belt i.on { background: #5b3a1e; }
    .right { display: flex; gap: 12px; align-items: center; }
    .link { background: none; border: 0; color: #5b6478; text-decoration: underline; font-size: 12px; padding: 4px 0; }
    .langsw { text-decoration: none; letter-spacing: .03em; }
    .langsw b { color: #1f2430; }
    .langsw:hover span { text-decoration: underline; }
    .x { position: absolute; top: 6px; right: 9px; background: none; border: 0; font-size: 20px; line-height: 1; color: #5b6478; padding: 2px 6px; }
    @media (max-width: 600px) {
      .wrap { width: 96px; height: 144px; right: 6px; transform: translateY(96px); }
      .wrap.up { transform: translateY(-2px); }
      .bubble { right: 8px; left: 8px; width: auto; max-width: none; bottom: 150px; }
      .bubble::after { right: 44px; bottom: -14px; transform: rotate(135deg) skew(12deg, 12deg); }
      .fact { max-height: 34vh; }
    }
    @media (prefers-reduced-motion: reduce) { .dad, .eyes, .sweat, .wrap.talk .arm-r { animation: none !important; } .wrap, .bubble { transition: none; } }
  `;

  let shadow, wrapEl, bubbleEl, current = null, closeTimer = null, silent = false, lastCardAt = 0;
  const $ = (sel) => shadow.querySelector(sel);

  function mount() {
    const host = document.createElement('div');
    host.id = 'money-dad-root';
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${CSS}</style>
      <div class="bubble" role="dialog" aria-live="polite" aria-label="Money Dad">
        <button class="x">×</button>
        <div class="name"></div><div class="quip"></div><div class="fact"></div><div class="btns"></div>
        <div class="foot"><span class="belt"></span><span class="right"><button class="link sound"></button><button class="link langsw"></button><button class="link snooze"></button></span></div>
      </div>
      <div class="wrap" role="button" tabindex="0"></div>`;
    document.body.appendChild(host);
    wrapEl = $('.wrap');
    bubbleEl = $('.bubble');
    const poke = () => { if (!current) showTip(); };
    wrapEl.addEventListener('click', poke);
    wrapEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });
    $('.x').addEventListener('click', () => close());
    $('.snooze').addEventListener('click', () => {
      S.snoozeUntil = Date.now() + 60 * 60 * 1000;
      store.set({ snoozeUntil: S.snoozeUntil });
      logEvent(current ? current.kind : 'tip', 'snoozed');
      if (current) current.redo = null;
      say(t('snoozed'), null, []);
      setTimeout(() => close(), 1600);
    });
    $('.sound').addEventListener('click', (e) => {
      e.stopPropagation();
      S.sound = !S.sound;
      store.set({ sound: S.sound });
      if (!S.sound) stopVoice();
      logEvent(current ? current.kind : 'none', S.sound ? 'sound-on' : 'sound-off');
      renderDad(current ? current.mood : undefined);
    });
    $('.langsw').addEventListener('click', (e) => {
      e.stopPropagation();
      S.lang = S.lang === 'lt' ? 'en' : 'lt';
      store.set({ lang: S.lang });
      logEvent(current ? current.kind : 'none', 'lang-' + S.lang);
      renderDad(current ? current.mood : undefined);
      if (current && current.redo) { silent = true; try { current.redo(); } finally { silent = false; } }
    });
    renderDad();
  }

  const idleMood = () => (S.belt <= 1 ? 'worried' : S.belt >= 5 ? 'happy' : 'neutral');
  function renderDad(mood) {
    if (!wrapEl) return;
    const m = mood || idleMood();
    wrapEl.innerHTML = dadSVG(S.belt, m);
    wrapEl.classList.toggle('angry', m === 'angry');
    wrapEl.title = t('peekTitle');
    wrapEl.setAttribute('aria-label', t('peekTitle'));
    $('.belt').title = t('beltTitle');
    $('.belt').innerHTML = esc(t('belt')) + ' ' + Array.from({ length: 7 }, (_, i) => `<i class="${i <= S.belt ? 'on' : ''}"></i>`).join('');
    $('.snooze').textContent = t('notNow');
    $('.sound').textContent = S.sound ? '🔊' : '🔇';
    $('.sound').style.textDecoration = 'none';
    const soundTitle = S.lang === 'lt' ? (S.sound ? 'Išjungti garsą' : 'Įjungti garsą') : (S.sound ? 'Mute Dad' : 'Unmute Dad');
    $('.sound').title = soundTitle;
    $('.sound').setAttribute('aria-label', soundTitle);
    $('.langsw').innerHTML = S.lang === 'lt' ? '<b>LT</b> | <span>EN</span>' : '<span>LT</span> | <b>EN</b>';
    $('.langsw').title = S.lang === 'lt' ? 'Switch to English' : 'Perjungti į lietuvių kalbą';
    $('.x').title = t('close');
    $('.x').setAttribute('aria-label', t('close'));
  }

  // card = { kind, quip, fact, buttons, mood, note, progress, redo }
  function show(card) {
    clearTimeout(closeTimer);
    if (current && !current.answered && current !== card) logEvent(current.kind, 'replaced');
    current = card;
    lastCardAt = Date.now();
    renderDad(card.mood);
    wrapEl.classList.add('up', 'talk');
    paint(card);
    logEvent(card.kind, 'shown');
  }
  function paint(card) {
    if (current && card !== current) { card.answered = current.answered; current = card; }
    say(card.quip, (card.fact || '') + (card.note ? `<span class="note">${esc(t('disclaimer'))}</span>` : ''), card.buttons, card.progress);
  }
  function say(quip, fact, buttons, progress) {
    $('.name').innerHTML = esc(t('dadSays')) + (progress ? ` <span class="prog">· ${esc(progress)}</span>` : '');
    $('.quip').textContent = quip;
    $('.fact').innerHTML = fact || '';
    $('.fact').scrollTop = 0;
    const btns = $('.btns');
    btns.innerHTML = '';
    (buttons || []).forEach((b) => {
      const el = document.createElement('button');
      el.className = 'btn' + (b.primary ? ' primary' : '');
      el.textContent = b.label;
      el.addEventListener('click', (e) => { e.stopPropagation(); b.run(); });
      btns.appendChild(el);
    });
    bubbleEl.classList.add('show');
  }
  function close() {
    clearTimeout(closeTimer);
    if (current && !current.answered) logEvent(current.kind, 'dismissed');
    if (current && current.kind && current.kind.startsWith('check-') && typeof stopVoice === 'function') stopVoice();
    current = null;
    bubbleEl.classList.remove('show');
    wrapEl.classList.remove('up', 'talk');
    renderDad();
  }
  function closeSoon(ms = 3500) { if (current) current.redo = null; clearTimeout(closeTimer); closeTimer = setTimeout(close, ms); }
  function anim(cls) { wrapEl.classList.remove(cls); void wrapEl.offsetWidth; wrapEl.classList.add(cls); setTimeout(() => wrapEl.classList.remove(cls), 1500); }
  function moveBelt(delta) { S.belt = Math.max(0, Math.min(6, S.belt + delta)); store.set({ belt: S.belt }); }
  function logEvent(kind, action, extra) {
    if (silent) return;
    S.log = (S.log || []).concat([{ t: new Date().toISOString(), lang: S.lang, step: currentStep(), kind, action, ...(extra || {}) }]).slice(-500);
    store.set({ log: S.log });
  }
  function answered(action) { if (current) current.answered = true; logEvent(current ? current.kind : '?', action); }
  function sayBye(ms = 1800) { if (current) current.redo = null; say(pick(t('bye')), null, []); closeSoon(ms); }
  const okBtn = (label) => ({ label: label || t('gotIt'), primary: true, run: () => { answered('acknowledged'); sayBye(); } });
  const snoozed = () => Date.now() < (S.snoozeUntil || 0);

  // Press one of the wizard's own buttons for the user.
  function pressPageButton(id) {
    const b = byId(id);
    if (!b || b.disabled || b.offsetParent === null) return false;
    b.click();
    return true;
  }

  // ---------- intro, tips, quiz, glossary ----------
  function introCard() {
    return {
      kind: 'intro', mood: 'happy', quip: pick(t('introQuip')), fact: t('introFact'), note: true,
      buttons: [
        { label: t('start'), primary: true, run: () => { answered('start'); if (!pressPageButton('btn-start-wizard')) close(); } },
        { label: t('needToFile'), run: () => { answered('open-quiz'); openQuiz(0, []); } },
        { label: t('explainWords'), run: () => { answered('open-glossary'); openGlossary(); } },
      ],
      redo: () => paint(introCard()),
    };
  }
  function tipCard(idx) {
    const [quip, fact] = t('tips')[idx] || t('tips')[0];
    return { kind: 'tip', mood: 'happy', quip, fact,
      buttons: [okBtn(t('thanks')), { label: t('another'), run: () => { answered('more'); showTip(); } }],
      redo: () => paint(tipCard(idx)) };
  }
  function showTip() { show(tipCard(Math.floor(Math.random() * t('tips').length))); }

  function openQuiz(i, answers) {
    const qs = t('quiz');
    if (i >= qs.length) return quizResult(answers);
    const ans = (a) => openQuiz(i + 1, answers.concat([a]));
    const buttons = [{ label: t('yes'), run: () => ans('yes') }, { label: t('no'), run: () => ans('no') }, { label: t('notSure'), run: () => ans('unsure') }];
    if (i > 0) buttons.push({ label: t('back'), run: () => openQuiz(i - 1, answers.slice(0, -1)) });
    const card = { kind: 'quiz', mood: 'neutral', quip: i === 0 ? t('quizIntro') : qs[i], fact: i === 0 ? esc(qs[i]) : '', buttons,
      progress: fill(t('questionN'), { i: i + 1, n: qs.length }), redo: () => openQuiz(i, answers) };
    if (!current || current.kind !== 'quiz') show(card); else paint(card);
  }
  function quizResult(a) {
    const [other, doubleNpd, tuition, partYear] = a;
    const kind = other === 'yes' || doubleNpd === 'yes' ? 'must'
      : other === 'unsure' || doubleNpd === 'unsure' ? 'check'
      : tuition !== 'no' || partYear !== 'no' ? 'refund' : 'none';
    const r = t('result')[kind];
    logEvent('quiz', 'result-' + kind, { answers: a.join(',') });
    paint({ kind: 'quiz', mood: kind === 'must' ? 'worried' : 'happy', quip: r.q, fact: r.f, note: true,
      buttons: [{ label: t('start'), primary: true, run: () => { answered('start'); if (!pressPageButton('btn-start-wizard')) close(); } }, okBtn(t('thanks'))],
      redo: () => quizResult(a) });
    renderDad(kind === 'must' ? 'worried' : 'happy');
    wrapEl.classList.add('talk');
  }
  function openGlossary() {
    const dl = '<dl>' + t('glossary').map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('') + '</dl>';
    const card = { kind: 'glossary', mood: 'happy', quip: t('glossaryQuip'), fact: dl,
      buttons: [{ label: t('start'), primary: true, run: () => { answered('start'); if (!pressPageButton('btn-start-wizard')) close(); } }, okBtn(t('thanks'))],
      redo: () => openGlossary() };
    if (!current) show(card); else paint(card);
  }

  // ---------- step coaching ----------
  const STEP_ORDER = ['pradzia', 'grupe-a', 'grupe-b', 'grupe-c', 'grupe-d', 'grupe-e', 'grupe-f', 'grupe-g', 'perziura', 'pateikta'];
  function stepCard(step) {
    const sm = summary();
    const steps = t('steps');
    let key = step, mood = 'neutral';
    if (step === 'perziura') { key = 'perziura-' + (sm.status || 'zero'); mood = sm.status === 'due' ? 'worried' : 'happy'; }
    if (step === 'pateikta' || step === 'grupe-g' || step === 'pradzia') mood = 'happy';
    const s = steps[key];
    if (!s) return null;
    const vals = {
      gross: fmt(sm.empGross), npd: fmt(sm.annualNpd), diff: fmt(sm.npdRecalcDiff),
      lengvata: fmt(sm.claimedLengvata), saved: fmt(sm.lengvataTaxSaved), amount: fmt(sm.balance),
    };
    let fact = fill(s.f, vals);
    if (step === 'grupe-b' && sm.npdRecalcDiff > 0 && s.warn) { fact += fill(s.warn, vals); mood = 'worried'; }
    if (step === 'pateikta' && sm.status === 'due' && s.due) fact += fill(s.due, vals);
    const idx = STEP_ORDER.indexOf(step);
    const buttons = [];
    if (step === 'pradzia') buttons.push({ label: t('start'), primary: true, run: () => { answered('start'); if (!pressPageButton('btn-start-wizard')) close(); } });
    else if (idx >= 1 && idx <= 7) buttons.push({ label: t('nextStep'), primary: true, run: () => { answered('next'); if (!pressPageButton('btn-step-next')) close(); } });
    buttons.push(step === 'pradzia' || (idx >= 1 && idx <= 7) ? { ...okBtn(), primary: false } : okBtn());
    return {
      kind: 'step-' + step, mood, quip: fill(s.q, vals), fact, buttons,
      note: step === 'perziura' || step === 'pateikta',
      progress: idx > 0 ? fill(t('stepN'), { i: idx, n: STEP_ORDER.length - 1 }) : '',
      redo: () => { const c = stepCard(step); if (c) paint(c); },
    };
  }
  function showStep(step) {
    if (snoozed()) return;
    const card = stepCard(step);
    if (!card) return;
    show(card);
    if (step === 'pateikta') { moveBelt(+1); renderDad('happy'); anim('cheer'); }
  }

  // Short reactions to specific answers (each one at most once per visit, unless repeatable).
  const reacted = new Set();
  function react(key, opts = {}) {
    if (snoozed()) return;
    if (!opts.repeat && reacted.has(key)) return;
    reacted.add(key);
    const text = fill(t('react')[key] || '', opts.vals || {});
    if (!text) return;
    const card = { kind: 'react-' + key, mood: opts.mood || 'neutral', quip: text, fact: '', buttons: [okBtn()],
      redo: () => { const c = { ...card, quip: fill(t('react')[key], opts.vals || {}), buttons: [okBtn()] }; paint(c); } };
    // Don't stomp on a step explanation the user only just got.
    const wait = Math.max(0, 900 - (Date.now() - lastCardAt));
    setTimeout(() => { show(card); if (opts.belt) { moveBelt(opts.belt); renderDad(opts.mood); anim(opts.belt > 0 ? 'cheer' : 'shake'); } }, wait);
  }

  // ---------- wiring to the wizard ----------
  let lastStep = currentStep();
  let lastLengvata = Number(summary().claimedLengvata) || 0;
  let stepTimer = null;

  window.addEventListener('vmi:stepchange', (e) => {
    const d = e.detail || {};
    const sm = d.summary || {};
    // Tuition deduction just appeared → celebrate once.
    const lg = Number(sm.claimedLengvata) || 0;
    if (d.step === 'grupe-g' && lastLengvata === 0 && lg > 0) {
      react('tuition-added', { mood: 'happy', belt: +1, vals: { saved: fmt(sm.lengvataTaxSaved) } });
    }
    lastLengvata = lg;
    if (!d.step || d.step === lastStep) return;
    lastStep = d.step;
    clearTimeout(stepTimer);
    stepTimer = setTimeout(() => showStep(d.step), 250);
  });

  const RADIO_REACTIONS = { 'g-tuition-no': 'g-tuition-no', 'a-resident-no': 'a-resident-no', 'c-iv-yes': 'c-iv-yes',
    'e-int-yes': 'e-int-yes', 'f-gift-yes': 'f-gift-yes', 'd-rent-yes': 'd-rent-yes', 'b-sodra-yes': 'b-sodra-yes' };
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (!el || !el.dataset) return;
    const f = el.dataset.vmiField;
    if (el.type === 'radio' && el.checked && RADIO_REACTIONS[f]) react(RADIO_REACTIONS[f], { mood: f === 'g-tuition-no' || f === 'a-resident-no' ? 'worried' : 'neutral' });
    if (f === 'a-iban' && !String(el.value || '').trim()) react('iban-empty', { mood: 'worried', repeat: true });
    // New test profile: let Dad react to answers again (the wizard jumps back to the start and Dad explains it).
    if (el.id === 'demo-profile-select') { reacted.clear(); lastLengvata = Number(summary().claimedLengvata) || 0; }
  });

  // Printing is blocked where this page is hosted, so Dad explains instead.
  document.addEventListener('click', (e) => {
    const b = e.target && e.target.closest && e.target.closest('#btn-print-pdf');
    if (!b) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    react('print', { repeat: true });
  }, true);

  // Missing confirmation tick on the review step → belt tightens.
  const confirmErr = byId('review-confirm-error');
  if (confirmErr) {
    let wasVisible = false;
    new MutationObserver(() => {
      const vis = confirmErr.style.display !== 'none';
      if (vis && !wasVisible) react('confirm-missing', { mood: 'worried', belt: -1, repeat: true });
      wasVisible = vis;
    }).observe(confirmErr, { attributes: true, attributeFilter: ['style'] });
  }

  // ---------- field checks: no passing to the next group with mistakes ----------
  const GROUPS = ['grupe-a', 'grupe-b', 'grupe-c', 'grupe-d', 'grupe-e', 'grupe-f', 'grupe-g'];
  const GROUP_NAME = { lt: (g) => g.slice(-1).toUpperCase() + ' grupę', en: (g) => 'Group ' + g.slice(-1).toUpperCase() };
  const FIELD = {
    'a-name': ['Vardas, pavardė', 'Full name'], 'a-code': ['Asmens kodas', 'Personal code'],
    'a-email': ['El. paštas', 'Email'], 'a-phone': ['Telefonas', 'Phone'], 'a-iban': ['IBAN', 'IBAN'],
    'emp-name': ['{n}-o darbdavio pavadinimas', 'Employer {n} name'], 'emp-gross': ['{n}-o darbdavio pajamos', 'Employer {n} income'],
    'emp-gpm': ['{n}-o darbdavio išskaičiuotas GPM', 'Employer {n} tax withheld'],
    'b-sodra-amount': ['Sodros išmokos', 'Sodra benefits'], 'b-sodra-gpm': ['GPM nuo išmokų', 'Tax withheld from benefits'],
    'c-iv-revenue': ['Individualios veiklos pajamos', 'Self-employment income'], 'c-iv-expenses': ['Faktinės išlaidos', 'Actual expenses'],
    'c-vl-revenue': ['Verslo liudijimo pajamos', 'Business-certificate income'],
    'd-nt-sale': ['NT pardavimo kaina', 'Property sale price'], 'd-nt-buy': ['NT įsigijimo kaina', 'Property purchase price'],
    'd-auto-sale': ['Automobilio pardavimo suma', 'Car sale price'], 'd-auto-buy': ['Automobilio įsigijimo suma', 'Car purchase price'],
    'd-rent-income': ['Nuomos pajamos', 'Rental income'],
    'e-interest': ['Indėlių palūkanos', 'Deposit interest'], 'e-p2p-interest': ['P2P palūkanos', 'P2P interest'], 'e-int': ['Palūkanos', 'Interest'],
    'e-fin-sale': ['Akcijų / ETF pardavimo pajamos', 'Share/ETF sale income'], 'e-fin-buy': ['Akcijų / ETF įsigijimo kaina', 'Share/ETF purchase price'],
    'e-div-amount': ['Dividendai', 'Dividends'], 'e-div-paid': ['Išskaičiuotas GPM nuo dividendų', 'Tax withheld from dividends'],
    'f-gift-amount': ['Dovanų vertė', 'Value of gifts'], 'f-other-amount': ['Kitos pajamos', 'Other income'], 'f-other-gpm': ['Išskaičiuotas GPM', 'Tax withheld'],
    'g-school-name': ['Mokymo įstaiga', 'School name'], 'g-tuition-amount': ['Sumokėta už studijas', 'Tuition paid'],
    'g-life-amount': ['Gyvybės draudimo įmokos', 'Life-insurance payments'], 'g-pen3-amount': ['III pakopos pensijų įmokos', 'Pension pillar III payments'],
  };
  const fieldName = (k, n) => fill(FIELD[k][S.lang === 'lt' ? 0 : 1], { n });
  const radio = (name) => { const r = document.querySelector(`input[name="${name}"]:checked`); return r ? r.value : ''; };
  const yes = (name) => radio(name) === 'taip';

  function readNum(el) {
    if (!el) return { s: 'ok', v: 0 };
    if (el.validity && el.validity.badInput) return { s: 'bad' };
    const raw = String(el.value || '').trim();
    if (!raw) return { s: 'empty', v: 0 };
    const v = Number(raw.replace(',', '.'));
    if (!isFinite(v)) return { s: 'bad' };
    if (v < 0) return { s: 'neg', v };
    if (/[.,]\d{3,}$/.test(raw)) return { s: 'dec', v };
    return { s: 'ok', v };
  }
  // Number field. need: 'positive' (Yes was picked, so > 0) or 'optional'. max: [otherEl, otherKey, n].
  function checkNum(errs, el, key, need, n, max) {
    const r = readNum(el);
    const e = (k, vals) => { errs.push({ el, key: k, field: key, n, vals }); return null; };
    if (r.s === 'bad') return e('number');
    if (r.s === 'neg') return e('negative');
    if (r.s === 'dec') return e('decimals');
    if (need === 'positive' && !(r.v > 0)) return e('positive');
    if (max) {
      const m = readNum(max[0]);
      if (m.s === 'ok' && r.v > m.v) return e('tooBig', { otherKey: max[1], n: max[2] });
    }
    return r.v;
  }
  function akCheck(c) {
    const d = c.split('').map(Number);
    let s = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1].reduce((a, w, i) => a + w * d[i], 0) % 11;
    if (s === 10) { s = [3, 4, 5, 6, 7, 8, 9, 1, 2, 3].reduce((a, w, i) => a + w * d[i], 0) % 11; if (s === 10) s = 0; }
    return s === d[10];
  }
  function ibanOk(s) {
    const r = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (ch) => ch.charCodeAt(0) - 55);
    let m = 0;
    for (const ch of r) m = (m * 10 + Number(ch)) % 97;
    return m === 1;
  }

  function validateGroup(g) {
    const errs = [];
    const E = (id, key, vals) => errs.push({ el: byId(id), key, field: id, vals });
    const N = (id, need, max) => checkNum(errs, byId(id), id, need, undefined, max && [byId(max), max]);
    if (g === 'grupe-a') {
      const name = byId('a-name').value.trim();
      if (!name) E('a-name', 'required');
      else if (name.split(/\s+/).length < 2 || !/^[\p{L}][\p{L}'’.\- ]*$/u.test(name)) E('a-name', 'nameFormat');
      const code = byId('a-code').value.trim();
      if (!code) E('a-code', 'required');
      else if (!/^[1-6]\d{10}$/.test(code)) E('a-code', 'codeFormat');
      else {
        const cent = { 1: 1800, 2: 1800, 3: 1900, 4: 1900, 5: 2000, 6: 2000 }[code[0]];
        const y = cent + Number(code.slice(1, 3)), mo = Number(code.slice(3, 5)), d = Number(code.slice(5, 7));
        const dt = new Date(y, mo - 1, d);
        if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d || dt > new Date()) E('a-code', 'codeDate');
        else if (!akCheck(code)) E('a-code', 'codeCheck');
      }
      const email = byId('a-email').value.trim();
      if (!email) E('a-email', 'required');
      else if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) E('a-email', 'email');
      const phone = byId('a-phone').value.replace(/[\s\-()]/g, '');
      if (!phone) E('a-phone', 'required');
      else if (!/^(\+370|8)\d{8}$/.test(phone)) E('a-phone', 'phone');
      const iban = byId('a-iban').value.replace(/\s+/g, '').toUpperCase();
      if (!iban) E('a-iban', 'required');
      else if (iban.startsWith('LT') ? !/^LT\d{18}$/.test(iban) : !/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) E('a-iban', 'ibanFormat');
      else if (!ibanOk(iban)) E('a-iban', 'ibanCheck');
    }
    if (g === 'grupe-b') {
      document.querySelectorAll('#b-income-rows tr').forEach((tr, i) => {
        const nm = tr.querySelector('[data-b-edit="employer"]'), gr = tr.querySelector('[data-b-edit="gross"]'), gp = tr.querySelector('[data-b-edit="gpm"]');
        if (nm && !nm.value.trim()) errs.push({ el: nm, key: 'required', field: 'emp-name', n: i + 1 });
        checkNum(errs, gr, 'emp-gross', 'positive', i + 1);
        checkNum(errs, gp, 'emp-gpm', 'optional', i + 1, [gr, 'emp-gross', i + 1]);
      });
      if (yes('b-has-sodra')) { N('b-sodra-amount', 'positive'); N('b-sodra-gpm', 'optional', 'b-sodra-amount'); }
    }
    if (g === 'grupe-c') {
      if (yes('c-has-iv')) {
        N('c-iv-revenue', 'positive');
        if (byId('c-expense-method').value === 'actual') N('c-iv-expenses', 'optional', 'c-iv-revenue');
      }
      if (yes('c-has-vl')) N('c-vl-revenue', 'positive');
    }
    if (g === 'grupe-d') {
      if (yes('d-has-nt')) { N('d-nt-sale', 'positive'); N('d-nt-buy', 'optional'); }
      if (yes('d-has-auto')) { N('d-auto-sale', 'positive'); N('d-auto-buy', 'optional'); }
      if (yes('d-has-rent')) N('d-rent-income', 'positive');
    }
    if (g === 'grupe-e') {
      if (yes('e-has-int')) {
        const a = N('e-interest', 'optional'), b = N('e-p2p-interest', 'optional');
        if (a === 0 && b === 0) E('e-interest', 'oneOf', { fieldKey: 'e-int' });
      }
      if (yes('e-has-fin')) { N('e-fin-sale', 'positive'); N('e-fin-buy', 'optional'); }
      if (yes('e-has-div')) { N('e-div-amount', 'positive'); N('e-div-paid', 'optional', 'e-div-amount'); }
    }
    if (g === 'grupe-f') {
      if (yes('f-has-gift')) N('f-gift-amount', 'positive');
      if (yes('f-has-other')) { N('f-other-amount', 'positive'); N('f-other-gpm', 'optional', 'f-other-amount'); }
    }
    if (g === 'grupe-g') {
      if (yes('g-has-tuition')) {
        if (!byId('g-school-name').value.trim()) E('g-school-name', 'required');
        N('g-tuition-amount', 'positive');
      }
      if (yes('g-has-life')) N('g-life-amount', 'positive');
      if (yes('g-has-pen3')) N('g-pen3-amount', 'positive');
    }
    return errs.map((e) => ({ ...e, group: g }));
  }
  const errText = (e) => {
    const v = e.vals || {};
    return fill(t('check').errors[e.key], {
      field: fieldName(v.fieldKey || e.field, e.n),
      other: v.otherKey ? fieldName(v.otherKey, v.n) : '',
    });
  };

  // Red marks on the page itself.
  const pageStyle = document.createElement('style');
  pageStyle.textContent = `
    .dad-bad { border-color: #d6332a !important; box-shadow: 0 0 0 3px rgba(214,51,42,.22) !important; background: #fff6f5 !important; }
    .dad-err { color: #b3261e; font-size: 12.5px; font-weight: 600; margin-top: 4px; }
    .dad-err::before { content: "✋ "; }
    .dad-shake { animation: dadShake .4s ease 2; }
    @keyframes dadShake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
    @media (prefers-reduced-motion: reduce) { .dad-shake { animation: none; } }`;
  document.head.appendChild(pageStyle);
  let marked = [];
  function clearMarks() {
    document.querySelectorAll('.dad-bad').forEach((el) => { el.classList.remove('dad-bad'); el.removeAttribute('aria-invalid'); });
    document.querySelectorAll('.dad-err').forEach((el) => el.remove());
    marked = [];
  }
  function mark(errs) {
    clearMarks();
    marked = errs;
    errs.forEach((e) => {
      if (!e.el) return;
      e.el.classList.add('dad-bad');
      e.el.setAttribute('aria-invalid', 'true');
      if (e.el.closest('td')) return; // table cells: outline only
      const box = e.el.closest('.vmi-field') || e.el.parentElement;
      if (box.querySelector('.dad-err')) return;
      const msg = document.createElement('div');
      msg.className = 'dad-err';
      msg.textContent = errText(e).replace(/^[^:]+:\s*/, '');
      box.appendChild(msg);
    });
  }

  function whipCard(errs, quipIdx, prefix) {
    const c = t('check');
    const list = errs.slice(0, 5).map((e) => `<li>${esc(errText(e))}</li>`).join('');
    const more = errs.length > 5 ? `<div>${esc(fill(c.more, { n: errs.length - 5 }))}</div>` : '';
    return {
      kind: 'check-' + errs[0].group, mood: 'angry',
      quip: (prefix ? prefix() + ' ' : '') + c.whip[quipIdx % c.whip.length],
      fact: `<b>${esc(c.intro)}</b><ul style="margin:6px 0 0;padding-left:18px">${list}</ul>${more}`,
      buttons: [
        { label: c.showMe, primary: true, run: () => { answered('show-me'); focusFirst(); } },
        { label: c.gotIt, run: () => { answered('acknowledged'); close(); } },
      ],
      redo: () => { mark(marked); paint(whipCard(errs, quipIdx, prefix)); },
    };
  }
  function focusFirst() {
    const e = marked.find((x) => x.el);
    if (!e) return;
    e.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => e.el.focus({ preventScroll: true }), 350);
  }
  // ---------- sound: grunt on the wind-up, then the belt cracks (your whip.mp3) ----------
  let audioCtx = null, whipBuf = null, whipBytes = null;
  // Load and decode up front (an offline context needs no click), so the first crack is on time.
  fetch('whip.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => {
    if (!b) return;
    whipBytes = b;
    const OAC = self.OfflineAudioContext || self.webkitOfflineAudioContext;
    if (OAC) new OAC(2, 1, 44100).decodeAudioData(b.slice(0)).then((buf) => { whipBuf = buf; }).catch(() => {});
  }).catch(() => {});
  const WHIP_OFFSET = 1.93, WHIP_LEN = 1.15; // the crack sits ~1.95 s into the file
  function ctx() {
    if (!audioCtx) { const AC = self.AudioContext || self.webkitAudioContext; if (!AC) return null; audioCtx = new AC(); }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function grunt(ac, at) {
    // A short, gravelly "HNGH!": a falling buzz through two vowel-ish filters.
    const out = ac.createGain();
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(0.55, at + 0.03);
    out.gain.setValueAtTime(0.55, at + 0.14);
    out.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
    out.connect(ac.destination);
    const f1 = ac.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 4;
    const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1050; f2.Q.value = 6;
    const g2 = ac.createGain(); g2.gain.value = 0.5;
    f1.connect(out); f2.connect(g2).connect(out);
    const osc = ac.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, at);
    osc.frequency.exponentialRampToValueAtTime(82, at + 0.3);
    const lfo = ac.createOscillator(); lfo.frequency.value = 33; // growl
    const lfoGain = ac.createGain(); lfoGain.gain.value = 14;
    lfo.connect(lfoGain).connect(osc.frequency);
    osc.connect(f1); osc.connect(f2);
    const noise = ac.createBuffer(1, Math.round(ac.sampleRate * 0.35), ac.sampleRate);
    const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * 0.35;
    const ns = ac.createBufferSource(); ns.buffer = noise; ns.connect(f1);
    [osc, lfo, ns].forEach((n) => { n.start(at); n.stop(at + 0.35); });
  }
  function crack(ac, at, vol) {
    if (!whipBuf) return;
    const src = ac.createBufferSource(); src.buffer = whipBuf;
    const g = ac.createGain(); g.gain.value = vol;
    src.connect(g).connect(ac.destination);
    src.start(at, WHIP_OFFSET, WHIP_LEN);
  }
  // Dad's recorded voice (ElevenLabs). One file per language holds several lines; these are where each line sits.
  const VOICE = {
    en: {
      file: 'voice-en-whip.mp3',
      lines: {
        whip_1: [0.03, 3.72], whip_2: [3.72, 6.70], whip_3: [6.70, 10.50],
        whip_4: [10.50, 14.65], whip_back: [14.65, 17.56], whip_fixed: [17.56, 21.79],
      },
    },
  };
  const voiceBufs = {};
  for (const lang in VOICE) {
    fetch(VOICE[lang].file).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => {
      const OAC = self.OfflineAudioContext || self.webkitOfflineAudioContext;
      if (b && OAC) new OAC(2, 1, 44100).decodeAudioData(b).then((buf) => { voiceBufs[lang] = buf; }).catch(() => {});
    }).catch(() => {});
  }
  let voiceNodes = [];
  function stopVoice() { voiceNodes.forEach((n) => { try { n.stop(); } catch (_) {} }); voiceNodes = []; }
  // Say one or more lines back to back, starting at `at`. Returns when the last one ends (or `at` if none).
  function speak(ac, ids, at) {
    const v = VOICE[S.lang], buf = voiceBufs[S.lang];
    if (!v || !buf) return at;
    let t = at;
    for (const id of ids) {
      const seg = v.lines[id];
      if (!seg) continue;
      const src = ac.createBufferSource(); src.buffer = buf;
      const g = ac.createGain(); g.gain.value = 1;
      src.connect(g).connect(ac.destination);
      src.start(t, seg[0], seg[1] - seg[0]);
      voiceNodes.push(src);
      t += seg[1] - seg[0] + 0.15;
    }
    return t;
  }
  function sayLine(ids) {
    if (!S.sound) return;
    const ac = ctx();
    if (!ac) return;
    stopVoice();
    speak(ac, ids, ac.currentTime + 0.05);
  }

  async function whipSound(lines) {
    if (!S.sound) return;
    const ac = ctx();
    if (!ac) return;
    try {
      if (!whipBuf && whipBytes) whipBuf = await ac.decodeAudioData(whipBytes.slice(0));
    } catch (_) {}
    stopVoice();
    const t0 = ac.currentTime + 0.02;
    grunt(ac, t0);
    crack(ac, t0 + 0.29, 0.9);  // in time with the first "PLIAKŠT!"
    const hasVoice = !!(VOICE[S.lang] && voiceBufs[S.lang]);
    crack(ac, t0 + 0.93, hasVoice ? 0.3 : 0.6);  // softer under Dad's voice
    if (hasVoice) speak(ac, lines, t0 + 0.6);
  }

  let whipCount = 0;
  function whip(errs, prefix) {
    const idx = whipCount++;
    const n = t('check').whip.length;
    whipSound((prefix ? ['whip_back'] : []).concat('whip_' + ((idx % n) + 1)));
    mark(errs);
    show(whipCard(errs, idx, prefix));
    moveBelt(-1);
    renderDad('angry');
    wrapEl.classList.add('whip');
    setTimeout(() => wrapEl && wrapEl.classList.remove('whip'), 2200);
    const pane = byId('step-' + errs[0].group);
    if (pane) { pane.classList.remove('dad-shake'); void pane.offsetWidth; pane.classList.add('dad-shake'); setTimeout(() => pane.classList.remove('dad-shake'), 900); }
    logEvent('check', 'blocked', { group: errs[0].group, errors: errs.map((e) => e.field + ':' + e.key).join(',') });
  }

  // Which groups must be correct before going to `target`?
  function errorsBefore(targetIdx) {
    for (const g of GROUPS) {
      if (STEP_ORDER.indexOf(g) >= targetIdx) break;
      const errs = validateGroup(g);
      if (errs.length) return errs;
    }
    return [];
  }
  let bypass = false;
  document.addEventListener('click', (e) => {
    if (bypass) return;
    const el = e.target && e.target.closest && e.target.closest('#btn-step-next, #btn-quick-review, .vmi-step-btn[data-step-target]');
    if (!el) return;
    const cur = STEP_ORDER.indexOf(currentStep());
    let target;
    if (el.id === 'btn-step-next') target = cur + 1;
    else if (el.id === 'btn-quick-review') target = STEP_ORDER.indexOf('perziura');
    else target = STEP_ORDER.indexOf(el.dataset.stepTarget);
    if (target <= cur) return; // going back is always fine
    const errs = errorsBefore(target);
    if (!errs.length) { if (marked.length) clearMarks(); return; }
    e.preventDefault();
    e.stopImmediatePropagation();
    const g = errs[0].group;
    let prefix = null;
    if (g !== currentStep()) {
      // The mistake is in an earlier group: take the user there first.
      const btn = document.querySelector(`.vmi-step-btn[data-step-target="${g}"]`);
      if (btn) { bypass = true; try { btn.click(); } finally { bypass = false; } }
      prefix = () => fill(t('check').submitBlocked, { group: GROUP_NAME[S.lang](g) });
      clearTimeout(stepTimer); // no step speech, Dad is busy
      setTimeout(() => whip(validateGroup(g), prefix), 60);
      return;
    }
    whip(errs);
  }, true);

  // Fixing as you type: marks disappear, and once it's all good Dad puts the belt back on.
  const recheck = () => {
    if (!marked.length) return;
    const g = marked[0].group;
    const errs = validateGroup(g);
    if (errs.length) { mark(errs); if (current && current.kind === 'check-' + g) paint(whipCard(errs, whipCount - 1)); return; }
    clearMarks();
    if (current && current.kind === 'check-' + g) {
      current.answered = true;
      moveBelt(+1);
      const card = { kind: 'check-fixed', mood: 'happy', quip: t('check').fixed, fact: '',
        buttons: [{ label: t('nextStep'), primary: true, run: () => { answered('next'); if (!pressPageButton('btn-step-next')) close(); } }, okBtn()],
        redo: () => paint({ ...card, quip: t('check').fixed, buttons: card.buttons }) };
      show(card);
      anim('cheer');
      sayLine(['whip_fixed']);
    }
  };
  document.addEventListener('input', () => setTimeout(recheck, 0));
  document.addEventListener('change', () => setTimeout(recheck, 0));

  // ---------- boot ----------
  mount();
  setTimeout(() => {
    if (snoozed()) return;
    const step = currentStep();
    if (step === 'pradzia') show(introCard()); else showStep(step);
  }, 700);

  // For testers and the team: MoneyDad.log() lists what happened in this browser.
  self.MoneyDad = {
    log: () => S.log.slice(),
    reset() { try { for (const k in DEFAULTS) localStorage.removeItem(KEY + k); } catch (_) {} S = { ...DEFAULTS }; reacted.clear(); renderDad(); },
    tip: () => { if (current) close(); showTip(); },
  };
})();
