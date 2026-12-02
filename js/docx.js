'use strict';
/* CV Studio - builds a real Word (.docx) file and reads it back, with no libraries.
   A .docx is just a ZIP of XML files, so we write the ZIP ourselves. */

/* ------------------------------------------------------------------ ZIP (store only) + reader */
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(u8) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function zipStore(files) {               // files: [{name, data: Uint8Array}]
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;
  const date = ((2024 - 1980) << 9) | (1 << 5) | 1;
  files.forEach((f) => {
    const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true);
    lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, date, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, size, true); lh.setUint32(22, size, true);
    lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), name, f.data);

    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true);
    ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, 0, true);
    ch.setUint16(14, date, true); ch.setUint32(16, crc, true); ch.setUint32(20, size, true);
    ch.setUint32(24, size, true); ch.setUint16(28, name.length, true);
    ch.setUint32(42, offset, true);
    central.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + size;
  });
  const cdSize = central.reduce((n, p) => n + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)]);
}

async function inflate(data, format) {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Reads a zip (stored or deflated) -> {name: Uint8Array getter} */
async function zipRead(buffer) {
  const u8 = new Uint8Array(buffer), dv = new DataView(buffer);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('not a zip');
  const count = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const dec = new TextDecoder(), out = {};
  for (let i = 0; i < count; i++) {
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    const nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    const lho = dv.getUint32(p + 42, true);
    const name = dec.decode(u8.subarray(p + 46, p + 46 + nlen));
    const start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true);
    const raw = u8.subarray(start, start + csize);
    out[name] = () => (method === 0 ? Promise.resolve(raw) : inflate(raw, 'deflate-raw'));
    p += 46 + nlen + xlen + clen;
  }
  return out;
}

/* ------------------------------------------------------------------ project data stored inside the file */
const PAYLOAD_PREFIX = 'CVSTUDIO1:';

function u8ToB64(u8) {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}
const b64ToU8 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

async function encodeProject(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream === 'undefined') return 'CVSTUDIO0:' + u8ToB64(raw);
  const stream = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'));
  return PAYLOAD_PREFIX + u8ToB64(new Uint8Array(await new Response(stream).arrayBuffer()));
}

async function decodeProject(text) {
  text = (text || '').trim();
  if (text.startsWith(PAYLOAD_PREFIX)) {
    return JSON.parse(new TextDecoder().decode(await inflate(b64ToU8(text.slice(PAYLOAD_PREFIX.length)), 'deflate')));
  }
  if (text.startsWith('CVSTUDIO0:')) return JSON.parse(new TextDecoder().decode(b64ToU8(text.slice(10))));
  return null;
}

async function readDocxProject(buffer) {
  const files = await zipRead(buffer);
  const dec = new TextDecoder();
  for (const name of Object.keys(files)) {
    if (!/^customXml\/item\d+\.xml$/.test(name)) continue;
    const m = dec.decode(await files[name]()).match(/<cvstudio[^>]*>([\s\S]*?)<\/cvstudio>/);
    if (m) {
      const data = await decodeProject(m[1]);
      if (data) return data;
    }
  }
  return null;
}

/* ------------------------------------------------------------------ photo -> shaped PNG */
function loadImage(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

function shapePath(ctx, shape, x, y, s) {
  ctx.beginPath();
  if (shape === 'Circle') ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
  else if (shape === 'Rounded') ctx.roundRect(x, y, s, s, s / 6);
  else ctx.rect(x, y, s, s);
}

async function shapedPhotoPng(dataUrl, shape, size) {
  const img = await loadImage(dataUrl);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  shapePath(ctx, shape, 0, 0, size);
  ctx.clip();
  ctx.drawImage(img, 0, 0, size, size);
  const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}

/* ------------------------------------------------------------------ WordprocessingML helpers */
const NS_W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const X = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const twip = (cm) => Math.round(cm * 567);

function R(text, o = {}) {
  let pr = '';
  if (o.font) pr += `<w:rFonts w:ascii="${o.font}" w:hAnsi="${o.font}" w:cs="${o.font}"/>`;
  if (o.bold) pr += '<w:b/>';
  if (o.italic) pr += '<w:i/>';
  if (o.color) pr += `<w:color w:val="${o.color}"/>`;
  if (o.spacing) pr += `<w:spacing w:val="${o.spacing}"/>`;
  if (o.size) pr += `<w:sz w:val="${Math.round(o.size * 2)}"/><w:szCs w:val="${Math.round(o.size * 2)}"/>`;
  if (o.underline) pr += '<w:u w:val="single"/>';
  return `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${X(text)}</w:t></w:r>`;
}
const TAB = '<w:r><w:tab/></w:r>';

function P(W, content, o = {}) {
  let pr = '';
  if (o.keepNext) pr += '<w:keepNext/>';
  if (o.border) {
    const b = (side, v) => `<w:${side} w:val="single" w:sz="${v.sz}" w:space="${v.space}" w:color="${v.color}"/>`;
    pr += '<w:pBdr>' + (o.border.left ? b('left', o.border.left) : '') + (o.border.bottom ? b('bottom', o.border.bottom) : '') + '</w:pBdr>';
  }
  if (o.tabs) pr += '<w:tabs>' + o.tabs.map((t) => `<w:tab w:val="${t.val}" w:pos="${t.pos}"/>`).join('') + '</w:tabs>';
  const line = o.lineExact ? ` w:line="${o.lineExact}" w:lineRule="exact"` : (o.line ? ` w:line="${Math.round(o.line * 240)}" w:lineRule="auto"` : '');
  pr += `<w:spacing w:before="${Math.round((o.before || 0) * 20)}" w:after="${Math.round((o.after || 0) * 20)}"${line}/>`;
  const left = (W.left || 0) + (o.indLeft || 0), right = W.right || 0, hang = o.hanging || 0;
  if (left || right || hang) pr += `<w:ind w:left="${left}" w:right="${right}"${hang ? ` w:hanging="${hang}"` : ''}/>`;
  if (o.jc) pr += `<w:jc w:val="${o.jc}"/>`;
  W.out.push(`<w:p><w:pPr>${pr}</w:pPr>${content}</w:p>`);
}

/** table with one row; cols: [{w(cm), shade, mar:[top,left,bottom,right] cm, vAlign, W}] */
function TABLE(cols, rowCm) {
  const total = cols.reduce((n, c) => n + twip(c.w), 0);
  const cell = (c) => {
    const body = c.W.out.length ? c.W.out.join('') : '<w:p/>';
    const mar = c.mar ? '<w:tcMar>' + ['top', 'left', 'bottom', 'right'].map((s, i) => `<w:${s} w:w="${twip(c.mar[i])}" w:type="dxa"/>`).join('') + '</w:tcMar>' : '';
    return `<w:tc><w:tcPr><w:tcW w:w="${twip(c.w)}" w:type="dxa"/>${c.shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.shade}"/>` : ''}${mar}${c.vAlign ? `<w:vAlign w:val="${c.vAlign}"/>` : ''}</w:tcPr>${body}</w:tc>`;
  };
  return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/><w:tblLayout w:type="fixed"/>` +
    `<w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
    `<w:tblGrid>${cols.map((c) => `<w:gridCol w:w="${twip(c.w)}"/>`).join('')}</w:tblGrid>` +
    `<w:tr>${rowCm ? `<w:trPr><w:trHeight w:val="${twip(rowCm)}" w:hRule="atLeast"/></w:trPr>` : ''}${cols.map(cell).join('')}</w:tr></w:tbl>`;
}

/* ------------------------------------------------------------------ the document */
async function buildDocx(d, projectData) {
  const lang = d.cvLang, L = CV_LABELS[lang], tpl = d.template;
  const A = d.accent.slice(1);
  const dark = '111827', body = '374151', muted = '6B7280', white = 'FFFFFF';
  const sidebarTpl = tpl === 'sidebar' || tpl === 'light';
  const photo = d.photo ? await shapedPhotoPng(d.photo, d.photoShape, 400) : null;

  const rels = [];
  const addRel = (type, target, external) => {
    const id = `rId${rels.length + 10}`;
    rels.push(`<Relationship Id="${id}" Type="${type}" Target="${X(target)}"${external ? ' TargetMode="External"' : ''}/>`);
    return id;
  };
  const photoId = photo ? addRel(REL + 'image', 'media/photo.png') : null;
  const photoRun = (cmSize) => {
    const e = Math.round(cmSize * 360000);
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${e}" cy="${e}"/>` +
      `<wp:docPr id="1" name="Photo"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
      `<pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="photo.png"/><pic:cNvPicPr/></pic:nvPicPr>` +
      `<pic:blipFill><a:blip r:embed="${photoId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
      `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${e}" cy="${e}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
      `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  };
  const HL = (text, url, o) => {
    const id = addRel(REL + 'hyperlink', url, true);
    return `<w:hyperlink r:id="${id}" w:history="1">${R(text, o)}</w:hyperlink>`;
  };
  const contactRuns = (color, size, sep) => contactItems(d, L, true).map(([, t, h], i) =>
    (i ? R(sep, { size, color }) : '') + (h ? HL(t, h, { size, color }) : R(t, { size, color }))).join('');
  const newW = (left = 0, right = 0) => ({ out: [], left, right });

  /* ---- shared body content */
  const heading = (W, text) => {
    if (tpl === 'banner') {
      P(W, R(text.toUpperCase(), { size: 11, bold: true, color: dark, spacing: 30 }),
        { keepNext: true, border: { left: { color: A, sz: 30, space: 8 } }, before: 16, after: 6, indLeft: 227 });
    } else if (tpl === 'classic') {
      P(W, R(text.toUpperCase(), { size: 11.5, bold: true, color: dark, spacing: 20, font: 'Times New Roman' }),
        { keepNext: true, border: { bottom: { color: dark, sz: 8, space: 2 } }, before: 15, after: 6 });
    } else {
      P(W, R(text.toUpperCase(), { size: 10.5, bold: true, color: A, spacing: 30 }),
        { keepNext: true, border: { bottom: { color: 'E5E7EB', sz: 6, space: 2 } }, before: 16, after: 6 });
    }
  };

  const entries = (W, tabTw, title, rows, k1, k2, desc, urlK2) => {
    rows.forEach((it, i) => {
      if (i === 0) heading(W, title);
      const dt = fmtDates(it.dates, lang);
      P(W, R(it[k1] || '', { size: 11, bold: true, color: dark }) + (dt ? TAB + R(dt, { size: 9, color: muted }) : ''),
        { keepNext: true, tabs: [{ val: 'right', pos: tabTw }], before: 4 });
      let sub = it[k2] || '';
      if (it.city) sub = sub ? `${sub} · ${it.city}` : it.city;
      if (sub) {
        P(W, urlK2 && looksLikeUrl(sub) && !it.city ? HL(sub, toUrl(sub), { size: 9.5, bold: true, color: A, underline: true })
          : R(sub, { size: 9.5, bold: true, color: muted }), { keepNext: true, after: 3 });
      }
      splitDescription(it[desc]).forEach((l) => {
        P(W, R((l.bullet ? '•  ' : '') + l.text, { size: 10, color: body }),
          { after: 2, line: 1.1, indLeft: l.bullet ? 255 : 0, hanging: l.bullet ? 255 : 0 });
      });
      P(W, '', { after: 4 });
    });
  };

  const inline = (W, title, list) => {
    if (!list.length) return;
    heading(W, title);
    P(W, list.map((s, i) => (i ? R('  •  ', { size: 10, color: A }) : '') + R(s, { size: 10, color: body })).join(''), { line: 1.15 });
  };

  const bodySections = (W, tabTw, inlineLists) => {
    if (d.summary) { heading(W, L.profile); P(W, R(d.summary, { size: 10, color: body }), { line: 1.15 }); }
    entries(W, tabTw, L.experience, d.experience, 'title', 'company', 'description');
    entries(W, tabTw, L.projects, d.projects, 'name', 'link', 'description', true);
    entries(W, tabTw, L.education, d.education, 'degree', 'school', 'description');
    entries(W, tabTw, L.certificates, d.certificates, 'name', 'issuer', 'description');
    if (inlineLists) { inline(W, L.skills, d.skills); inline(W, L.languages, d.languages); inline(W, L.interests, d.interests); }
    entries(W, tabTw, L.references, d.references, 'name', 'role', 'contact');
  };

  let bodyXml = '', sect;
  const tailPara = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>';

  /* ======== sidebar templates */
  if (sidebarTpl) {
    const SB = 6.6, MAIN = 14.4, LP = 1.2, RP = 1.4;
    let fill, textC, headC, lblC, lineC;
    if (tpl === 'sidebar') {
      const bg = darken(d.accent, 0.72);
      fill = bg.slice(1); textC = white; headC = white; lblC = lighten(bg, 0.7).slice(1); lineC = lighten(bg, 0.35).slice(1);
    } else {
      fill = lighten(d.accent, 0.9).slice(1); textC = '1F2937'; headC = A; lblC = muted; lineC = lighten(d.accent, 0.55).slice(1);
    }
    const Ls = newW(), Rs = newW();
    if (photo) P(Ls, photoRun(4), { jc: 'center', after: 6 });
    const sideHeading = (text) => P(Ls, R(text.toUpperCase(), { size: 9.5, bold: true, color: headC, spacing: 30 }),
      { border: { bottom: { color: lineC, sz: 6, space: 2 } }, before: 16, after: 4 });
    const ci = contactItems(d, L, false);
    if (ci.length) {
      sideHeading(L.contact);
      ci.forEach(([label, text, href]) => {
        P(Ls, R(label.toUpperCase(), { size: 7, bold: true, color: lblC, spacing: 20 }), { before: 6 });
        P(Ls, href ? HL(text, href, { size: 9, color: textC }) : R(text, { size: 9, color: textC }));
      });
    }
    [[L.skills, d.skills, true], [L.languages, d.languages, false], [L.interests, d.interests, false]].forEach(([title, list, bullet]) => {
      if (!list.length) return;
      sideHeading(title);
      list.forEach((s) => P(Ls, R((bullet ? '•  ' : '') + s, { size: 9, color: textC }), { after: 3 }));
    });
    P(Rs, R(d.name, { size: 28, bold: true, color: dark }));
    if (d.title) P(Rs, R(d.title, { size: 13, color: A }), { after: 6 });
    bodySections(Rs, twip(MAIN - LP - RP), false);
    bodyXml = TABLE([
      { w: SB, shade: fill, mar: [1.4, 0.8, 1, 0.8], W: Ls },
      { w: MAIN, mar: [1.5, LP, 1.2, RP], W: Rs }], 28.6) + tailPara;
    sect = { l: 0, r: 0, t: 0, b: 0.8 };

  /* ======== banner */
  } else if (tpl === 'banner') {
    const Th = newW(), Ph = newW();
    P(Th, R(d.name, { size: 26, bold: true, color: white }));
    if (d.title) P(Th, R(d.title, { size: 13, color: white }), { after: 4 });
    if (contactItems(d, L, true).length) P(Th, contactRuns(white, 9, '   •   '), { before: 2 });
    let cols;
    if (photo) {
      P(Ph, photoRun(3.2));
      cols = [{ w: 5.2, shade: A, mar: [0.8, 1.8, 0.8, 0.2], vAlign: 'center', W: Ph },
              { w: 15.8, shade: A, mar: [0.8, 0.6, 0.8, 1.8], vAlign: 'center', W: Th }];
    } else {
      cols = [{ w: 21, shade: A, mar: [0.8, 1.8, 0.8, 1.8], vAlign: 'center', W: Th }];
    }
    const Wb = newW(twip(1.8), twip(1.8));
    bodySections(Wb, twip(21 - 1.8), true);
    bodyXml = TABLE(cols, photo ? 4.6 : 3.6) + Wb.out.join('');
    sect = { l: 0, r: 0, t: 0, b: 1.0 };

  /* ======== classic */
  } else {
    const Th = newW(), Ph = newW();
    P(Th, R(d.name, { size: 28, bold: true, color: dark, font: 'Times New Roman' }));
    if (d.title) P(Th, R(d.title, { size: 14, color: A, font: 'Times New Roman', italic: true }), { after: 4 });
    if (contactItems(d, L, true).length) P(Th, contactRuns(muted, 9, '   |   '), { before: 2 });
    let cols;
    if (photo) {
      P(Ph, photoRun(3.2), { jc: 'right' });
      cols = [{ w: 14.0, vAlign: 'center', W: Th }, { w: 3.4, vAlign: 'center', W: Ph }];
    } else {
      cols = [{ w: 17.4, vAlign: 'center', W: Th }];
    }
    const Wb = newW();
    P(Wb, '', { border: { bottom: { color: dark, sz: 12, space: 1 } }, before: 4, lineExact: 40 });
    bodySections(Wb, twip(17.4), true);
    bodyXml = TABLE(cols, 0) + Wb.out.join('');
    sect = { l: 1.8, r: 1.8, t: 1.6, b: 1.5 };
  }

  const sectPr = `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${twip(sect.t)}" w:right="${twip(sect.r)}" ` +
    `w:bottom="${twip(sect.b)}" w:left="${twip(sect.l)}" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>`;
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const documentXml = `${head}<w:document xmlns:w="${NS_W}" xmlns:r="${REL.slice(0, -1)}" ` +
    `xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ` +
    `xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ` +
    `xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${bodyXml}${sectPr}</w:body></w:document>`;

  /* ---- package parts */
  const payload = await encodeProject(projectData);
  const guid = (crypto.randomUUID ? crypto.randomUUID() : '00000000-0000-4000-8000-000000000000').toUpperCase();
  rels.push(`<Relationship Id="rId1" Type="${REL}styles" Target="styles.xml"/>`);
  rels.push(`<Relationship Id="rId2" Type="${REL}customXml" Target="../customXml/item1.xml"/>`);
  const T = 'application/vnd.openxmlformats-officedocument';
  const parts = {
    '[Content_Types].xml': `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>` +
      `<Override PartName="/word/document.xml" ContentType="${T}.wordprocessingml.document.main+xml"/>` +
      `<Override PartName="/word/styles.xml" ContentType="${T}.wordprocessingml.styles+xml"/>` +
      `<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>` +
      `<Override PartName="/customXml/itemProps1.xml" ContentType="${T}.customXmlProperties+xml"/></Types>`,
    '_rels/.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="${REL}officeDocument" Target="word/document.xml"/>` +
      `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    'word/document.xml': documentXml,
    'word/styles.xml': `${head}<w:styles xmlns:w="${NS_W}"><w:docDefaults><w:rPrDefault><w:rPr>` +
      `<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="20"/><w:szCs w:val="20"/>` +
      `<w:lang w:val="${lang === 'no' ? 'nb-NO' : 'en-US'}"/></w:rPr></w:rPrDefault>` +
      `<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
      `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`,
    'word/_rels/document.xml.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`,
    'docProps/core.xml': `${head}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ` +
      `xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${X('CV - ' + d.name)}</dc:title><dc:creator>${X(d.name)}</dc:creator></cp:coreProperties>`,
    'customXml/item1.xml': `${head}<cvstudio xmlns="urn:cvstudio:project">${payload}</cvstudio>`,
    'customXml/itemProps1.xml': `${head}<ds:datastoreItem ds:itemID="{${guid}}" xmlns:ds="${REL.replace('relationships/', 'customXml')}">` +
      `<ds:schemaRefs><ds:schemaRef ds:uri="urn:cvstudio:project"/></ds:schemaRefs></ds:datastoreItem>`,
    'customXml/_rels/item1.xml.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="${REL}customXmlProps" Target="itemProps1.xml"/></Relationships>`,
  };
  const enc = new TextEncoder();
  const files = Object.entries(parts).map(([name, text]) => ({ name, data: enc.encode(text) }));
  if (photo) files.push({ name: 'word/media/photo.png', data: photo });
  const blob = zipStore(files);
  return new Blob([blob], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
