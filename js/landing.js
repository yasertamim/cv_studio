'use strict';
/* CV Studio landing page: texts (EN/NO), live template previews, language + theme shared with the app. */
const T = {
  nav_how: ['How it works', 'Slik fungerer det'], nav_features: ['Features', 'Funksjoner'], nav_templates: ['Templates', 'Maler'],
  cta_short: ['Make my CV', 'Lag CV'], cta: ['Create my CV', 'Lag min CV'], see_templates: ['See templates', 'Se malene'],
  pill: ['100% free · No subscription · No sign-up', '100 % gratis · Ingen abonnement · Ingen registrering'],
  h1a: ['Build a CV that', 'Lag en CV som'], h1b: ['gets you noticed', 'får deg lagt merke til'],
  lead: ['Fill in your details, watch your CV take shape live, and download it as PDF or Word in minutes.',
         'Fyll inn opplysningene dine, se CV-en ta form live, og last den ned som PDF eller Word på få minutter.'],
  free_note: ['Everything stays in your browser – nothing is uploaded.', 'Alt blir værende i nettleseren din – ingenting lastes opp.'],
  how_t: ['Three simple steps', 'Tre enkle steg'], how_s: ['From blank page to finished CV without the fuss.', 'Fra tom side til ferdig CV uten styr.'],
  s1_t: ['Add your details', 'Legg inn opplysningene'], s1_d: ['Personal info, experience, education, skills and a photo you can crop.', 'Personalia, erfaring, utdanning, ferdigheter og et bilde du kan beskjære.'],
  s2_t: ['Pick a template', 'Velg en mal'], s2_d: ['Four professional designs and six colours. Switch any time – your content stays.', 'Fire profesjonelle design og seks farger. Bytt når som helst – innholdet beholdes.'],
  s3_t: ['Download', 'Last ned'], s3_d: ['Export as PDF or Word. Save a draft to edit later.', 'Eksporter som PDF eller Word. Lagre et utkast for å redigere senere.'],
  feat_t: ['Everything you need', 'Alt du trenger'], feat_s: ['Made to be simple, built to look professional.', 'Laget for å være enkelt, bygget for å se profesjonelt ut.'],
  f1_t: ['Live preview', 'Live forhåndsvisning'], f1_d: ['See every change on a real A4 page as you type.', 'Se hver endring på en ekte A4-side mens du skriver.'],
  f2_t: ['4 templates', '4 maler'], f2_d: ['Sidebar, light, banner and classic – in any accent colour.', 'Sidefelt, lys, banner og klassisk – i valgfri aksentfarge.'],
  f3_t: ['Photo with crop', 'Bilde med beskjæring'], f3_d: ['Zoom, move and choose a circle, rounded or square frame.', 'Zoom, flytt og velg sirkel, avrundet eller firkantet ramme.'],
  f4_t: ['PDF & Word', 'PDF og Word'], f4_d: ['Download a print-ready PDF or an editable Word document.', 'Last ned en utskriftsklar PDF eller et redigerbart Word-dokument.'],
  f5_t: ['English & Norsk', 'Norsk og English'], f5_d: ['Write your CV in either language, with the app in your language too.', 'Skriv CV-en på begge språk, og bruk appen på ditt eget.'],
  f6_t: ['Private by design', 'Personvern først'], f6_d: ['No account, no server. Your data never leaves your device.', 'Ingen konto, ingen server. Dataene dine forlater aldri enheten din.'],
  tpl_t: ['Choose your look', 'Velg ditt uttrykk'], tpl_s: ['Real previews of the four templates.', 'Ekte forhåndsvisning av de fire malene.'],
    next_t: ['After your CV: next steps', 'Etter CV-en: neste steg'],
  next_s: ['Tools we think are useful when you apply for jobs. Some links are affiliate links: we may earn a small commission at no extra cost to you.', 'Verktøy vi tror er nyttige når du søker jobber. Noen lenker er affiliate-lenker: vi kan få en liten provisjon uten ekstra kostnad for deg.'],
  aff1_t: ['Find your next job', 'Finn din neste jobb'], aff1_d: ['Browse open positions and set up job alerts.', 'Se ledige stillinger og sett opp jobbvarsler.'], aff1_b: ['Visit', 'Besøk'],
  aff2_t: ['Learn a new skill', 'Lær noe nytt'], aff2_d: ['Online courses to strengthen your CV.', 'Nettkurs som styrker CV-en din.'], aff2_b: ['Visit', 'Besøk'],
  aff_tag: ['Affiliate link', 'Affiliate-lenke'],
  sup_t: ['CV Studio is free, and will stay free', 'CV Studio er gratis, og forblir gratis'],
  sup_d: ['If it helped you land an interview, you can support the project with a small donation. Thank you!', 'Hjalp den deg til et intervju, kan du støtte prosjektet med en liten donasjon. Tusen takk!'],
  sup_other: ['Other amount', 'Annet beløp'],
  sup_note: ['Secure payment with PayPal. Every kr helps keep CV Studio free for everyone.', 'Trygg betaling med PayPal. Hver krone hjelper med å holde CV Studio gratis for alle.'],
  sup_float: ['Support', 'Støtt'],
  sup_b: ['Support CV Studio', 'Støtt CV Studio'],
  pv5: ['Donation and partner links open other websites, which have their own privacy rules. Partner links are marked as affiliate links.', 'Donasjons- og partnerlenker åpner andre nettsteder med egne personvernregler. Partnerlenker er merket som affiliate-lenker.'],
  built_by: ['Built by', 'Laget av'],
  pv_t: ['Your privacy', 'Personvern'],
  pv1: ['We do not collect any personal information. Everything you enter stays on your device.', 'Vi samler ikke inn personopplysninger. Alt du skriver inn blir værende på enheten din.'],
  pv2: ['No cookies, no analytics, no tracking and no third-party scripts.', 'Ingen informasjonskapsler, ingen analyse, ingen sporing og ingen tredjepartsskript.'],
  pv3: ['Your CV is saved only in your own browser (local storage) so you do not lose your work. It is never sent to a server.', 'CV-en din lagres bare i din egen nettleser (lokal lagring) slik at du ikke mister arbeidet. Den sendes aldri til en server.'],
  pv4: ['Use "New CV" or clear your browser data to delete it at any time.', 'Bruk «Ny CV» eller slett nettleserdata for å fjerne den når som helst.'],
  free_t: ['Free. Really free.', 'Gratis. Helt gratis.'],
  free_s: ['Many CV builders let you design for free, then ask for a monthly subscription when you try to download. Not here.', 'Mange CV-verktøy lar deg lage CV gratis, men krever månedlig abonnement når du skal laste ned. Ikke her.'],
  fr1_t: ['No subscription', 'Ingen abonnement'], fr1_d: ['No monthly fees, no trial that turns into a charge, no card needed.', 'Ingen månedlige avgifter, ingen prøveperiode som blir til en regning, ikke noe kort.'],
  fr2_t: ['No paywall on download', 'Ingen betalingsmur ved nedlasting'], fr2_d: ['PDF and Word export are included – every template, every colour.', 'PDF- og Word-eksport er inkludert – alle maler, alle farger.'],
  fr3_t: ['No watermark, no account', 'Ingen vannmerke, ingen konto'], fr3_d: ['Your CV is clean and ready to send. No sign-up, no email required.', 'CV-en din er ren og klar til å sendes. Ingen registrering, ingen e-post.'],
  faq_t: ['Frequently asked questions', 'Vanlige spørsmål'],
  q1: ['Is CV Studio really free?', 'Er CV Studio virkelig gratis?'],
  a1: ['Yes. CV Studio is completely free: no subscription, no hidden fees and no paywall when you download your CV as PDF or Word.', 'Ja. CV Studio er helt gratis: ingen abonnement, ingen skjulte avgifter og ingen betalingsmur når du laster ned CV-en som PDF eller Word.'],
  q2: ['Do I need to create an account?', 'Må jeg opprette en konto?'],
  a2: ['No. Open the site and start writing. There is no sign-up and no email is required.', 'Nei. Åpne siden og begynn å skrive. Ingen registrering og ingen e-post kreves.'],
  q3: ['Is my information safe?', 'Er opplysningene mine trygge?'],
  a3: ['Yes. Everything stays in your browser. CV Studio has no server, no cookies and no tracking, so your data is never uploaded.', 'Ja. Alt blir værende i nettleseren din. CV Studio har ingen server, ingen informasjonskapsler og ingen sporing, så dataene dine lastes aldri opp.'],
  q4: ['Can I download my CV as PDF and Word?', 'Kan jeg laste ned CV-en som PDF og Word?'],
  a4: ['Yes. Export a print-ready PDF or an editable Word (.docx) file, and save a draft to edit it later. CV Studio is available in English and Norwegian.', 'Ja. Eksporter en utskriftsklar PDF eller en redigerbar Word-fil (.docx), og lagre et utkast for å redigere senere. CV Studio finnes på norsk og engelsk.'],
  end_t: ['Ready to land the job?', 'Klar for å få jobben?'], end_s: ['Your new CV is a few minutes away.', 'Den nye CV-en din er bare minutter unna.'],
};
const NAMES = { sidebar: ['Sidebar', 'Sidefelt'], light: ['Sidebar light', 'Sidefelt lys'], banner: ['Banner', 'Banner'], classic: ['Classic', 'Klassisk'] };
const KEY = 'cvstudio.v1';
let lang = 'no', accent = '#2563EB', dark = false;

try {
  const s = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (s.appLang === 'no' || s.appLang === 'en') lang = s.appLang;
  else if ((navigator.language || '').toLowerCase().startsWith('n')) lang = 'no';
  if (s.accent) accent = s.accent;
  dark = s.theme === 'dark';
} catch (e) { /* ignore */ }
document.documentElement.dataset.theme = dark ? 'dark' : 'light';

function saveLang() {   // keep app + CV language in sync with the editor
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}');
    s.appLang = lang; s.cvLang = lang;
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) { /* ignore */ }
}

function pageEl(tpl, scale) {
  const d = Object.assign({}, SAMPLE[lang], { accent, template: tpl, cvLang: lang, photo: null, photoShape: 'Circle' });
  const p = buildPages(d, tpl)[0];
  p.style.transform = `scale(${scale})`;
  return p;
}
function render() {
  const i = lang === 'no' ? 1 : 0;
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = T[el.dataset.i18n][i]; });
  document.querySelectorAll('#lang button').forEach((b) => b.classList.toggle('on', b.dataset.v === lang));
  // hero stack
  const pgs = document.querySelectorAll('#stack .pg');
  [['sidebar', pgs[0]], ['banner', pgs[1]]].forEach(([tp, box]) => {
    box.textContent = '';
    box.append(pageEl(tp, box.clientWidth / PAGE_W));
  });
  // template gallery
  const g = document.getElementById('tpls');
  g.textContent = '';
  TEMPLATES.forEach((tp) => {
    const th = document.createElement('div'); th.className = 'th';
    const card = document.createElement('a'); card.className = 'tpl'; card.href = 'app.html';
    const b = document.createElement('b'); b.textContent = NAMES[tp][i];
    card.append(th, b); g.append(card);
    th.append(pageEl(tp, th.clientWidth / PAGE_W));
  });
}
document.querySelectorAll('#lang button').forEach((b) => { b.onclick = () => { lang = b.dataset.v; saveLang(); render(); }; });
document.getElementById('yr').textContent = new Date().getFullYear();
document.addEventListener('DOMContentLoaded', render);
let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(render, 200); });

const topEl = document.getElementById('top'), burger = document.getElementById('burger');
burger.onclick = () => { const o = topEl.classList.toggle('open'); burger.setAttribute('aria-expanded', o); burger.textContent = o ? '✕' : '☰'; };
document.querySelectorAll('#topnav a').forEach((a) => a.addEventListener('click', () => { topEl.classList.remove('open'); burger.textContent = '☰'; }));
