'use strict';
/* CV Studio - turns CV data into real A4 pages (HTML). The same pages are used for the
   live preview, the template thumbnails and printing to PDF. */

const PAGE_W = 794;   // A4 at 96 dpi
const PAGE_H = 1122;

/* column geometry per template (px) */
const GEO = {
  sidebar: { colW: 446, colLeft: 295, top: 57, bottom: 45 },
  light:   { colW: 446, colLeft: 295, top: 57, bottom: 45 },
  banner:  { colW: 658, colLeft: 68, top: 53, bottom: 57 },
  classic: { colW: 658, colLeft: 68, top: 60, bottom: 57 },
};

function themeVars(tpl, accent) {
  let v;
  if (tpl === 'sidebar') {
    const bg = darken(accent, 0.72);
    v = { 'side-bg': bg, 'side-text': '#FFFFFF', 'side-head': '#FFFFFF', 'side-line': lighten(bg, 0.35),
          'side-lbl': lighten(bg, 0.7), 'side-link': '#FFFFFF' };
  } else {
    v = { 'side-bg': lighten(accent, 0.9), 'side-text': '#1F2937', 'side-head': accent,
          'side-line': lighten(accent, 0.55), 'side-lbl': '#6B7280', 'side-link': '#1F2937' };
  }
  v.accent = accent;
  return Object.entries(v).map(([k, val]) => `--${k}:${val}`).join(';');
}

const H = (text) => `<h2 class="sec-h">${esc(text)}</h2>`;
const link = (text, href) => (href ? `<a href="${esc(href)}">${esc(text)}</a>` : esc(text));
const photoImg = (d, cls) => `<img class="photo shape-${d.photoShape.toLowerCase()} ${cls}" src="${d.photo}" alt="">`;

function entryBlock(L, lang, it, k1, k2, desc, urlK2, heading) {
  let sub = it[k2] || '';
  if (it.city) sub = sub ? `${sub} · ${it.city}` : it.city;
  let subHtml = '';
  if (sub) subHtml = `<div class="e-sub">${urlK2 && looksLikeUrl(sub) ? link(sub, toUrl(sub)) : esc(sub)}</div>`;
  const dates = fmtDates(it.dates, lang);
  const lines = splitDescription(it[desc]).map((l) =>
    `<div class="ln${l.bullet ? ' bul' : ''}">${esc(l.text)}</div>`).join('');
  return `<div class="blk">${heading ? H(heading) : ''}<div class="entry">` +
    `<div class="e-head"><span class="e-role">${esc(it[k1])}</span><span class="e-date">${esc(dates)}</span></div>` +
    `${subHtml}${lines}</div></div>`;
}

function composeMain(d, tpl, L, lang) {
  const B = [];
  const sidebarTpl = tpl === 'sidebar' || tpl === 'light';

  if (sidebarTpl) {
    B.push(`<div class="blk nameblk"><h1>${esc(d.name)}</h1>${d.title ? `<div class="title">${esc(d.title)}</div>` : ''}<div class="bar"></div></div>`);
  }
  if (tpl === 'classic') {
    const ci = contactItems(d, L, true).map(([, t, h]) => link(t, h)).join('<span class="csep">|</span>');
    B.push(`<div class="blk classic-head"><div class="ch-text"><h1>${esc(d.name)}</h1>` +
      `${d.title ? `<div class="title">${esc(d.title)}</div>` : ''}${ci ? `<div class="contact">${ci}</div>` : ''}</div>` +
      `${d.photo ? photoImg(d, 'ch-photo') : ''}</div>`);
  }
  if (d.summary) B.push(`<div class="blk">${H(L.profile)}<div class="ln">${esc(d.summary).replace(/\n/g, '<br>')}</div></div>`);

  const entries = (title, rows, k1, k2, desc, urlK2) =>
    rows.forEach((it, i) => B.push(entryBlock(L, lang, it, k1, k2, desc || 'description', urlK2, i === 0 ? title : null)));
  const inline = (title, list) => {
    if (list.length) B.push(`<div class="blk">${H(title)}<div class="inline">${list.map(esc).join('<span class="sep"> • </span>')}</div></div>`);
  };

  entries(L.experience, d.experience, 'title', 'company');
  entries(L.projects, d.projects, 'name', 'link', 'description', true);
  entries(L.education, d.education, 'degree', 'school');
  entries(L.certificates, d.certificates, 'name', 'issuer');
  if (!sidebarTpl) {
    inline(L.skills, d.skills);
    inline(L.languages, d.languages);
    inline(L.interests, d.interests);
  }
  entries(L.references, d.references, 'name', 'role', 'contact');
  return B;
}

function sideHtml(d, L) {
  let h = d.photo ? photoImg(d, '') : '';
  const ci = contactItems(d, L, false);
  if (ci.length) {
    h += `<h3>${esc(L.contact)}</h3>`;
    ci.forEach(([label, text, href]) => { h += `<div class="lbl">${esc(label)}</div><div class="val">${link(text, href)}</div>`; });
  }
  [['skills', true], ['languages', false], ['interests', false]].forEach(([k, bullet]) => {
    if (d[k].length) {
      h += `<h3>${esc(L[k])}</h3>`;
      d[k].forEach((s) => { h += `<div class="it${bullet ? ' bul' : ''}">${esc(s)}</div>`; });
    }
  });
  return h;
}

/** Height (px) of every block when laid out in a column of the given width. */
function measureBlocks(blocks, tpl, colW) {
  const m = document.createElement('div');
  m.className = `cv-page tpl-${tpl} measure`;
  m.style.cssText = `position:absolute;left:-10000px;top:0;visibility:hidden;height:auto;width:${colW}px;overflow:visible`;
  const col = document.createElement('div');
  col.className = 'col';
  col.style.cssText = `position:static;width:${colW}px`;
  m.appendChild(col);
  document.body.appendChild(m);
  const hs = blocks.map((b) => {
    col.insertAdjacentHTML('beforeend', b);
    return col.lastElementChild.getBoundingClientRect().height;
  });
  m.remove();
  return hs;
}

/** Builds the A4 page elements for a CV. d = cleaned data. */
function buildPages(d, tpl) {
  const lang = d.cvLang, L = CV_LABELS[lang], g = GEO[tpl];
  const sidebarTpl = tpl === 'sidebar' || tpl === 'light';
  const bandH = tpl === 'banner' ? (d.photo ? 212 : 166) : 0;

  const blocks = composeMain(d, tpl, L, lang);
  const heights = measureBlocks(blocks, tpl, g.colW);

  const firstTop = tpl === 'banner' ? bandH + 8 : g.top;
  const pages = [];
  let cur = [], used = 0, cap = PAGE_H - firstTop - g.bottom;
  blocks.forEach((b, i) => {
    if (cur.length && used + heights[i] > cap) {
      pages.push(cur); cur = []; used = 0; cap = PAGE_H - g.top - g.bottom;
    }
    cur.push(b); used += heights[i];
  });
  pages.push(cur);

  return pages.map((list, i) => {
    const page = document.createElement('div');
    page.className = `cv-page tpl-${tpl}`;
    page.style.cssText = themeVars(tpl, d.accent);
    let html = '';
    if (sidebarTpl) html += `<div class="side">${i === 0 ? sideHtml(d, L) : ''}</div>`;
    if (tpl === 'banner' && i === 0) {
      const ci = contactItems(d, L, true).map(([, t, h]) => link(t, h)).join('<span class="csep">•</span>');
      html += `<div class="band" style="height:${bandH}px">${d.photo ? photoImg(d, 'band-photo') : ''}` +
        `<div class="band-text"><h1>${esc(d.name)}</h1>${d.title ? `<div class="title">${esc(d.title)}</div>` : ''}` +
        `${ci ? `<div class="contact">${ci}</div>` : ''}</div></div>`;
    }
    const top = i === 0 ? firstTop : g.top;
    html += `<div class="col" style="left:${g.colLeft}px;top:${top}px;width:${g.colW}px">${list.join('')}</div>`;
    page.innerHTML = html;
    return page;
  });
}
