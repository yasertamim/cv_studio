'use strict';
/* CV Studio - the app: state, editor forms, live preview, crop, import/export. */

/* ------------------------------------------------------------------ state */
const STORE_KEY = 'cvstudio.v1';
const DONATE_URL = 'https://www.paypal.me/YOUR-PAYPAL-NAME';
async function askSupport() {
  if (await ask('❤️ ' + t('sup_ask'), { yes: '☕ ' + t('support'), no: t('not_now') })) window.open(DONATE_URL, '_blank', 'noopener');
}
const blankContent = () => ({
  name: '', title: '', email: '', phone: '', location: '', links: [], summary: '',
  experience: [], projects: [], education: [], certificates: [], references: [],
  skills: [], languages: [], interests: [],
  photo: null, photoOrig: null, photoShape: 'Circle',
});
const state = Object.assign(blankContent(), {
  accent: ACCENTS[0], template: 'sidebar', cvLang: 'en', appLang: 'en', theme: 'light',
});

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const t = (key, vars) => {
  const e = UI[key];
  let s = e ? e[state.appLang === 'no' ? 1 : 0] : key;
  if (vars) Object.keys(vars).forEach((k) => { s = s.replace('{' + k + '}', vars[k]); });
  return s;
};
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null && v !== false) el.setAttribute(k, v === true ? '' : v);
  });
  kids.flat().forEach((c) => { if (c != null) el.append(c.nodeType ? c : document.createTextNode(c)); });
  return el;
}

/* ------------------------------------------------------------------ persistence */
function save() {
  const payload = JSON.stringify(state);
  try { localStorage.setItem(STORE_KEY, payload); }
  catch (e) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(Object.assign({}, state, { photoOrig: null }))); } catch (e2) { /* ignore */ }
  }
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    Object.keys(state).forEach((k) => { if (d[k] !== undefined) state[k] = d[k]; });
  } catch (e) { /* ignore */ }
}

/* ------------------------------------------------------------------ dialogs / toast */
let toastTimer;
function toast(msg, ms = 3200) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
function ask(text, { yes = t('yes'), no = t('no'), single = false } = {}) {
  return new Promise((resolve) => {
    $('#dlgText').textContent = text;
    $('#dlgYes').textContent = yes;
    $('#dlgNo').textContent = no;
    $('#dlgNo').hidden = single;
    $('#dlg').hidden = false;
    const done = (v) => { $('#dlg').hidden = true; $('#dlgYes').onclick = $('#dlgNo').onclick = null; resolve(v); };
    $('#dlgYes').onclick = () => done(true);
    $('#dlgNo').onclick = () => done(false);
  });
}

/* ------------------------------------------------------------------ data cleaning */
const s1 = (v) => (v == null ? '' : String(v).trim());

function parseDates(str) {
  const out = {};
  const years = String(str).match(/(19|20)\d{2}/g) || [];
  if (years[0]) out.sy = +years[0];
  if (years[1]) out.ey = +years[1];
  if (/present|nå|now|current|nåværende/i.test(str)) out.present = true;
  return out;
}
function normDates(v) {
  if (!v) return {};
  if (typeof v === 'string') return parseDates(v);
  return v;
}
const hasDates = (d) => d && (d.sy || d.ey);

const ENTRY_TEXT = {
  experience: ['title', 'company', 'city', 'description'],
  projects: ['name', 'link', 'description'],
  education: ['degree', 'school', 'description'],
  certificates: ['name', 'issuer'],
  references: ['name', 'role', 'contact'],
};

function cleanEntries(key) {
  return state[key].map((it) => {
    const o = {};
    ENTRY_TEXT[key].forEach((f) => { o[f] = s1(it[f]); });
    if (key !== 'references') o.dates = Object.assign({}, normDates(it.dates));
    return o;
  }).filter((o) => ENTRY_TEXT[key].some((f) => o[f]) || (o.dates && hasDates(o.dates)));
}

function cleanData() {
  const d = {
    name: s1(state.name), title: s1(state.title), email: s1(state.email), phone: s1(state.phone),
    location: s1(state.location), summary: s1(state.summary),
    links: state.links.map((l) => ({ label: s1(l.label), url: s1(l.url) })).filter((l) => l.url),
    skills: state.skills.map(s1).filter(Boolean),
    languages: state.languages.map(s1).filter(Boolean),
    interests: state.interests.map(s1).filter(Boolean),
    accent: state.accent, template: state.template, cvLang: state.cvLang,
    photo: state.photo, photoShape: SHAPES.includes(state.photoShape) ? state.photoShape : 'Circle',
  };
  Object.keys(ENTRY_TEXT).forEach((k) => { d[k] = cleanEntries(k); });
  return d;
}
const hasContent = (d) => CONTENT_KEYS.some((k) => (Array.isArray(d[k]) ? d[k].length : d[k])) || !!d.photo;

/** project data in the same format as the desktop app (drafts are interchangeable) */
function projectData() {
  const d = cleanData();
  const out = {
    name: d.name, title: d.title, email: d.email, phone: d.phone, location: d.location, summary: d.summary,
    links: d.links, experience: d.experience, projects: d.projects, education: d.education,
    certificates: d.certificates, references: d.references,
    skills: d.skills.join('\n'), languages: d.languages.join('\n'), interests: d.interests.join('\n'),
    photo_shape: d.photoShape, accent: d.accent, cv_lang: d.cvLang, template: d.template, version: 6,
    photo_b64: state.photo ? state.photo.split(',')[1] : null,
  };
  return out;
}

function applyData(d) {
  Object.assign(state, blankContent());
  ['name', 'title', 'email', 'phone', 'location', 'summary'].forEach((k) => { state[k] = d[k] || ''; });
  state.links = Array.isArray(d.links) && d.links.length ? d.links.map((l) => ({ label: l.label || '', url: l.url || '' }))
    : (d.web ? [{ label: '', url: d.web }] : []);
  Object.keys(ENTRY_TEXT).forEach((k) => {
    state[k] = (Array.isArray(d[k]) ? d[k] : []).map((it) => {
      const o = {};
      ENTRY_TEXT[k].forEach((f) => { o[f] = it[f] || ''; });
      if (k !== 'references') o.dates = Object.assign({}, normDates(it.dates));
      return o;
    });
  });
  ['skills', 'languages', 'interests'].forEach((k) => {
    state[k] = Array.isArray(d[k]) ? d[k].map(s1).filter(Boolean) : items(d[k] || '');
  });
  if (SHAPES.includes(d.photo_shape)) state.photoShape = d.photo_shape;
  if (d.photo_b64) { state.photo = state.photoOrig = 'data:image/jpeg;base64,' + d.photo_b64; }
  if (d.cv_lang in LANGS) state.cvLang = d.cv_lang;
  if (TEMPLATES.includes(d.template)) state.template = d.template;
  if (/^#[0-9a-fA-F]{6}$/.test(d.accent || '')) state.accent = d.accent;
}

/* ------------------------------------------------------------------ date pickers */
const YEARS = (() => { const y = new Date().getFullYear(); const a = []; for (let i = y + 6; i >= 1950; i--) a.push(i); return a; })();

function monthYear(obj, mKey, yKey, onChange) {
  const m = h('select', { 'aria-label': t('month_ph') }, h('option', { value: '' }, t('month_ph')),
    MONTHS[state.appLang].map((n, i) => h('option', { value: i + 1 }, n)));
  const y = h('select', { 'aria-label': t('year_ph') }, h('option', { value: '' }, t('year_ph')),
    YEARS.map((n) => h('option', { value: n }, n)));
  m.value = obj[mKey] || ''; y.value = obj[yKey] || '';
  const upd = () => {
    if (m.value) obj[mKey] = +m.value; else delete obj[mKey];
    if (y.value) obj[yKey] = +y.value; else delete obj[yKey];
    onChange();
  };
  m.onchange = y.onchange = upd;
  return [m, y];
}

function dateWidget(entry, single) {
  entry.dates = entry.dates && typeof entry.dates === 'object' ? entry.dates : normDates(entry.dates);
  const o = entry.dates;
  const rows = [];
  if (single) {
    rows.push(h('span', { class: 'dl' }, t('date_label')), h('div', { class: 'date-pick' }, monthYear(o, 'sm', 'sy', schedule)));
  } else {
    rows.push(h('span', { class: 'dl' }, t('from')), h('div', { class: 'date-pick' }, monthYear(o, 'sm', 'sy', schedule)));
    const endSel = monthYear(o, 'em', 'ey', schedule);
    const chk = h('input', { type: 'checkbox' });
    chk.checked = !!o.present;
    const sync = () => endSel.forEach((s) => { s.disabled = chk.checked; });
    chk.onchange = () => { if (chk.checked) o.present = true; else delete o.present; sync(); schedule(); };
    sync();
    rows.push(h('span', { class: 'dl' }, t('to')),
      h('div', { class: 'date-pick' }, endSel, h('label', { class: 'chk' }, chk, t('present'))));
  }
  return h('div', { class: 'date-row' }, rows);
}

/* ------------------------------------------------------------------ editor: entry lists */
const SCHEMAS = {
  experience: { fields: [['title', 'ph_job_title', 'half'], ['company', 'ph_company', 'half'], ['city', 'ph_city', 'half'], ['dates', 'range'], ['description', 'ph_bullets', 'text']] },
  projects: { fields: [['name', 'ph_project_name', 'half'], ['link', 'ph_link', 'half'], ['dates', 'range'], ['description', 'ph_project_desc', 'text']] },
  education: { fields: [['degree', 'ph_degree', 'half'], ['school', 'ph_school', 'half'], ['dates', 'range'], ['description', 'ph_notes', 'text']] },
  certificates: { fields: [['name', 'ph_cert', 'half'], ['issuer', 'ph_issuer', 'half'], ['dates', 'single']] },
  references: { fields: [['name', 'ph_ref_name', 'half'], ['role', 'ph_ref_role', 'half'], ['contact', 'ph_ref_contact', 'half']] },
};

function renderEntries(key) {
  const box = $('#list-' + key);
  box.textContent = '';
  state[key].forEach((entry, idx) => {
    const grid = h('div', { class: 'grid2' });
    const card = h('div', { class: 'card entry-card' },
      h('div', { class: 'top-actions' }, h('button', {
        class: 'btn small x', onclick: () => { state[key].splice(idx, 1); renderEntries(key); schedule(); },
      }, t('remove'))), grid);
    SCHEMAS[key].fields.forEach(([f, a, b]) => {
      if (f === 'dates') {
        grid.append(h('div', { style: 'grid-column:1/-1' }, dateWidget(entry, a === 'single')));
      } else {
        const text = b === 'text';
        const el = text ? h('textarea', { placeholder: t(a) }) : h('input', { type: 'text', placeholder: t(a), autocomplete: 'off' });
        el.value = entry[f] || '';
        el.addEventListener('input', () => { entry[f] = el.value; schedule(); });
        grid.append(h('div', { class: 'field', style: text ? 'grid-column:1/-1' : '' }, el));
      }
    });
    box.append(card);
  });
}

function addEntry(key) {
  const e = {};
  ENTRY_TEXT[key].forEach((f) => { e[f] = ''; });
  if (key !== 'references') e.dates = {};
  state[key].push(e);
  renderEntries(key);
  const cards = $$('#list-' + key + ' .entry-card');
  const last = cards[cards.length - 1];
  if (last) { last.scrollIntoView({ block: 'center', behavior: 'smooth' }); const i = $('input', last); if (i) i.focus({ preventScroll: true }); }
  schedule();
}

/* ------------------------------------------------------------------ editor: compact lists + links */
function renderCompact(key) {
  const box = $('#list-' + key);
  box.textContent = '';
  state[key].forEach((txt, i) => {
    box.append(h('span', { class: 'chip' }, txt,
      h('button', { 'aria-label': t('remove'), onclick: () => { state[key].splice(i, 1); renderCompact(key); schedule(); } }, '×')));
  });
}
function addCompact(key) {
  const inp = $(`[data-compact-input="${key}"]`);
  const v = inp.value.trim();
  if (!v) return;
  state[key].push(v);
  inp.value = '';
  renderCompact(key);
  schedule();
  inp.focus();
}
function renderLinks() {
  const box = $('#list-links');
  box.textContent = '';
  state.links.forEach((l, i) => {
    box.append(h('div', { class: 'chip' },
      h('span', {}, h('b', {}, l.label || displayUrl(l.url)), l.label ? h('small', {}, displayUrl(l.url)) : null),
      h('button', { 'aria-label': t('remove'), onclick: () => { state.links.splice(i, 1); renderLinks(); schedule(); } }, '×')));
  });
}
function addLink() {
  const label = $('#linkLabel'), url = $('#linkUrl');
  if (!url.value.trim()) { url.focus(); return; }
  state.links.push({ label: label.value.trim(), url: url.value.trim() });
  label.value = url.value = '';
  renderLinks(); schedule(); label.focus();
}

/* ------------------------------------------------------------------ photo */
function refreshPhoto() {
  const box = $('#photoPrev');
  box.className = 'photo-prev shape-' + state.photoShape.toLowerCase();
  box.textContent = '';
  if (state.photo) box.append(h('img', { src: state.photo, alt: '' }));
  else box.append(h('span', {}, t('no_photo')));
  $$('#segShape button').forEach((b) => b.classList.toggle('on', b.dataset.v === state.photoShape));
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = reject;
    fr.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const k = Math.min(1, 1400 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.88));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

const crop = { img: null, zoom: 1, ox: 0, oy: 0 };
const CW = 340, WIN = 300, WPOS = 20;

function cropClamp() {
  const s = Math.max(WIN / crop.img.width, WIN / crop.img.height) * crop.zoom;
  const mx = Math.max(0, (crop.img.width * s - WIN) / 2), my = Math.max(0, (crop.img.height * s - WIN) / 2);
  crop.ox = Math.max(-mx, Math.min(mx, crop.ox));
  crop.oy = Math.max(-my, Math.min(my, crop.oy));
  return s;
}
function cropDraw(ctx, size, scale) {
  const s = cropClamp() * scale;
  const w = crop.img.width * s, hgt = crop.img.height * s;
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(crop.img, size / 2 + crop.ox * scale - w / 2, size / 2 + crop.oy * scale - hgt / 2, w, hgt);
}
function cropPaint() {
  const cv = $('#cropCanvas');
  cropDraw(cv.getContext('2d'), CW, 1);
}
function cropMask() {
  const a = WPOS, b = WPOS + WIN;
  const sh = state.photoShape;
  let inner;
  if (sh === 'Circle') inner = `M${a} ${CW / 2}a${WIN / 2} ${WIN / 2} 0 1 0 ${WIN} 0a${WIN / 2} ${WIN / 2} 0 1 0 -${WIN} 0Z`;
  else if (sh === 'Rounded') { const r = WIN / 6; inner = `M${a + r} ${a}H${b - r}A${r} ${r} 0 0 1 ${b} ${a + r}V${b - r}A${r} ${r} 0 0 1 ${b - r} ${b}H${a + r}A${r} ${r} 0 0 1 ${a} ${b - r}V${a + r}A${r} ${r} 0 0 1 ${a + r} ${a}Z`; }
  else inner = `M${a} ${a}H${b}V${b}H${a}Z`;
  $('#cropMask').innerHTML = `<path fill="rgba(2,6,23,.62)" fill-rule="evenodd" d="M0 0H${CW}V${CW}H0Z ${inner}"/><path fill="none" stroke="#fff" stroke-width="1.5" d="${inner}"/>`;
}
function openCrop(src) {
  const img = new Image();
  img.onload = () => {
    Object.assign(crop, { img, zoom: 1, ox: 0, oy: 0 });
    $('#cropZoom').value = 1;
    cropMask(); cropPaint();
    $('#cropModal').hidden = false;
  };
  img.onerror = () => toast(t('photo_err'));
  img.src = src;
}
function applyCrop() {
  const out = document.createElement('canvas');
  out.width = out.height = 600;
  // the crop window (WIN px of the stage) is rendered into 600px
  const k = 600 / WIN;
  const ctx = out.getContext('2d');
  const s = cropClamp() * k;
  const w = crop.img.width * s, hgt = crop.img.height * s;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 600, 600);
  ctx.drawImage(crop.img, 300 + crop.ox * k - w / 2, 300 + crop.oy * k - hgt / 2, w, hgt);
  state.photo = out.toDataURL('image/jpeg', 0.9);
  $('#cropModal').hidden = true;
  refreshPhoto(); schedule();
}

function setupCrop() {
  const stage = $('#cropStage');
  let drag = null;
  stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ox: crop.ox, oy: crop.oy }; stage.setPointerCapture(e.pointerId); stage.style.cursor = 'grabbing'; });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const k = CW / stage.clientWidth;
    crop.ox = drag.ox + (e.clientX - drag.x) * k; crop.oy = drag.oy + (e.clientY - drag.y) * k;
    cropPaint();
  });
  const end = () => { drag = null; stage.style.cursor = 'grab'; };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    crop.zoom = Math.max(1, Math.min(4, crop.zoom - e.deltaY * 0.002));
    $('#cropZoom').value = crop.zoom; cropPaint();
  }, { passive: false });
  $('#cropZoom').addEventListener('input', (e) => { crop.zoom = +e.target.value; cropPaint(); });
  $('#cropCancel').onclick = () => { $('#cropModal').hidden = true; };
  $('#cropOk').onclick = applyCrop;
  $('#btnPhoto').onclick = () => $('#fileImage').click();
  $('#fileImage').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try { state.photoOrig = await readImage(f); openCrop(state.photoOrig); }
    catch (err) { toast(t('photo_err')); }
  };
  $('#btnCrop').onclick = () => {
    if (!state.photo) { toast(t('photo_first')); return; }
    openCrop(state.photoOrig || state.photo);
  };
  $('#btnRemovePhoto').onclick = () => { state.photo = state.photoOrig = null; refreshPhoto(); schedule(); };
  $$('#segShape button').forEach((b) => { b.onclick = () => { state.photoShape = b.dataset.v; refreshPhoto(); schedule(); }; });
}

/* ------------------------------------------------------------------ live preview */
let timer = null;
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => { renderPreview(); save(); if ($('#pg-templates').classList.contains('active')) renderTemplates(); }, 140);
}

function previewData() {
  const d = cleanData();
  if (hasContent(d)) return { d, sample: false };
  const s = SAMPLE[d.cvLang];
  return { d: Object.assign({}, s, { accent: d.accent, template: d.template, cvLang: d.cvLang, photo: d.photo, photoShape: d.photoShape }), sample: true };
}

function renderPreview() {
  const { d, sample } = previewData();
  const host = $('#previewPages');
  const pages = buildPages(d, d.template);
  const avail = Math.max(240, $('#previewScroll').clientWidth - 40);
  const scale = Math.min(1.1, avail / PAGE_W);
  host.textContent = '';
  pages.forEach((p) => {
    const wrap = h('div', { class: 'pv-wrap', style: `width:${PAGE_W * scale}px;height:${PAGE_H * scale}px` });
    p.style.transform = `scale(${scale})`;
    wrap.append(p);
    host.append(wrap);
  });
  $('#pageCount').textContent = (pages.length === 1 ? t('page_one') : t('page_many', { n: pages.length })) + (sample ? ' · ' + t('sample') : '');
}

function renderTemplates() {
  const grid = $('#tplGrid');
  const { d } = previewData();
  const sample = Object.assign({}, SAMPLE[state.cvLang], { accent: state.accent, cvLang: state.cvLang, photo: state.photo, photoShape: state.photoShape });
  grid.textContent = '';
  TEMPLATES.forEach((tp) => {
    const thumb = h('div', { class: 'tpl-thumb' });
    const card = h('div', { class: 'tpl-card' + (tp === state.template ? ' on' : ''), onclick: () => { state.template = tp; renderTemplates(); schedule(); } },
      thumb, h('b', {}, t('tpl_' + tp)));
    grid.append(card);
    const page = buildPages(Object.assign({}, sample, { template: tp }), tp)[0];
    thumb.append(page);
    page.style.transform = `scale(${(thumb.clientWidth || 180) / PAGE_W})`;
  });
}

/* ------------------------------------------------------------------ export / import */
function fileName(ext) {
  const n = s1(state.name).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ');
  return `CV - ${n || 'CV'}.${ext}`;
}
function download(blob, name) {
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function needName() {
  if (s1(state.name)) return true;
  await ask(t('missing_name'), { yes: t('ok'), single: true });
  showPage('personal'); $('[data-k="name"]').focus();
  return false;
}

async function exportPdf() {
  if (!(await needName())) return;
  await ask(t('pdf_hint') + '\n\n' + t('pdf_tip'), { yes: t('ok'), single: true });
  const d = cleanData();
  const root = $('#printRoot');
  root.textContent = '';
  buildPages(d, d.template).forEach((p) => root.append(p));
  const old = document.title;
  document.title = fileName('pdf').replace(/\.pdf$/, '');
  const done = () => { root.textContent = ''; document.title = old; window.removeEventListener('afterprint', done); setTimeout(askSupport, 500); };  window.addEventListener('afterprint', done);
  setTimeout(() => window.print(), 80);
}

async function exportDocx() {
  if (!(await needName())) return;
  try {
    const blob = await buildDocx(cleanData(), projectData());
    download(blob, fileName('docx'));
    toast(t('docx_done'));
    setTimeout(askSupport, 900);
  } catch (e) { console.error(e); toast(t('export_err')); }
}

function saveDraft() {
  download(new Blob([JSON.stringify(projectData())], { type: 'application/json' }), fileName('cvs'));
  toast(t('draft_saved'));
}

async function importFile(file) {
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  let data = null;
  try {
    if (ext === 'cvs' || ext === 'json') data = JSON.parse(await file.text());
    else if (ext === 'docx') data = await readDocxProject(await file.arrayBuffer());
  } catch (e) { console.error(e); toast(t('import_err')); return; }
  if (!data || typeof data !== 'object') { await ask(t('import_none'), { yes: t('ok'), single: true }); return; }
  if (hasContent(cleanData()) && !(await ask(t('import_replace')))) return;
  applyData(data);
  fullRender();
  showPage('personal');
  toast(t('import_done'));
}

async function newCv() {
  if (hasContent(cleanData()) && !(await ask(t('new_cv_confirm')))) return;
  Object.assign(state, blankContent());
  fullRender();
  showPage('personal');
}

/* ------------------------------------------------------------------ chrome: i18n, nav, theme */
function applyI18n() {
  document.documentElement.lang = state.appLang;
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  $$('#segApp button').forEach((b) => b.classList.toggle('on', b.dataset.v === state.appLang));
  $$('#segCv button').forEach((b) => b.classList.toggle('on', b.dataset.v === state.cvLang));
}
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  $('#darkSwitch').classList.toggle('on', state.theme === 'dark');
  document.documentElement.style.setProperty('--accent-ui', state.accent);
  $$('#swatches .sw').forEach((s) => s.classList.toggle('on', s.dataset.c === state.accent));
}
function showPage(name) {
  $$('.page').forEach((p) => p.classList.toggle('active', p.id === 'pg-' + name));
  $$('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.page === name));
  $('#nav').classList.remove('open');
  if (name === 'templates') requestAnimationFrame(renderTemplates);
  $('.editor').scrollTop = 0;
}

function fillSimpleFields() {
  $$('[data-k]').forEach((el) => { el.value = state[el.dataset.k] || ''; });
}
function fullRender() {
  applyI18n(); applyTheme(); fillSimpleFields(); refreshPhoto(); renderLinks();
  Object.keys(ENTRY_TEXT).forEach(renderEntries);
  ['skills', 'languages', 'interests'].forEach(renderCompact);
  renderPreview(); save();
  if ($('#pg-templates').classList.contains('active')) renderTemplates();
}

function init() {
  load();
  // swatches
  ACCENTS.forEach((c) => {
    $('#swatches').append(h('button', { class: 'sw', 'data-c': c, style: `background:${c}`, 'aria-label': c,
      onclick: () => { state.accent = c; applyTheme(); schedule(); } }));
  });
  $$('.nav-btn').forEach((b) => { b.onclick = () => showPage(b.dataset.page); });
  $$('[data-k]').forEach((el) => el.addEventListener('input', () => { state[el.dataset.k] = el.value; schedule(); }));
  $$('[data-add]').forEach((b) => { b.onclick = () => addEntry(b.dataset.add); });
  $$('[data-compact-add]').forEach((b) => { b.onclick = () => addCompact(b.dataset.compactAdd); });
  $$('[data-compact-input]').forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCompact(i.dataset.compactInput); } }));
  $('#linkAdd').onclick = addLink;
  [$('#linkLabel'), $('#linkUrl')].forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } }));
  $$('#segApp button').forEach((b) => { b.onclick = () => { state.appLang = b.dataset.v; fullRender(); }; });
  $$('#segCv button').forEach((b) => { b.onclick = () => { state.cvLang = b.dataset.v; applyI18n(); schedule(); }; });
  $('#darkSwitch').onclick = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); save(); };
  $('#btnPdf').onclick = exportPdf;
  $('#btnDocx').onclick = exportDocx;
  $('#btnDraft').onclick = saveDraft;
  $('#btnNew').onclick = newCv;
  $('#btnImport').onclick = () => $('#fileImport').click();
  $('#fileImport').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); };
  $('#menuBtn').onclick = () => $('#nav').classList.toggle('open');
  $('#fab').onclick = () => { const p = $('#preview'); p.classList.toggle('open'); $('#fab').textContent = p.classList.contains('open') ? '✕' : t('preview_btn'); renderPreview(); };
  setupCrop();
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(renderPreview, 150); });
  fullRender();
  showPage('personal');
}

document.addEventListener('DOMContentLoaded', init);
