/* Baitwise app. Everything runs on the phone: no server, no AI service, nothing is sent anywhere. */
'use strict';
(() => {
const SUPPORT_EMAIL = 'baitwise.help@gmail.com';
const MAXLEN = 20000;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---------- Languages ----------
const LANGS = {
  en: 'English', es: 'Español', fr: 'Français', ar: 'العربية', pt: 'Português', de: 'Deutsch',
  it: 'Italiano', ru: 'Русский', tr: 'Türkçe', fa: 'فارسی', hi: 'हिन्दी', ur: 'اردو',
  id: 'Bahasa Indonesia', tl: 'Tagalog', zh: '中文', ja: '日本語'
};
const RTL = ['ar', 'fa', 'ur'];
const L = () => window.BW_LANG || {};
let lang = 'en';
const t = k => { const d = L()[lang] || {}, en = L().en || {}; return d[k] ?? en[k] ?? k; };
const tr = id => (t('r')[id]) || (L().en.r[id]);

function detectLang() {
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const c = String(l).toLowerCase().split('-')[0];
    if (c === 'fil') return 'tl';
    if (LANGS[c]) return c;
  }
  return 'en';
}
function loadLang(code) {
  if (L()[code]) return Promise.resolve();
  return new Promise(res => {
    const s = document.createElement('script');
    s.src = `lang/${code}.js`; s.onload = res; s.onerror = res; // falls back to English if missing
    document.head.appendChild(s);
  });
}

// ---------- Settings (stored on this device only) ----------
const DEFAULTS = {lang: '', theme: 'auto', size: 'normal', sens: 'normal', autoCheck: true, samples: true};
const ls = {get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} }};
let S = {...DEFAULTS};
try { S = {...DEFAULTS, ...JSON.parse(ls.get('bw_settings') || '{}')}; } catch {}
if (!LANGS[S.lang]) S.lang = detectLang();
const save = () => { ls.set('bw_settings', JSON.stringify(S)); ls.set('bw_lang', S.lang); };

function applyLook() {
  const root = document.documentElement;
  if (S.theme === 'auto') delete root.dataset.theme; else root.dataset.theme = S.theme;
  root.dataset.size = S.size;
  $('sampleBox').hidden = !S.samples;
  // Strict mode: the coloured zones on the meter follow the thresholds
  const [sus, sc] = thresholds();
  $('zones').style.background = `linear-gradient(90deg,var(--ok) 0 ${sus}%,var(--warn) ${sus}% ${sc}%,var(--acc) ${sc}%)`;
}
const thresholds = () => S.sens === 'strict' ? [20, 50] : [35, 65];

// ---------- Apply translations ----------
function applyTexts() {
  const root = document.documentElement;
  root.lang = lang; root.dir = RTL.includes(lang) ? 'rtl' : 'ltr';
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); }); // our own trusted strings
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  $('chips').innerHTML = t('samples').map((s, i) => `<button data-i="${i}">${esc(s)}</button>`).join('');
  updateInstall();
  if (last) show(last); else resetCard();
}
async function setLang(code) {
  await loadLang(code);
  lang = L()[code] ? code : 'en';
  applyTexts();
}

// ---------- Text helpers ----------
function redact(s) {
  return s
    .replace(/\b784[- ]?\d{4}[- ]?\d{7}[- ]?\d\b/g, '[ID]')
    .replace(/\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]){11,30}\b/g, '[IBAN]')
    .replace(/\b\d(?:[ -]?\d){12,18}\b/g, '[CARD]')
    .replace(/\b(otp|code|pin|cvv|password|passcode)(\s*(is|:|=)?\s*)[A-Za-z0-9]{3,10}\b/gi, '$1$2[CODE]');
}
const defang = s => String(s).replace(/http(s?):\/\//gi, 'hxxp$1://').replace(/([a-z0-9-])\.([a-z]{2,10})(?=[\/\s:?#]|$)/gi, '$1[.]$2');

// ---------- Counters ----------
const count = k => +(ls.get(k) || 0);
const showStats = () => { $('nChecks').textContent = count('bw_checks'); $('nCaught').textContent = count('bw_caught'); };

// ---------- Check ----------
$('ticks').innerHTML = Array.from({length: 21}, () => '<span></span>').join('');
let last = null;
function check() {
  const raw = $('msg').value.trim(); if (!raw) { $('msg').focus(); return; }
  const res = window.BW_RULES.scan(redact(raw.slice(0, MAXLEN)));
  last = {...res, trunc: raw.length > MAXLEN};
  show(last);
  ls.set('bw_checks', count('bw_checks') + 1);
  if (level(last.score) === 'scam') ls.set('bw_caught', count('bw_caught') + 1);
  showStats();
  $('details').scrollIntoView?.({behavior: 'smooth', block: 'nearest'});
}
const level = s => { const [sus, sc] = thresholds(); return s >= sc ? 'scam' : s >= sus ? 'suspicious' : 'safe'; };

function show(r) {
  const lv = level(r.score), bad = lv !== 'safe';
  const flags = r.flags.map(tr);
  const summary = r.flags.length ? `${t('found')}: ${r.flags.length}.` : t('none');
  $('score').textContent = r.score;
  $('verdict').textContent = lv === 'scam' ? t('scam') : lv === 'suspicious' ? t('suspicious') : t('verdictSafe');
  $('score').style.color = lv === 'scam' ? 'var(--acc)' : lv === 'suspicious' ? 'var(--warn)' : 'var(--ok)';
  $('ptr').style.left = r.score + '%';
  $('summary').textContent = summary;
  $('empty').hidden = true; $('details').hidden = false;
  const fill = (el, a) => el.replaceChildren(...(a.length ? a : [t('noneFound')]).map(x => { const li = document.createElement('li'); li.textContent = x; return li; }));
  fill($('flags'), flags);
  fill($('todo'), bad ? t('riskSteps') : t('safeSteps'));
  $('mode').textContent = t('modeLocal') + (r.trunc ? ' ' + t('modeTrunc') : '');
  $('cTag').textContent = lv === 'scam' ? t('tagScam') : bad ? t('tagCareful') : t('tagOk');
  $('cTag').style.background = lv === 'scam' ? '#ff4f00' : bad ? '#f0a43a' : '#4cc27a';
  $('cTitle').textContent = bad ? t('titleBad') : t('titleOk');
  $('cBody').textContent = `${summary} ${bad ? t('dontClick') + ' ' : ''}${t('riskScore')}: ${r.score}/100.`;
}
function resetCard() { $('cTag').textContent = t('tagScam'); $('cTag').style.background = '#ff4f00'; }

$('go').addEventListener('click', check);
$('msg').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) check(); });
$('chips').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const texts = t('sampleTexts'); $('msg').value = texts[b.dataset.i]; check();
});

// ---------- Sharing (the viral loop) ----------
const flash = (m, el = 'copied') => { $(el).textContent = m; setTimeout(() => { $(el).textContent = ''; }, 4000); };
const shareText = () => defang(last
  ? `⚠️ ${$('cTag').textContent}: ${$('cTitle').textContent}\n${$('cBody').textContent}\n${t('redFlags')}: ${last.flags.map(tr).join(' · ')}\n${t('shareCheck')} ${location.origin}`
  : `${t('shareInvite')} ${location.origin}`);

function wrap(ctx, text, maxW) {
  // Splits on spaces, or per character for languages written without spaces (Chinese, Japanese)
  const parts = /\s/.test(text) ? String(text).split(/\s+/) : [...String(text)];
  const sep = /\s/.test(text) ? ' ' : '';
  const lines = []; let line = '';
  for (const w of parts) { const tt = line ? line + sep + w : w; if (ctx.measureText(tt).width > maxW && line) { lines.push(line); line = w; } else line = tt; }
  if (line) lines.push(line); return lines;
}
async function cardImage() {
  await document.fonts?.ready;
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), F = s => `${s} Geist, system-ui, sans-serif`;
  const rtl = document.documentElement.dir === 'rtl', X = rtl ? W - 80 : 80;
  x.direction = rtl ? 'rtl' : 'ltr'; x.textAlign = rtl ? 'right' : 'left';
  x.fillStyle = '#0b0b0c'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#ff4f00'; x.lineWidth = 60; x.beginPath(); x.arc(rtl ? 40 : W - 40, 40, 200, 0, Math.PI * 2); x.stroke();
  const tag = $('cTag').textContent; x.font = F('700 40px');
  const tw = x.measureText(tag).width + 48; x.fillStyle = $('cTag').style.background || '#ff4f00';
  x.beginPath(); (x.roundRect || x.rect).call(x, rtl ? W - 80 - tw : 80, 120, tw, 70, 12); x.fill();
  x.fillStyle = '#0b0b0c'; x.fillText(tag, rtl ? W - 104 : 104, 170);
  x.fillStyle = '#f1f1f2'; x.font = F('700 84px'); let y = 330;
  for (const l of wrap(x, $('cTitle').textContent, W - 160).slice(0, 4)) { x.fillText(l, X, y); y += 96; }
  x.fillStyle = '#c9cbd0'; x.font = F('400 42px'); y += 20;
  for (const l of wrap(x, $('cBody').textContent, W - 160).slice(0, 6)) { x.fillText(l, X, y); y += 58; }
  const score = last ? last.score : 0, bx = 80, bw = W - 160, by = H - 260, [sus, sc] = thresholds();
  [['#4cc27a', 0, sus], ['#f0a43a', sus, sc], ['#ff4f00', sc, 100]].forEach(([col, a, b]) => { x.fillStyle = col; x.fillRect(bx + bw * a / 100, by, bw * (b - a) / 100, 14); });
  x.fillStyle = '#ff4f00'; x.fillRect(bx + bw * score / 100 - 4, by - 50, 8, 80);
  x.beginPath(); x.arc(bx + bw * score / 100, by - 50, 16, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#9a9ca3'; x.font = F('500 36px'); x.fillText(`${t('riskScore')} ${score}/100`, X, by + 70);
  x.fillStyle = '#f1f1f2'; x.font = F('600 40px'); x.fillText(t('cardFoot'), X, H - 80);
  return await new Promise(r => c.toBlob(r, 'image/png'));
}
async function shareOrCopy(text, file, msgEl) {
  try {
    if (navigator.share) {
      if (file && navigator.canShare?.({files: [file]})) await navigator.share({files: [file], text});
      else await navigator.share({text});
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); flash(t('copied'), msgEl); } catch { flash(t('copyBlocked'), msgEl); }
}
$('shareBtn').addEventListener('click', async () => {
  const blob = last ? await cardImage().catch(() => null) : null;
  shareOrCopy(shareText(), blob ? new File([blob], 'baitwise-warning.png', {type: 'image/png'}) : null, 'copied');
});
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(shareText()); flash(t('copied')); } catch { flash(t('copyBlocked')); }
});
$('report').addEventListener('click', () => {
  if (!last) return;
  const body = `Baitwise result report\nLanguage: ${lang}\nScore: ${last.score} (${level(last.score)})\nFlags: ${last.flags.join(', ')}\n\n(Original message NOT included. Add details if you like.)`;
  location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Baitwise result report')}&body=${encodeURIComponent(body)}`;
  flash(`${t('orEmail')} ${SUPPORT_EMAIL}`);
});

// ---------- Settings dialog ----------
const dlg = $('settings');
$('sLang').innerHTML = Object.entries(LANGS).map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');
function fillSettings() {
  $('sLang').value = lang; $('sTheme').value = S.theme; $('sSize').value = S.size; $('sSens').value = S.sens;
  $('sAuto').checked = S.autoCheck; $('sSamples').checked = S.samples;
}
$('openSettings').addEventListener('click', () => { fillSettings(); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); });
$('closeSettings').addEventListener('click', () => dlg.close ? dlg.close() : dlg.removeAttribute('open'));
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // tap outside to close
$('sLang').addEventListener('change', async e => { S.lang = e.target.value; save(); await setLang(S.lang); });
$('sTheme').addEventListener('change', e => { S.theme = e.target.value; save(); applyLook(); });
$('sSize').addEventListener('change', e => { S.size = e.target.value; save(); applyLook(); });
$('sSens').addEventListener('change', e => { S.sens = e.target.value; save(); applyLook(); if (last) show(last); });
$('sAuto').addEventListener('change', e => { S.autoCheck = e.target.checked; save(); });
$('sSamples').addEventListener('change', e => { S.samples = e.target.checked; save(); applyLook(); });
$('resetBtn').addEventListener('click', () => { ls.set('bw_checks', 0); ls.set('bw_caught', 0); showStats(); flash(t('resetDone'), 'setMsg'); });
$('inviteBtn').addEventListener('click', () => shareOrCopy(`${t('inviteText')} ${location.origin}`, null, 'setMsg'));

// Install button: uses the browser's install prompt when available
let installEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; updateInstall(); });
addEventListener('appinstalled', () => { installEvt = null; updateInstall(); });
function updateInstall() {
  const btn = $('installBtn'), msg = $('installMsg');
  if (standalone()) { btn.hidden = true; msg.textContent = t('installed'); return; }
  btn.hidden = false; msg.textContent = installEvt ? t('installHelp') : t('installHow');
}
$('installBtn').addEventListener('click', async () => {
  if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch {} installEvt = null; updateInstall(); }
  else flash(t('installHow'), 'setMsg');
});

// ---------- Offline indicator + service worker ----------
const net = () => { $('offline').hidden = navigator.onLine !== false; };
addEventListener('online', net); addEventListener('offline', net);
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

// ---------- Start ----------
(async () => {
  applyLook(); showStats(); net();
  await setLang(S.lang);
  // Messages shared into the app from other apps (Android share sheet)
  const p = new URLSearchParams(location.search);
  const shared = ['title', 'text', 'url'].map(k => p.get(k)).filter(Boolean).join('\n').slice(0, MAXLEN);
  if (location.search) history.replaceState(null, '', location.pathname); // don't keep message text in the address or history
  if (shared) { $('msg').value = shared; if (S.autoCheck) check(); }
})();
})();
