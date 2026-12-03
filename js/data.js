'use strict';
/* CV Studio - constants, translations and small helpers (no libraries needed) */

const ACCENTS = ['#2563EB', '#7C3AED', '#BE185D', '#047857', '#C2410C', '#1E293B'];
const TEMPLATES = ['sidebar', 'light', 'banner', 'classic'];
const SHAPES = ['Circle', 'Rounded', 'Square'];
const LANGS = { en: 'English', no: 'Norsk' };

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  no: ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des'],
};
const PRESENT = { en: 'Present', no: 'nå' };

/* ------------------------------------------------------------------ app text: key -> [English, Norsk] */
const UI = {
  tagline: ['Build a standout resume', 'Lag en CV som skiller seg ut'],
  nav_personal: ['Personal', 'Personlig'],
  nav_summary: ['Summary', 'Profil'],
  nav_experience: ['Experience', 'Erfaring'],
  nav_projects: ['Projects', 'Prosjekter'],
  nav_education: ['Education', 'Utdanning'],
  nav_certificates: ['Certificates', 'Sertifikater'],
  nav_skills: ['Skills', 'Ferdigheter'],
  nav_references: ['References', 'Referanser'],
  nav_templates: ['Templates', 'Maler'],
  accent: ['Accent colour', 'Aksentfarge'],
  dark_mode: ['Dark mode', 'Mørk modus'],
  app_language: ['App language', 'Språk i appen'],
  cv_language: ['CV language', 'CV-språk'],
  export_pdf: ['Export PDF', 'Eksporter PDF'],
  export_word: ['Export Word', 'Eksporter Word'],
  import_cv: ['Import CV', 'Importer CV'],
  save_draft: ['Save draft', 'Lagre utkast'],
  new_cv: ['New CV', 'Ny CV'],
  support: ['Support CV Studio', 'Støtt CV Studio'],
  sup_ask: ['Your CV is ready! CV Studio is free for everyone. If it helped you, would you like to support it with a small donation?', 'CV-en din er klar! CV Studio er gratis for alle. Hvis den hjalp deg, vil du støtte den med en liten donasjon?'],
  not_now: ['Not now', 'Ikke nå'],
  remove: ['Remove', 'Fjern'],
  preview_btn: ['Preview', 'Forhåndsvis'],

  p_personal_t: ['Personal details', 'Personlige opplysninger'],
  p_personal_s: ['Who you are and how to reach you.', 'Hvem du er og hvordan man når deg.'],
  p_summary_t: ['Profile summary', 'Profil'],
  p_summary_s: ['A short pitch: who you are and what you bring.', 'Kort presentasjon: hvem du er og hva du tilbyr.'],
  p_experience_t: ['Work experience', 'Arbeidserfaring'],
  p_experience_s: ['Most recent first. Start a line with - to make a bullet point.', 'Nyeste først. Start en linje med - for å lage et punkt.'],
  p_projects_t: ['Projects', 'Prosjekter'],
  p_projects_s: ['Personal, academic or freelance work worth showing.', 'Personlige, faglige eller frilansprosjekter som er verdt å vise.'],
  p_education_t: ['Education', 'Utdanning'],
  p_education_s: ['Degrees and schools.', 'Grader og skoler.'],
  p_certificates_t: ['Certificates & courses', 'Sertifikater og kurs'],
  p_certificates_s: ['Licences, certifications and courses.', 'Sertifikater, lisenser og kurs.'],
  p_skills_t: ['Skills, languages & interests', 'Ferdigheter, språk og interesser'],
  p_skills_s: ['Add them one at a time. Press Enter to add the next one.', 'Legg dem til én og én. Trykk Enter for å legge til neste.'],
  p_references_t: ['References', 'Referanser'],
  p_references_s: ['People who can vouch for your work.', 'Personer som kan anbefale deg.'],
  p_templates_t: ['Choose a template', 'Velg mal'],
  p_templates_s: ['Click a design to apply it. Your content stays the same.', 'Klikk på en design for å bruke den. Innholdet ditt forblir det samme.'],
  tpl_sidebar: ['Sidebar', 'Sidekolonne'],
  tpl_light: ['Sidebar light', 'Sidekolonne lys'],
  tpl_banner: ['Banner', 'Banner'],
  tpl_classic: ['Classic', 'Klassisk'],

  f_name: ['Full name', 'Fullt navn'],
  f_title: ['Professional title', 'Stillingstittel'],
  f_email: ['Email', 'E-post'],
  f_phone: ['Phone', 'Telefon'],
  f_location: ['Location', 'Sted'],
  f_links: ['Links (clickable on the CV)', 'Lenker (klikkbare i CV-en)'],
  f_skills: ['Skills', 'Ferdigheter'],
  f_languages: ['Languages', 'Språk'],
  f_interests: ['Interests', 'Interesser'],
  ex_title: ['Senior Product Designer', 'Senior produktdesigner'],
  ex_location: ['Oslo, Norway', 'Oslo, Norge'],

  no_photo: ['No photo', 'Ingen bilde'],
  upload_photo: ['Upload photo', 'Last opp bilde'],
  adjust_crop: ['Adjust crop', 'Juster utsnitt'],
  photo_shape: ['Photo shape', 'Bildeform'],
  shape_circle: ['Circle', 'Sirkel'],
  shape_rounded: ['Rounded', 'Avrundet'],
  shape_square: ['Square', 'Firkant'],
  crop_title: ['Crop photo', 'Beskjær bilde'],
  crop_hint: ['Drag to move · scroll or use the slider to zoom', 'Dra for å flytte · bruk musehjulet eller glidebryteren for å zoome'],
  cancel: ['Cancel', 'Avbryt'],
  use_photo: ['Use photo', 'Bruk bildet'],
  photo_first: ['Upload a photo first.', 'Last opp et bilde først.'],

  from: ['From', 'Fra'],
  to: ['To', 'Til'],
  present: ['Present', 'Nå'],
  date_label: ['Date', 'Dato'],
  month_ph: ['Month', 'Måned'],
  year_ph: ['Year', 'År'],

  ph_job_title: ['Job title', 'Stillingstittel'],
  ph_company: ['Company', 'Firma'],
  ph_city: ['City (optional)', 'By (valgfritt)'],
  ph_bullets: ['Start a line with - for bullet points', 'Start en linje med - for punkter'],
  ph_project_name: ['Project name', 'Prosjektnavn'],
  ph_link: ['Link or your role (optional, links become clickable)', 'Lenke eller din rolle (valgfritt, lenker blir klikkbare)'],
  ph_project_desc: ['What it is, your role, results. Start a line with - for bullets', 'Hva det er, din rolle, resultater. Start en linje med - for punkter'],
  ph_degree: ['Degree / Programme', 'Grad / Studieprogram'],
  ph_school: ['School / University', 'Skole / Universitet'],
  ph_notes: ['Notes (optional)', 'Notater (valgfritt)'],
  ph_cert: ['Certificate or course name', 'Navn på sertifikat eller kurs'],
  ph_issuer: ['Issuer (e.g. Microsoft, Coursera)', 'Utsteder (f.eks. Microsoft, Coursera)'],
  ph_ref_name: ['Full name', 'Fullt navn'],
  ph_ref_role: ['Position and company', 'Stilling og firma'],
  ph_ref_contact: ['Email and/or phone', 'E-post og/eller telefon'],
  ph_link_label: ['Label (e.g. LinkedIn, Portfolio)', 'Navn (f.eks. LinkedIn, Portefølje)'],
  ph_link_url: ['Address (e.g. linkedin.com/in/you)', 'Adresse (f.eks. linkedin.com/in/deg)'],
  ph_skill: ['Skill (e.g. Python)', 'Ferdighet (f.eks. Python)'],
  ph_language: ['Language (e.g. English - fluent)', 'Språk (f.eks. Engelsk - flytende)'],
  ph_interest: ['Interest (e.g. Hiking)', 'Interesse (f.eks. Fotturer)'],
  add_position: ['Add position', 'Legg til stilling'],
  add_project: ['Add project', 'Legg til prosjekt'],
  add_education: ['Add education', 'Legg til utdanning'],
  add_cert: ['Add certificate', 'Legg til sertifikat'],
  add_ref: ['Add reference', 'Legg til referanse'],
  add_link: ['Add link', 'Legg til lenke'],
  add_skill: ['Add skill', 'Legg til ferdighet'],
  add_language: ['Add language', 'Legg til språk'],
  add_interest: ['Add interest', 'Legg til interesse'],

  preview: ['Live preview', 'Forhåndsvisning'],
  page_one: ['1 page', '1 side'],
  page_many: ['{n} pages', '{n} sider'],
  sample: ['sample', 'eksempel'],

  ok: ['OK', 'OK'],
  yes: ['Yes', 'Ja'],
  no: ['No', 'Nei'],
  missing_name: ['Please enter your full name first.', 'Skriv inn fullt navn først.'],
  new_cv_confirm: ['Start a new CV? Everything you have entered will be cleared. Save a draft or export first if you want to keep it.',
                   'Starte en ny CV? Alt du har skrevet inn blir slettet. Lagre et utkast eller eksporter først hvis du vil beholde det.'],
  import_replace: ['Replace what you have now with the imported CV?', 'Erstatte det du har nå med den importerte CV-en?'],
  import_none: ['No editable data found. Only Word files and drafts made with CV Studio can be imported.',
                'Fant ingen redigerbare data. Bare Word-filer og utkast laget med CV Studio kan importeres.'],
  import_err: ['Could not read the file.', 'Kunne ikke lese filen.'],
  import_done: ['CV imported.', 'CV importert.'],
  pdf_hint: ['In the print window choose "Save as PDF". If colours are missing, turn on "Background graphics".',
             'Velg «Lagre som PDF» i utskriftsvinduet. Mangler fargene, slå på «Bakgrunnsgrafikk».'],
  pdf_tip: ['Tip: a PDF cannot be re-imported. Use "Save draft" (or a Word export) to edit this CV later.',
            'Tips: en PDF kan ikke importeres igjen. Bruk «Lagre utkast» (eller Word-eksport) for å redigere CV-en senere.'],
  docx_done: ['Word document exported.', 'Word-dokument eksportert.'],
  draft_saved: ['Draft saved.', 'Utkast lagret.'],
  export_err: ['Export failed.', 'Eksport feilet.'],
  photo_err: ['Could not load that image.', 'Kunne ikke laste bildet.'],
};

/* Text printed inside the CV itself */
const CV_LABELS = {
  en: { contact: 'Contact', email: 'Email', phone: 'Phone', location: 'Location', web: 'Web',
        skills: 'Skills', languages: 'Languages', interests: 'Interests', profile: 'Profile',
        experience: 'Experience', projects: 'Projects', education: 'Education',
        certificates: 'Certificates', references: 'References', yourName: 'Your Name' },
  no: { contact: 'Kontakt', email: 'E-post', phone: 'Telefon', location: 'Sted', web: 'Nett',
        skills: 'Ferdigheter', languages: 'Språk', interests: 'Interesser', profile: 'Profil',
        experience: 'Arbeidserfaring', projects: 'Prosjekter', education: 'Utdanning',
        certificates: 'Sertifikater', references: 'Referanser', yourName: 'Ditt navn' },
};

/* Sample CV shown in the preview while the form is empty */
const SAMPLE = {
  en: {
    name: 'Your Name', title: 'Professional Title', email: 'you@example.com', phone: '+47 123 45 678',
    location: 'City, Country',
    links: [{ label: 'LinkedIn', url: 'linkedin.com/in/you' }, { label: 'GitHub', url: 'github.com/you' }],
    summary: 'Start typing on the left and this preview updates instantly. Write two or three sentences about your experience, strengths and what you are looking for.',
    experience: [
      { title: 'Job Title', company: 'Company Name', city: 'City', dates: { sy: 2021, present: true }, description: '- Describe an achievement with a measurable result\n- Mention the tools or methods you used' },
      { title: 'Previous Position', company: 'Another Company', city: 'City', dates: { sy: 2018, ey: 2021 }, description: '- Responsibility or achievement\n- Another highlight' }],
    projects: [{ name: 'Project Name', link: 'github.com/you/project', dates: { sy: 2023 }, description: '- What you built and why it mattered' }],
    education: [{ degree: 'Degree or Programme', school: 'University Name', dates: { sy: 2014, ey: 2018 }, description: '' }],
    certificates: [{ name: 'Certificate Name', issuer: 'Issuing organisation', dates: { sy: 2024 } }],
    references: [{ name: 'Reference Name', role: 'Position, Company', contact: 'name@company.com' }],
    skills: ['Skill one', 'Skill two', 'Skill three', 'Skill four'],
    languages: ['Norwegian (native)', 'English (fluent)'],
    interests: ['Hiking', 'Photography', 'Chess'],
  },
  no: {
    name: 'Ditt navn', title: 'Stillingstittel', email: 'deg@eksempel.no', phone: '+47 123 45 678',
    location: 'By, Norge',
    links: [{ label: 'LinkedIn', url: 'linkedin.com/in/deg' }, { label: 'GitHub', url: 'github.com/deg' }],
    summary: 'Begynn å skrive til venstre, så oppdateres denne forhåndsvisningen med en gang. Skriv to–tre setninger om erfaringen din, styrkene dine og hva du ser etter.',
    experience: [
      { title: 'Stillingstittel', company: 'Firmanavn', city: 'By', dates: { sy: 2021, present: true }, description: '- Beskriv en prestasjon med et målbart resultat\n- Nevn verktøy eller metoder du brukte' },
      { title: 'Tidligere stilling', company: 'Et annet firma', city: 'By', dates: { sy: 2018, ey: 2021 }, description: '- Ansvar eller prestasjon\n- Et annet høydepunkt' }],
    projects: [{ name: 'Prosjektnavn', link: 'github.com/deg/prosjekt', dates: { sy: 2023 }, description: '- Hva du bygde og hvorfor det var viktig' }],
    education: [{ degree: 'Grad eller studieprogram', school: 'Universitetsnavn', dates: { sy: 2014, ey: 2018 }, description: '' }],
    certificates: [{ name: 'Navn på sertifikat', issuer: 'Utsteder', dates: { sy: 2024 } }],
    references: [{ name: 'Navn på referanse', role: 'Stilling, firma', contact: 'navn@firma.no' }],
    skills: ['Ferdighet én', 'Ferdighet to', 'Ferdighet tre', 'Ferdighet fire'],
    languages: ['Norsk (morsmål)', 'Engelsk (flytende)'],
    interests: ['Fotturer', 'Fotografering', 'Sjakk'],
  },
};

const CONTENT_KEYS = ['name', 'title', 'email', 'phone', 'location', 'links', 'summary', 'experience',
  'projects', 'education', 'certificates', 'references', 'skills', 'languages', 'interests'];

/* ------------------------------------------------------------------ helpers */
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Newline-separated if there are newlines, otherwise comma-separated (used when importing). */
function items(text) {
  text = (text || '').trim();
  const parts = text.includes('\n') ? text.split('\n') : text.split(',');
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** -> [{bullet:boolean, text}] */
function splitDescription(text) {
  const out = [];
  (text || '').split('\n').forEach((raw) => {
    const ln = raw.trim();
    if (!ln) return;
    if ('-•*–'.includes(ln[0])) out.push({ bullet: true, text: ln.slice(1).trim() });
    else out.push({ bullet: false, text: ln });
  });
  return out;
}

function toUrl(text) {
  const s = (text || '').trim();
  if (!s) return null;
  return /^(https?:\/\/|mailto:|tel:)/i.test(s) ? s : 'https://' + s;
}
const displayUrl = (u) => (u || '').trim().replace(/^(https?:\/\/|mailto:|tel:)/i, '').replace(/\/$/, '');
const looksLikeUrl = (s) => { s = (s || '').trim(); return !!s && !/\s/.test(s) && !s.includes('@') && (s.includes('.') || /^http/i.test(s)); };

/** [[label, text, href|null]] for the contact block. inline=true shows a link's label instead of its address. */
function contactItems(d, L, inline) {
  const out = [];
  if (d.email) out.push([L.email, d.email, 'mailto:' + d.email.trim()]);
  if (d.phone) {
    const digits = d.phone.replace(/[^\d+]/g, '');
    out.push([L.phone, d.phone, digits ? 'tel:' + digits : null]);
  }
  if (d.location) out.push([L.location, d.location, null]);
  (d.links || []).forEach((lk) => {
    const url = (lk.url || '').trim();
    if (!url) return;
    const label = (lk.label || '').trim();
    out.push([label || L.web, inline && label ? label : displayUrl(url), toUrl(url)]);
  });
  return out;
}

/* colours */
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgbToHex = (rgb) => '#' + rgb.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('').toUpperCase();
const darken = (h, f) => rgbToHex(hexToRgb(h).map((c) => c * f));
const lighten = (h, t) => rgbToHex(hexToRgb(h).map((c) => c + (255 - c) * t));

/* dates: {sm, sy, em, ey, present} */
function fmtDate(m, y, lang) {
  if (!y) return '';
  return m ? `${MONTHS[lang][m - 1]} ${y}` : String(y);
}
function fmtDates(v, lang) {
  if (!v) return '';
  if (typeof v === 'string') return v.trim();
  const start = fmtDate(v.sm, v.sy, lang);
  const end = v.present ? (start ? PRESENT[lang] : '') : fmtDate(v.em, v.ey, lang);
  return start && end ? `${start} – ${end}` : start || end;
}
