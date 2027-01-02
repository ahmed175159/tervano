'use strict';
/* ====== Utilità ====== */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100)).replace('.', ',');
const nfc = n => Number(n || 0).toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const eur = n => '€ ' + nfc(n);
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const lc = s => String(s || '').trim().toLowerCase();
const pad = (n, l = 2) => String(n).padStart(l, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => iso(new Date());
const fmtDate = s => { try { return new Date(s + 'T00:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return s; } };
const fmtD = s => s ? s.split('-').reverse().join('/') : '';
const mapUrlPdf = a => 'https://maps.google.com/?q=' + encodeURIComponent(a).replace(/%20/g, '+');
const mapUrl = a => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a);
const telHref = p => 'tel:' + String(p).replace(/[^\d+]/g, '');
const mapLink = (a, t) => a ? `<a class="alink" data-act="link" href="${esc(mapUrl(a))}" target="_blank" rel="noopener">📍 ${esc(t || a)}</a>` : '';
const telLink = p => p ? `<a class="alink" data-act="link" href="${esc(telHref(p))}">📞 ${esc(p)}</a>` : '';
const linkText = s => esc(s).replace(/\+?\d[\d ]{7,}\d/g, m => { const n = m.replace(/\D/g, '').length; return n >= 8 && n <= 15 ? `<a class="alink" data-act="link" href="${telHref(m)}">${m}</a>` : m; });
const wTxt = n => n === 1 ? '1 operatore' : `${n} operatori`;
const hTxt = h => h === 1 ? '1 ora' : `${nf(h)} ore`;
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { } };
const BNB = 'Pulizia appartamento B&B';
const SERVICES = ['Pulizia appartamento', BNB, 'Pulizia villa', 'Pulizia ufficio / azienda', 'Pulizia post-ristrutturazione', 'Pulizia profonda', 'Pulizia negozio / ristorante', 'Pulizia scale condominiali', 'Altro'];
const AR2IT = { 'نظافة شقة': 'Pulizia appartamento', 'نظافة فيلا': 'Pulizia villa', 'نظافة مكتب / شركة': 'Pulizia ufficio / azienda', 'نظافة بعد التشطيب': 'Pulizia post-ristrutturazione', 'نظافة عميقة': 'Pulizia profonda', 'نظافة محل / مطعم': 'Pulizia negozio / ristorante', 'أخرى': 'Altro' };

function presetRange(k) {
  const t = new Date(), y = t.getFullYear(), m = t.getMonth();
  if (k === 'today') return [iso(t), iso(t)];
  if (k === 'week') { const d = new Date(t); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return [iso(d), iso(t)]; }
  if (k === 'month') return [iso(new Date(y, m, 1)), iso(new Date(y, m + 1, 0))];
  if (k === 'lastmonth') return [iso(new Date(y, m - 1, 1)), iso(new Date(y, m, 0))];
  return ['', ''];
}
const PRESETS = [['today', 'Oggi'], ['week', 'Settimana'], ['month', 'Mese'], ['lastmonth', 'Mese scorso'], ['all', 'Tutto']];

const I = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  cam: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  imgs: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  dl: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/>',
  ul: '<path d="M12 15V3m0 0L8 7m4-4l4 4M4 21h16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  img: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  jobs: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h6"/>',
  building: '<path d="M3 21h18M5 21V5l7-2 7 2v16M9 9h2M13 9h2M9 13h2M13 13h2M9 17h2M13 17h2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2"/>',
  more: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  euro: '<path d="M18 7a7 7 0 1 0 0 10M4 10h10M4 14h10"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'
};
const ic = k => `<svg class="i" viewBox="0 0 24 24">${I[k]}</svg>`;

/* ====== Impostazioni azienda ====== */
const CFG_KEY = 'cl_cfg';
const DEF_TAG = 'Servizi di pulizia';
const DEF_CFG = { name: 'Tervano Service', tagline: 'Servizi di Pulizia e Sanificazione', phone: '327 111 0645', logo: '', cloud: '', preset: '' };
const getCfg = () => {
  let c; try { c = Object.assign({}, DEF_CFG, JSON.parse(lsGet(CFG_KEY, '{}'))); } catch { c = { ...DEF_CFG }; }
  if (c.tagline === 'خدمات النظافة') c.tagline = DEF_TAG;
  return c;
};
const setCfg = c => lsSet(CFG_KEY, JSON.stringify(c));
const bizName = c => c.name || 'Impresa di pulizie';

/* ====== Database (IndexedDB v3) ====== */
const STORES = ['jobs', 'companies', 'workers', 'entries', 'payments', 'sites', 'materials', 'presets', 'apts', 'amats', 'laundries', 'lmoves', 'lpays'];
function showBoot(m) { const a = document.getElementById('app'); if (a) a.innerHTML = `<div style="padding:40px 24px;text-align:center;color:#0F4C5C;font-family:sans-serif"><b style="font-size:20px">Tervano Service</b><p style="line-height:1.6">${m}</p><button onclick="location.reload()" style="padding:12px 24px;border-radius:12px;border:0;background:#0F4C5C;color:#fff;font-size:16px">Riprova</button></div>`; }
const dbp = new Promise((res, rej) => {
  const rq = indexedDB.open('cleanlog', 6);
  rq.onupgradeneeded = () => { const db = rq.result; STORES.forEach(s => { if (!db.objectStoreNames.contains(s)) db.createObjectStore(s, { keyPath: 'id', autoIncrement: true }); }); };
  rq.onsuccess = () => { const db = rq.result; db.onversionchange = () => { db.close(); location.reload(); }; res(db); };
  rq.onblocked = () => showBoot('Chiudi le altre schede o finestre di questa app (o chiudi Chrome del tutto) e riapri: serve per aggiornare i dati.');
  rq.onerror = () => rej(rq.error);
});
async function tx(st, mode, fn) {
  const db = await dbp;
  return new Promise((res, rej) => {
    const t = db.transaction(st, mode);
    const r = fn(t.objectStore(st));
    t.oncomplete = () => res(r && r.result);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  });
}
const raw = st => tx(st, 'readonly', s => s.getAll());
const getRec = (st, id) => tx(st, 'readonly', s => s.get(id));
const putRec = (st, o) => tx(st, 'readwrite', s => s.put(o));
const delRec = (st, id) => tx(st, 'readwrite', s => s.delete(id));

/* i vecchi lavori (before/after) vengono convertiti in coppie */
function normJob(j) {
  if (!j.pairs) {
    const B = j.before || [], A = j.after || [], n = Math.max(B.length, A.length);
    j.pairs = Array.from({ length: n }, (_, i) => ({ b: B[i] || null, a: A[i] || null }));
  }
  j.service = AR2IT[j.service] || j.service;
  j.crew = j.crew || []; j.rate = j.rate || 0; j.basis = j.basis || 'worker'; j.videos = j.videos || []; j.uploads = j.uploads || {}; j.showHours = j.showHours !== false;
  j.status = j.status || 'done'; j.expenses = j.expenses || []; j.received = j.received || 0; j.due = j.due || ''; j.siteUid = j.siteUid || ''; j.time = j.time || ''; j.timeEnd = j.timeEnd || ''; j.ownerName = j.ownerName || ''; j.ownerPhone = j.ownerPhone || ''; j.floor = j.floor || ''; j.msgShot = j.msgShot || null; j.sb = j.sb || []; j.sa = j.sa || [];
  if (j.bnb) j.bnb = Object.assign(newBnb(), j.bnb);
  else j.bnb = null;
  j.apt = j.apt || null; j.conf = !!j.conf;
  return j;
}
const photoCount = j => j.pairs.reduce((a, p) => a + (p.b ? 1 : 0) + (p.a ? 1 : 0), 0) + (j.sb || []).length + (j.sa || []).length;

/* ====== Stato ====== */
const S = {
  view: 'home', tab: 'home', stack: [], jobs: [], companies: [], workers: [], entries: [], payments: [], sites: [], materials: [], presets: [], apts: [], amats: [], laundries: [], lmoves: [], lpays: [], ad: null, amd: [], ap: null, wa: null, ld: null, lmd: null, lpd: null, lid: '', lp: 'all', lf: { from: '', to: '' }, lpl: '', bpsel: '', mt: 'buy', mc: 'all', ms: '', md: null, inv: {}, ag: null, sd: null, pr: { co: '', from: '', to: '', price: false, iva: false }, rp: { m: '', c: 'all' }, site: null,
  f: { q: '', n: '', st: 'all', from: '', to: '', company: 'all' }, wp: 'all', wid: null,
  job: null, draft: null, cd: null, wd: null, ed: null, pd: null, cfgDraft: null,
  urls: [], pu: [], pdf: null, mUrls: [], bk: null
};
async function load() {
  const [jobs, companies, workers, entries, payments, sites, materials, presets, apts, amats, laundries, lmoves, lpays] = await Promise.all(STORES.map(raw));
  for (const [st, arr] of [['jobs', jobs], ['companies', companies], ['workers', workers], ['entries', entries], ['payments', payments], ['sites', sites], ['materials', materials], ['presets', presets], ['apts', apts], ['amats', amats], ['laundries', laundries], ['lmoves', lmoves], ['lpays', lpays]])
    for (const r of arr) if (!r.uid) { r.uid = uid(); await putRec(st, r); }
  jobs.map(normJob);
  { const by = {}; for (const j of jobs) (by[lc(j.client)] = by[lc(j.client)] || []).push(j);
    for (const k in by) { const g = by[k]; let mx = Math.max(0, ...g.map(j => j.no || 0));
      for (const j of g.filter(j => !j.no).sort((a, b) => (a.created || 0) - (b.created || 0) || (a.date || '').localeCompare(b.date || '') || a.id - b.id)) { j.no = ++mx; await putRec('jobs', j); } } }
  S.jobs = jobs.sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id - a.id);
  S.apts = apts.sort((a, b) => a.name.localeCompare(b.name)); S.amats = amats.sort((a, b) => a.name.localeCompare(b.name)); S.laundries = laundries.sort((a, b) => a.name.localeCompare(b.name)); S.lmoves = lmoves; S.lpays = lpays;
  S.companies = companies; S.workers = workers; S.entries = entries; S.payments = payments; S.sites = sites.sort((a, b) => a.name.localeCompare(b.name)); S.presets = presets.sort((a, b) => a.name.localeCompare(b.name)); S.materials = materials.map(m => Object.assign({ cat: 'Altro', par: 0, have: 0, unit: 'pz', price: 0, supplier: '', link: '', photo: null, services: [], bought: false, hist: [] }, m));
  const have = new Set(S.companies.map(c => lc(c.name)));
  for (const j of S.jobs) if (j.client && !have.has(lc(j.client))) {
    const c = { uid: uid(), name: j.client, rate: j.rate || 0, basis: j.basis || 'worker', note: '' };
    c.id = await putRec('companies', c); S.companies.push(c); have.add(lc(j.client));
  }
  S.companies.sort((a, b) => a.name.localeCompare(b.name));
  S.workers.sort((a, b) => a.name.localeCompare(b.name));
}
const compOf = n => S.companies.find(c => lc(c.name) === lc(n));
const workerOf = id => S.workers.find(w => w.id === id);

/* ====== Calcoli ====== */
const sumHours = js => js.reduce((a, j) => a + j.workers * j.hours, 0);
const billHours = j => j.basis === 'flat' ? 1 : j.basis === 'job' ? j.hours : j.workers * j.hours;
const revenue = j => (j.rate > 0 ? billHours(j) * j.rate : 0) + bnbExtra(j);
const isSelf = wid => { const w = S.workers.find(x => x.id === wid); return !!w && (w.self === true || /^ahmed\s+khaled$/i.test((w.name || '').trim())); };
const crewCost = j => (j.crew || []).reduce((a, c) => a + (isSelf(c.wid) ? 0 : c.hours * c.rate), 0);
const STATUS = { new: 'Nuovo', agreed: 'Concordato', progress: 'In corso', done: 'Finito', sent: 'Rapporto inviato', paid: 'Pagato' };
const isPlanned = j => j.status === 'new' || j.status === 'agreed';
const expTotal = j => (j.expenses || []).reduce((a, e) => a + (e.amount || 0), 0) + aptCost(j);
const profit = j => revenue(j) - crewCost(j) - expTotal(j);
const outstanding = j => isPlanned(j) || j.status === 'paid' ? 0 : Math.max(0, revenue(j) - (j.received || 0));
const isOverdue = j => outstanding(j) > 0 && j.due && j.due < todayStr();
const real = js => js.filter(j => !isPlanned(j));
const collected = j => isPlanned(j) ? 0 : j.status === 'paid' ? revenue(j) : Math.min(j.received || 0, revenue(j));
const DAYS = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'], DAYS_L = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const siteOf = u => u && S.sites.find(x => x.uid === u);
const addDays = (str, n) => { const d = new Date(str + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const weekStart = str => { const d = new Date(str + 'T00:00:00'); return addDays(str, -((d.getDay() + 6) % 7)); };
const stTag = j => j.status === 'done' && !(outstanding(j) > 0) ? '' : `<span class="tag st-${j.status}${isOverdue(j) ? ' late' : ''}">${isOverdue(j) ? 'Scaduto' : STATUS[j.status]}</span>`;
function wStats(wid, from, to) {
  const ok = d => (!from || d >= from) && (!to || d <= to);
  const es = S.entries.filter(e => e.wid === wid && ok(e.date)), ps = S.payments.filter(p => p.wid === wid && ok(p.date));
  return { es, ps, hours: es.reduce((a, e) => a + (e.fix ? 0 : e.hours), 0), earned: es.reduce((a, e) => a + e.hours * e.rate, 0), paid: ps.reduce((a, p) => a + p.amount, 0) };
}
const wBalance = wid => { const s = wStats(wid, '', ''); return s.earned - s.paid; };

/* ====== Immagini ====== */
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
async function resizeBlob(blob, max, q, type = 'image/jpeg') {
  const u = URL.createObjectURL(blob);
  try {
    const img = await loadImg(u);
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    const x = c.getContext('2d');
    if (type === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
    x.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, type, q));
  } finally { URL.revokeObjectURL(u); }
}
const blobToDataURL = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
async function makeThumb(blob) { return blobToDataURL(await resizeBlob(blob, 220, 0.65)); }
const track = b => { const u = URL.createObjectURL(b); S.urls.push(u); return u; };
const puUrl = b => { const u = URL.createObjectURL(b); S.pu.push(u); return u; };

/* ====== Navigazione ====== */
const MAIN = ['home', 'jobs', 'agenda', 'more'];
function go(view, extra = {}, mode = 'push') {
  if (mode === 'push') { S.stack.push(S.view); history.pushState({ v: view }, ''); }
  else if (mode === 'replace') history.replaceState({ v: view }, '');
  else if (mode === 'root') S.stack = [];
  Object.assign(S, extra, { view });
  if (MAIN.includes(view)) S.tab = view;
  render(); window.scrollTo(0, 0);
}
const goBack = () => { if (S.stack.length) history.back(); else go('home', {}, 'root'); };
window.addEventListener('popstate', async () => {
  if ($('#modal').innerHTML) { closeModal(); return; }
  if ($('.psheet')) { $('.psheet').remove(); history.pushState({ v: S.view }, ''); return; }
  if ($('.lb')) { $('.lb').remove(); history.pushState({ v: S.view }, ''); return; }
  await load();
  go(S.stack.pop() || 'home', {}, 'none');
});
function toast(m) { document.querySelectorAll('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 3000); }

const VIEWS = {};
function render() {
  S.urls.forEach(u => URL.revokeObjectURL(u)); S.urls = [];
  S.pu.forEach(u => URL.revokeObjectURL(u)); S.pu = [];
  $('#app').innerHTML = VIEWS[S.view]();
}
const navHtml = () => { const b = (v, i, l) => `<button class="${S.tab === v ? 'on' : ''}" data-act="tab" data-v="${v}">${ic(i)}<span>${l}</span></button>`;
  return `<nav class="nav">${b('home', 'home', 'Oggi')}${b('jobs', 'jobs', 'Lavori')}<button class="plus" data-act="plus" aria-label="Nuovo">${ic('plus')}</button>${b('agenda', 'cal', 'Agenda')}${b('more', 'more', 'Altro')}</nav>`; };
const topbar = (title, o = {}) => `<div class="top">${o.noback ? '' : `<button class="icon-btn" data-act="back" aria-label="Indietro">${ic('back')}</button>`}<h1>${esc(title)}</h1>${o.action || ''}</div>`;

/* ====== HOME: lavori + filtri ====== */
function filtered() {
  const f = S.f, q = lc(f.q);
  return S.jobs.filter(j => {
    if (f.company !== 'all' && j.client !== f.company) return false;
    if (f.from && j.date < f.from) return false;
    if (f.to && j.date > f.to) return false;
    if (f.st === 'planned' && !isPlanned(j)) return false;
    if (f.st === 'due' && !(outstanding(j) > 0)) return false;
    if (f.st === 'paid' && j.status !== 'paid') return false;
    if (f.n && String(j.no || '') !== String(parseInt(f.n, 10) || f.n.trim())) return false;
    if (q && !(lc(j.location).includes(q) || lc(j.client).includes(q) || lc(j.service).includes(q))) return false;
    return true;
  });
}
const isFiltered = () => !!(S.f.q || S.f.n || S.f.st !== 'all' || S.f.from || S.f.to || S.f.company !== 'all');
const presetOn = k => { const [a, b] = presetRange(k); return S.f.from === a && S.f.to === b; };
const presetsHtml = () => PRESETS.map(([k, l]) => `<button class="chip ${presetOn(k) ? 'on' : ''}" data-act="preset" data-k="${k}">${l}</button>`).join('');
function companyChips() {
  const cnt = {}; S.jobs.forEach(j => cnt[j.client] = (cnt[j.client] || 0) + 1);
  const names = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
  return `<button class="chip ${S.f.company === 'all' ? 'on' : ''}" data-act="cfilter" data-v="all">Tutte le aziende</button>` +
    names.map(n => `<button class="chip ${S.f.company === n ? 'on' : ''}" data-act="cfilter" data-v="${esc(n)}">${esc(n)}<em>${cnt[n]}</em></button>`).join('');
}
const relDay = d => { const t = todayStr(), x = new Date(d + 'T00:00:00'); return d === t ? 'Oggi' : d === addDays(t, 1) ? 'Domani' : d === addDays(t, -1) ? 'Ieri' : `${DAYS_L[x.getDay()]} ${x.getDate()} ${MESI[x.getMonth()].toLowerCase()}${d.slice(0, 4) !== t.slice(0, 4) ? ' ' + d.slice(0, 4) : ''}`; };
const jobRow = (j, sub) => { const r = revenue(j), title = j.apt ? j.apt.name : sub ? (j.location || j.service) : j.client, info = [j.time, j.apt ? j.client : '', sub && !j.apt ? j.service : j.location || j.service].filter(Boolean).join(' • ');
  return `<div class="jr s-${isOverdue(j) ? 'late' : j.status}${sub ? ' sub' : ''}" data-act="open" data-id="${j.id}"><div class="jm"><b>${esc(title)}</b><small>${esc(info)}</small></div><div class="ja">${r > 0 ? `<b>${eur(r)}</b>` : ''}${stTag(j) || '<span class="tag">Finito</span>'}</div></div>`; };
function dayCard(ds, js) {
  const by = {}; js.forEach(j => { const k = j.service === BNB ? 'b|' + j.client : 'j|' + j.id; (by[k] = by[k] || []).push(j); });
  const rows = Object.entries(by).map(([k, g]) => { if (g.length < 2) return g.map(j => jobRow(j)).join('');
    const key = ds + k, open = (S.open || {})[key], tot = g.reduce((a, j) => a + revenue(j), 0), nd = g.filter(j => !isPlanned(j) && j.status !== 'progress').length;
    return `<div class="jr grp" data-act="grp" data-k="${esc(key)}"><div class="jm"><b>${esc(g[0].client)}</b><small>${g.length} appartamenti${nd ? ' • ' + nd + ' finiti' : ''}</small></div><div class="ja">${tot > 0 ? `<b>${eur(tot)}</b>` : ''}<span class="more">${open ? 'Chiudi ▴' : 'Apri ▾'}</span></div></div>${open ? g.map(j => jobRow(j, true)).join('') : ''}`; }).join('');
  return `<div class="day"><div class="dayh"><b>${relDay(ds)}</b><span>${js.length} ${js.length === 1 ? 'lavoro' : 'lavori'}</span></div><div class="daycard">${rows}</div></div>`;
}
const JTABS = { next: ['Da fare', j => isPlanned(j) || j.status === 'progress'], done: ['Finiti', j => !isPlanned(j) && j.status !== 'progress'], due: ['Da incassare', j => outstanding(j) > 0], all: ['Tutti', () => true] };
function homeResults() {
  const searching = isFiltered(), tab = JTABS[S.jt] ? S.jt : 'next', list = filtered().filter(searching ? () => true : JTABS[tab][1]);
  const asc = tab === 'next' && !searching;
  list.sort((a, b) => (asc ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)) || (a.time || '99').localeCompare(b.time || '99'));
  if (!S.jobs.length) return `<div class="empty"><b>Nessun lavoro registrato</b>Tocca il pulsante + per registrare il primo</div>`;
  if (!list.length) return searching ? `<div class="empty"><b>Nessun lavoro trovato</b><br><button class="chip on" data-act="resetf">Azzera ricerca</button></div>` : `<div class="empty"><b>${tab === 'next' ? 'Niente da fare' : tab === 'due' ? 'Tutto incassato ✓' : 'Ancora niente qui'}</b></div>`;
  const lim = S.jlim || 40, days = []; let n = 0;
  for (const j of list) { let d = days[days.length - 1]; if (!d || d[0] !== j.date) { if (n >= lim) break; days.push(d = [j.date, []]); } d[1].push(j); n++; }
  const rl = real(list), sum = searching ? `<div class="jsum">${list.length} ${list.length === 1 ? 'lavoro' : 'lavori'}${rl.length ? ' • ' + eur(rl.reduce((a, j) => a + revenue(j), 0)) : ''}</div>` : tab === 'due' ? `<div class="jsum">Da incassare: <b>${eur(list.reduce((a, j) => a + outstanding(j), 0))}</b></div>` : '';
  return sum + days.map(([d, js]) => dayCard(d, js)).join('') + (n < list.length ? `<button class="btn sec" data-act="jmore">Mostra altri (${list.length - n})</button>` : '');
}
VIEWS.jobs = () => {
  const adv = S.fOpen || S.f.n || S.f.from || S.f.to || S.f.company !== 'all', tab = JTABS[S.jt] ? S.jt : 'next';
  return topbar('Lavori', { noback: true }) + `<div class="wrap jobs">
    <div class="srow"><div class="search">${ic('search')}<input id="fq" data-fq type="search" placeholder="Cerca luogo o azienda..." value="${esc(S.f.q)}"></div><button class="fbtn ${adv ? 'on' : ''}" data-act="ftoggle">Filtri ${S.fOpen ? '▴' : '▾'}</button></div>
    ${adv ? `<div class="card fadv"><div class="chips tight" id="presets">${presetsHtml()}</div><div class="two"><div><label class="f">Dal</label><input class="in" type="date" data-fd="from" value="${esc(S.f.from)}"></div><div><label class="f">Al</label><input class="in" type="date" data-fd="to" value="${esc(S.f.to)}"></div></div><label class="f">N. fattura</label><input class="in" type="search" inputmode="numeric" data-fn value="${esc(S.f.n)}"><div class="chips tight" id="cchips">${companyChips()}</div><button class="chip" data-act="resetf">Azzera filtri</button></div>` : ''}
    <div class="seg">${Object.entries(JTABS).map(([k, [l]]) => `<button class="${k === tab ? 'on' : ''}" data-act="jtab" data-v="${k}">${l}</button>`).join('')}</div>
    <div id="hres">${homeResults()}</div></div>` + navHtml();
};
const weekCount = () => { const a = weekStart(todayStr()), b = addDays(a, 6), n = S.jobs.filter(j => j.date >= a && j.date <= b).length; return n ? n + (n === 1 ? ' lavoro in settimana' : ' lavori in settimana') : 'Nessun impegno'; };
const redrawHome = () => { const r = $('#hres'); if (r) r.innerHTML = homeResults(); const p = $('#presets'); if (p) p.innerHTML = presetsHtml(); const c = $('#cchips'); if (c) c.innerHTML = companyChips(); };
const lastBackup = () => +lsGet('cl_lastbackup', 0) || 0;
const matBanner = () => { if (!S.materials.length) return ''; const n = S.materials.filter(m => matNeed(m) > 0).length, d = matDays();
  if (n) return `<div class="warn">${ic('jobs')}<div><b>${n} ${n === 1 ? 'articolo' : 'articoli'} da comprare</b><span>${d === null ? 'Nessun inventario ancora' : 'Ultimo inventario: ' + d + ' g fa'}</span></div><button class="btn gold sm" data-act="gomat">Apri</button></div>`;
  if (d === null || d >= 7) return `<div class="warn">${ic('jobs')}<div><b>Inventario settimanale</b><span>${d === null ? 'Non hai ancora fatto l’inventario' : 'Ultimo: ' + d + ' giorni fa'}</span></div><button class="btn gold sm" data-act="goinv">Fai ora</button></div>`;
  return ''; };
const backupDue = () => (S.jobs.length || S.workers.length) && Date.now() - lastBackup() > 7 * 864e5;

VIEWS.home = () => {
  const cfg = getCfg(), t = todayStr(), t2 = addDays(t, 1), d = new Date(t + 'T00:00:00'), by = a => (a.time || '99');
  const day = ds => S.jobs.filter(j => j.date === ds).sort((a, b) => by(a).localeCompare(by(b))), td = day(t), tm = day(t2), nw = [...td, ...tm].filter(j => !(j.crew || []).length).length;
  const row = j => { const ws = (j.crew || []).map(c => (workerOf(c.wid) || {}).name).filter(Boolean).join(', ');
    return `<div class="jr s-${j.status}" data-act="open" data-id="${j.id}"><div class="jt">${j.time ? esc(j.time) : '—'}</div><div class="jm"><b>${esc(j.apt ? j.apt.name : j.client)}</b><small>${esc(j.location || j.service)}</small><small class="${ws ? '' : 'nowk'}">${ws ? esc(ws) + (j.conf ? ' • ✓ confermato' : '') : '⚠ Senza operatore'}</small></div>${ic('chev')}</div>`; };
  const sect = (title, js) => js.length ? `<div class="day"><div class="dayh"><b>${title}</b><span>${js.length} ${js.length === 1 ? 'lavoro' : 'lavori'}</span></div><div class="daycard">${js.map(row).join('')}</div></div>` : '';
  const next = S.jobs.filter(j => j.date > t2 && isPlanned(j)).sort((a, b) => a.date.localeCompare(b.date))[0], late = S.jobs.filter(isOverdue).length;
  const alerts = [nw ? warnBox('users', `${nw} ${nw === 1 ? 'lavoro senza operatore' : 'lavori senza operatore'}`, 'Oggi e domani', 'goagenda', 'Apri') : '', late ? warnBox('euro', `${late} ${late === 1 ? 'pagamento scaduto' : 'pagamenti scaduti'}`, 'Da incassare', 'goincassi', 'Apri') : '', kitBanner(), amatBanner(), matBanner(),
    backupDue() ? warnBox('shield', 'Fai un backup', lastBackup() ? 'Ultimo: ' + fmtD(iso(new Date(lastBackup()))) : 'Non ancora fatto', 'backup', 'Backup') : ''].join('');
  const tile = (act, i, l) => `<button data-act="${act}">${ic(i)}<span>${l}</span></button>`;
  return `<div class="hero vip"><div class="hero-row"><div class="brand">${esc(bizName(cfg))}<small>${DAYS_L[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()].toLowerCase()}</small></div><button class="icon-btn" data-act="settings" aria-label="Impostazioni">${ic('gear')}</button></div></div>
  <div class="stats"><div class="stat"><b>${td.length}</b><span>Oggi</span></div><div class="stat"><b>${tm.length}</b><span>Domani</span></div><div class="stat"><b>${S.jobs.filter(j => j.date >= weekStart(t) && j.date <= addDays(weekStart(t), 6)).length}</b><span>Settimana</span></div></div>
  <div class="wrap">
    <div class="tiles">${tile('aptpickday', 'cal', 'Pianifica')}${tile('goapts', 'building', 'Appartamenti')}${tile('gowagday', 'send', 'Programma')}${tile('golaundry', 'jobs', 'Lavanderia')}</div>
    ${sect('Oggi', td)}${sect('Domani', tm)}
    ${td.length || tm.length ? '' : `<div class="empty"><b>Nessun lavoro oggi e domani</b>${next ? 'Prossimo: ' + relDay(next.date) + ' • ' + esc(next.apt ? next.apt.name : next.client) : 'Tocca + per aggiungerne uno'}</div>`}
    ${alerts ? `<div class="dayh"><b>Da controllare</b></div><div class="alerts">${alerts}</div>` : ''}
  </div>` + navHtml();
};

/* ====== AZIENDE ====== */
VIEWS.companies = () => {
  const cards = S.companies.map(c => {
    const js = real(S.jobs.filter(j => j.client === c.name)), rev = js.reduce((a, j) => a + revenue(j), 0);
    return `<div class="card click" data-act="company" data-id="${c.id}">
      <div class="rowb">${c.logo ? `<img class="clogo" src="${c.logo}" alt="">` : ''}<b class="nm" style="flex:1">${esc(c.name)}</b><span class="pill ${c.rate > 0 ? 'gold' : ''}">${c.rate > 0 ? eur(c.rate) + '/ora' : 'Tariffa non impostata'}</span></div>
      <div class="meta">${js.length} ${js.length === 1 ? 'lavoro' : 'lavori'} • ${nf(sumHours(js))} ore di lavoro${rev > 0 ? ' • incasso ' + eur(rev) : ''}</div></div>`;
  }).join('');
  return topbar('Aziende', { noback: !S.stack.length, action: `<button class="icon-btn" data-act="newcompany" aria-label="Nuova azienda">${ic('plus')}</button>` }) +
    `<div class="wrap"><div class="hint">Per ogni azienda puoi impostare la tua <b>tariffa oraria</b>: serve solo a te per calcolare gli incassi e <b>non appare mai nel PDF</b>.</div>
    ${cards || '<div class="empty"><b>Nessuna azienda</b>Le aziende si creano da sole quando registri un lavoro, oppure con il pulsante +</div>'}</div>` + navHtml();
};
const ROLES = ['Segreteria', 'Titolare', 'Responsabile', 'Amministrazione', 'Capo cantiere'];
const clogoHtml = c => c.logo ? `<div class="msgp" style="width:64px;max-width:64px;position:relative"><img src="${c.logo}" alt=""></div><button type="button" class="chip" style="margin-top:6px" data-act="rmclogo">Rimuovi</button>` : `<label class="logo-prev fl" style="cursor:pointer">Logo<input type="file" accept="image/*" data-clogo></label>`;
const ctsHtml = c => (c.contacts || []).map((x, i) => `<div class="crew"><div class="crow"><input class="in" data-ct="${i}:name" value="${esc(x.name)}" placeholder="Nome"><button type="button" class="xbtn" data-act="rmcontact" data-i="${i}" aria-label="Rimuovi">✕</button></div>
  <div class="two"><div><label class="f">Ruolo</label><input class="in" list="roles" data-ct="${i}:role" value="${esc(x.role)}" placeholder="Es: Segreteria"></div><div><label class="f">Telefono</label><input class="in" inputmode="tel" data-ct="${i}:phone" value="${esc(x.phone)}" placeholder="+39 ..."></div></div>${x.phone ? `<div class="meta">${telLink(x.phone)}</div>` : ''}</div>`).join('') + `<datalist id="roles">${ROLES.map(r => `<option value="${r}">`).join('')}</datalist>` + ((c.contacts || []).length ? '' : '<div class="hint" style="margin:0 0 10px">Nessun contatto. Aggiungi la segreteria, il titolare o il referente con il loro numero.</div>');
const BASIS = { worker: 'Per operatore (operatori × ore)', job: 'A ore (solo le ore del lavoro)', flat: 'A corpo (prezzo fisso per lavoro)' };
VIEWS.company = () => {
  const c = S.cd; c.contacts = c.contacts || [];
  const js = c.id ? S.jobs.filter(j => j.client === c.oldName) : [];
  return topbar(c.id ? 'Azienda' : 'Nuova azienda') + `<div class="wrap">
    <div class="card"><h2>Dati azienda</h2>
      <div class="rowb" style="justify-content:flex-start;gap:14px;margin-bottom:6px"><div id="clogo">${clogoHtml(c)}</div><div class="meta" style="margin:0">Logo dell’azienda (solo per te, non appare nel PDF)</div></div>
      <label class="f">Nome azienda</label><input class="in" data-o="cd" data-k="name" value="${esc(c.name)}" placeholder="Nome dell’azienda">
      <label class="f">Tariffa oraria (€/ora) o prezzo fisso a corpo (€) — privata, non appare nel PDF</label>
      <input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-o="cd" data-k="rate" data-t="n" value="${c.rate || ''}" placeholder="Es: 14,50">
      <label class="f">Come si calcola l’incasso</label>
      <select class="in" data-o="cd" data-k="basis">${Object.entries(BASIS).map(([k, l]) => `<option value="${k}" ${c.basis === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label class="f">Note (facoltativo)</label><textarea class="in" data-o="cd" data-k="note" placeholder="Note libere">${esc(c.note)}</textarea>
    </div>
    ${c.id ? `<button type="button" class="btn sec" data-act="prepco" data-c="${esc(c.oldName || c.name)}" style="margin-bottom:12px">${ic('send')} Estratto del mese scorso (PDF)</button>` : ''}
    <div class="card priv"><h2>Listino appartamenti <small>privato • per questa azienda</small></h2>
      <div class="meta">Prezzo base per tipo di appartamento (€) e prezzo di ogni letto in più.</div>
      <div class="two">${[['mono','Monolocale'],['bi','Bilocale'],['tri','Trilocale'],['quad','Quadrilocale'],['bed','Letto extra']].map(([k,l])=>`<div><label class="f">${l}</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-cap="${k}" value="${((c.aprice||{})[k])||''}"></div>`).join('')}</div></div>
    <div class="card"><h2>Contatti <small>segreteria, titolare, referenti</small></h2>
      <div id="cts">${ctsHtml(c)}</div>
      <button type="button" class="btn sec addpair" data-act="addcontact">${ic('plus')} Aggiungi contatto</button>
    </div>
    <div class="card"><h2>Indirizzi <small>facoltativi</small></h2>
      <label class="f">Indirizzo dell’ufficio</label><input class="in" data-o="cd" data-k="office" value="${esc(c.office)}" placeholder="Via, numero, città">${c.office ? `<div class="meta">${mapLink(c.office, 'Apri in Google Maps')}</div>` : ''}
      <label class="f">Indirizzo del magazzino</label><input class="in" data-o="cd" data-k="warehouse" value="${esc(c.warehouse)}" placeholder="Via, numero, città">${c.warehouse ? `<div class="meta">${mapLink(c.warehouse, 'Apri in Google Maps')}</div>` : ''}
    </div>
    <div class="card"><h2>Dati fiscali <small>facoltativi</small></h2>
      <div class="two"><div><label class="f">Partita IVA</label><input class="in" inputmode="numeric" data-o="cd" data-k="piva" value="${esc(c.piva)}" placeholder="IT..."></div>
      <div><label class="f">Codice fiscale</label><input class="in" data-o="cd" data-k="cf" value="${esc(c.cf)}"></div></div>
      <div class="two"><div><label class="f">PEC / Email</label><input class="in" type="email" data-o="cd" data-k="pec" value="${esc(c.pec)}" autocapitalize="off"></div>
      <div><label class="f">Codice SDI</label><input class="in" data-o="cd" data-k="sdi" value="${esc(c.sdi)}" autocapitalize="characters"></div></div>
    </div>
    ${c.id ? `<div class="card"><div class="kv"><div><small>Lavori</small><b>${js.length}</b></div><div><small>Ore di lavoro</small><b>${nf(sumHours(js))}</b></div>
      <div class="full dark"><small>Incasso totale</small><b>${eur(js.reduce((a, j) => a + revenue(j), 0))}</b></div></div></div>
    ${(() => { const all = real(js), fat = all.reduce((a, j) => a + revenue(j), 0), inc = all.reduce((a, j) => a + collected(j), 0), os = js.filter(j => outstanding(j) > 0).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
      return fat > 0 ? `<div class="card priv"><h2>Fatture e incassi <small>privato</small></h2><div class="minis q"><div><small>Fatturato</small><b>${eur(fat)}</b></div><div><small>Incassato</small><b>${eur(inc)}</b></div><div class="${os.length ? 'bad' : 'good'}" style="grid-column:1/-1"><small>Da incassare</small><b>${eur(fat - inc)}</b></div></div>${os.map(outRow).join('')}</div>` : ''; })()}
    <button class="btn sec" data-act="compreport" style="margin-bottom:10px">${ic('send')} Rapporto del periodo (PDF)</button>
    <button class="btn sec" data-act="compjobs">${ic('jobs')} Vedi i lavori di questa azienda</button>
    <div class="row"><button class="btn dg" data-act="delcomp">${ic('trash')} Elimina azienda</button></div>` : ''}
  </div><div class="bbar"><button class="btn" data-act="savecomp">Salva</button></div>`;
};

/* ====== OPERATORI ====== */
VIEWS.workers = () => {
  const [mf, mt] = presetRange('month');
  let due = 0, mh = 0;
  const cards = S.workers.map(w => {
    const me = isSelf(w.id), all = wStats(w.id, '', ''), bal = me ? 0 : all.earned - all.paid; if (bal > 0) due += bal; mh += wStats(w.id, mf, mt).hours;
    return `<div class="card click" data-act="worker" data-id="${w.id}">
      <div class="rowb"><b class="nm">${esc(w.name)}</b><span class="pill ${me ? 'blue' : bal > 0.005 ? 'gold' : bal < -0.005 ? 'blue' : 'ok'}">${me ? 'Titolare (tu)' : bal > 0.005 ? 'Da pagare ' + eur(bal) : bal < -0.005 ? 'Anticipo ' + eur(-bal) : 'Saldato'}</span></div>
      <div class="meta">${nf(all.hours)} ore totali${w.rate > 0 ? ' • ' + eur(w.rate) + '/ora' : ''}${w.phone ? ' • ' + esc(w.phone) : ''}</div></div>`;
  }).join('');
  return topbar('Operatori', { noback: !S.stack.length, action: `<button class="icon-btn" data-act="newworker" aria-label="Nuovo operatore">${ic('plus')}</button>` }) +
    `<div class="wrap">
    ${S.workers.length ? `<div class="stats2"><div class="stat"><b>${eur(due)}</b><span>Totale da pagare</span></div><div class="stat"><b>${nf(mh)}</b><span>Ore operatori (mese)</span></div></div>` : ''}
    ${cards || '<div class="empty"><b>Nessun operatore</b>Aggiungi chi lavora con te con il pulsante +</div>'}</div>` + navHtml();
};
VIEWS.worker = () => {
  const w = workerOf(S.wid); if (!w) return topbar('Operatore') + '<div class="wrap"><div class="empty">Operatore non trovato</div></div>';
  const [from, to] = presetRange(S.wp), st = wStats(w.id, from, to), bal = wBalance(w.id);
  const es = st.es.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id), ps = st.ps.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const per = [['all', 'Tutto'], ['month', 'Questo mese'], ['lastmonth', 'Mese scorso']];
  return topbar(w.name, { action: `<button class="icon-btn" data-act="editworker" aria-label="Modifica">${ic('edit')}</button>` }) + `<div class="wrap">
    <div class="balance ${bal > 0.005 ? 'due' : ''}"><small>${bal < -0.005 ? 'Anticipo già dato' : 'Saldo da pagare'}</small><b>${eur(Math.abs(bal))}</b><span>${bal > 0.005 ? 'Maturato meno pagamenti, su tutto il periodo' : bal < -0.005 ? 'Hai pagato più di quanto maturato' : 'Tutto saldato'}</span></div>
    <div class="chips tight">${per.map(([k, l]) => `<button class="chip ${S.wp === k ? 'on' : ''}" data-act="wperiod" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="stats2 three"><div class="stat"><b>${nf(st.hours)}</b><span>Ore</span></div><div class="stat"><b>${eur(st.earned)}</b><span>Maturato</span></div><div class="stat"><b>${eur(st.paid)}</b><span>Pagato</span></div></div>
    ${w.phone ? `<div class="meta" style="margin:0 0 10px">${telLink(w.phone)}</div>` : ''}
    <button class="btn sec" data-act="wsummary">${ic('send')} Invia riepilogo PDF (WhatsApp)</button>
    <button class="btn sec" data-act="wagw" style="margin-top:8px">${ic('cal')} Agenda lavori (PDF con indirizzi e codici)</button>
    ${(() => { const pl = S.jobs.filter(j => isPlanned(j) && (j.crew || []).some(c => c.wid === w.id) && j.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date)); return pl.length ? '<h3 class="sec">Lavori programmati</h3>' + pl.map(j => { const c = j.crew.find(c => c.wid === w.id); return `<div class="li"><div><b>${esc(fmtD(j.date))}${j.time ? ' ' + esc(j.time) : ''} • ${esc(j.apt ? j.apt.name : j.service)}</b><small>${esc(j.location || '')}</small></div><div class="amt"><b>${eur(c.fix ? c.rate : c.hours * c.rate)}</b><small>concordato</small></div></div>`; }).join('') : ''; })()}
    <h3 class="sec">Ore lavorate</h3>
    ${es.length ? es.map(e => `<div class="li" data-act="editentry" data-id="${e.id}"><div><b>${esc(fmtD(e.date))}${e.client ? ' • ' + esc(e.client) : ''}</b><small>${esc(e.place || '—')}${e.jobId ? ' • da lavoro' : ''}</small></div><div class="amt"><b>${eur(e.hours * e.rate)}</b><small>${e.fix ? 'a corpo' : nf(e.hours) + ' h × ' + eur(e.rate)}</small></div></div>`).join('') : '<div class="none">Nessuna ora registrata in questo periodo</div>'}
    <h3 class="sec">Pagamenti</h3>
    ${ps.length ? ps.map(p => `<div class="li" data-act="editpay" data-id="${p.id}"><div><b>${esc(fmtD(p.date))}</b><small>${esc(p.note || 'Pagamento')}${p.file ? ' 📎' : ''}</small></div><div class="amt"><b class="paid">− ${eur(p.amount)}</b></div></div>`).join('') : '<div class="none">Nessun pagamento in questo periodo</div>'}
  </div><div class="bbar duo"><button class="btn" data-act="newentry">${ic('plus')} Ore</button><button class="btn gold" data-act="newpay">${ic('euro')} Pagamento</button></div>`;
};
VIEWS.wform = () => {
  const w = S.wd;
  return topbar(w.id ? 'Modifica operatore' : 'Nuovo operatore') + `<div class="wrap"><div class="card"><h2>Dati operatore</h2>
    <label class="f">Nome e cognome</label><input class="in" data-o="wd" data-k="name" value="${esc(w.name)}" placeholder="Nome dell’operatore">
    <label class="f">Paga oraria predefinita (€/ora)</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-o="wd" data-k="rate" data-t="n" value="${w.rate || ''}" placeholder="Es: 9">
    <label class="f">Telefono (facoltativo)</label><input class="in" inputmode="tel" data-o="wd" data-k="phone" value="${esc(w.phone)}" placeholder="+39 ...">
    <label class="f">Note (facoltativo)</label><textarea class="in" data-o="wd" data-k="note">${esc(w.note)}</textarea>
    <div class="rowb" style="margin-top:14px"><div><b class="nm">Sono io (titolare)</b><div class="meta">Le mie ore vengono contate, ma il mio compenso non viene sottratto dal netto</div></div><button type="button" class="switch ${w.self || /^ahmed\s+khaled$/i.test((w.name || '').trim()) ? 'on' : ''}" data-act="toggleself" aria-label="Sono io"></button></div></div>
    ${w.id ? `<div class="row"><button class="btn dg" data-act="delworker">${ic('trash')} Elimina operatore</button></div>` : ''}</div>
    <div class="bbar"><button class="btn" data-act="saveworker">Salva</button></div>`;
};
const entryTotal = () => `Totale: <b>${eur(S.ed.hours * S.ed.rate)}</b>`;
VIEWS.eform = () => {
  const e = S.ed, w = workerOf(e.wid);
  return topbar(e.id ? 'Modifica ore' : 'Registra ore') + `<div class="wrap"><div class="card"><h2>${esc(w ? w.name : '')}</h2>
    <div class="two"><div><label class="f">Data</label><input class="in" type="date" data-o="ed" data-k="date" value="${esc(e.date)}"></div>
    <div><label class="f">Ore lavorate</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-o="ed" data-k="hours" data-t="n" data-sum="ed" value="${e.hours || ''}"></div></div>
    <label class="f">Paga oraria (€/ora)</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-o="ed" data-k="rate" data-t="n" data-sum="ed" value="${e.rate || ''}">
    <label class="f">Azienda</label><input class="in" list="cl2" data-o="ed" data-k="client" value="${esc(e.client)}" placeholder="Per quale azienda"><datalist id="cl2">${S.companies.map(c => `<option value="${esc(c.name)}">`).join('')}</datalist>
    <label class="f">Luogo</label><input class="in" data-o="ed" data-k="place" value="${esc(e.place)}" placeholder="Dove ha lavorato">
    <label class="f">Note (facoltativo)</label><input class="in" data-o="ed" data-k="note" value="${esc(e.note)}">
    <div class="total" id="e-total">${entryTotal()}</div></div>
    ${e.id ? `<div class="row"><button class="btn dg" data-act="delentry">${ic('trash')} Elimina</button></div>` : ''}</div>
    <div class="bbar"><button class="btn" data-act="saveentry">Salva</button></div>`;
};
VIEWS.pform = () => {
  const p = S.pd, w = workerOf(p.wid), bal = wBalance(p.wid) + (p.id ? p.amount0 || 0 : 0);
  return topbar(p.id ? 'Modifica pagamento' : 'Nuovo pagamento') + `<div class="wrap"><div class="card"><h2>${esc(w ? w.name : '')}</h2>
    <div class="hint">Saldo da pagare${p.id ? ' (prima di questo pagamento)' : ''}: <b>${eur(bal)}</b></div>
    <div class="two"><div><label class="f">Data</label><input class="in" type="date" data-o="pd" data-k="date" value="${esc(p.date)}"></div>
    <div><label class="f">Importo (€)</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-o="pd" data-k="amount" data-t="n" id="p-amount" value="${p.amount || ''}"></div></div>
    ${bal > 0 ? `<button type="button" class="chip on" data-act="payall" data-v="${bal.toFixed(2)}">Salda tutto (${eur(bal)})</button>` : ''}
    <label class="f">Nota (facoltativo)</label><input class="in" data-o="pd" data-k="note" value="${esc(p.note)}" placeholder="Es: acconto, saldo di novembre">
    <label class="f">Ricevuta del bonifico (PDF o foto) — facoltativo</label>
    ${p.file ? `<div class="vid"><div style="flex:1;min-width:0"><b class="nm" style="font-size:14px">📎 ${esc(p.fname || 'Ricevuta')}</b><div class="meta" style="margin:0">${mb(p.file.size || 0)} • allegata ✓</div></div><button type="button" class="chip on" data-act="openreceipt">Apri</button><button class="xbtn" data-act="rmreceipt" aria-label="Rimuovi">✕</button></div>` : `<label class="btn sec" style="margin:0">${ic('plus')} Carica ricevuta<input type="file" accept="application/pdf,image/*" data-receipt hidden></label>`}
    </div>${p.id ? `<div class="row"><button class="btn dg" data-act="delpay">${ic('trash')} Elimina</button></div>` : ''}</div>
    <div class="bbar duo"><button class="btn sec" data-act="savepay">Salva</button><button class="btn gold" data-act="savepaysend">${ic('send')} Salva e invia PDF</button></div>`;
};

/* ====== LAVORO: modulo ====== */
function recentClients() { const seen = []; S.jobs.forEach(j => { if (!seen.includes(j.client)) seen.push(j.client); }); return seen.slice(0, 6); }
const KN = { b: 'PRIMA', a: 'DOPO' };
function slotHtml(k, i) {
  const P = S.draft.pairs, ph = P[i][k], n = P.length;
  if (!ph) return `<label class="slot empty"><span>${ic('cam')}Aggiungi<br>foto ${KN[k]}</span><input type="file" accept="image/*" data-slot="${k}:${i}"></label>`;
  return `<div class="slot"><img src="${puUrl(ph)}" alt=""><span class="badge ${k === 'a' ? 'a' : ''}">${KN[k]}</span>
    <div class="ctl">
      <button data-act="mv" data-k="${k}" data-i="${i}" data-d="-1" aria-label="Su" ${i === 0 ? 'disabled' : ''}>▲</button>
      <button data-act="mv" data-k="${k}" data-i="${i}" data-d="1" aria-label="Giù" ${i === n - 1 ? 'disabled' : ''}>▼</button>
      <button class="d" data-act="rmslot" data-k="${k}" data-i="${i}" aria-label="Rimuovi">✕</button>
    </div></div>`;
}
function pairsHtml() {
  S.pu.forEach(u => URL.revokeObjectURL(u)); S.pu = [];
  return S.draft.pairs.map((p, i) => `<div class="pair"><div class="pair-h"><span>Coppia ${i + 1}</span><button data-act="rmpair" data-i="${i}">Elimina coppia</button></div>
    <div class="pslots">${slotHtml('b', i)}${slotHtml('a', i)}</div></div>`).join('');
}
function msgHtml() {
  const m = S.draft.msgShot;
  return m ? `<div class="msgp"><img src="${puUrl(m)}" alt=""><button type="button" class="xbtn" data-act="rmmsg" aria-label="Rimuovi">✕</button></div>` : `<label class="btn sec" style="margin:0">${ic('cam')} Aggiungi screenshot<input type="file" accept="image/*" data-msg hidden></label>`;
}
const redrawMsg = () => { const e = $('#msgbox'); if (e) e.innerHTML = msgHtml(); };
function soloHtml() {
  const d = S.draft;
  return ['b', 'a'].map(k => { const arr = d[k === 'b' ? 'sb' : 'sa'] || []; return arr.length ? `<div class="meta" style="margin:10px 0 6px"><b>Solo ${KN[k]}</b> • ${arr.length} ${arr.length === 1 ? 'foto' : 'foto'}</div><div class="sgrid">${arr.map((ph, i) => `<div class="sph"><img src="${puUrl(ph)}" alt=""><span class="badge ${k === 'a' ? 'a' : ''}">${KN[k]}</span><button type="button" class="xbtn" data-act="rmsolo" data-k="${k}" data-i="${i}" aria-label="Rimuovi">✕</button></div>`).join('')}</div>` : ''; }).join('');
}
const redrawSolo = () => { const e = $('#solo'); if (e) e.innerHTML = soloHtml(); };
const redrawPairs = () => { $('#pairs').innerHTML = pairsHtml(); };
const draftJob = () => { const d = S.draft; return { workers: d.workers, hours: d.hours, rate: d.rate || 0, basis: jobBasis(d), crew: d.crew, expenses: d.expenses || [], bnb: d.service === BNB ? d.bnb : null }; };
const jobBasis = d => { const cb = (compOf(d.client) || {}).basis || 'worker'; return d.flat ? 'flat' : cb === 'flat' ? 'worker' : cb; };
const priceHtml = () => { const d = S.draft; return `<div class="chips tight"><button type="button" class="chip ${d.flat ? '' : 'on'}" data-act="setflat" data-v="0">Tariffa oraria</button><button type="button" class="chip ${d.flat ? 'on' : ''}" data-act="setflat" data-v="1">Prezzo a corpo</button></div>
      <label class="f">${d.flat ? 'Prezzo totale del lavoro (€)' : 'Tariffa oraria dell’azienda (€/ora)'}</label>
      <input class="in" id="f-rate" type="number" inputmode="decimal" step="0.5" min="0" data-f="rate" value="${d.rate || ''}" placeholder="${d.flat ? 'Es: 180' : 'Es: 14,50'}">${d.flat ? '<div class="hint" style="margin-top:8px">Incasso fisso: operatori e ore non cambiano il totale.</div>' : ''}`; };
function sumsHtml() {
  const j = draftJob(), rev = revenue(j), cost = crewCost(j), ex = expTotal(j), pr = rev - cost - ex;
  if (!(rev > 0) && !cost && !ex) return '<div class="hint" style="margin:10px 0 0">Imposta la tariffa e la squadra per vedere incasso, costi e utile.</div>';
  return `<div class="minis q"><div><small>Incasso</small><b>${eur(rev)}</b></div><div><small>Operatori</small><b>${eur(cost)}</b></div><div><small>Spese</small><b>${eur(ex)}</b></div><div class="${pr >= 0 ? 'good' : 'bad'}"><small>Utile netto</small><b>${eur(pr)}</b></div></div>`;
}
const updateSums = () => { const s = $('#f-sum'); if (s) s.innerHTML = sumsHtml(); };
function expHtml() {
  const d = S.draft;
  return (d.expenses || []).map((x, i) => `<div class="crew"><div class="crow"><input class="in" data-exp="${i}:label" value="${esc(x.label)}" placeholder="Es: prodotti, trasporto, noleggio"><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-exp="${i}:amount" value="${x.amount || ''}" placeholder="€" style="max-width:110px"><button type="button" class="xbtn" data-act="rmexp" data-i="${i}" aria-label="Rimuovi">✕</button></div></div>`).join('') || '<div class="hint" style="margin:0">Nessuna spesa. Aggiungi materiali, trasporti o altro per vedere l’<b>utile netto</b>.</div>';
}
const redrawExp = () => { const e = $('#exps'); if (e) e.innerHTML = expHtml(); updateSums(); };
function crewHtml() {
  const d = S.draft;
  const rows = d.crew.map((c, i) => `<div class="crew"><div class="crow">
      <select class="in" data-crew="${i}:wid"><option value="">Scegli operatore</option>${S.workers.map(w => `<option value="${w.id}" ${w.id === c.wid ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>
      <button class="xbtn" data-act="rmcrew" data-i="${i}" aria-label="Rimuovi">✕</button></div>
      <div class="two"><div><label class="f">Ore</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-crew="${i}:hours" value="${c.hours || ''}"></div>
      <div><label class="f">Paga €/ora</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-crew="${i}:rate" value="${c.rate || ''}"></div></div>
      <div class="ctot">${c.wid ? esc((workerOf(c.wid) || {}).name || '') + ': ' : ''}<b>${eur(c.hours * c.rate)}</b></div></div>`).join('');
  return rows + (S.workers.length ? '' : `<div class="hint">Non hai ancora operatori in elenco.</div>`);
}
function redrawCrew() {
  const d = S.draft; if (d.crew.length) { d.workers = d.crew.length; const w = $('#f-workers'); if (w) w.value = d.workers; }
  const el = $('#crew'); if (el) el.innerHTML = crewHtml(); updateSums();
}
VIEWS.form = () => {
  const d = S.draft, rc = recentClients();
  return topbar(d.id ? 'Modifica lavoro' : 'Nuovo lavoro') + `<div class="wrap">
    <div class="card"><h2>Dati del lavoro</h2>
      <label class="f">Azienda per cui hai lavorato</label>
      <input class="in" id="f-client" data-f="client" data-chg="client" list="cl" value="${esc(d.client)}" placeholder="Nome dell’azienda" autocomplete="off">
      <datalist id="cl">${S.companies.map(c => `<option value="${esc(c.name)}">`).join('')}</datalist>
      ${rc.length && !d.id ? `<div class="rc">${rc.map(n => `<button type="button" class="chip" data-act="pickclient" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
      <div class="two"><div><label class="f">Data</label><input class="in" type="date" data-f="date" value="${esc(d.date)}"></div>
      <div><label class="f">Tipo di servizio</label><select class="in" data-f="service">${SERVICES.map(s => `<option ${s === d.service ? 'selected' : ''}>${s}</option>`).join('')}</select></div></div>
      <div id="svc-other" ${d.service === 'Altro' ? '' : 'hidden'}><label class="f">Che tipo di lavoro? (appare nel PDF)</label><input class="in" data-f="serviceOther" value="${esc(d.serviceOther || '')}" placeholder="Es: Pulizia vetrate, sgombero cantina"></div>
      ${S.sites.length ? `<label class="f">Condominio / sede (facoltativo)</label><select class="in" data-f="siteUid"><option value="">— nessuno —</option>${S.sites.map(x => `<option value="${x.uid}" ${x.uid === d.siteUid ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>` : ''}
      <label class="f" id="lbl-loc">${d.service === BNB ? 'Indirizzo appartamento' : 'Indirizzo / luogo'}</label>
      <input class="in" data-f="location" value="${esc(d.location)}" placeholder="Es: Via Roma 12, interno 3">
      <label class="f">Stato del lavoro</label><select class="in" data-f="status">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${k === d.status ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <div class="two"><div><label class="f">Dalle ore (facoltativo)</label><input class="in" type="time" data-f="time" value="${esc(d.time)}"></div>
      <div><label class="f">Alle ore (facoltativo)</label><input class="in" type="time" data-f="timeEnd" value="${esc(d.timeEnd)}"></div></div>
    </div>
    ${bnbFormHtml()}
    <div class="card priv"><h2>Contatto sul posto <small>privato • non nel PDF</small></h2>
      <label class="f">Nome del proprietario / referente</label><input class="in" data-f="ownerName" value="${esc(d.ownerName)}" placeholder="Es: Signora Rossi">
      <div class="two"><div><label class="f">Telefono</label><input class="in" inputmode="tel" data-f="ownerPhone" value="${esc(d.ownerPhone)}" placeholder="+39 ..."></div>
      <div><label class="f">Piano / interno</label><input class="in" data-f="floor" value="${esc(d.floor)}" placeholder="Es: 3° piano, int. 7"></div></div>
      <label class="f">Screenshot del messaggio (facoltativo)</label>
      <div id="msgbox">${msgHtml()}</div>
    </div>
    <div class="card"><h2>Operatori e ore</h2>
      <div class="rowb" style="margin-bottom:14px"><div><b class="nm">Mostra nel PDF</b><div class="meta" id="hrs-meta">${d.showHours === false ? 'Nascosti: il cliente non vede operatori e ore' : 'Visibili nel rapporto'}</div></div><button type="button" class="switch ${d.showHours === false ? '' : 'on'}" id="hrs-sw" data-act="swhours" aria-label="Mostra operatori e ore nel PDF"></button></div>
      <div class="two">
        <div><label class="f">Numero operatori</label><div class="step"><button type="button" data-act="step" data-f="workers" data-d="-1">−</button><input id="f-workers" type="number" inputmode="numeric" min="1" data-f="workers" value="${d.workers}"><button type="button" data-act="step" data-f="workers" data-d="1">+</button></div></div>
        <div><label class="f">Ore di lavoro</label><div class="step"><button type="button" data-act="step" data-f="hours" data-d="-0.5">−</button><input id="f-hours" type="number" inputmode="decimal" step="0.5" min="0.5" data-f="hours" value="${d.hours}"><button type="button" data-act="step" data-f="hours" data-d="0.5">+</button></div></div>
      </div>
    </div>
    <div class="card priv"><h2>Incasso <small>privato • non nel PDF</small></h2>
      <div id="f-pricebox">${priceHtml()}</div>
      <label class="f">Scadenza pagamento (facoltativo)</label><input class="in" type="date" data-f="due" value="${esc(d.due)}">
      <div id="f-sum">${sumsHtml()}</div>
    </div>
    <div class="card priv"><h2>Spese del lavoro <small>materiali, trasporti • privato</small></h2>
      <div id="exps">${expHtml()}</div>
      <button type="button" class="btn sec addpair" data-act="addexp">${ic('plus')} Aggiungi spesa</button>
    </div>
    <div class="card priv"><h2>Squadra <small>chi ha lavorato • privato</small></h2>
      <div id="crew">${crewHtml()}</div>
      <button type="button" class="btn sec addpair" data-act="addcrew">${ic('plus')} Aggiungi operatore</button>
      <button type="button" class="chip" style="margin-top:10px" data-act="quickworker">+ Crea un nuovo operatore</button>
    </div>
    <div class="card"><h2>Foto prima e dopo, a coppie <small>facoltativo</small></h2>
      <div class="hint">Seleziona <b>più foto insieme</b> dalla galleria. Poi sistema gli abbinamenti con le frecce ▲ ▼ così ogni foto PRIMA ha di fronte la sua foto DOPO.</div>
      <div class="bulk">
        <label class="btn sec">${ic('imgs')}Aggiungi foto PRIMA<input type="file" accept="image/*" multiple data-bulk="b"></label>
        <label class="btn gold">${ic('imgs')}Aggiungi foto DOPO<input type="file" accept="image/*" multiple data-bulk="a"></label>
      </div>
      <div id="pairs">${pairsHtml()}</div>
      <button type="button" class="btn sec addpair" data-act="addpair">${ic('plus')} Aggiungi coppia vuota</button>
    </div>
    <div class="card"><h2>Foto singole <small>facoltativo</small></h2>
      <div class="hint">Foto <b>solo PRIMA</b> o <b>solo DOPO</b>, senza abbinamento: nel PDF compaiono in sezioni separate. Puoi usare le coppie, le foto singole o tutte e due.</div>
      <div class="bulk">
        <label class="btn sec">${ic('imgs')}Solo PRIMA<input type="file" accept="image/*" multiple data-solo="b"></label>
        <label class="btn gold">${ic('imgs')}Solo DOPO<input type="file" accept="image/*" multiple data-solo="a"></label>
      </div>
      <div id="solo">${soloHtml()}</div>
    </div>
    <div class="card"><h2>Video <small>facoltativo • online</small></h2>
      ${cloudCfg() ? `<label class="btn sec fl">${ic('imgs')} Aggiungi video<input type="file" accept="video/*" multiple data-video></label>
      <div id="vids">${vidsHtml()}</div><div class="hint" style="margin-top:10px">Massimo 100 MB per video. Il video viene caricato subito su Cloudinary: serve la connessione.</div>`
      : `<div class="hint">Per aggiungere video e link alle foto nel PDF, configura i <b>Link online</b>.</div><button class="chip on" data-act="gocloud">Configura link online</button>`}
    </div>
    <div class="card"><h2 id="lbl-notes">${d.service === BNB ? 'Note aggiuntive (facoltativo)' : 'Note (facoltativo)'}</h2><textarea class="in" data-f="notes" placeholder="Altri dettagli da inserire nel rapporto">${esc(d.notes)}</textarea></div>
  </div>
  <div class="bbar"><button class="btn" data-act="save">Salva lavoro</button></div>`;
};

VIEWS.detail = () => {
  const j = S.job;
  const side = (ph, k) => ph
    ? (() => { const u = track(ph); return `<div class="slot" data-act="zoom" data-src="${u}"><img src="${u}" alt=""><span class="badge ${k === 'a' ? 'a' : ''}">${KN[k]}</span></div>`; })()
    : `<div class="slot none">Nessuna foto</div>`;
  const rev = revenue(j), cost = crewCost(j);
  return topbar(j.client, { action: `<button class="icon-btn" data-act="edit" aria-label="Modifica">${ic('edit')}</button>` }) + `<div class="wrap">
    <div class="card"><div class="kv">
      <div class="full"><small>Azienda</small><b>${esc(j.client)}</b></div>
      <div><small>N. fattura</small><b>${pad(j.no || 0, 4)}</b></div>
      <div><small>Data</small><b>${esc(fmtDate(j.date))}</b></div>
      <div><small>Servizio</small><b>${esc(j.service)}</b></div>
      <div class="full"><small>Luogo</small><b>${j.location ? mapLink(j.location) : '—'}</b></div>
      ${j.time ? `<div class="full"><small>Orario</small><b>${esc(j.time)}${j.timeEnd ? ' – ' + esc(j.timeEnd) : ''}</b></div>` : ''}
      <div><small>Operatori</small><b>${wTxt(j.workers)}</b></div>
      <div><small>Ore</small><b>${hTxt(j.hours)}</b></div>
      <div class="full dark"><small>Totale ore di lavoro</small><b>${nf(j.workers * j.hours)} ore di lavoro</b></div>
      ${j.notes ? `<div class="full"><small>Note</small><b style="font-weight:600;color:var(--ink)">${linkText(j.notes).replace(/\n/g, '<br>')}</b></div>` : ''}
    </div></div>
    ${bnbDetailHtml(j)}
    ${aptJobHtml(j)}
    ${aptLinkHtml(j)}${confHtml(j)}
    ${j.ownerName || j.ownerPhone || j.floor || j.msgShot ? `<div class="card priv"><h2>Contatto sul posto <small>privato • non nel PDF</small></h2>
      ${j.ownerName ? `<div class="li slim"><div><small>Referente</small><b>${esc(j.ownerName)}</b></div>${j.floor ? `<div class="amt"><small>Piano / interno</small><b>${esc(j.floor)}</b></div>` : ''}</div>` : j.floor ? `<div class="li slim"><div><small>Piano / interno</small><b>${esc(j.floor)}</b></div></div>` : ''}
      ${j.ownerPhone ? `<a class="btn gold addpair" data-act="link" href="${esc(telHref(j.ownerPhone))}" style="text-decoration:none;margin-top:10px">${esc(j.ownerPhone)} • Chiama</a>` : ''}
      ${j.msgShot ? (() => { const u = track(j.msgShot); return `<div class="meta" style="margin:12px 0 6px">Messaggio ricevuto</div><div class="msgp" data-act="zoom" data-src="${u}" style="cursor:zoom-in"><img src="${u}" alt=""></div>`; })() : ''}</div>` : ''}
    ${(isPlanned(j) || j.status === 'progress') && S.materials.some(m => (m.services || []).includes(j.service)) ? `<div class="card priv"><h2>Materiali da portare <small>privato • non nel PDF</small></h2>${S.materials.filter(m => (m.services || []).includes(j.service)).map(m => `<div class="li slim click" data-act="gomat"><div style="display:flex;gap:10px;align-items:center;min-width:0">${mthumb(m)}<div><b>${esc(m.name)}</b><small>Hai ${matQ(m.have || 0, m)} su ${matQ(m.par || 0, m)}</small></div></div>${matNeed(m) > 0 ? `<span class="pill gold">Mancano ${nf(matNeed(m))}</span>` : '<span class="pill ok">OK</span>'}</div>`).join('')}</div>` : ''}
    <div class="card"><h2>Stato e incasso</h2>
      <div class="chips tight" style="flex-wrap:wrap;overflow:visible">${Object.entries(STATUS).map(([k, l]) => `<button class="chip ${j.status === k ? 'on' : ''}" data-act="setstatus" data-v="${k}">${l}</button>`).join('')}</div>
      ${isPlanned(j) ? '<div class="hint" style="margin-top:10px">Lavoro pianificato: non conta ancora in incassi, ore e saldi degli operatori. Passa a “In corso” o “Finito” quando lo esegui.</div>' : ''}
      ${rev > 0 && !isPlanned(j) ? `<div class="minis q"><div><small>Fatturato</small><b>${eur(rev)}</b></div><div><small>Da incassare</small><b>${eur(outstanding(j))}</b></div></div>
      <div class="two"><div><label class="f">Già incassato (€)</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-jrec value="${j.received || ''}" placeholder="0"></div>
      <div><label class="f">Scadenza</label><input class="in" type="date" data-jdue value="${esc(j.due)}"></div></div>
      ${outstanding(j) > 0 ? `<button class="btn gold addpair" data-act="markpaid">${ic('euro')} Segna come pagato (${eur(outstanding(j))})</button>` : ''}
      ${isOverdue(j) ? `<div class="hint" style="margin-top:10px;color:var(--dg)"><b>Pagamento scaduto</b> il ${fmtD(j.due)}</div>` : ''}` : ''}</div>
    ${j.rate > 0 || j.crew.length || j.expenses.length ? `<div class="card priv"><h2>Dati privati <small>non nel PDF</small></h2>
      <div class="minis q"><div><small>Incasso</small><b>${eur(rev)}</b></div><div><small>Operatori</small><b>${eur(cost)}</b></div><div><small>Spese</small><b>${eur(expTotal(j))}</b></div><div class="${rev - cost - expTotal(j) >= 0 ? 'good' : 'bad'}"><small>Utile netto</small><b>${eur(rev - cost - expTotal(j))}</b></div></div>
      ${j.rate > 0 ? `<div class="meta" style="margin-top:8px">${j.basis === 'flat' ? 'Prezzo a corpo ' + eur(j.rate) : 'Tariffa ' + eur(j.rate) + '/ora • ' + BASIS[j.basis]}</div>` : ''}
      ${j.expenses.map(x => `<div class="li slim"><div><b>${esc(x.label || 'Spesa')}</b></div><div class="amt"><b>${eur(x.amount)}</b></div></div>`).join('')}
      ${j.crew.map(c => `<div class="li slim"><div><b>${esc((workerOf(c.wid) || { name: 'Operatore eliminato' }).name)}</b></div><div class="amt"><b>${eur(c.hours * c.rate)}</b><small>${c.fix ? 'a corpo' : nf(c.hours) + ' h × ' + eur(c.rate)}</small></div></div>`).join('')}</div>` : ''}
    ${j.videos.length ? `<div class="card"><h2>Video online</h2>${j.videos.map(v => `<div class="li slim"><div style="min-width:0"><b>${esc(v.name)}</b><small>${mb(v.size || 0)}</small></div><div class="amt"><a class="lnk" href="${esc(v.url)}" target="_blank" rel="noopener">Guarda</a> <a class="lnk" href="${esc(dlUrl(v.url))}" target="_blank" rel="noopener">Scarica</a></div></div>`).join('')}</div>` : ''}
    <div class="card"><h2>Foto prima / dopo</h2>
      ${j.pairs.length ? j.pairs.map(p => `<div class="dpair">${side(p.b, 'b')}${side(p.a, 'a')}</div>`).join('') : (j.sb.length || j.sa.length ? '' : '<div style="color:var(--mu);font-size:14px">Nessuna foto</div>')}
      ${['b', 'a'].map(k => { const arr = j[k === 'b' ? 'sb' : 'sa']; return arr.length ? `<div class="meta" style="margin:10px 0 6px"><b>Solo ${KN[k]}</b> • ${arr.length}</div><div class="sgrid">${arr.map(ph => { const u = track(ph); return `<div class="sph" data-act="zoom" data-src="${u}" style="cursor:zoom-in"><img src="${u}" alt=""><span class="badge ${k === 'a' ? 'a' : ''}">${KN[k]}</span></div>`; }).join('')}</div>` : ''; }).join('')}
    </div>
    <div class="card"><div class="rowb"><div><b class="nm">Operatori e ore nel PDF</b><div class="meta">${j.showHours ? 'Visibili nel rapporto' : 'Nascosti: il cliente non li vede'}</div></div><button class="switch ${j.showHours ? 'on' : ''}" data-act="hourstoggle" aria-label="Operatori e ore nel PDF"></button></div></div>
    <div class="card"><div class="rowb"><div><b class="nm">Link online nel PDF</b><div class="meta">${cloudCfg() ? 'Pulsanti “Guarda online” e “Scarica” per foto e video' : 'Non ancora configurato'}</div></div>
      ${cloudCfg() ? `<button class="switch ${useLinks() ? 'on' : ''}" data-act="linkstoggle" aria-label="Link online"></button>` : `<button class="chip on" data-act="gocloud">Configura</button>`}</div></div>
    <div class="row"><button class="btn dg" data-act="del" data-id="${j.id}">${ic('trash')} Elimina lavoro</button></div>
  </div>
  <div class="bbar"><button class="btn gold" data-act="pdf" data-id="${j.id}">${ic('send')} Crea rapporto PDF e invia</button></div>`;
};

/* ====== INCASSI ====== */
const outRow = j => `<div class="li slim click" data-act="open" data-id="${j.id}"><div><b>N. ${j.no || ''} • ${esc(fmtD(j.date))}</b><div class="meta">${esc(j.location || j.service)}${j.due ? ' • scad. ' + fmtD(j.due) : ''}</div></div><div class="amt ${isOverdue(j) ? 'late' : ''}"><b>${eur(outstanding(j))}</b>${isOverdue(j) ? '<small>Scaduto</small>' : ''}</div></div>`;
VIEWS.incassi = () => {
  const os = S.jobs.filter(j => outstanding(j) > 0), tot = os.reduce((a, j) => a + outstanding(j), 0), late = os.filter(isOverdue).reduce((a, j) => a + outstanding(j), 0);
  const by = {}; os.forEach(j => (by[j.client] = by[j.client] || []).push(j));
  const groups = Object.keys(by).sort((a, b) => by[b].reduce((x, j) => x + outstanding(j), 0) - by[a].reduce((x, j) => x + outstanding(j), 0)).map(c => {
    const g = by[c].sort((a, b) => (a.due || '9').localeCompare(b.due || '9') || a.date.localeCompare(b.date));
    return `<div class="card"><div class="rowb"><b class="nm">${esc(c)}</b><button class="chip" data-act="solcomp" data-c="${esc(c)}">Sollecito</button><span class="pill gold">${eur(g.reduce((a, j) => a + outstanding(j), 0))}</span></div>${g.map(j => outRow(j).replace('</div></div>', '</div></div>')).join('')}</div>`; }).join('');
  return topbar('Da incassare') + `<div class="wrap"><div class="minis q"><div><small>Totale da incassare</small><b>${eur(tot)}</b></div><div class="${late > 0 ? 'bad' : 'good'}"><small>Scaduto</small><b>${eur(late)}</b></div></div>
  <div class="hint" style="margin-top:12px">Qui vedi i lavori con un prezzo non ancora incassato. Aprendo un lavoro puoi segnarlo come pagato o registrare un acconto. Privato: non appare nei PDF.</div>
  ${groups || '<div class="empty"><b>Tutto incassato ✓</b>Non ci sono pagamenti in sospeso</div>'}</div>` + navHtml();
};

/* ====== REPORT ====== */
const monthsAvail = () => [...new Set(S.jobs.map(j => (j.date || '').slice(0, 7)).filter(Boolean))].sort().reverse();
const MESI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
const monthName = m => m ? MESI[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4) : 'Tutto il periodo';
VIEWS.report = () => {
  const r = S.rp, ms = monthsAvail();
  const js = real(S.jobs).filter(j => (!r.m || (j.date || '').startsWith(r.m)) && (r.c === 'all' || j.client === r.c));
  const sum = f => js.reduce((a, j) => a + f(j), 0), fat = sum(revenue), cost = sum(crewCost), ex = sum(expTotal), net = fat - cost - ex, inc = sum(collected);
  const by = {}; js.forEach(j => { const g = by[j.client] = by[j.client] || { n: 0, f: 0, u: 0 }; g.n++; g.f += revenue(j); g.u += profit(j); });
  const rows = Object.keys(by).sort((a, b) => by[b].f - by[a].f).map(c => `<div class="li slim"><div><b>${esc(c)}</b><div class="meta">${by[c].n} ${by[c].n === 1 ? 'lavoro' : 'lavori'} • fatturato ${eur(by[c].f)}</div></div><div class="amt"><b>${eur(by[c].u)}</b><small>utile</small></div></div>`).join('');
  const pm = r.m ? ms.indexOf(r.m) : -1;
  return topbar('Report e utile') + `<div class="wrap">
    <div class="card"><div class="two"><div><label class="f">Periodo</label><select class="in" data-rp="m"><option value="">Tutto</option>${ms.map(m => `<option value="${m}" ${m === r.m ? 'selected' : ''}>${monthName(m)}</option>`).join('')}</select></div>
    <div><label class="f">Azienda</label><select class="in" data-rp="c"><option value="all">Tutte</option>${S.companies.map(c => `<option ${c.name === r.c ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div></div></div>
    <div class="card priv"><h2>${monthName(r.m)} <small>privato</small></h2>
    <div class="minis q"><div><small>Lavori</small><b>${js.length}</b></div><div><small>Ore di lavoro</small><b>${nf(sumHours(js))}</b></div><div><small>Fatturato</small><b>${eur(fat)}</b></div><div><small>Incassato</small><b>${eur(inc)}</b></div><div><small>Costo operatori</small><b>${eur(cost)}</b></div><div><small>Spese</small><b>${eur(ex)}</b></div><div class="${net >= 0 ? 'good' : 'bad'}" style="grid-column:1/-1"><small>Utile netto</small><b>${eur(net)}</b></div></div></div>
    ${rows ? `<div class="card"><h2>Per azienda</h2>${rows}</div>` : '<div class="empty"><b>Nessun dato</b>Non ci sono lavori nel periodo scelto</div>'}
    ${aptRepHtml(js)}<div class="note">I lavori pianificati (Nuovo / Concordato) non sono conteggiati. Utile netto = fatturato − costo operatori − spese.</div></div>` + navHtml();
};

/* ====== RAPPORTO DEL PERIODO (PDF per l'azienda) ====== */
const periodJobs = () => { const r = S.pr; return S.jobs.filter(j => !isPlanned(j) && (!r.co || j.client === r.co) && (!r.from || j.date >= r.from) && (!r.to || j.date <= r.to)).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '') || a.id - b.id); };
const vatCalc = js => { const imp = js.reduce((a, j) => a + Math.round(revenue(j) * 100), 0), iva = Math.round(imp * 0.22); return { imp: imp / 100, iva: iva / 100, tot: (imp + iva) / 100 }; };
VIEWS.prep = () => {
  const r = S.pr, js = periodJobs(), hrs = js.reduce((a, j) => a + j.workers * j.hours, 0), v = vatCalc(js);
  return topbar('Rapporto del periodo') + `<div class="wrap">
    <div class="hint">Un PDF con <b>tutti i lavori</b> di un’azienda in un periodo (indirizzo, orario, ore), senza foto. Perfetto da inviare a fine mese.</div>
    <div class="card"><h2>Azienda e periodo</h2>
      <label class="f">Azienda</label><select class="in" data-pr="co"><option value="">Tutte le aziende</option>${S.companies.map(c => `<option ${c.name === r.co ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
      <div class="two"><div><label class="f">Dal giorno</label><input class="in" type="date" data-pr="from" value="${esc(r.from)}"></div><div><label class="f">Al giorno</label><input class="in" type="date" data-pr="to" value="${esc(r.to)}"></div></div>
      <div class="chips tight">${[['month', 'Questo mese'], ['lastmonth', 'Mese scorso'], ['all', 'Tutto']].map(([k, l]) => `<button class="chip" data-act="prpreset" data-k="${k}">${l}</button>`).join('')}</div>
    </div>
    <div class="card"><h2>Prezzo</h2>
      <div class="rowb"><div><b class="nm">Mostra il prezzo</b><div class="meta">${r.price ? 'Il prezzo di ogni lavoro appare nel PDF' : 'Nascosto: solo indirizzi, orari e ore'}</div></div><button type="button" class="switch ${r.price ? 'on' : ''}" data-act="prtoggle" data-k="price" aria-label="Mostra il prezzo"></button></div>
      ${r.price ? `<div class="rowb" style="margin-top:14px"><div><b class="nm">Aggiungi IVA 22%</b><div class="meta">${r.iva ? 'Imponibile, IVA e Totale sotto al prezzo' : 'Solo il prezzo, senza IVA'}</div></div><button type="button" class="switch ${r.iva ? 'on' : ''}" data-act="prtoggle" data-k="iva" aria-label="Aggiungi IVA"></button></div>
      <div class="minis q"><div><small>Imponibile</small><b>${eur(v.imp)}</b></div><div><small>${r.iva ? 'IVA 22%' : 'IVA'}</small><b>${r.iva ? eur(v.iva) : '—'}</b></div></div>` : ''}
    </div>
    <div class="minis q"><div><small>Lavori nel periodo</small><b>${js.length}</b></div><div><small>Ore di lavoro</small><b>${nf(hrs)}</b></div></div>
    <div class="note">Sono esclusi i lavori pianificati (Nuovo / Concordato). I lavori con “operatori e ore nascosti” mostrano solo l’indirizzo.</div>
  </div><div class="bbar"><button class="btn gold" data-act="prpdf">${ic('send')} Crea PDF e invia</button></div>`;
};
async function makePeriodPdf(js, r) {
  const base = await pdfBase({}), per = r.from || r.to ? `${r.from ? fmtD(r.from) : '…'} – ${r.to ? fmtD(r.to) : '…'}` : 'Tutto il periodo', items = [], hrs = js.filter(j => j.showHours !== false).reduce((a, j) => a + j.workers * j.hours, 0), who = r.co || 'Tutte le aziende';
  const am = js.length > 0 && js.every(j => j.service === BNB); if (am) r = { ...r, price: true };
  items.push({ k: 'title', t: 'Lavori eseguiti', h: TT_, need: TT_ + TH_ + JR_ }, { k: 'thead', c: am ? 'ja' : r.price ? 'jp' : 'j', h: TH_ });
  if (js.length) js.forEach((j, i) => items.push({ k: 'jrow', r: j, i, pr: r.price, am, h: JR_ })); else items.push({ k: 'none', t: 'Nessun lavoro nel periodo', h: 70 });
  items.push({ k: 'tot', t: am ? [['Appartamenti', String(js.length)]] : [['Lavori', String(js.length)], ['Ore di lavoro', nf(hrs)]], h: 84 });
  if (r.price) { const v = vatCalc(js); items.push({ k: 'gap', h: 10 }, r.iva ? { k: 'sumbox', rows: [['Imponibile', eur(v.imp)], ['IVA 22%', eur(v.iva)], ['Totale', eur(v.tot), true]], h: 214 } : { k: 'sumbox', rows: [['Totale', eur(v.imp), true]], h: 84 }); }
  return renderFlowPdf({ ...base, items, title: 'Rapporto dei lavori', right: per, contRight: `${who} • ${per}`, startY: 685, drawTop: x => {
    infoCard(x, M, 385, PW - 2 * M, 110, 'Azienda', who, false);
    const cw = (PW - 2 * M - 40) / 3;
    if (am) { const w2 = (PW - 2 * M - 20) / 2; infoCard(x, M, 515, w2, 124, 'Periodo', per, false); infoCard(x, M + w2 + 20, 515, w2, 124, 'Appartamenti', String(js.length), false); }
    else { infoCard(x, M, 515, cw, 124, 'Periodo', per, false); infoCard(x, M + cw + 20, 515, cw, 124, 'Lavori', String(js.length), false); infoCard(x, M + 2 * (cw + 20), 515, cw, 124, 'Ore di lavoro', nf(hrs), false); }
  } });
}
async function openPeriodPdf() {
  const js = periodJobs(), r = { ...S.pr };
  if (!js.length) return toast('Nessun lavoro nel periodo scelto');
  $('#modal').innerHTML = `<div class="modal"><div class="load"><div class="spin"></div>Preparazione del rapporto...</div></div>`;
  history.pushState({ v: 'modal' }, '');
  try {
    const { jpegs, pdf } = await makePeriodPdf(js, r);
    const urls = jpegs.map(p => URL.createObjectURL(p.blob)); S.mUrls = urls;
    const nm = r.co ? safeName(r.co) : 'Tutte', rg = `${r.from || 'inizio'}_${r.to || 'oggi'}`;
    S.pdf = { blob: pdf, name: `Rapporto-${nm}-${rg}.pdf`, alt: `Rapporto-${(r.co || 'Tutte').replace(/[^A-Za-z0-9]+/g, '') || 'x'}-${rg}.pdf` };
    pdfModal(urls, 'Anteprima rapporto');
  } catch (e) { console.error(e); closeModal(); toast('Problema nella creazione del rapporto, riprova'); }
}

/* ====== CONDOMINI / SEDI ====== */
VIEWS.sites = () => {
  const q = lc(S.sq || ''), l = S.sites.filter(x => !q || lc(x.name + ' ' + x.address + ' ' + x.manager).includes(q));
  return topbar('Condomini e sedi', { action: `<button class="icon-btn" data-act="newsite" aria-label="Nuovo condominio">${ic('plus')}</button>` }) + `<div class="wrap">
  <div class="search" style="margin-bottom:12px">${ic('search')}<input data-sq type="search" placeholder="Cerca condominio, via, amministratore..." value="${esc(S.sq || '')}"></div>
  <div id="slist">${sitesList(l)}</div></div>` + navHtml();
};
const sitesList = l => l.map(x => { const n = S.jobs.filter(j => j.siteUid === x.uid).length;
  return `<div class="card click" data-act="site" data-id="${x.id}"><div class="rowb"><b class="nm">${esc(x.name)}</b>${(x.bagDays || []).length ? `<span class="pill gold">🗑 ${x.bagDays.map(d => DAYS[d]).join(' ')}</span>` : ''}</div>
  <div class="meta">${esc(x.address || '')}${x.manager ? ' • Amm.: ' + esc(x.manager) : ''} • ${n} ${n === 1 ? 'lavoro' : 'lavori'}</div></div>`; }).join('') || '<div class="empty"><b>Nessun condominio</b>Aggiungi i condomini che pulisci con il pulsante +: indirizzo, amministratore, giorni dei sacchi.</div>';
VIEWS.site = () => {
  const x = S.sd, hist = x.id ? S.jobs.filter(j => j.siteUid === x.uid) : [];
  return topbar(x.id ? 'Condominio' : 'Nuovo condominio') + `<div class="wrap">
  <div class="card"><h2>Dati</h2>
    <label class="f">Nome condominio / sede</label><input class="in" data-o="sd" data-k="name" value="${esc(x.name)}" placeholder="Es: Condominio Aurora">
    <label class="f">Indirizzo</label><input class="in" data-o="sd" data-k="address" value="${esc(x.address)}" placeholder="Via, numero, città">${x.address ? `<div class="meta">${mapLink(x.address, 'Apri in Google Maps')}</div>` : ''}
    <div class="two"><div><label class="f">Amministratore</label><input class="in" data-o="sd" data-k="manager" value="${esc(x.manager)}"></div>
    <div><label class="f">Telefono</label><input class="in" inputmode="tel" data-o="sd" data-k="phone" value="${esc(x.phone)}">${x.phone ? `<div class="meta">${telLink(x.phone)}</div>` : ''}</div></div>
    <div class="two"><div><label class="f">N. appartamenti</label><input class="in" type="number" inputmode="numeric" data-o="sd" data-k="apts" data-t="n" value="${x.apts || ''}"></div>
    <div><label class="f">Azienda (facoltativo)</label><select class="in" data-o="sd" data-k="client"><option value="">—</option>${S.companies.map(c => `<option ${c.name === x.client ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div></div>
    <label class="f">Giorni di ritiro sacchi (Giro Sacchi)</label>
    <div class="chips tight" id="bagd">${bagChips(x)}</div>
    <label class="f">Accesso / chiavi / codici</label><textarea class="in" data-o="sd" data-k="access" placeholder="Es: chiavi dal portinaio, codice cancello 1234">${esc(x.access)}</textarea>
    <label class="f">Note</label><textarea class="in" data-o="sd" data-k="note">${esc(x.note)}</textarea></div>
  ${x.id ? `<button class="btn sec" data-act="sitejob">${ic('plus')} Nuovo lavoro qui</button>
  <div class="card" style="margin-top:12px"><h2>Storico lavori (${hist.length})</h2>${hist.map(j => `<div class="li slim click" data-act="open" data-id="${j.id}"><div><b>${esc(fmtD(j.date))} • ${esc(j.service)}</b><div class="meta">${esc(STATUS[j.status])}${revenue(j) > 0 ? ' • ' + eur(revenue(j)) : ''}</div></div>${ic('chev')}</div>`).join('') || '<div class="meta">Nessun lavoro ancora</div>'}</div>
  <div class="row"><button class="btn dg" data-act="delsite">${ic('trash')} Elimina condominio</button></div>` : ''}
  </div><div class="bbar"><button class="btn" data-act="savesite">Salva</button></div>`;
};
const bagChips = x => [1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" class="chip ${(x.bagDays || []).includes(d) ? 'on' : ''}" data-act="bagday" data-v="${d}">${DAYS[d]}</button>`).join('');
async function saveSite() {
  const x = S.sd; x.name = (x.name || '').trim(); if (!x.name) return toast('Scrivi il nome del condominio');
  if (!x.uid) x.uid = uid(); await putRec('sites', x); await load(); toast('Salvato ✓'); goBack();
}

/* ====== AGENDA ====== */
const dayJobs = ds => S.jobs.filter(j => j.date === ds).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
const crewNames = j => (j.crew || []).map(c => (workerOf(c.wid) || {}).name).filter(Boolean);
const dayPlanText = ds => {
  const js = dayJobs(ds), d = new Date(ds + 'T00:00:00');
  const lines = js.map(j => `• ${j.time ? j.time + (j.timeEnd ? '–' + j.timeEnd : '') + ' – ' : ''}${j.location || j.service}${j.floor ? ', ' + j.floor : ''}${j.location ? ' (' + j.service + ')' : ''}${crewNames(j).length ? ' — ' + crewNames(j).join(', ') : ''}`);
  const bags = S.sites.filter(x => (x.bagDays || []).includes(d.getDay())).map(x => `🗑 Sacchi: ${x.name}${x.address ? ' – ' + x.address : ''}`);
  return `${cfgName()} — Programma ${DAYS_L[d.getDay()]} ${fmtD(ds)}\n` + [...lines, ...bags].join('\n');
};
const cfgName = () => getCfg().name || 'Tervano Service';
VIEWS.agenda = () => {
  const a = S.ag || weekStart(todayStr()), days = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(a, i)), t = todayStr();
  const body = days.map(ds => { const d = new Date(ds + 'T00:00:00'), js = dayJobs(ds), bags = S.sites.filter(x => (x.bagDays || []).includes(d.getDay()));
    return `<div class="ag ${ds === t ? 'today' : ''}"><div class="agh"><b>${DAYS_L[d.getDay()]} <span>${fmtD(ds).slice(0, 5)}</span></b><span>${js.length || bags.length ? `<button class="chip" data-act="sharedday" data-d="${ds}">${ic('send')}</button>` : ''}<button class="chip" data-act="aptpickday" data-d="${ds}">${ic('building')}</button><button class="chip on" data-act="newappt" data-d="${ds}">+</button></span></div>
    ${js.map(j => `<div class="li slim click ${isPlanned(j) ? 'plan' : ''}" data-act="open" data-id="${j.id}">${j.thumb ? `<img class="clogo" src="${j.thumb}" alt="" style="object-fit:cover">` : ''}<div style="flex:1;min-width:0"><b>${j.time ? esc(j.time) + (j.timeEnd ? '–' + esc(j.timeEnd) : '') + ' • ' : ''}${esc(j.client)}</b><div class="meta">${j.location ? mapLink(j.location) : esc(j.service)}${j.floor ? ' • ' + esc(j.floor) : ''}${crewNames(j).length ? ' • ' + esc(crewNames(j).join(', ')) : ''}</div>${j.ownerName || j.ownerPhone ? `<div class="meta">${esc(j.ownerName)} ${telLink(j.ownerPhone)}</div>` : ''}</div>${stTag(j) || `<span class="tag">${esc(STATUS[j.status])}</span>`}</div>`).join('')}
    ${bags.map(x => `<div class="li slim bag" data-act="site" data-id="${x.id}"><div><b>🗑 Giro Sacchi</b><div class="meta">${esc(x.name)}${x.address ? ' • ' + esc(x.address) : ''}</div></div></div>`).join('')}
    ${js.length || bags.length ? '' : '<div class="meta" style="padding:4px 0">Libero</div>'}</div>`; }).join('');
  return topbar('Agenda', { noback: !S.stack.length }) + `<div class="wrap"><div class="agnav"><button class="chip" data-act="agprev">‹</button><b>${fmtD(a).slice(0, 5)} – ${fmtD(days[6]).slice(0, 5)}</b><button class="chip" data-act="agnext">›</button><button class="chip" data-act="agtoday">Oggi</button></div>${body}
  <div class="note">Gli appuntamenti “Nuovo / Concordato” sono pianificati: non contano nelle ore, negli incassi o nei saldi finché non li segni come In corso / Finito. L’invio del programma agli operatori non mostra mai i nomi dei clienti.</div></div>` + navHtml() + navHtml();
};

/* ====== MATERIALI: lista acquisti + inventario settimanale ====== */
const MCATS = ['Prodotti chimici', 'Attrezzi e panni', 'Sacchi e consumabili', 'Macchinari', 'Protezioni (DPI)', 'Altro'];
const MUNITS = ['pz', 'bottiglie', 'confezioni', 'litri', 'rotoli', 'kg'];
const safeUrl = u => { u = String(u || '').trim(); return !u ? '' : /^https?:\/\//i.test(u) ? u : 'https://' + u; };
const matRaw = m => Math.max(0, (m.par || 0) - (m.have || 0));
const matNeed = m => m.bought ? 0 : matRaw(m);
const matQ = (n, m) => `${nf(n)} ${esc(m.unit || 'pz')}`;
const matLast = () => S.materials.reduce((a, m) => (m.hist || []).reduce((b, h) => h.d > b ? h.d : b, a), '');
const matDays = () => { const l = matLast(); return l ? Math.floor((new Date(todayStr() + 'T00:00:00') - new Date(l + 'T00:00:00')) / 864e5) : null; };
const matOk = m => !S.ms || !(m.services || []).length || (m.services || []).includes(S.ms);
const matVisible = () => S.materials.filter(m => matOk(m) && (S.mc === 'all' || (m.cat || 'Altro') === S.mc)).sort((a, b) => a.name.localeCompare(b.name));
const matBuyList = () => matVisible().filter(m => matNeed(m) > 0);
const matGroups = list => { const g = {}; list.forEach(m => (g[m.cat || 'Altro'] = g[m.cat || 'Altro'] || []).push(m)); return Object.keys(g).sort((a, b) => (MCATS.indexOf(a) + 99) % 99 - (MCATS.indexOf(b) + 99) % 99 || a.localeCompare(b)).map(k => [k, g[k]]); };
const mthumb = m => m.photo ? `<img class="mth" src="${track(m.photo)}" alt="">` : `<div class="mth">${ic('img')}</div>`;
const mlink = m => m.link ? `<a class="lnk" data-act="link" href="${esc(safeUrl(m.link))}" target="_blank" rel="noopener">Apri link</a>` : '';
const matInfo = m => `<div><span class="mname">${esc(m.name)}</span><small>${[m.supplier, `Hai ${matQ(m.have || 0, m)} su ${matQ(m.par || 0, m)}`, m.price > 0 ? eur(m.price) + ' cad.' : ''].filter(Boolean).join(' • ')}</small>${mlink(m)}</div>`;
function matBuyRow(m) {
  const n = matRaw(m);
  return `<div class="mrow ${m.bought ? 'done' : ''}"><button class="mck ${m.bought ? 'on' : ''}" data-act="matbuy" data-id="${m.id}" aria-label="Preso">✓</button>
    <div class="mmain" data-act="matedit" data-id="${m.id}">${mthumb(m)}${matInfo(m)}</div>
    <div class="mq"><b>${nf(n)}</b><small>${esc(m.unit || 'pz')}</small></div></div>`;
}
function matInvRow(m) {
  const v = S.inv[m.id] !== undefined ? S.inv[m.id] : (m.bought ? m.par : m.have), n = Math.max(0, (m.par || 0) - (parseFloat(v) || 0));
  return `<div class="mrow"><div class="mmain" data-act="matedit" data-id="${m.id}">${mthumb(m)}<div><span class="mname">${esc(m.name)}</span><small>Dovrebbero essere ${matQ(m.par || 0, m)}</small></div></div>
    <div class="minv"><input type="number" inputmode="decimal" min="0" step="any" data-mh="${m.id}" value="${v === undefined || v === null ? '' : v}"><small id="mn-${m.id}" class="${n > 0 ? 'bad' : 'ok'}">${n > 0 ? 'Mancano ' + nf(n) : 'OK ✓'}</small></div></div>`;
}
function matBody() {
  const vis = matVisible(), t = S.mt;
  if (!S.materials.length) return `<div class="empty"><b>Nessun materiale</b>Tocca + per aggiungere prodotti e attrezzi: quanti ne dovresti avere, link per comprarli e foto.</div>`;
  if (!vis.length) return `<div class="empty"><b>Nessun articolo</b>Cambia i filtri qui sopra.</div>`;
  if (t === 'buy') {
    const need = matBuyList(), done = vis.filter(m => m.bought && matRaw(m) > 0);
    if (!need.length && !done.length) return `<div class="empty"><b>Non manca niente ✓</b>Fai l’inventario per aggiornare le quantità.</div>`;
    return matGroups(need).map(([c, l]) => `<div class="mcat">${esc(c)}</div>${l.map(matBuyRow).join('')}`).join('') + (done.length ? `<div class="mcat">Presi ✓ (${done.length})</div>${done.map(matBuyRow).join('')}` : '');
  }
  if (t === 'inv') return `<div class="hint">Scrivi <b>quanti ne sono rimasti</b> per ogni articolo. Il programma calcola quello che manca rispetto a quello che dovresti avere.</div>` + matGroups(vis).map(([c, l]) => `<div class="mcat">${esc(c)}</div>${l.map(matInvRow).join('')}`).join('');
  return matGroups(vis).map(([c, l]) => `<div class="mcat">${esc(c)}</div>${l.map(m => `<div class="mrow"><div class="mmain" data-act="matedit" data-id="${m.id}">${mthumb(m)}${matInfo(m)}</div><div class="mq"><b>${nf(m.par || 0)}</b><small>da avere</small></div></div>`).join('')}`).join('');
}
function matHead() {
  const buy = matBuyList(), est = buy.reduce((a, m) => a + matNeed(m) * (m.price || 0), 0), d = matDays(), cats = [...new Set(S.materials.map(m => m.cat || 'Altro'))];
  const svcs = [...new Set(S.materials.flatMap(m => m.services || []))];
  return `<div class="minis q" style="grid-template-columns:repeat(3,1fr)"><div><small>Da comprare</small><b>${buy.length}</b></div><div><small>Spesa stimata</small><b>${est > 0 ? eur(est) : '—'}</b></div><div><small>Ultimo inventario</small><b>${d === null ? 'mai' : d === 0 ? 'oggi' : d + ' g fa'}</b></div></div>
  <div class="mtabs">${[['buy', 'Da comprare'], ['inv', 'Inventario'], ['all', 'Tutti']].map(([k, l]) => `<button class="chip ${S.mt === k ? 'on' : ''}" data-act="mtab" data-v="${k}">${l}</button>`).join('')}</div>
  ${cats.length > 1 ? `<div class="chips tight" style="margin-bottom:10px"><button class="chip ${S.mc === 'all' ? 'on' : ''}" data-act="mcat" data-v="all">Tutte</button>${cats.map(c => `<button class="chip ${S.mc === c ? 'on' : ''}" data-act="mcat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
  ${svcs.length ? `<select class="in" data-ms style="margin-bottom:12px"><option value="">Per tutti i tipi di lavoro</option>${svcs.map(s => `<option ${S.ms === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}
  ${S.mt === 'buy' && buy.length ? `<div class="row"><button class="btn" data-act="matpdf">${ic('send')} PDF da comprare</button><button class="btn sec" style="width:auto;padding:15px 18px" data-act="mattext">Testo</button></div>` : ''}
  ${S.mt === 'inv' && S.materials.length ? `<button class="btn gold addpair" data-act="saveinv" style="margin-bottom:12px">Salva inventario di oggi</button>` : ''}`;
}
VIEWS.mat = () => topbar('Materiali', { action: `<button class="icon-btn" data-act="newmat" aria-label="Nuovo materiale">${ic('plus')}</button>` }) + `<div class="wrap"><div id="mhead">${matHead()}</div><div id="mbody">${matBody()}</div></div>` + navHtml();
const redrawMat = () => { const y = scrollY, h = $('#mhead'), b = $('#mbody'); if (!h || !b) return render(); S.urls.forEach(u => URL.revokeObjectURL(u)); S.urls = []; h.innerHTML = matHead(); b.innerHTML = matBody(); scrollTo(0, y); };
const mphotoHtml = m => m.photo ? `<img class="mph" src="${puUrl(m.photo)}" alt=""><button type="button" class="chip" style="margin-top:6px" data-act="rmmphoto">Rimuovi foto</button>` : `<label class="mph fl" style="cursor:pointer">${ic('img')}<span>Foto</span><input type="file" accept="image/*" data-mphoto></label>`;
const msvcHtml = m => SERVICES.filter(s => s !== 'Altro').map(s => `<button type="button" class="chip ${(m.services || []).includes(s) ? 'on' : ''}" data-act="matsvc" data-v="${esc(s)}">${esc(s)}</button>`).join('');
VIEWS.matform = () => {
  const m = S.md;
  return topbar(m.id ? 'Materiale' : 'Nuovo materiale') + `<div class="wrap">
  <div class="card"><div style="display:flex;gap:14px;align-items:flex-start"><div id="mphoto" style="flex:none;width:96px;text-align:center">${mphotoHtml(m)}</div>
    <div style="flex:1;min-width:0"><label class="f" style="margin-top:0">Nome prodotto</label><input class="in" data-o="md" data-k="name" value="${esc(m.name)}" placeholder="Es: Sgrassatore 750 ml"></div></div>
    <label class="f">Categoria</label><select class="in" data-o="md" data-k="cat">${MCATS.map(c => `<option ${c === m.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
    <div class="two"><div><label class="f">Quanti ne dovresti avere</label><input class="in" type="number" inputmode="decimal" min="0" step="any" data-o="md" data-k="par" data-t="n" value="${m.par || ''}" placeholder="Es: 6"></div>
    <div><label class="f">Unità</label><select class="in" data-o="md" data-k="unit">${MUNITS.map(c => `<option ${c === m.unit ? 'selected' : ''}>${c}</option>`).join('')}</select></div></div>
    <div class="two"><div><label class="f">Quanti ne hai adesso</label><input class="in" type="number" inputmode="decimal" min="0" step="any" data-o="md" data-k="have" data-t="n" value="${m.have || ''}" placeholder="0"></div>
    <div><label class="f">Prezzo unitario € (facoltativo)</label><input class="in" type="number" inputmode="decimal" min="0" step="0.01" data-o="md" data-k="price" data-t="n" value="${m.price || ''}"></div></div>
    <label class="f">Dove comprarlo (facoltativo)</label><input class="in" data-o="md" data-k="supplier" value="${esc(m.supplier)}" placeholder="Es: Amazon, Leroy Merlin, ingrosso...">
    <label class="f">Link per comprarlo online (facoltativo)</label><input class="in" type="url" inputmode="url" data-o="md" data-k="link" value="${esc(m.link)}" placeholder="https://...">
    <label class="f">Serve per questi lavori (facoltativo)</label><div class="chips tight" id="msvc" style="flex-wrap:wrap;overflow:visible">${msvcHtml(m)}</div>
    ${(m.hist || []).length ? `<div class="meta" style="margin-top:12px">Ultimi inventari: ${m.hist.slice(-5).reverse().map(h => fmtD(h.d).slice(0, 5) + ': ' + nf(h.h)).join(' • ')}</div>` : ''}
  </div>
  ${m.id ? `<div class="row"><button class="btn dg" data-act="delmat">${ic('trash')} Elimina</button></div>` : ''}
  </div><div class="bbar"><button class="btn" data-act="savemat">Salva</button></div>`;
};
const newMat = () => ({ name: '', cat: MCATS[0], par: 0, have: 0, unit: 'pz', price: 0, supplier: '', link: '', photo: null, services: [], bought: false, hist: [] });
async function saveMat() {
  const m = S.md; m.name = (m.name || '').trim(); if (!m.name) return toast('Scrivi il nome del prodotto');
  if (!m.uid) m.uid = uid(); m.link = (m.link || '').trim(); await putRec('materials', m); await load(); toast('Salvato ✓'); goBack();
}
async function saveInv() {
  const d = todayStr(); let miss = 0;
  for (const m of S.materials) {
    const v = S.inv[m.id] !== undefined ? S.inv[m.id] : (m.bought ? m.par : m.have), n = Math.max(0, parseFloat(v) || 0), rec = await getRec('materials', m.id);
    rec.have = n; rec.bought = false; rec.hist = (rec.hist || []).filter(h => h.d !== d); rec.hist.push({ d, h: n }); rec.hist = rec.hist.slice(-12);
    if ((rec.par || 0) > n) miss++; await putRec('materials', rec);
  }
  S.inv = {}; await load(); S.mt = 'buy'; render(); toast(miss ? `Inventario salvato ✓ — mancano ${miss} articoli` : 'Inventario salvato ✓ — non manca niente');
}
function matText(list) {
  let t = `${cfgName()} — Materiale da acquistare\n${fmtD(todayStr())}\n`;
  matGroups(list).forEach(([c, l]) => { t += `\n${c.toUpperCase()}\n`; l.forEach(m => { t += `• ${m.name} — ${nf(matNeed(m))} ${m.unit || 'pz'}${m.supplier ? ' (' + m.supplier + ')' : ''}${m.link ? '\n  ' + safeUrl(m.link) : ''}\n`; }); });
  return t.trim();
}
const MR_ = 128;
async function makeMaterialsPdf(list) {
  const base = await pdfBase({ links: true }), imgs = new Map();
  for (const m of list) if (m.photo) { try { imgs.set(m.id, await blobImg(await asJpeg(m.photo))); } catch { } }
  const items = [{ k: 'title', t: 'Materiale da acquistare', h: TT_, need: TT_ + TH_ + MR_ + 62 }, { k: 'thead', c: 'm', h: TH_ }];
  let cat = null, i = 0;
  for (const [c, l] of matGroups(list)) { items.push({ k: 'mcat', t: c, h: 62, need: 62 + MR_ }); i = 0; l.forEach(m => items.push({ k: 'mrow', r: m, img: imgs.get(m.id), i: i++, h: MR_ })); }
  items.push({ k: 'tot', t: [['Articoli', String(list.length)]], h: 84 }, { k: 'gap', h: 14 });
  return renderFlowPdf({ ...base, items, title: 'Materiale da acquistare', right: fmtD(todayStr()), contRight: 'Materiale da acquistare • ' + fmtD(todayStr()), startY: 570, drawTop: x => {
    const cw = (PW - 2 * M - 20) / 2; infoCard(x, M, 385, cw, 124, 'Data', fmtD(todayStr()), false); infoCard(x, M + cw + 20, 385, cw, 124, 'Articoli da acquistare', String(list.length), true);
  } });
}
async function openMaterialsPdf() {
  const list = matBuyList(); if (!list.length) return toast('Non c’è niente da comprare');
  $('#modal').innerHTML = `<div class="modal"><div class="load"><div class="spin"></div>Preparazione del PDF...</div></div>`;
  history.pushState({ v: 'modal' }, '');
  try {
    const { jpegs, pdf } = await makeMaterialsPdf(list), urls = jpegs.map(q => URL.createObjectURL(q.blob)); S.mUrls = urls;
    S.pdf = { blob: pdf, name: `Materiale-da-comprare-${todayStr()}.pdf`, alt: `Materiale-da-comprare-${todayStr()}.pdf` };
    pdfModal(urls, 'Anteprima materiale');
  } catch (e) { console.error(e); closeModal(); toast('Problema nella creazione del PDF, riprova'); }
}

/* ====== ALTRO / IMPOSTAZIONI / BACKUP ====== */
VIEWS.more = () => {
  const lb = lastBackup();
  const it = (act, icon, t, m) => `<div class="mi" data-act="${act}"><i>${ic(icon)}</i><div><b>${t}</b><small>${m}</small></div>${ic('chev')}</div>`;
  const sec = (t, rows) => `<div class="dayh"><b>${t}</b></div><div class="daycard">${rows}</div>`;
  return topbar('Altro', { noback: true }) + `<div class="wrap">
    ${sec('Appartamenti', it('goapts', 'building', 'Appartamenti', S.apts.length + ' registrati') + it('goamats', 'jobs', 'Materiale appartamenti', 'Consumi, prezzi, scorte') + it('golaundry', 'jobs', 'Lavanderia', 'Kit, saldo e pagamenti') + it('gowag', 'send', 'Programma operatori (PDF)', 'Indirizzi, codici, video'))}
    ${sec('Clienti e squadra', it('gocompanies', 'building', 'Aziende', S.companies.length + ' clienti') + it('goworkers', 'users', 'Operatori', S.workers.length + ' • ore e pagamenti') + it('gosites', 'home', 'Condomini e sedi', S.sites.length + ' salvati'))}
    ${sec('Soldi', it('goincassi', 'euro', 'Da incassare', 'Pagamenti in sospeso') + it('goreport', 'chart', 'Report e utile', 'Mese, appartamento, operatore') + it('goprep', 'send', 'Rapporto per l’azienda (PDF)', 'Fine mese, con prezzo') + it('gomat', 'jobs', 'Materiali e acquisti', matBuyList().length ? matBuyList().length + ' da comprare' : 'Lista e inventario'))}
    ${sec('Impostazioni', it('settings', 'gear', 'Dati azienda', 'Nome, logo, telefono') + it('gocloud', 'ul', 'Link online foto e video', cloudCfg() ? 'Collegato ✓' : 'Non configurato') + it('pinset', 'shield', 'Blocco con codice', getCfg().pinh ? 'Attivo' : 'Non attivo'))}
    <div class="dayh"><b>Backup</b></div>
    <div class="card"><div class="hint">${lb ? 'Ultimo backup: <b>' + fmtD(iso(new Date(lb))) + '</b>' : '<b>Non hai ancora fatto nessun backup.</b>'} Salvalo su Google Drive o WhatsApp.</div>
      <button class="btn" data-act="backup">${ic('dl')} Crea backup</button>
      <label class="btn sec fl" style="margin-top:10px">${ic('ul')} Ripristina da un backup<input type="file" data-restore></label>
      <div class="note">Il ripristino <b>unisce</b> i dati, senza cancellare e senza doppioni.</div></div>
  </div>` + navHtml();
};
VIEWS.settings = () => {
  const c = S.cfgDraft || getCfg(); S.cfgDraft = c;
  return topbar('Dati della tua azienda') + `<div class="wrap">
    ${!getCfg().name ? `<div class="note" style="margin:0 0 14px">Benvenuto! Scrivi il nome della tua azienda e il tuo numero di telefono: compariranno in cima a ogni rapporto PDF. Puoi cambiarli quando vuoi.</div>` : ''}
    <div class="card">
      <label class="f">Nome azienda</label><input class="in" data-c="name" value="${esc(c.name)}" placeholder="Nome della tua azienda">
      <label class="f">Sottotitolo</label><input class="in" data-c="tagline" value="${esc(c.tagline)}">
      <label class="f">Telefono (appare nel rapporto)</label><input class="in" data-c="phone" inputmode="tel" value="${esc(c.phone)}" placeholder="+39 ...">
      <label class="f">Logo (facoltativo)</label>
      <div style="display:flex;gap:12px;align-items:center">
        <div class="logo-prev">${c.logo ? `<img src="${c.logo}" alt="">` : 'Logo'}</div>
        <div style="flex:1"><label class="btn sec fl" style="padding:10px">Scegli immagine<input type="file" accept="image/*" data-logo></label>
        ${c.logo ? `<button class="btn dg" style="padding:8px;margin-top:8px" data-act="rmlogo">Rimuovi logo</button>` : ''}</div>
      </div>
    </div>
    <button class="btn" data-act="savecfg">Salva</button>
    <div class="note">I dati e le foto sono salvati solo su questo telefono. Fai il backup spesso (scheda “Altro”).</div>
  </div>`;
};

/* --- backup: file unico con foto (formato binario CLBK0001) --- */
async function buildBackup() {
  const [jobs, companies, workers, entries, payments, sites, materials, presets, apts, amats, laundries, lmoves, lpays] = (await Promise.all(STORES.map(raw)));
  const blobs = []; let off = 0;
  const ref = b => { if (!b) return null; const r = { o: off, l: b.size, t: b.type }; blobs.push(b); off += b.size; return r; };
  const jobsOut = jobs.map(normJob).map(j => ({ ...j, pairs: j.pairs.map(p => ({ b: ref(p.b), a: ref(p.a) })), sb: (j.sb || []).map(ref), sa: (j.sa || []).map(ref), msgShot: ref(j.msgShot) }));
  const meta = { v: 1, created: Date.now(), cfg: getCfg(), jobs: jobsOut, companies, workers, entries, sites, presets, amats, laundries, lmoves, lpays, apts: apts.map(a => ({ ...a, video: ref(a.video) })), materials: materials.map(m => ({ ...m, photo: ref(m.photo) })), payments: payments.map(p => ({ ...p, file: ref(p.file) })) };
  const json = new TextEncoder().encode(JSON.stringify(meta));
  const head = new Uint8Array(12); head.set(new TextEncoder().encode('CLBK0001'), 0); new DataView(head.buffer).setUint32(8, json.length, true);
  return new Blob([head, json, ...blobs], { type: 'application/octet-stream' });
}
const mb = n => (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
async function openBackup() {
  toast('Preparazione backup...');
  const blob = await makeZip([{ name: 'backup.clbk', blob: await buildBackup() }]);
  const nm = (getCfg().name || 'registro').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'registro';
  S.bk = { blob, name: `Backup-${nm}-${todayStr()}.zip` };
  history.pushState({ v: 'modal' }, '');
  $('#modal').innerHTML = `<div class="modal"><div class="mh"><span>Backup pronto</span><button class="icon-btn" data-act="closem" aria-label="Chiudi">${ic('x')}</button></div>
    <div class="mb" style="justify-content:center"><div class="card" style="width:100%;max-width:520px;text-align:center">
      <div style="color:var(--p)">${ic('shield')}</div><b style="color:var(--p)">${esc(S.bk.name)}</b><div class="meta">${mb(blob.size)}</div>
      <div class="hint" style="margin-top:12px">Tocca “Salva / Invia” e scegli <b>Drive</b> o <b>WhatsApp</b> (invialo a te stesso). Per ripristinare, scegli questo stesso file in “Ripristina da un backup”: non serve aprirlo o decomprimerlo. Conserva il file in un posto sicuro.</div></div></div>
    <div class="mf"><button class="btn" data-act="bkshare">${ic('send')} Salva / Invia</button><button class="btn sec" style="width:auto;padding:15px 18px" data-act="bkdl" aria-label="Scarica">${ic('dl')}</button></div></div>`;
}
async function shareBackup() {
  const { blob, name } = S.bk, file = new File([blob], name, { type: 'application/zip' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); lsSet('cl_lastbackup', Date.now()); toast('Backup salvato ✓'); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  download(blob, name); lsSet('cl_lastbackup', Date.now()); toast('Backup scaricato ✓');
}
async function restoreBackup(file) {
  { const m = new Uint8Array(await file.slice(0, 30).arrayBuffer());
    if (m[0] === 0x50 && m[1] === 0x4b && m[2] === 3 && m[3] === 4) { const dv = new DataView(m.buffer), st = 30 + dv.getUint16(26, true) + dv.getUint16(28, true); file = file.slice(st, st + dv.getUint32(18, true)); } }
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (String.fromCharCode(...head.slice(0, 8)) !== 'CLBK0001') throw new Error('Formato non valido');
  const len = new DataView(head.buffer).getUint32(8, true), base = 12 + len;
  const meta = JSON.parse(await file.slice(12, base).text());
  const blobOf = async r => r ? new Blob([await file.slice(base + r.o, base + r.o + r.l).arrayBuffer()], { type: r.t || 'image/jpeg' }) : null;
  const cnt = { jobs: 0, workers: 0, entries: 0, payments: 0, companies: 0, sites: 0 };
  const have = {}; for (const st of STORES) have[st] = new Map((await raw(st)).map(r => [r.uid, r]));
  const wmap = {}, jmap = {};
  for (const w of meta.workers || []) { const ex = have.workers.get(w.uid); if (ex) wmap[w.id] = ex.id; else { const o = { ...w }; delete o.id; wmap[w.id] = await putRec('workers', o); cnt.workers++; } }
  for (const j of meta.jobs || []) {
    const ex = have.jobs.get(j.uid); if (ex) { jmap[j.id] = ex.id; continue; }
    const o = { ...j }; delete o.id; o.pairs = [];
    for (const p of j.pairs || []) o.pairs.push({ b: await blobOf(p.b), a: await blobOf(p.a) });
    o.sb = []; for (const r of j.sb || []) o.sb.push(await blobOf(r)); o.sa = []; for (const r of j.sa || []) o.sa.push(await blobOf(r)); o.msgShot = j.msgShot ? await blobOf(j.msgShot) : null;
    o.crew = (j.crew || []).map(c => ({ ...c, wid: wmap[c.wid] ?? c.wid }));
    jmap[j.id] = await putRec('jobs', o); cnt.jobs++;
  }
  for (const e of meta.entries || []) { if (have.entries.has(e.uid) || wmap[e.wid] === undefined) continue; const o = { ...e }; delete o.id; o.wid = wmap[e.wid]; o.jobId = e.jobId ? (jmap[e.jobId] ?? null) : null; await putRec('entries', o); cnt.entries++; }
  for (const p of meta.payments || []) { if (have.payments.has(p.uid) || wmap[p.wid] === undefined) continue; const o = { ...p }; delete o.id; o.file = await blobOf(p.file); o.wid = wmap[p.wid]; await putRec('payments', o); cnt.payments++; }
  for (const x of meta.sites || []) { if (have.sites.has(x.uid)) continue; const o = { ...x }; delete o.id; await putRec('sites', o); cnt.sites++; }
  for (const m of meta.materials || []) { if (have.materials.has(m.uid)) continue; const o = { ...m }; delete o.id; o.photo = m.photo ? await blobOf(m.photo) : null; await putRec('materials', o); cnt.materials = (cnt.materials || 0) + 1; }
  for (const p of meta.presets || []) { if (have.presets.has(p.uid)) continue; const o = { ...p }; delete o.id; await putRec('presets', o); }
  for (const [k, st] of [['amats', 'amats'], ['laundries', 'laundries'], ['lmoves', 'lmoves'], ['lpays', 'lpays']]) for (const r of meta[k] || []) { if (have[st].has(r.uid)) continue; const o = { ...r }; delete o.id; await putRec(st, o); }
  for (const a of meta.apts || []) { if (have.apts.has(a.uid)) continue; const o = { ...a }; delete o.id; o.video = a.video ? await blobOf(a.video) : null; await putRec('apts', o); }
  const names = new Map([...have.companies.values()].map(c => [lc(c.name), c]));
  for (const c of meta.companies || []) { const ex = names.get(lc(c.name)); if (ex) { if (c.aprice && !ex.aprice) { ex.aprice = c.aprice; await putRec('companies', ex); } continue; } const o = { ...c }; delete o.id; await putRec('companies', o); names.set(lc(c.name), o); cnt.companies++; }
  if (meta.cfg) { const cur = getCfg(), nc = { ...cur }; for (const k of Object.keys(meta.cfg)) if (meta.cfg[k] && (!cur[k] || cur[k] === DEF_CFG[k])) nc[k] = meta.cfg[k]; setCfg(nc); }
  return cnt;
}

/* ====== Link online (Cloudinary): foto e video ====== */
const cloudCfg = () => { const c = getCfg(), cloud = (c.cloud || '').trim(), preset = (c.preset || '').trim(); return cloud && preset ? { cloud, preset } : null; };
const useLinks = () => !!cloudCfg() && lsGet('cl_uselinks', '1') === '1';
const dlUrl = u => String(u).replace('/upload/', '/upload/fl_attachment/');
const safeSeg = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
const folderFor = (client, date) => `${safeSeg(getCfg().name || 'registro')}/${safeSeg(client)}/${date}`;
function cloudUpload(blob, o = {}) {
  return new Promise((res, rej) => {
    const cc = cloudCfg(); if (!cc) return rej(new Error('Link online non configurati'));
    const fd = new FormData(); fd.append('file', blob, o.name || 'file'); fd.append('upload_preset', cc.preset);
    if (o.folder) fd.append('folder', o.folder); if (o.tags) fd.append('tags', o.tags);
    const x = new XMLHttpRequest(); x.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(cc.cloud)}/auto/upload`);
    if (o.onProgress) x.upload.onprogress = e => { if (e.lengthComputable) o.onProgress(Math.min(99, Math.floor(e.loaded / e.total * 100))); };
    x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch { } if (x.status >= 200 && x.status < 300 && j.secure_url) res(j); else rej(new Error((j.error && j.error.message) || ('Errore ' + x.status))); };
    x.onerror = () => rej(new Error('Connessione assente o bloccata'));
    x.ontimeout = () => rej(new Error('Tempo scaduto')); x.timeout = 10 * 60 * 1000;
    x.send(fd);
  });
}
async function fp(blob) {
  try { const h = await crypto.subtle.digest('SHA-1', await blob.slice(0, 65536).arrayBuffer()); return blob.size + '-' + [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join(''); }
  catch { return blob.size + '-' + blob.type; }
}
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u8 => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function makeZip(files) {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), nm = enc.encode(f.name), crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    parts.push(h.buffer, nm, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
    c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
    cen.push(c.buffer, nm); off += 30 + nm.length + data.length;
  }
  const csz = cen.reduce((a, b) => a + b.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, e.buffer], { type: 'application/zip' });
}
const zipKey = async (k, fps) => { const h = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(fps.join('|'))); return `zip:${k}:` + [...new Uint8Array(h)].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join(''); };
async function zipKeys(job) {
  const out = {};
  for (const k of ['b', 'a']) { const bl = [...job.pairs.map(p => p[k]), ...(job[k === 'b' ? 'sb' : 'sa'] || [])].filter(Boolean); if (bl.length) out[k] = { blobs: bl, key: await zipKey(k, await Promise.all(bl.map(fp))) }; }
  return out;
}
async function ensureZips(job, status) {
  const ups = job.uploads = job.uploads || {}, zk = await zipKeys(job); let failed = 0, err = '', made = false;
  for (const k of ['b', 'a']) {
    const z = zk[k]; if (!z || ups[z.key]) continue;
    const lab = k === 'b' ? 'prima' : 'dopo';
    try {
      status(`Creo l’archivio ZIP delle foto ${lab}...`);
      const files = []; for (let i = 0; i < z.blobs.length; i++) { const jb = await asJpeg(z.blobs[i]); files.push({ name: `${lab}-${String(i + 1).padStart(2, '0')}.jpg`, blob: jb }); }
      const zb = await makeZip(files);
      status(`Caricamento ZIP foto ${lab}...`, 0);
      const r = await cloudUpload(zb, { name: `${lab}-${safeSeg(job.client)}-${job.date}.zip`, folder: folderFor(job.client, job.date), tags: 'registro-pulizie', onProgress: pc => status(`Caricamento ZIP foto ${lab}...`, pc) });
      ups[z.key] = r.secure_url; made = true;
    } catch (e) { failed++; err = e.message; }
  }
  if (made) { const rec = await getRec('jobs', job.id); if (rec) { rec.uploads = ups; await putRec('jobs', rec); } }
  return { failed, err };
}
const setLoad = (txt, pct) => { const l = $('#modal .load'); if (l) l.innerHTML = `<div class="spin"></div>${esc(txt)}${pct != null ? `<div class="bar big"><i style="width:${pct}%"></i></div>` : ''}`; };
async function ensureUploads(job, status) {
  const ups = job.uploads = job.uploads || {}, todo = [];
  const srcs = []; job.pairs.forEach(p => { if (p.b) srcs.push([p.b, 'b']); if (p.a) srcs.push([p.a, 'a']); }); (job.sb || []).forEach(b => srcs.push([b, 'b'])); (job.sa || []).forEach(b => srcs.push([b, 'a']));
  for (const [bl, k] of srcs) { const f = await fp(bl); if (!ups[f] && !todo.some(t => t[1] === f)) todo.push([bl, f, k]); }
  let failed = 0, err = '';
  for (let i = 0; i < todo.length; i++) {
    status(`Caricamento foto ${i + 1} di ${todo.length}...`, Math.round(i / todo.length * 100));
    try { const r = await cloudUpload(todo[i][0], { name: `${todo[i][2] === 'b' ? 'prima' : 'dopo'}-${i + 1}.jpg`, folder: folderFor(job.client, job.date), tags: 'registro-pulizie' }); ups[todo[i][1]] = r.secure_url; }
    catch (e) { failed = todo.length - i; err = e.message; break; }
  }
  if (todo.length) { const rec = await getRec('jobs', job.id); if (rec) { rec.uploads = ups; await putRec('jobs', rec); } }
  return { failed, total: todo.length, err };
}
const vidsHtml = () => (S.draft.videos || []).map((v, i) => `<div class="vid"><div style="flex:1;min-width:0"><b class="nm" style="font-size:14px">${esc(v.name)}</b>
  <div class="meta" style="margin:0">${mb(v.size || 0)} • ${v.err ? `<span style="color:var(--dg)">${esc(v.err)}</span>` : v.url ? '<span style="color:#1F6B3A">Caricato ✓</span>' : 'Caricamento ' + (v.pct || 0) + '%'}</div>
  ${!v.url && !v.err ? `<div class="bar"><i style="width:${v.pct || 0}%"></i></div>` : ''}</div>
  <button class="xbtn" data-act="rmvideo" data-i="${i}" aria-label="Rimuovi">✕</button></div>`).join('');
const redrawVids = () => { const el = $('#vids'); if (el) el.innerHTML = vidsHtml(); };
async function addVideos(files) {
  for (const f of files) {
    if (f.size > 100 * 1048576) { toast(`“${f.name}” supera i 100 MB: accorcialo o riducine la qualità`); continue; }
    const v = { id: uid(), name: f.name || 'video', size: f.size, pct: 0, url: '', err: '' }; S.draft.videos.push(v); redrawVids();
    try { const r = await cloudUpload(f, { name: f.name, folder: folderFor(S.draft.client || 'lavoro', S.draft.date), tags: 'registro-pulizie', onProgress: pc => { v.pct = pc; redrawVids(); } }); v.url = r.secure_url; v.pct = 100; }
    catch (e) { v.err = e.message; }
    redrawVids();
  }
}
VIEWS.cloud = () => {
  const c = getCfg();
  return topbar('Link online') + `<div class="wrap">
    <div class="hint">Con i link online le aziende possono <b>vedere e scaricare</b> foto e video direttamente dal PDF. I file vengono caricati su <b>Cloudinary</b> (servizio gratuito).</div>
    <div class="card"><h2>Collegamento Cloudinary</h2>
      <label class="f">Cloud name</label><input class="in" data-cl="cloud" value="${esc(c.cloud)}" placeholder="es: dxyz123abc" autocapitalize="off" autocomplete="off" spellcheck="false">
      <label class="f">Upload preset (unsigned)</label><input class="in" data-cl="preset" value="${esc(c.preset)}" placeholder="es: pulizie_app" autocapitalize="off" autocomplete="off" spellcheck="false">
      <button class="btn sec" style="margin-top:12px" data-act="cltest">Verifica collegamento</button><div id="cl-res" class="meta"></div></div>
    <div class="card"><h2>Come configurarlo (5 minuti)</h2><ol class="steps">
      <li>Vai su <b>cloudinary.com</b> e crea un account gratuito.</li>
      <li>Nella <b>Dashboard</b> copia il <b>Cloud name</b>.</li>
      <li>Apri <b>Settings → Upload → Upload presets</b> e tocca <b>Add upload preset</b>.</li>
      <li>Imposta <b>Signing mode: Unsigned</b>, salva e copia il <b>nome del preset</b>.</li>
      <li>Incolla qui sopra i due valori e tocca <b>Verifica collegamento</b>.</li></ol></div>
    <div class="note">Piano gratuito: foto fino a 10 MB (le tue vengono ridotte in automatico), video fino a 100 MB, 25 GB al mese tra spazio e traffico. I link sono pubblici ma impossibili da indovinare: condividili solo con l’azienda.</div></div>`;
};

/* ====== Anteprima PDF ====== */
function closeModal() { S.mUrls.forEach(u => URL.revokeObjectURL(u)); S.mUrls = []; $('#modal').innerHTML = ''; }
const safeName = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[\\/:*?"<>|]+/g, ' ').trim().replace(/\s+/g, '-');
async function openPreview(id) {
  const job = normJob(await getRec('jobs', id));
  $('#modal').innerHTML = `<div class="modal"><div class="load"><div class="spin"></div>Preparazione del rapporto...</div></div>`;
  history.pushState({ v: 'modal' }, '');
  try {
    const links = useLinks();
    if (links) {
      const r = await ensureUploads(job, setLoad);
      const zr = r.failed ? { failed: 0 } : await ensureZips(job, setLoad);
      if (zr.failed) toast('ZIP non creato (' + zr.err + '): il PDF avrà solo i link singoli');
      if (r.total || !zr.failed) { await load(); S.job = S.jobs.find(j => j.id === id) || S.job; }
      if (r.failed && !confirm(`Non è stato possibile caricare ${r.failed} foto online (${r.err}).\nCreare il PDF senza link per queste foto?`)) { history.back(); return; }
    }
    const { jpegs, pdf } = await makePdf(job, { links });
    const urls = jpegs.map(p => URL.createObjectURL(p.blob)); S.mUrls = urls;
    S.pdf = { jobId: job.id, blob: pdf, name: `Rapporto-${safeName(job.client)}-${job.date}.pdf`, alt: `Rapporto-${job.client.replace(/[^A-Za-z0-9]+/g, '') || 'x'}-${pad(job.no || job.id, 4)}-${job.date}.pdf`, job };
    pdfModal(urls, 'Anteprima rapporto');
  } catch (e) {
    console.error(e); closeModal(); toast('Problema nella creazione del rapporto, riprova');
  }
}
function pdfModal(urls, title) {
  $('#modal').innerHTML = `<div class="modal">
      <div class="mh"><span>${title}</span><button class="icon-btn" data-act="closem" aria-label="Chiudi">${ic('x')}</button></div>
      <div class="mb">${urls.map(u => `<img src="${u}" alt="">`).join('')}</div>
      <div class="mf"><button class="btn" data-act="share">${ic('send')} Invia (WhatsApp)</button><button class="btn sec" style="width:auto;padding:15px 18px" data-act="dl" aria-label="Scarica">${ic('dl')}</button></div></div>`;
}
async function ensureReceipts(ps, status) {
  let failed = 0, err = '', n = 0;
  for (const p of ps) {
    if (!p.file || p.rurl) continue;
    try { status('Caricamento ricevuta ' + (++n) + '...'); const r = await cloudUpload(p.file, { name: p.fname || 'ricevuta', folder: folderFor('operatori', p.date), tags: 'registro-pulizie' }); p.rurl = r.secure_url; const rec = await getRec('payments', p.id); if (rec) { rec.rurl = p.rurl; await putRec('payments', rec); } }
    catch (e) { failed++; err = e.message; }
  }
  return { failed, err };
}
async function savePayment() {
  const p = S.pd; if (!(p.amount > 0)) { toast('Inserisci l’importo'); return 0; }
  const o = { ...p, uid: p.uid || uid() }; delete o.amount0; const id = await putRec('payments', o); await load();
  const saved = S.payments.find(x => x.id === (o.id || id)); if (saved) S.pd = { ...saved, amount0: saved.amount };
  return (saved || {}).id || 0;
}
async function openPaymentPdf(pid) {
  const pm = S.payments.find(x => x.id === pid), w = pm && workerOf(pm.wid); if (!pm || !w) return;
  $('#modal').innerHTML = `<div class="modal"><div class="load"><div class="spin"></div>Preparazione della ricevuta...</div></div>`;
  history.pushState({ v: 'modal' }, '');
  try {
    const links = useLinks();
    if (links && pm.file) { const r = await ensureReceipts([pm], setLoad); if (r.failed) toast('Ricevuta non caricata (' + r.err + '): nel PDF sarà senza link'); }
    const { jpegs, pdf } = await makePaymentPdf(w, pm, { links });
    const urls = jpegs.map(q => URL.createObjectURL(q.blob)); S.mUrls = urls;
    S.pdf = { blob: pdf, name: `Ricevuta-${safeName(w.name)}-${pm.date}.pdf`, alt: `Ricevuta-${w.name.replace(/[^A-Za-z0-9]+/g, '') || 'operatore'}-${pm.date}.pdf` };
    pdfModal(urls, 'Anteprima ricevuta');
  } catch (e) { console.error(e); closeModal(); toast('Problema nella creazione della ricevuta, riprova'); }
}
async function openWorkerPdf(wid) {
  const w = workerOf(wid); if (!w) return;
  $('#modal').innerHTML = `<div class="modal"><div class="load"><div class="spin"></div>Preparazione del riepilogo...</div></div>`;
  history.pushState({ v: 'modal' }, '');
  try {
    const links = useLinks(), [from, to] = presetRange(S.wp), st = wStats(w.id, from, to);
    if (links) { const r = await ensureReceipts(st.ps, setLoad); if (r.failed) toast('Ricevute non caricate (' + r.err + '): nel PDF risulteranno senza link'); }
    const { jpegs, pdf } = await makeWorkerPdf(w, { links });
    const urls = jpegs.map(p => URL.createObjectURL(p.blob)); S.mUrls = urls;
    S.pdf = { blob: pdf, name: `Riepilogo-${safeName(w.name)}-${todayStr()}.pdf`, alt: `Riepilogo-${w.name.replace(/[^A-Za-z0-9]+/g, '') || 'operatore'}-${todayStr()}.pdf` };
    pdfModal(urls, 'Anteprima riepilogo');
  } catch (e) { console.error(e); closeModal(); toast('Problema nella creazione del riepilogo, riprova'); }
}
const dlName = () => /^[\x20-\x7E]+$/.test(S.pdf.name) ? S.pdf.name : S.pdf.alt;
function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function markSent() {
  const j = S.pdf && S.pdf.jobId && S.jobs.find(x => x.id === S.pdf.jobId);
  if (j && (j.status === 'done' || j.status === 'progress')) { const rec = await getRec('jobs', j.id); rec.status = 'sent'; await putRec('jobs', rec); await load(); if (S.job && S.job.id === j.id) S.job = S.jobs.find(x => x.id === j.id); }
}
async function sharePdf() {
  const { blob, name } = S.pdf;
  const file = new File([blob], name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); await markSent(); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  download(blob, dlName()); await markSent(); toast('File scaricato — invialo da WhatsApp come allegato');
}
async function shareText(text) {
  if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank');
}
function workerSummary(w) {
  const [from, to] = presetRange(S.wp), st = wStats(w.id, from, to), bal = wBalance(w.id);
  const lab = S.wp === 'month' ? 'questo mese' : S.wp === 'lastmonth' ? 'mese scorso' : 'tutto il periodo';
  let t = `Riepilogo ore — ${w.name}\nPeriodo: ${lab}\n\n`;
  st.es.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(e => { t += `${fmtD(e.date)} • ${[e.client, e.place].filter(Boolean).join(' – ') || '—'} • ${e.fix ? 'a corpo ' + eur(e.rate) : nf(e.hours) + ' h × ' + eur(e.rate) + ' = ' + eur(e.hours * e.rate)}\n`; });
  t += `\nOre totali: ${nf(st.hours)}\nMaturato: ${eur(st.earned)}\nPagato: ${eur(st.paid)}\n`;
  if (st.ps.length) { t += '\nPagamenti:\n'; st.ps.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach(p => { t += `${fmtD(p.date)} • ${eur(p.amount)}${p.note ? ' (' + p.note + ')' : ''}\n`; }); }
  t += `\n${bal >= 0 ? 'Saldo da pagare' : 'Anticipo già dato'} (totale): ${eur(Math.abs(bal))}`;
  return t;
}

/* ====== Eventi ====== */
const newJobDraft = () => ({ bnb: null, ownerName: '', ownerPhone: '', floor: '', timeEnd: '', msgShot: null, sb: [], sa: [], status: 'done', due: '', received: 0, expenses: [], siteUid: '', time: '', showHours: true, flat: false, serviceOther: '', client: S.f.company !== 'all' ? S.f.company : '', date: todayStr(), location: '', service: SERVICES[0], workers: 2, hours: 4, notes: '', pairs: [], rate: 0, crew: [], videos: [], uploads: {} });
function applyCompanyRate() {
  const d = S.draft, c = compOf(d.client);
  if (c && !d.flatTouched && !d.id) d.flat = c.basis === 'flat';
  if (c && c.rate > 0 && !d.rateTouched) d.rate = c.rate;
  const pb = $('#f-pricebox'); if (pb) pb.innerHTML = priceHtml();
  updateSums();
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
  const a = t.dataset.act, d = t.dataset;
  try {
    if (a === 'tab') go(d.v, {}, 'root');
    else if (a === 'back') goBack();
    else if (a === 'new') { $('.psheet')?.remove(); go('form', { draft: newJobDraft() }); }
    else if (a === 'plus') plusSheet();
    else if (a === 'shx') $('.psheet')?.remove();
    else if (a === 'jtab') { S.jt = d.v; S.jlim = 40; render(); }
    else if (a === 'jmore') { S.jlim = (S.jlim || 40) + 40; redrawHome(); }
    else if (a === 'grp') { S.open = S.open || {}; S.open[d.k] = !S.open[d.k]; redrawHome(); }
    else if (a === 'gocompanies') go('companies');
    else if (a === 'goworkers') go('workers');
    else if (a === 'settings') go('settings', { cfgDraft: null });
    else if (a === 'preset') { const [f, to] = presetRange(d.k); S.f.from = f; S.f.to = to; { const df = $('[data-fd=from]'), dt = $('[data-fd=to]'); if (df) df.value = f; if (dt) dt.value = to; } redrawHome(); }
    else if (a === 'ftoggle') { S.fOpen = !S.fOpen; render(); }
    else if (a === 'cfilter') { S.f.company = d.v; redrawHome(); }
    else if (a === 'resetf') { S.f = { q: '', n: '', st: 'all', from: '', to: '', company: 'all' }; render(); }
    else if (a === 'open') go('detail', { job: S.jobs.find(j => j.id == d.id) });
    else if (a === 'goprep') go('prep', { pr: { co: '', from: presetRange('month')[0], to: todayStr(), price: false, iva: false } });
    else if (a === 'compreport') go('prep', { pr: { co: S.cd.oldName || S.cd.name, from: presetRange('month')[0], to: todayStr(), price: false, iva: false } });
    else if (a === 'prpreset') { const [f, t] = presetRange(d.k); S.pr.from = f; S.pr.to = t; render(); }
    else if (a === 'prtoggle') { S.pr[d.k] = !S.pr[d.k]; if (!S.pr.price) S.pr.iva = false; render(); }
    else if (a === 'prpdf') await openPeriodPdf();
    else if (a === 'link') { /* link normale: apre Maps o la chiamata */ }
    else if (a === 'rmmsg') { S.draft.msgShot = null; redrawMsg(); }
    else if (a === 'rmsolo') { S.draft[d.k === 'b' ? 'sb' : 'sa'].splice(+d.i, 1); redrawSolo(); }
    else if (a === 'fst') { S.f.st = d.v; render(); }
    else if (a === 'gomat') go('mat', { mt: 'buy', mc: 'all', ms: '', inv: {} });
    else if (a === 'goinv') go('mat', { mt: 'inv', mc: 'all', ms: '', inv: {} });
    else if (a === 'mtab') { S.mt = d.v; redrawMat(); }
    else if (a === 'mcat') { S.mc = d.v; redrawMat(); }
    else if (a === 'newmat') go('matform', { md: newMat() });
    else if (a === 'matedit') go('matform', { md: (m => ({ ...m, services: [...(m.services || [])], hist: [...(m.hist || [])] }))(S.materials.find(x => x.id == d.id)) });
    else if (a === 'matbuy') { const r = await getRec('materials', +d.id); r.bought = !r.bought; await putRec('materials', r); await load(); redrawMat(); }
    else if (a === 'saveinv') await saveInv();
    else if (a === 'matpdf') await openMaterialsPdf();
    else if (a === 'mattext') await shareText(matText(matBuyList()));
    else if (a === 'savemat') await saveMat();
    else if (a === 'delmat') { if (confirm('Eliminare questo materiale?')) { await delRec('materials', S.md.id); await load(); toast('Eliminato'); goBack(); } }
    else if (a === 'rmmphoto') { S.md.photo = null; $('#mphoto').innerHTML = mphotoHtml(S.md); }
    else if (a === 'matsvc') { const b = S.md.services = S.md.services || [], i = b.indexOf(d.v); i < 0 ? b.push(d.v) : b.splice(i, 1); $('#msvc').innerHTML = msvcHtml(S.md); }
    else if (a === 'goagenda') go('agenda', { ag: weekStart(todayStr()) });
    else if (a === 'goincassi') go('incassi');
    else if (a === 'goreport') go('report', { rp: { m: todayStr().slice(0, 7), c: 'all' } });
    else if (a === 'gosites') go('sites', { sq: '' });
    else if (a === 'newsite') go('site', { sd: { name: '', address: '', manager: '', phone: '', apts: 0, bagDays: [], access: '', client: '', note: '' } });
    else if (a === 'site') go('site', { sd: { ...S.sites.find(x => x.id == d.id) } });
    else if (a === 'savesite') await saveSite();
    else if (a === 'delsite') { if (confirm('Eliminare questo condominio? I lavori collegati restano.')) { await delRec('sites', S.sd.id); await load(); toast('Eliminato'); goBack(); } }
    else if (a === 'bagday') { const b = S.sd.bagDays = S.sd.bagDays || [], v = +d.v, i = b.indexOf(v); i < 0 ? b.push(v) : b.splice(i, 1); $('#bagd').innerHTML = bagChips(S.sd); }
    else if (a === 'sitejob') { const x = S.sd; go('form', { draft: { ...newJobDraft(), siteUid: x.uid, location: x.address || x.name, client: x.client || '', service: 'Pulizia scale condominiali' } }); if (x.client) applyCompanyRate(); }
    else if (a === 'agprev') { S.ag = addDays(S.ag, -7); render(); }
    else if (a === 'agnext') { S.ag = addDays(S.ag, 7); render(); }
    else if (a === 'agtoday') { S.ag = weekStart(todayStr()); render(); }
    else if (a === 'newappt') go('form', { draft: { ...newJobDraft(), status: 'agreed', date: d.d } });
    else if (a === 'sharedday') { const t = dayPlanText(d.d).replace(/\\n/g, '\n'); try { if (navigator.share) await navigator.share({ text: t }); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank'); } catch (e) { } }
    else if (a === 'setstatus' || a === 'markpaid') await setStatus(S.job.id, a === 'markpaid' ? 'paid' : d.v);
    else if (a === 'addexp') { S.draft.expenses.push({ id: uid(), label: '', amount: 0 }); redrawExp(); }
    else if (a === 'rmexp') { S.draft.expenses.splice(+d.i, 1); redrawExp(); }
    else if (a === 'setflat') { S.draft.flat = d.v === '1'; S.draft.flatTouched = true; const pb = $('#f-pricebox'); if (pb) pb.innerHTML = priceHtml(); bnbRefresh(); updateSums(); }
    else if (a === 'swhours') { S.draft.showHours = S.draft.showHours === false; $('#hrs-sw').classList.toggle('on', S.draft.showHours); $('#hrs-meta').textContent = S.draft.showHours ? 'Visibili nel rapporto' : 'Nascosti: il cliente non vede operatori e ore'; }
    else if (a === 'hourstoggle') { const rec = await getRec('jobs', S.job.id); rec.showHours = rec.showHours === false; await putRec('jobs', rec); await load(); S.job = S.jobs.find(j => j.id === rec.id) || S.job; render(); toast(rec.showHours ? 'Operatori e ore visibili nel PDF' : 'Operatori e ore nascosti nel PDF'); }
    else if (a === 'edit') go('form', { draft: { ...S.job, rateTouched: true, flat: S.job.basis === 'flat', flatTouched: true, expenses: S.job.expenses.map(x => ({ ...x })), service: SERVICES.includes(S.job.service) ? S.job.service : 'Altro', serviceOther: SERVICES.includes(S.job.service) ? '' : S.job.service, pairs: S.job.pairs.map(p => ({ b: p.b, a: p.a })), sb: (S.job.sb || []).slice(), sa: (S.job.sa || []).slice(), crew: S.job.crew.map(c => ({ ...c })), videos: S.job.videos.map(v => ({ ...v })), uploads: { ...S.job.uploads }, bnb: S.job.bnb ? JSON.parse(JSON.stringify(S.job.bnb)) : null, apt: S.job.apt ? JSON.parse(JSON.stringify(S.job.apt)) : null } });
    else if (a === 'pickclient') { S.draft.client = d.v; $('#f-client').value = d.v; applyCompanyRate(); }
    else if (a === 'step') {
      const f = d.f, dl = parseFloat(d.d), min = f === 'workers' ? 1 : 0.5;
      S.draft[f] = Math.max(min, Math.round(((parseFloat(S.draft[f]) || 0) + dl) * 2) / 2);
      if (f === 'workers') S.draft[f] = Math.round(S.draft[f]);
      $('#f-' + f).value = S.draft[f];
      if (f === 'hours') { S.draft.crew.forEach(c => { if (!c.ht) c.hours = S.draft.hours; }); redrawCrew(); } else updateSums();
    }
    else if (a === 'addcrew') { S.draft.crew.push({ wid: '', hours: S.draft.hours, rate: 0 }); redrawCrew(); }
    else if (a === 'rmcrew') { S.draft.crew.splice(+d.i, 1); redrawCrew(); }
    else if (a === 'quickworker') go('wform', { wd: { name: '', rate: 0, phone: '', note: '' } });
    else if (a === 'mv') {
      const P = S.draft.pairs, i = +d.i, j = i + (+d.d);
      if (j >= 0 && j < P.length) { const tmp = P[i][d.k]; P[i][d.k] = P[j][d.k]; P[j][d.k] = tmp; redrawPairs(); }
    }
    else if (a === 'rmslot') { S.draft.pairs[+d.i][d.k] = null; redrawPairs(); }
    else if (a === 'rmpair') { S.draft.pairs.splice(+d.i, 1); redrawPairs(); }
    else if (a === 'addpair') { S.draft.pairs.push({ b: null, a: null }); redrawPairs(); }
    else if (bnbClick(a, d)) { }
    else if (await aptClick(a, d)) { }
    else if (a === 'bnbsavepreset') await bnbSavePreset();
    else if (a === 'bnbdelpreset') { const p = S.presets.find(x => x.uid === S.bpsel); if (p && confirm('Eliminare il preset “' + p.name + '”?')) { await delRec('presets', p.id); S.bpsel = ''; await load(); $('#bnb-preset').innerHTML = bnbPresetHtml(); toast('Preset eliminato'); } }
    else if (a === 'bnbded') bnbDedSheet(S.job);
    else if (a === 'dedok') await bnbDedApply(+d.id);
    else if (a === 'save') await saveJob();
    else if (a === 'zoom') { const lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = `<button type="button" class="lbx" aria-label="Chiudi">✕</button><div class="lbc"><img src="${d.src}" alt=""></div>`; lb.querySelector('.lbx').onclick = () => lb.remove(); lb.querySelector('.lbc').onclick = ev => { if (ev.target.tagName === 'IMG') lb.classList.toggle('z'); else lb.remove(); }; document.body.appendChild(lb); }
    else if (a === 'pdf') await openPreview(+d.id);
    else if (a === 'closem') { if (history.state && history.state.v === 'modal') history.back(); else closeModal(); }
    else if (a === 'share') await sharePdf();
    else if (a === 'dl') download(S.pdf.blob, dlName());
    else if (a === 'del') {
      if (confirm('Vuoi davvero eliminare questo lavoro? Verranno eliminate anche le ore degli operatori collegate.')) {
        for (const en of S.entries.filter(x => x.jobId === +d.id)) await delRec('entries', en.id);
        await delRec('jobs', +d.id); await load(); toast('Eliminato'); goBack();
      }
    }
    else if (a === 'savecfg') { setCfg(S.cfgDraft); S.cfgDraft = null; toast('Salvato'); if (S.stack.length) goBack(); else go('home', {}, 'root'); }
    else if (a === 'rmlogo') { S.cfgDraft.logo = ''; render(); }
    /* aziende */
    else if (a === 'newcompany') go('company', { cd: { name: '', rate: 0, basis: 'worker', note: '', logo: '', contacts: [], office: '', warehouse: '', piva: '', cf: '', pec: '', sdi: '' } });
    else if (a === 'addcontact') { (S.cd.contacts = S.cd.contacts || []).push({ name: '', role: '', phone: '' }); $('#cts').innerHTML = ctsHtml(S.cd); }
    else if (a === 'rmcontact') { S.cd.contacts.splice(+d.i, 1); $('#cts').innerHTML = ctsHtml(S.cd); }
    else if (a === 'rmclogo') { S.cd.logo = ''; $('#clogo').innerHTML = clogoHtml(S.cd); }
    else if (a === 'company') { const c = S.companies.find(x => x.id == d.id); go('company', { cd: { ...c, contacts: (c.contacts || []).map(x => ({ ...x })), oldName: c.name } }); }
    else if (a === 'savecomp') await saveCompany();
    else if (a === 'delcomp') {
      if (S.jobs.some(j => j.client === S.cd.oldName)) return toast('Questa azienda ha dei lavori registrati: non si può eliminare');
      if (confirm('Eliminare questa azienda?')) { await delRec('companies', S.cd.id); await load(); goBack(); }
    }
    else if (a === 'compjobs') { S.f = { q: '', n: '', st: 'all', from: '', to: '', company: S.cd.oldName }; go('jobs', { jt: 'all' }, 'root'); }
    /* operatori */
    else if (a === 'toggleself') { const on = !(S.wd.self || /^ahmed\s+khaled$/i.test((S.wd.name || '').trim())); S.wd.self = on; e.target.closest('.switch').classList.toggle('on', on); }
    else if (a === 'newworker') go('wform', { wd: { name: '', rate: 0, phone: '', note: '' } });
    else if (a === 'worker') go('worker', { wid: +d.id, wp: 'all' });
    else if (a === 'editworker') go('wform', { wd: { ...workerOf(S.wid) } });
    else if (a === 'saveworker') await saveWorker();
    else if (a === 'delworker') {
      if (confirm('Eliminare questo operatore con tutte le sue ore e i suoi pagamenti?')) {
        const id = S.wd.id;
        for (const x of S.entries.filter(x => x.wid === id)) await delRec('entries', x.id);
        for (const x of S.payments.filter(x => x.wid === id)) await delRec('payments', x.id);
        await delRec('workers', id); await load(); go('workers', {}, 'root');
      }
    }
    else if (a === 'wperiod') { S.wp = d.k; render(); }
    else if (a === 'wsummary') await openWorkerPdf(S.wid);
    else if (a === 'openreceipt') { if (S.pd.file) { const u = URL.createObjectURL(S.pd.file); window.open(u, '_blank'); setTimeout(() => URL.revokeObjectURL(u), 60000); } }
    else if (a === 'rmreceipt') { S.pd.file = null; S.pd.fname = ''; S.pd.rurl = ''; render(); }
    else if (a === 'newentry') { const w = workerOf(S.wid); go('eform', { ed: { wid: S.wid, date: todayStr(), hours: 0, rate: w.rate || 0, client: '', place: '', note: '' } }); }
    else if (a === 'editentry') {
      const en = S.entries.find(x => x.id == d.id);
      if (en.jobId) { const j = S.jobs.find(x => x.id === en.jobId); if (j) return go('detail', { job: j }); }
      go('eform', { ed: { ...en } });
    }
    else if (a === 'saveentry') {
      const en = S.ed; if (!(en.hours > 0)) return toast('Inserisci le ore lavorate');
      const o = { ...en, uid: en.uid || uid() }; await putRec('entries', o); await load(); toast('Salvato ✓'); goBack();
    }
    else if (a === 'delentry') { if (confirm('Eliminare queste ore?')) { await delRec('entries', S.ed.id); await load(); goBack(); } }
    else if (a === 'newpay') go('pform', { pd: { wid: S.wid, date: todayStr(), amount: 0, note: '' } });
    else if (a === 'editpay') { const p = S.payments.find(x => x.id == d.id); go('pform', { pd: { ...p, amount0: p.amount } }); }
    else if (a === 'payall') { S.pd.amount = num(d.v); $('#p-amount').value = S.pd.amount; }
    else if (a === 'savepay') { if (await savePayment()) { toast('Pagamento salvato ✓'); goBack(); } }
    else if (a === 'savepaysend') { const id = await savePayment(); if (id) await openPaymentPdf(id); }
    else if (a === 'delpay') { if (confirm('Eliminare questo pagamento?')) { await delRec('payments', S.pd.id); await load(); goBack(); } }
    /* link online */
    else if (a === 'gocloud') go('cloud');
    else if (a === 'linkstoggle') { lsSet('cl_uselinks', lsGet('cl_uselinks', '1') === '1' ? '0' : '1'); render(); }
    else if (a === 'rmvideo') { S.draft.videos.splice(+d.i, 1); redrawVids(); }
    else if (a === 'cltest') {
      const r = $('#cl-res'); r.textContent = 'Verifica in corso...';
      const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d').fillRect(0, 0, 8, 8);
      try { const b = await new Promise(rs => c.toBlob(rs, 'image/png')); const j = await cloudUpload(b, { name: 'test.png', folder: 'test', tags: 'test' }); r.innerHTML = '<span style="color:#1F6B3A"><b>Collegamento OK ✓</b></span>'; toast('Collegamento OK ✓'); }
      catch (e) { r.innerHTML = `<span style="color:var(--dg)"><b>Non funziona:</b> ${esc(e.message)}</span>`; }
    }
    /* backup */
    else if (a === 'backup') await openBackup();
    else if (a === 'bkshare') await shareBackup();
    else if (a === 'bkdl') { download(S.bk.blob, S.bk.name); lsSet('cl_lastbackup', Date.now()); toast('Backup scaricato ✓'); }
  } catch (err) { console.error(err); toast('Errore: ' + (err && err.message || err)); }
});


/* ====== Scelta sorgente foto: Galleria / File / Fotocamera ====== */
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('input[type=file]');
  if (!el || !/image/.test(el.accept || '') || el.matches('[data-video],[data-restore]')) return;
  if (el._go) { el._go = false; return; }
  e.preventDefault(); e.stopPropagation();
  document.querySelectorAll('.psheet').forEach(n => n.remove());
  const sh = document.createElement('div'); sh.className = 'psheet';
  sh.innerHTML = `<div class="pbox"><b>Aggiungi foto da...</b>
    <button data-p="g">🖼️ <span>Galleria<small>le foto del telefono</small></span></button>
    <button data-p="f">📁 <span>File / Cartella<small>scegli da una cartella</small></span></button>
    <button data-p="c">📷 <span>Scatta una foto<small>apri la fotocamera</small></span></button>
    <button class="cx" data-p="x">Annulla</button></div>`;
  sh.addEventListener('click', ev => {
    const b = ev.target.closest('[data-p]'), k = b ? b.dataset.p : (ev.target === sh ? 'x' : null); if (!k) return;
    sh.remove(); if (k === 'x') return;
    const oa = el.getAttribute('accept');
    if (k === 'g') { el.setAttribute('accept', 'image/*'); el.removeAttribute('capture'); }
    else if (k === 'f') { el.removeAttribute('accept'); el.removeAttribute('capture'); }
    else { el.setAttribute('accept', 'image/*'); el.setAttribute('capture', 'environment'); }
    el._go = true; el.click();
    setTimeout(() => { el._go = false; if (oa === null) el.removeAttribute('accept'); else el.setAttribute('accept', oa); el.removeAttribute('capture'); }, 800);
  });
  document.body.appendChild(sh);
}, true);

document.addEventListener('input', e => {
  const el = e.target, ds = el.dataset;
  if (ds.cl !== undefined) { const c = getCfg(); c[ds.cl] = el.value.trim(); setCfg(c); return; }
  if (ds.mh !== undefined) { S.inv[ds.mh] = el.value; const m = S.materials.find(x => x.id == ds.mh), n = Math.max(0, (m.par || 0) - (parseFloat(el.value) || 0)), t = $('#mn-' + ds.mh); if (t) { t.textContent = n > 0 ? 'Mancano ' + nf(n) : 'OK ✓'; t.className = n > 0 ? 'bad' : 'ok'; } return; }
  if (ds.sq !== undefined) { S.sq = el.value; const l = $('#slist'); if (l) l.innerHTML = sitesList(S.sites.filter(x => !lc(S.sq) || lc(x.name + ' ' + x.address + ' ' + x.manager).includes(lc(S.sq)))); return; }
  if (ds.fn !== undefined) { S.f.n = el.value; redrawHome(); return; }
  if (ds.fq !== undefined) { S.f.q = el.value; redrawHome(); return; }
  if (ds.fd) { S.f[ds.fd] = el.value; redrawHome(); return; }
  if (ds.ct !== undefined && S.cd) { const [i, k] = ds.ct.split(':'); if (S.cd.contacts[+i]) S.cd.contacts[+i][k] = el.value; return; }
  if (bnbInput(el)) return;
  if (aptInput(el)) return;
  if (ds.f && S.draft) {
    const f = ds.f, v = el.value, numeric = ['workers', 'hours', 'rate'].includes(f);
    S.draft[f] = numeric ? (parseFloat(v) || 0) : v;
    if (f === 'rate' || f === 'floor') syncDup(f, el);
    if (f === 'rate') { const xt = $('#bnb-xtot'); if (xt && S.draft.bnb) xt.innerHTML = bnbXTot(); }
    if (f === 'service') { onServiceChange(v); return; }
    if (f === 'timeEnd' || f === 'time') { const t = $('#bnb-time'); if (t && S.draft.bnb) t.innerHTML = bnbTimeHtml(); }
    if (f === 'rate') S.draft.rateTouched = true;
    if (f === 'siteUid') { const x = siteOf(v); if (x) { const d = S.draft; d.location = x.address || x.name; if (x.client) { d.client = x.client; d.rateTouched = false; } if (!d.id && d.service === SERVICES[0]) d.service = 'Pulizia scale condominiali'; const y = scrollY; render(); scrollTo(0, y); if (x.client) applyCompanyRate(); } return; }
    if (f === 'hours') { S.draft.crew.forEach(c => { if (!c.ht) c.hours = S.draft.hours; }); redrawCrew(); }
    else if (numeric) updateSums();
    return;
  }
  if (ds.exp && S.draft) {
    const [i, k] = ds.exp.split(':'), x = S.draft.expenses[+i]; if (!x) return;
    x[k] = k === 'amount' ? (parseFloat(el.value) || 0) : el.value; updateSums(); return;
  }
  if (ds.crew && S.draft) {
    const [i, k] = ds.crew.split(':'), c = S.draft.crew[+i]; if (!c || k === 'wid') return;
    c[k] = parseFloat(el.value) || 0; if (k === 'hours') c.ht = true;
    const tot = el.closest('.crew').querySelector('.ctot b'); if (tot) tot.textContent = eur(c.hours * c.rate); updateSums(); return;
  }
  if (ds.o && S[ds.o]) {
    S[ds.o][ds.k] = ds.t === 'n' ? (parseFloat(el.value) || 0) : el.value;
    if (ds.sum === 'ed') { const t = $('#e-total'); if (t) t.innerHTML = entryTotal(); }
  }
  if (ds.c && S.cfgDraft) S.cfgDraft[ds.c] = el.value;
});

async function addBulk(k, files) {
  toast('Preparazione foto...');
  const P = S.draft.pairs;
  for (const f of files) {
    let blob; try { blob = await resizeBlob(f, 1800, 0.86); } catch { toast('Foto non supportata'); continue; }
    let idx = P.findIndex(p => !p[k]);
    if (idx < 0) { P.push({ b: null, a: null }); idx = P.length - 1; }
    P[idx][k] = blob;
  }
  redrawPairs();
}
document.addEventListener('change', async e => {
  const el = e.target, ds = el.dataset;
  try {
    if (ds.bps !== undefined) { bnbApplyPreset(el.value); return; }
    if (await aptChange(el)) return;
    if (ds.rp) { S.rp[ds.rp] = el.value; render(); return; }
    if (ds.ms !== undefined) { S.ms = el.value; redrawMat(); return; }
    if (el.matches('input[data-mphoto]') && el.files[0]) { const f = el.files[0]; el.value = ''; S.md.photo = await resizeBlob(f, 700, 0.82); $('#mphoto').innerHTML = mphotoHtml(S.md); return; }
    if (ds.pr && S.pr) { S.pr[ds.pr] = el.value; render(); return; }
    if (el.matches('[data-jrec],[data-jdue]') && S.job) {
      const rec = await getRec('jobs', S.job.id); normJob(rec);
      if (el.matches('[data-jrec]')) { rec.received = Math.max(0, num(el.value)); if (revenue(rec) > 0 && rec.received >= revenue(rec)) rec.status = 'paid'; else if (rec.status === 'paid') rec.status = 'sent'; }
      else rec.due = el.value;
      await putRec('jobs', rec); await load(); S.job = S.jobs.find(j => j.id === rec.id) || S.job; render();
    }
    else if (ds.chg === 'client') { S.draft.client = el.value; applyCompanyRate(); }
    else if (ds.crew && S.draft) {
      const [i, k] = ds.crew.split(':'), c = S.draft.crew[+i];
      if (k === 'wid') { c.wid = +el.value || ''; const w = workerOf(c.wid); if (w && w.rate > 0) c.rate = w.rate; redrawCrew(); }
    }
    else if (ds.o && S[ds.o] && el.tagName === 'SELECT') { S[ds.o][ds.k] = el.value; }
    else if (el.matches('input[data-receipt]') && el.files.length) {
      const f = el.files[0]; el.value = '';
      if (f.size > 15 * 1048576) return toast('File troppo grande (max 15 MB)');
      S.pd.file = f.type.startsWith('image/') ? await resizeBlob(f, 1800, 0.85) : f; S.pd.fname = f.name || 'ricevuta'; S.pd.rurl = ''; render(); toast('Ricevuta allegata ✓');
    }
    else if (el.matches('input[data-video]') && el.files.length) { const fs = [...el.files]; el.value = ''; await addVideos(fs); }
    else if (el.matches('input[data-clogo]') && el.files[0]) { const f = el.files[0]; el.value = ''; S.cd.logo = await blobToDataURL(await resizeBlob(f, 256, 0.9, 'image/png')); $('#clogo').innerHTML = clogoHtml(S.cd); }
    else if (el.matches('input[data-msg]') && el.files[0]) { const f = el.files[0]; el.value = ''; S.draft.msgShot = await resizeBlob(f, 1400, 0.85); redrawMsg(); }
    else if (el.matches('input[data-solo]') && el.files.length) {
      const k = ds.solo, fs = [...el.files].sort((p, q) => (p.lastModified - q.lastModified) || p.name.localeCompare(q.name, undefined, { numeric: true })); el.value = ''; toast('Preparazione foto...');
      const arr = S.draft[k === 'b' ? 'sb' : 'sa'];
      for (const f of fs) { try { arr.push(await resizeBlob(f, 1800, 0.86)); } catch { toast('Foto non supportata'); } }
      redrawSolo();
    }
    else if (el.matches('input[data-bulk]') && el.files.length) {
      const fs = [...el.files].sort((p, q) => (p.lastModified - q.lastModified) || p.name.localeCompare(q.name, undefined, { numeric: true })), k = ds.bulk; el.value = ''; await addBulk(k, fs);
    }
    else if (el.matches('input[data-slot]') && el.files[0]) {
      const [k, i] = ds.slot.split(':'), f = el.files[0]; el.value = '';
      S.draft.pairs[+i][k] = await resizeBlob(f, 1800, 0.86); redrawPairs();
    }
    else if (el.matches('input[data-logo]') && el.files[0]) {
      const b = await resizeBlob(el.files[0], 320, 0.9, 'image/png');
      S.cfgDraft.logo = await blobToDataURL(b); render();
    }
    else if (el.matches('input[data-restore]') && el.files[0]) {
      const f = el.files[0]; el.value = '';
      if (!confirm('Unire i dati del backup “' + f.name + '” a quelli presenti?')) return;
      toast('Ripristino in corso...');
      const c = await restoreBackup(f); await load(); render();
      toast(`Ripristinati: ${c.jobs} lavori, ${c.workers} operatori, ${c.entries} ore, ${c.payments} pagamenti`);
    }
  } catch (err) { console.error(err); toast('Errore: ' + (err && err.message || err)); }
});

/* --- salvataggi --- */
async function saveCompany() {
  const c = S.cd; c.name = (c.name || '').trim();
  if (!c.name) return toast('Scrivi il nome dell’azienda');
  const dup = S.companies.find(x => lc(x.name) === lc(c.name) && x.id !== c.id);
  if (dup) return toast('Esiste già un’azienda con questo nome');
  const prev = c.id ? S.companies.find(x => x.id === c.id) : null;
  const o = { ...c, uid: c.uid || uid(), rate: c.rate || 0 }; delete o.oldName;
  await putRec('companies', o);
  if (prev) {
    const renamed = prev.name !== c.name, rateChanged = (prev.rate || 0) !== o.rate || prev.basis !== o.basis;
    const mine = S.jobs.filter(j => j.client === prev.name);
    const applyRate = rateChanged && mine.length && confirm('Vuoi applicare la nuova tariffa anche ai ' + mine.length + ' lavori già registrati per questa azienda?');
    if (renamed || applyRate) for (const j of mine) {
      const raw0 = await getRec('jobs', j.id);
      if (renamed) raw0.client = c.name;
      if (applyRate) { raw0.rate = o.rate; raw0.basis = o.basis; }
      await putRec('jobs', raw0);
    }
    if (renamed) for (const en of S.entries.filter(x => x.client === prev.name)) { en.client = c.name; await putRec('entries', en); }
  }
  await load(); toast('Salvato ✓'); goBack();
}
async function saveWorker() {
  const w = S.wd; w.name = (w.name || '').trim();
  if (!w.name) return toast('Scrivi il nome dell’operatore');
  const o = { ...w, uid: w.uid || uid(), rate: w.rate || 0 };
  const id = await putRec('workers', o); await load();
  toast('Salvato ✓');
  if (!w.id && S.stack[S.stack.length - 1] === 'form' && S.draft) { const nw = S.workers.find(x => x.id === id); S.draft.crew.push({ wid: id, hours: S.draft.hours, rate: nw ? nw.rate : 0 }); if (S.draft.crew.length) S.draft.workers = S.draft.crew.length; }
  goBack();
}
async function setStatus(id, st) {
  const rec = await getRec('jobs', id); if (!rec) return; normJob(rec);
  rec.status = st; if (st === 'paid' && revenue(rec) > 0) rec.received = revenue(rec);
  await putRec('jobs', rec); await syncEntries(rec); await load(); S.job = S.jobs.find(j => j.id === id) || S.job; render();
  toast('Stato: ' + STATUS[st]);
}
async function syncEntries(job) {
  for (const en of (await raw('entries')).filter(x => x.jobId === job.id)) await delRec('entries', en.id);
  if (isPlanned(job)) return;
  if (job.apt && !job.apt.ded) { for (const c of job.apt.cons || []) { const m = S.amats.find(x => x.uid === c.mid); if (m && (m.par > 0 || m.have > 0)) { const rec = await getRec('amats', m.id); if (rec) { rec.have = Math.max(0, (rec.have || 0) - (c.qty || 0)); await putRec('amats', rec); } } } job.apt.ded = true; await putRec('jobs', job); }
  for (const c of job.crew) await putRec('entries', { uid: uid(), wid: c.wid, date: job.date, hours: c.hours, rate: c.rate, fix: !!c.fix, place: job.apt ? [job.apt.name, job.location].filter(Boolean).join(' – ') : job.location, client: job.client, jobId: job.id, note: '' });
}
async function saveJob() {
  const d = S.draft;
  d.client = (d.client || '').trim();
  if (!d.client) return toast('Scrivi prima il nome dell’azienda');
  if (!(d.workers >= 1)) return toast('Gli operatori devono essere almeno 1');
  if (!(d.hours > 0)) return toast('Inserisci le ore di lavoro');
  if ((d.videos || []).some(v => !v.url && !v.err)) return toast('Attendi la fine del caricamento dei video');
  const crew = d.crew.filter(c => c.wid && c.hours > 0).map(c => ({ wid: c.wid, hours: c.hours, rate: c.rate || 0, ht: !!c.ht, ...(c.fix ? { fix: true } : {}) }));
  const pairs = d.pairs.filter(p => p.b || p.a).map(p => ({ b: p.b || null, a: p.a || null }));
  const sb = (d.sb || []).slice(), sa = (d.sa || []).slice();
  const first = (pairs.find(p => p.a) || {}).a || (pairs.find(p => p.b) || {}).b || sa[0] || sb[0] || d.msgShot || null;
  let comp = compOf(d.client);
  if (!comp) { comp = { uid: uid(), name: d.client, rate: d.flat ? 0 : d.rate || 0, basis: 'worker', note: '' }; comp.id = await putRec('companies', comp); }
  else if (!d.flat && !(comp.basis === 'flat') && !(comp.rate > 0) && d.rate > 0) { comp.rate = d.rate; await putRec('companies', comp); }
  const old = d.id ? S.jobs.find(x => x.id === d.id) : null;
  let no = old && old.no && lc(old.client) === lc(comp.name) ? old.no : 0;
  if (!no) no = Math.max(0, ...S.jobs.filter(x => lc(x.client) === lc(comp.name) && x.id !== d.id).map(x => x.no || 0)) + 1;
  const job = {
    no, ...(d.id ? { id: d.id } : {}), uid: d.uid || uid(), client: comp.name, date: d.date || todayStr(), location: (d.location || '').trim(),
    status: d.status || 'done', due: d.due || '', received: d.received || 0, time: d.time || '', siteUid: d.siteUid || '', expenses: (d.expenses || []).filter(x => (x.label || '').trim() || x.amount > 0).map(x => ({ id: x.id || uid(), label: (x.label || '').trim(), amount: x.amount || 0 })),
    service: d.service === 'Altro' ? ((d.serviceOther || '').trim() || 'Altro') : d.service, showHours: d.showHours !== false, workers: Math.round(d.workers), hours: d.hours, notes: (d.notes || '').trim(),
    rate: d.rate || 0, basis: jobBasis(d), crew,
    videos: (d.videos || []).filter(v => v.url).map(v => ({ id: v.id, name: v.name, size: v.size, url: v.url })), uploads: d.uploads || {},
    pairs, sb, sa, bnb: d.service === BNB ? cleanBnb(d.bnb) : null, apt: d.apt || null, conf: !!d.conf, ownerName: (d.ownerName || '').trim(), ownerPhone: (d.ownerPhone || '').trim(), floor: (d.floor || '').trim(), timeEnd: d.timeEnd || '', msgShot: d.msgShot || null, thumb: first ? await makeThumb(first) : '', created: d.created || Date.now()
  };
  const id = await putRec('jobs', job); job.id = d.id || id;
  await syncEntries(job);
  await load();
  toast('Salvato ✓');
  go('detail', { job: S.jobs.find(j => j.id === job.id) }, 'replace');
}

/* ====== B&B: dettagli appartamento, biancheria, rifornimenti, checklist, preset, extra, magazzino ====== */
const BL = [['dbl', 'Set letto matrimoniale', 'set'], ['sgl', 'Set letto singolo', 'set'], ['pil', 'Federe extra', 'pz'], ['tl', 'Asciugamani grandi', 'pz'], ['ts', 'Asciugamani piccoli', 'pz'], ['mat', 'Tappetini bagno', 'pz']];
const BS = [['tp', 'Rotoli carta igienica', 'rotoli'], ['cof', 'Caffè / capsule', 'capsule'], ['sug', 'Zucchero', 'bustine'], ['hs', 'Sapone mani', 'flaconi'], ['sh', 'Sapone / bagnoschiuma', 'flaconi'], ['shp', 'Shampoo', 'flaconi'], ['bag', 'Sacchetti immondizia', 'pz']];
const BC = [['beds', 'Letti rifatti'], ['bath', 'Bagno pulito'], ['lin', 'Biancheria sistemata'], ['sup', 'Rifornimenti completati'], ['fin', 'Controllo finale']];
const newBnb = () => ({ apt: '', guests: 0, beds: 0, workMin: null, linen: {}, sup: {}, chk: {}, extras: [], ded: {} });
const cleanBnb = b => { b = b || newBnb(); const nz = o => { const r = {}; Object.keys(o || {}).forEach(k => { if ((o[k] || 0) > 0) r[k] = o[k]; }); return r; };
  return { apt: (b.apt || '').trim(), guests: b.guests || 0, beds: b.beds || 0, workMin: b.workMin == null ? null : b.workMin, linen: nz(b.linen), sup: nz(b.sup), chk: Object.fromEntries(Object.entries(b.chk || {}).filter(([, v]) => v)), extras: (b.extras || []).filter(x => (x.label || '').trim() || x.amount > 0).map(x => ({ label: (x.label || '').trim(), amount: x.amount || 0 })), ded: b.ded || {} }; };
const bnbExtra = j => j && j.bnb ? (j.bnb.extras || []).reduce((a, e) => a + (e.amount || 0), 0) : 0;
const bnbQ = (b, g, k) => g === 'r' ? (b[k] || 0) : ((b[g] || {})[k] || 0);
const bnbDone = b => BC.filter(([k]) => (b.chk || {})[k]).length;
const minsBetween = (a, b) => { if (!a || !b) return null; const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number); if ([h1, m1, h2, m2].some(isNaN)) return null; let d = h2 * 60 + m2 - (h1 * 60 + m1); if (d < 0) d += 1440; return d; };
const fmtMin = m => m == null ? '—' : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
const bnbMins = (b, j) => b && b.workMin != null ? b.workMin : minsBetween(j.time, j.timeEnd);
const bnbList = (b, defs, g) => defs.filter(([k]) => bnbQ(b, g, k) > 0);

/* --- form --- */
const bqHtml = (g, k, label, unit, v) => `<div class="bq"><div><b>${label}</b>${unit ? `<small>${unit}</small>` : ''}</div><div class="step"><button type="button" data-act="bq" data-g="${g}" data-k="${k}" data-d="-1" aria-label="Meno">−</button><input type="number" inputmode="numeric" min="0" step="1" data-bq="${g}.${k}" value="${v}"><button type="button" data-act="bq" data-g="${g}" data-k="${k}" data-d="1" aria-label="Più">+</button></div></div>`;
function bnbPriceHtml() {
  const d = S.draft;
  return `<label class="f">${d.flat ? 'Prezzo concordato per appartamento (€)' : 'Tariffa oraria (€/ora) — scegli “Prezzo a corpo” in Incasso per un prezzo fisso'}</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-f="rate" value="${d.rate || ''}" placeholder="Es: 45">`;
}
function bnbTimeHtml() {
  const d = S.draft, b = d.bnb, auto = minsBetween(d.time, d.timeEnd), eff = bnbMins(b, d), wm = b.workMin;
  return `<div class="meta">${auto == null ? 'Inserisci “Dalle ore” e “Alle ore” qui sopra per il calcolo automatico.' : 'Durata calcolata: <b>' + fmtMin(auto) + '</b>'}</div>
    <label class="f">Tempo effettivo di lavoro (modificabile)</label>
    <div class="two"><div><input class="in" type="number" inputmode="numeric" min="0" step="1" data-bw="h" value="${wm == null ? '' : Math.floor(wm / 60)}" placeholder="${auto == null ? 'ore' : Math.floor(auto / 60) + ' ore'}"></div>
    <div><input class="in" type="number" inputmode="numeric" min="0" max="59" step="1" data-bw="m" value="${wm == null ? '' : wm % 60}" placeholder="${auto == null ? 'minuti' : (auto % 60) + ' min'}"></div></div>
    <div class="meta" style="margin-top:6px">Tempo registrato: <b>${fmtMin(eff)}</b>${wm == null && auto != null ? ' (automatico)' : ''}</div>
    ${eff > 0 ? `<button type="button" class="chip" style="margin-top:8px" data-act="bnbhours">Usa ${nf(Math.max(.5, Math.round(eff / 30) / 2))} h come ore di lavoro</button>` : ''}`;
}
function bnbExtrasHtml() {
  const d = S.draft, b = d.bnb, ex = (b.extras || []).reduce((a, e) => a + (e.amount || 0), 0), base = d.flat && d.rate > 0 ? d.rate : 0;
  return (b.extras || []).map((x, i) => `<div class="two" style="grid-template-columns:1fr 110px 42px;align-items:end;margin-bottom:8px"><div><input class="in" data-bx="${i}:label" value="${esc(x.label)}" placeholder="Descrizione (es: pulizia forno)"></div><div><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-bx="${i}:amount" value="${x.amount || ''}" placeholder="€"></div><button type="button" class="icon-btn" data-act="bnbrmx" data-i="${i}" aria-label="Rimuovi">${ic('x')}</button></div>`).join('')
    + `<button type="button" class="btn sec addpair" data-act="bnbaddx">${ic('plus')} Aggiungi extra</button>`
    + `<div class="meta" id="bnb-xtot" style="margin-top:10px">${bnbXTot()}</div>`;
}
function bnbXTot() { const d = S.draft, b = d.bnb, ex = (b.extras || []).reduce((a, e) => a + (e.amount || 0), 0), base = d.flat && d.rate > 0 ? d.rate : 0; return ex > 0 || base > 0 ? `${d.flat ? 'Prezzo concordato ' + eur(base) : ''}${ex > 0 ? ' + extra ' + eur(ex) : ''} = <b>Totale ${eur(base + ex)}</b>` : ''; }
const bnbChkHtml = () => { const b = S.draft.bnb, n = bnbDone(b);
  return `<div class="chips tight" style="flex-wrap:wrap;overflow:visible">${BC.map(([k, l]) => `<button type="button" class="chip ${(b.chk || {})[k] ? 'on' : ''}" data-act="bchk" data-k="${k}">${(b.chk || {})[k] ? '✓ ' : ''}${l}</button>`).join('')}</div>
  <div class="bprog"><i style="width:${n * 20}%"></i></div><div class="meta">${n === BC.length ? 'Completato ✓' : n + ' di ' + BC.length + ' completati'} — puoi salvare anche se non è finito</div>`; };
const bnbPresetHtml = () => { const sel = S.bpsel || '';
  return `<label class="f">Appartamento salvato (preset)</label><div style="display:flex;gap:8px"><select class="in" data-bps style="flex:1"><option value="">— nuovo appartamento —</option>${S.presets.map(p => `<option value="${p.uid}" ${p.uid === sel ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>${sel ? `<button type="button" class="chip" data-act="bnbdelpreset">Elimina</button>` : ''}</div>`; };
function bnbFormHtml() {
  const d = S.draft, b = d.bnb || (d.bnb = newBnb());
  return `<div id="bnb" ${d.service === BNB ? '' : 'hidden'}>
    <div class="card"><h2>Dettagli B&B <small>appartamento</small></h2>
      <div id="bnb-preset">${bnbPresetHtml()}</div>
      <label class="f">Nome / riferimento appartamento</label><input class="in" data-bnb="apt" value="${esc(b.apt)}" placeholder="Es: Casa Rossi, Appartamento Duomo">
      <div class="meta" style="margin-top:6px">L’indirizzo si scrive nel campo “Indirizzo appartamento” qui sopra.</div>
      <div class="two"><div><label class="f">Numero / interno</label><input class="in" data-f="floor" value="${esc(d.floor)}" placeholder="Es: Int. 7"></div>
      <div><label class="f">Numero ospiti</label><div class="step"><button type="button" data-act="bq" data-g="r" data-k="guests" data-d="-1">−</button><input type="number" inputmode="numeric" min="0" data-bq="r.guests" value="${b.guests || 0}"><button type="button" data-act="bq" data-g="r" data-k="guests" data-d="1">+</button></div></div></div>
      <div id="bnb-price">${bnbPriceHtml()}</div>
      <div id="bnb-time" style="margin-top:4px">${bnbTimeHtml()}</div>
      <button type="button" class="chip" style="margin-top:12px" data-act="bnbsavepreset">★ Salva come preset</button>
    </div>
    <div class="card"><h2>Biancheria</h2>
      ${BL.map(([k, l, u]) => bqHtml('linen', k, l, u, bnbQ(b, 'linen', k))).join('')}
      ${bqHtml('r', 'beds', 'Letti preparati <i style="font-weight:400;color:var(--mu)">(facoltativo)</i>', '', b.beds || 0)}
    </div>
    <div class="card"><h2>Materiale e rifornimenti <small>quanto lasci</small></h2>
      ${BS.map(([k, l, u]) => bqHtml('sup', k, l, u, bnbQ(b, 'sup', k))).join('')}
      <div class="hint" style="margin-top:8px">Non viene addebitato nulla. Dopo il salvataggio, nel dettaglio del lavoro puoi scalare i rifornimenti dal magazzino (con conferma).</div>
    </div>
    <div class="card"><h2>Controllo finale B&B <small>facoltativo</small></h2><div id="bnb-chk">${bnbChkHtml()}</div></div>
    <div class="card priv"><h2>Extra <small>lavori aggiuntivi • privato</small></h2><div id="bnb-extras">${bnbExtrasHtml()}</div></div>
  </div>`;
}
const bnbRefresh = () => { const t = $('#bnb-time'); if (t) t.innerHTML = bnbTimeHtml(); const e = $('#bnb-extras'); if (e) e.innerHTML = bnbExtrasHtml(); const p = $('#bnb-price'); if (p) p.innerHTML = bnbPriceHtml(); };
function onServiceChange(v) {
  const d = S.draft, so = $('#svc-other'); if (so) so.hidden = v !== 'Altro';
  const bx = $('#bnb'); if (bx) bx.hidden = v !== BNB;
  const ll = $('#lbl-loc'); if (ll) ll.textContent = v === BNB ? 'Indirizzo appartamento' : 'Indirizzo / luogo';
  const nl = $('#lbl-notes'); if (nl) nl.textContent = v === BNB ? 'Note aggiuntive (facoltativo)' : 'Note (facoltativo)';
  if (v === BNB) { d.bnb = d.bnb || newBnb(); if (!d.flatTouched && !d.flat) { d.flat = true; d.bnbAutoFlat = true; } }
  else if (d.bnbAutoFlat && !d.flatTouched) { d.flat = false; d.bnbAutoFlat = false; }
  const pb = $('#f-pricebox'); if (pb) pb.innerHTML = priceHtml(); bnbRefresh(); updateSums();
}
/* sincronizza i campi doppi (piano/interno e prezzo) */
const syncDup = (f, el) => document.querySelectorAll(`[data-f="${f}"]`).forEach(o => { if (o !== el) o.value = el.value; });
function bnbInput(el) { /* ritorna true se gestito */
  const ds = el.dataset, b = S.draft && S.draft.bnb;
  if (ds.bq !== undefined && b) { const [g, k] = ds.bq.split('.'), v = Math.max(0, Math.round(parseFloat(el.value) || 0)); if (g === 'r') b[k] = v; else (b[g] = b[g] || {})[k] = v; return true; }
  if (ds.bnb !== undefined && b) { b[ds.bnb] = el.value; return true; }
  if (ds.bw !== undefined && b) {
    const hh = $('[data-bw=h]').value, mm = $('[data-bw=m]').value;
    b.workMin = hh === '' && mm === '' ? null : Math.max(0, Math.round((parseFloat(hh) || 0) * 60 + (parseFloat(mm) || 0)));
    const t = $('#bnb-time .meta:last-of-type'); const eff = bnbMins(b, S.draft); if (t) t.innerHTML = 'Tempo registrato: <b>' + fmtMin(eff) + '</b>' + (b.workMin == null ? ' (automatico)' : ''); return true;
  }
  if (ds.bx !== undefined && b) { const [i, k] = ds.bx.split(':'), x = b.extras[+i]; if (x) { x[k] = k === 'amount' ? (parseFloat(el.value) || 0) : el.value; if (k === 'amount') { updateSums(); const e = $('#bnb-xtot'); if (e) e.innerHTML = bnbXTot(); } } return true; }
  return false;
}
function bnbClick(a, d) { /* ritorna true se gestito */
  const dr = S.draft, b = dr && dr.bnb;
  if (a === 'bq' && b) { const [g, k] = [d.g, d.k], v = Math.max(0, bnbQ(b, g, k) + (+d.d)); if (g === 'r') b[k] = v; else (b[g] = b[g] || {})[k] = v; const i = $(`[data-bq="${g}.${k}"]`); if (i) i.value = v; return true; }
  if (a === 'bchk' && b) { b.chk[d.k] = !b.chk[d.k]; $('#bnb-chk').innerHTML = bnbChkHtml(); return true; }
  if (a === 'bnbaddx' && b) { b.extras.push({ label: '', amount: 0 }); $('#bnb-extras').innerHTML = bnbExtrasHtml(); return true; }
  if (a === 'bnbrmx' && b) { b.extras.splice(+d.i, 1); $('#bnb-extras').innerHTML = bnbExtrasHtml(); updateSums(); return true; }
  if (a === 'bnbhours' && b) { const eff = bnbMins(b, dr); if (eff > 0) { dr.hours = Math.max(.5, Math.round(eff / 30) / 2); const h = $('#f-hours'); if (h) h.value = dr.hours; dr.crew.forEach(c => { if (!c.ht) c.hours = dr.hours; }); redrawCrew(); toast('Ore di lavoro aggiornate: ' + nf(dr.hours) + ' h'); } return true; }
  return false;
}
async function bnbSavePreset() {
  const d = S.draft, b = d.bnb; if (!b || !(b.apt || '').trim()) return toast('Scrivi prima il nome dell’appartamento');
  const c = cleanBnb(b), name = c.apt, ex = S.presets.find(p => lc(p.name) === lc(name));
  const p = { ...(ex || {}), uid: ex ? ex.uid : uid(), name, client: (d.client || '').trim(), location: (d.location || '').trim(), floor: (d.floor || '').trim(), rate: d.rate || 0, flat: !!d.flat, guests: c.guests, beds: c.beds, linen: c.linen, sup: c.sup };
  await putRec('presets', p); await load(); S.bpsel = p.uid; $('#bnb-preset').innerHTML = bnbPresetHtml(); toast(ex ? 'Preset aggiornato ✓' : 'Preset salvato ✓');
}
function bnbApplyPreset(uidv) {
  const d = S.draft, p = S.presets.find(x => x.uid === uidv); S.bpsel = uidv; if (!p) { $('#bnb-preset').innerHTML = bnbPresetHtml(); return; }
  const b = d.bnb = d.bnb || newBnb(); b.apt = p.name; b.guests = p.guests || 0; b.beds = p.beds || 0; b.linen = { ...(p.linen || {}) }; b.sup = { ...(p.sup || {}) };
  d.location = p.location || d.location; d.floor = p.floor || ''; if (p.client && !(d.client || '').trim()) d.client = p.client;
  if (p.rate > 0) { d.rate = p.rate; d.rateTouched = true; d.flat = !!p.flat; d.flatTouched = true; }
  const y = scrollY; render(); scrollTo(0, y); toast('Preset applicato: puoi modificare le quantità');
}
/* --- dettaglio, magazzino --- */
const bnbLine = (defs, b, g) => bnbList(b, defs, g).map(([k, l, u]) => `<div class="li slim"><div><b>${l}</b></div><div class="amt"><b>${nf(bnbQ(b, g, k))}</b><small>${u}</small></div></div>`).join('');
function bnbDetailHtml(j) {
  const b = j.bnb; if (!b) return '';
  const mins = bnbMins(b, j), n = bnbDone(b), ex = bnbExtra(j), base = j.basis === 'flat' && j.rate > 0 ? j.rate : 0, lin = bnbLine(BL, b, 'linen'), sup = bnbLine(BS, b, 'sup');
  const dedAny = Object.keys(b.ded || {}).length;
  return `<div class="card"><h2>Dettagli B&B</h2><div class="kv">
      ${b.apt ? `<div class="full"><small>Appartamento</small><b>${esc(b.apt)}</b></div>` : ''}
      ${j.floor ? `<div><small>Numero / interno</small><b>${esc(j.floor)}</b></div>` : ''}${b.guests ? `<div><small>Ospiti</small><b>${b.guests}</b></div>` : ''}
      <div><small>Tempo di lavoro</small><b>${fmtMin(mins)}</b></div>${b.beds ? `<div><small>Letti preparati</small><b>${b.beds}</b></div>` : ''}
    </div></div>
    ${lin ? `<div class="card"><h2>Biancheria</h2>${lin}</div>` : ''}
    ${sup ? `<div class="card"><h2>Materiale e rifornimenti</h2>${sup}
      <button class="btn sec addpair" data-act="bnbded" style="margin-top:10px">${dedAny ? 'Aggiorna scarico magazzino' : 'Scala dal magazzino…'}</button>
      <div class="meta" style="margin-top:6px">${dedAny ? 'Già scalato dal magazzino: nessun doppio scarico se salvi di nuovo.' : 'Il magazzino non cambia senza la tua conferma.'}</div></div>` : ''}
    <div class="card"><h2>Controllo finale</h2><div class="chips tight" style="flex-wrap:wrap;overflow:visible">${BC.map(([k, l]) => `<span class="chip ${(b.chk || {})[k] ? 'on' : ''}" style="cursor:default">${(b.chk || {})[k] ? '✓ ' : ''}${l}</span>`).join('')}</div>
      <div class="bprog"><i style="width:${n * 20}%"></i></div><div class="meta">${n === BC.length ? 'Completato ✓' : n + ' di ' + BC.length + ' completati'}</div></div>
    ${ex > 0 || base > 0 ? `<div class="card priv"><h2>Prezzo <small>privato • non nel PDF</small></h2>${base > 0 ? `<div class="li slim"><div><b>Prezzo concordato</b></div><div class="amt"><b>${eur(base)}</b></div></div>` : ''}${(b.extras || []).map(x => `<div class="li slim"><div><b>Extra: ${esc(x.label || '—')}</b></div><div class="amt"><b>${eur(x.amount)}</b></div></div>`).join('')}<div class="li slim"><div><b>Totale</b></div><div class="amt"><b>${eur(base + ex)}</b></div></div></div>` : ''}`;
}
const BKW = { tp: /carta|igienic/i, cof: /caff|capsul/i, sug: /zucch/i, hs: /mani/i, sh: /bagno|doccia|schiuma|sapone/i, shp: /shampoo/i, bag: /sacchett|immondiz|spazzatur/i };
const bmapGet = () => { try { return JSON.parse(localStorage.getItem('cl_bnbmap') || '{}'); } catch { return {}; } };
const bmapSet = m => { try { localStorage.setItem('cl_bnbmap', JSON.stringify(m)); } catch { } };
function bnbDedSheet(j) {
  const b = j.bnb, rows = bnbList(b, BS, 'sup'), saved = bmapGet(); document.querySelectorAll('.psheet').forEach(n => n.remove());
  const sh = document.createElement('div'); sh.className = 'psheet dsheet';
  if (!S.materials.length) { sh.innerHTML = `<div class="pbox"><b>Magazzino vuoto</b><div class="hint">Aggiungi prima i prodotti in “Materiali e inventario” per poterli scalare.</div><button data-p="x" class="cx">Chiudi</button><button class="cx" data-act="gomat" data-p="x">Apri Materiali</button></div>`; }
  else sh.innerHTML = `<div class="pbox" style="max-height:88vh;overflow:auto"><b>Scala dal magazzino</b><div class="hint">Scegli per ogni rifornimento il prodotto del magazzino. Se hai già scalato, viene tolta solo la differenza.</div>
    ${rows.map(([k, l, u]) => { const q = bnbQ(b, 'sup', k), prev = (b.ded || {})[k], mid = prev ? prev.mid : (saved[k] && S.materials.some(m => m.uid === saved[k]) ? saved[k] : (S.materials.find(m => BKW[k].test(m.name)) || {}).uid || ''), diff = q - (prev && prev.mid === mid ? prev.qty : 0);
      return `<div class="dline" data-k="${k}"><div><b>${l}</b><small>${nf(q)} ${u}${prev ? ' • già scalati ' + nf(prev.qty) : ''}</small></div><select class="in" data-dsel="${k}"><option value="">— non scalare —</option>${S.materials.slice().sort((a, c) => a.name.localeCompare(c.name)).map(m => `<option value="${m.uid}" ${m.uid === mid ? 'selected' : ''}>${esc(m.name)} (hai ${nf(m.have || 0)})</option>`).join('')}</select></div>`; }).join('')}
    <button class="btn" data-act="dedok" data-id="${j.id}">Conferma e scala</button><button class="cx" data-p="x">Annulla</button></div>`;
  sh.addEventListener('click', ev => { if (ev.target === sh || ev.target.closest('[data-p=x]')) sh.remove(); });
  document.body.appendChild(sh);
}
async function bnbDedApply(id) {
  const rec = await getRec('jobs', id), b = rec.bnb; if (!b) return; b.ded = b.ded || {}; const saved = bmapGet(); let changed = 0;
  for (const [k, l] of BS) {
    const q = bnbQ(b, 'sup', k), sel = document.querySelector(`[data-dsel="${k}"]`); if (!sel) continue; const mid = sel.value, prev = b.ded[k];
    const matOf = u => S.materials.find(m => m.uid === u);
    if (prev && prev.mid !== mid) { const o = matOf(prev.mid); if (o) { const r = await getRec('materials', o.id); r.have = (r.have || 0) + prev.qty; await putRec('materials', r); changed++; } delete b.ded[k]; }
    if (!mid) continue;
    const m = matOf(mid); if (!m) continue; const prevQ = b.ded[k] ? b.ded[k].qty : 0, delta = q - prevQ; saved[k] = mid;
    if (delta !== 0 || !b.ded[k]) { const r = await getRec('materials', m.id); r.have = Math.max(0, (r.have || 0) - delta); await putRec('materials', r); if (delta !== 0) changed++; }
    b.ded[k] = { mid, qty: q };
  }
  bmapSet(saved); await putRec('jobs', rec); await load(); S.job = S.jobs.find(j => j.id === id) || S.job;
  document.querySelectorAll('.psheet').forEach(n => n.remove()); render(); toast(changed ? 'Magazzino aggiornato ✓' : 'Nessuna variazione: già a posto ✓');
}
/* --- PDF: pagina dettagli B&B --- */
function bnbBox(x, y, title, rows, cols) {
  const rh = 56, n = Math.ceil(rows.length / cols), h = 84 + n * rh;
  rr(x, M, y, PW - 2 * M, h, 22); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.strokeStyle = C.bd; x.stroke();
  rr(x, M + 24, y + 26, 8, 36, 4); x.fillStyle = C.s; x.fill(); T(x, title, M + 48, y + 46, 30, '800', C.p);
  const cw = (PW - 2 * M - 60) / cols;
  rows.forEach((r, i) => { const cx = M + 30 + (i % cols) * cw, cy = y + 104 + Math.floor(i / cols) * rh;
    T(x, r[0], cx, cy, fit(x, r[0], cw - 130, 26, '600'), '600', C.ink); T(x, r[1], cx + cw - 36, cy, 28, '800', r[2] === false ? C.mu : C.p, 'right'); });
  return y + h + 26;
}
function drawBnbPage(x, job, cfg) {
  const b = job.bnb; drawCont(x, job, cfg);
  let y = drawSection(x, 190, 'Dettagli appartamento B&B');
  const cw = (PW - 2 * M - 30) / 2, ch = 118, cards = [];
  if (b.apt) cards.push(['Appartamento', b.apt]); if (job.floor) cards.push(['Numero / interno', job.floor]); if (b.guests) cards.push(['Ospiti', String(b.guests)]);
  if (job.showHours !== false) { const m = bnbMins(b, job); if (m != null) cards.push(['Tempo di lavoro', fmtMin(m)]); }
  if (b.beds) cards.push(['Letti preparati', String(b.beds)]);
  cards.forEach((c, i) => infoCard(x, M + (i % 2) * (cw + 30), y + Math.floor(i / 2) * (ch + 26), cw, ch, c[0], c[1], i === 0 && false));
  y += Math.ceil(cards.length / 2) * (ch + 26);
  const lin = bnbList(b, BL, 'linen').map(([k, l, u]) => [l, nf(bnbQ(b, 'linen', k)) + ' ' + (u === 'set' ? '' : '')]), sup = bnbList(b, BS, 'sup').map(([k, l, u]) => [l, nf(bnbQ(b, 'sup', k))]);
  if (lin.length) y = bnbBox(x, y, 'Biancheria', lin, 2);
  if (sup.length) y = bnbBox(x, y, 'Materiale e rifornimenti lasciati', sup, 2);
  if (Object.values(b.chk || {}).some(Boolean)) y = bnbBox(x, y, 'Controllo finale', BC.map(([k, l]) => [l, (b.chk || {})[k] ? '✓' : '—', !!(b.chk || {})[k]]), 2);
  const ex = (b.extras || []).filter(e => e.label).slice(0, 3);
  if (ex.length) y = bnbBox(x, y, 'Lavori aggiuntivi', ex.map(e => [e.label, '✓']), 1);
}

/* ====== Generatore PDF (senza librerie esterne) ====== */
function buildPdf(pages) {
  const enc = new TextEncoder(); const parts = []; let len = 0; const offs = [];
  const add = d => { const u = typeof d === 'string' ? enc.encode(d) : d; parts.push(u); len += u.length; };
  const obj = (n, fn) => { offs[n] = len; add(`${n} 0 obj\n`); fn(); add('\nendobj\n'); };
  const pstr = s => String(s).replace(/[^\x20-\x7E]/g, '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  add('%PDF-1.4\n'); add(new Uint8Array([0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]));
  let nid = 3;
  const defs = pages.map(p => { const imgs = [p.bg, ...p.photos]; const ids = imgs.map(() => nid++); const ct = nid++; const an = (p.links || []).map(() => nid++); const pg = nid++; return { p, imgs, ids, ct, an, pg }; });
  const total = nid - 1;
  obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => add(`<< /Type /Pages /Count ${pages.length} /Kids [${defs.map(d => d.pg + ' 0 R').join(' ')}] >>`));
  defs.forEach(d => {
    d.imgs.forEach((im, k) => obj(d.ids[k], () => {
      add(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>\nstream\n`);
      add(im.data); add('\nendstream');
    }));
    let cs = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q\n';
    d.p.photos.forEach((ph, k) => { cs += `q ${ph.pw.toFixed(2)} 0 0 ${ph.ph.toFixed(2)} ${ph.px.toFixed(2)} ${ph.py.toFixed(2)} cm /Im${k + 1} Do Q\n`; });
    obj(d.ct, () => add(`<< /Length ${cs.length} >>\nstream\n${cs}endstream`));
    (d.p.links || []).forEach((l, k) => obj(d.an[k], () => add(`<< /Type /Annot /Subtype /Link /Rect [${l.x.toFixed(2)} ${l.y.toFixed(2)} ${(l.x + l.w).toFixed(2)} ${(l.y + l.h).toFixed(2)}] /Border [0 0 0] /A << ${l.page !== undefined ? `/S /GoTo /D [${defs[l.page].pg} 0 R /Fit]` : `/S /URI /URI (${pstr(l.url)})`} >> >>`)));
    const xo = d.ids.map((id, k) => `/Im${k} ${id} 0 R`).join(' ');
    obj(d.pg, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << ${xo} >> >> /Contents ${d.ct} 0 R${d.an.length ? ` /Annots [${d.an.map(i => i + ' 0 R').join(' ')}]` : ''} >>`));
  });
  const xr = len; let x = `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
  for (let n = 1; n <= total; n++) x += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
  add(x + `trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}

const PW = 1240, PH = 1754, M = 80, LIM = PH - 130;
const C = { p: '#0F4C5C', pd: '#0A3641', b: '#F4ECDD', bd: '#E6D8BF', c: '#FBF7EF', s: '#C8A878', ink: '#1E2B2F', mu: '#6B7A7D' };
const FONT = 'Cairo,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';

function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
function T(x, t, X, Y, size, wt, col, al = 'left') { x.font = `${wt} ${size}px ${FONT}`; x.fillStyle = col; x.textAlign = al; x.textBaseline = 'middle'; x.direction = 'ltr'; x.fillText(t, X, Y); }
function fit(x, t, maxW, size, wt) { while (size > 18) { x.font = `${wt} ${size}px ${FONT}`; if (x.measureText(t).width <= maxW) break; size -= 2; } return size; }
function wrap(x, t, maxW, size, wt) {
  x.font = `${wt} ${size}px ${FONT}`; x.direction = 'ltr'; const out = [];
  String(t).split('\n').forEach(par => {
    let line = ''; par.split(/\s+/).forEach(w => { const test = line ? line + ' ' + w : w; if (x.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test; });
    out.push(line);
  });
  return out;
}
function contain(x, img, X, Y, w, h, pad = 0) { const s = Math.min((w - pad * 2) / img.width, (h - pad * 2) / img.height); const dw = img.width * s, dh = img.height * s; x.drawImage(img, X + (w - dw) / 2, Y + (h - dh) / 2, dw, dh); }
async function loadFonts() {
  const t = new Promise(r => setTimeout(r, 2000));
  try { await Promise.race([Promise.all([400, 600, 700, 800].map(w => document.fonts.load(`${w} 30px Cairo`, 'Rapporto'))), t]); } catch { }
}
const blobImg = async b => { const u = URL.createObjectURL(b); try { return await loadImg(u); } finally { setTimeout(() => URL.revokeObjectURL(u), 3000); } };

function infoCard(x, X, Y, w, h, label, val, dark) {
  rr(x, X, Y, w, h, 22); x.fillStyle = dark ? C.p : C.b; x.fill();
  T(x, label, X + 26, Y + 34, 22, '600', dark ? C.s : C.mu);
  const sz = fit(x, val, w - 52, 34, '700'); T(x, val, X + 26, Y + 82, sz, '700', dark ? C.b : C.p);
}

function drawFirst(x, job, cfg, logoImg, hasLinks, dl, rects) {
  x.fillStyle = C.p; x.fillRect(0, 0, PW, 330);
  x.save(); x.globalAlpha = .08; x.fillStyle = C.b; x.beginPath(); x.arc(PW - 110, 30, 230, 0, 7); x.fill(); x.beginPath(); x.arc(30, 340, 170, 0, 7); x.fill(); x.restore();
  x.fillStyle = C.s; x.fillRect(0, 330, PW, 8);
  const lx = M, ly = 62, ls = 150;
  if (logoImg) { rr(x, lx, ly, ls, ls, 30); x.fillStyle = C.c; x.fill(); x.save(); rr(x, lx, ly, ls, ls, 30); x.clip(); contain(x, logoImg, lx, ly, ls, ls, 14); x.restore(); }
  else { x.beginPath(); x.arc(lx + 75, ly + 75, 75, 0, 7); x.fillStyle = C.b; x.fill(); T(x, [...bizName(cfg)][0].toUpperCase(), lx + 75, ly + 80, 84, '800', C.p, 'center'); }
  const tx = lx + ls + 40, nw = PW - M - tx, name = bizName(cfg);
  T(x, name, tx, 112, fit(x, name, nw, 62, '800'), '800', C.b);
  const tag = cfg.tagline + (cfg.phone ? '  •  ' + cfg.phone : '');
  T(x, tag, tx, 172, fit(x, tag, nw, 28, '600'), '600', C.s);
  T(x, 'Rapporto di intervento di pulizia', M, 265, fit(x, 'Rapporto di intervento di pulizia', PW - 2 * M - 230, 46, '700'), '700', '#FFFFFF');
  T(x, 'N. ' + pad(job.no || job.id, 4), PW - M, 265, 28, '600', C.s, 'right');

  let y = 385;
  rr(x, M, y, PW - 2 * M, 130, 24); x.fillStyle = C.b; x.fill();
  rr(x, M + 14, y + 22, 8, 86, 4); x.fillStyle = C.p; x.fill();
  T(x, 'Lavoro eseguito per', M + 42, y + 36, 22, '600', C.mu);
  T(x, job.client, M + 42, y + 86, fit(x, job.client, PW - 2 * M - 90, 44, '800'), '800', C.p);
  y += 160;
  const cw = (PW - 2 * M - 30) / 2, ch = 118;
  if (job.showHours === false) {
    infoCard(x, M, y, cw, ch, 'Data', fmtDate(job.date)); infoCard(x, M + cw + 30, y, cw, ch, 'Servizio', job.service);
    infoCard(x, M, y + ch + 26, PW - 2 * M, ch, 'Luogo', job.location || '—'); y += 2 * (ch + 26);
  } else {
    const items = [['Data', fmtDate(job.date)], ['Luogo', job.location || '—'], ['Servizio', job.service], ['Operatori', wTxt(job.workers)], ['Ore', hTxt(job.hours)], ['Totale ore di lavoro', nf(job.workers * job.hours) + ' ore di lavoro', true]];
    items.forEach((it, i) => infoCard(x, M + (i % 2) * (cw + 30), y + Math.floor(i / 2) * (ch + 26), cw, ch, it[0], it[1], it[2]));
    y += 3 * (ch + 26);
  }
  if (job.notes) {
    const lines = wrap(x, job.notes, PW - 2 * M - 60, 28, '400').slice(0, 6), bh = 76 + lines.length * 42;
    rr(x, M, y, PW - 2 * M, bh, 22); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.strokeStyle = C.bd; x.stroke();
    T(x, 'Note', M + 30, y + 36, 24, '700', C.p);
    lines.forEach((l, i) => T(x, l, M + 30, y + 84 + i * 42, 28, '400', C.ink));
    y += bh + 26;
  }
  const tiles = [];
  if (dl && dl.b) tiles.push({ t: 'Tutte le foto PRIMA', s: dl.b.n + (dl.b.n === 1 ? ' foto • ZIP' : ' foto • un solo ZIP'), url: dl.b.url, dl: true, f: 'p' });
  if (dl && dl.a) tiles.push({ t: 'Tutte le foto DOPO', s: dl.a.n + (dl.a.n === 1 ? ' foto • ZIP' : ' foto • un solo ZIP'), url: dl.a.url, dl: true, f: 'p' });
  if (dl && dl.v) tiles.push(dl.v.n === 1 ? { t: 'Scarica il video', s: '1 video • download diretto', url: dl.v.url, dl: true, f: 'g' } : { t: 'Tutti i video (' + dl.v.n + ')', s: 'Vai alla pagina dei video', page: dl.v.page, f: 'g' });
  if (tiles.length) {
    const hh = 250; rr(x, M, y, PW - 2 * M, hh, 26); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = C.s; x.stroke();
    rr(x, M + 28, y + 30, 8, 44, 4); x.fillStyle = C.s; x.fill();
    T(x, 'Scarica tutto con un tocco', M + 56, y + 52, 34, '800', C.p);
    const sub = 'Un solo tocco per scaricare tutte le foto in un unico file ZIP.'; T(x, sub, M + 56, y + 96, fit(x, sub, PW - 2 * M - 90, 23, '600'), '600', C.mu);
    const gap = 18, tw = (PW - 2 * M - 56 - gap * (tiles.length - 1)) / tiles.length, th = 100, ty = y + 126;
    tiles.forEach((t, i) => {
      const tx = M + 28 + i * (tw + gap); rr(x, tx, ty, tw, th, 22); x.fillStyle = t.f === 'g' ? C.s : C.p; x.fill();
      const fg = t.f === 'g' ? C.p : C.b, ax = tx + 40, ay = ty + th / 2;
      x.save(); x.strokeStyle = fg; x.lineWidth = 6; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
      if (t.dl) { x.moveTo(ax, ay - 20); x.lineTo(ax, ay + 12); x.moveTo(ax - 14, ay - 2); x.lineTo(ax, ay + 14); x.lineTo(ax + 14, ay - 2); x.moveTo(ax - 16, ay + 26); x.lineTo(ax + 16, ay + 26); } else { x.moveTo(ax - 14, ay - 16); x.lineTo(ax + 14, ay); x.lineTo(ax - 14, ay + 16); }
      x.stroke(); x.restore();
      const lw = tw - 84; T(x, t.t, tx + 76, ty + 38, fit(x, t.t, lw, 24, '800'), '800', fg); T(x, t.s, tx + 76, ty + 72, fit(x, t.s, lw, 19, '600'), '600', fg);
      rects.push(t.page !== undefined ? { X: tx, Y: ty, w: tw, h: th, page: t.page } : { X: tx, Y: ty, w: tw, h: th, url: dlUrl(t.url) });
    });
    y += hh + 26;
  }
  if (hasLinks) { const m = 'Usa i pulsanti “Guarda online” e “Scarica” nelle pagine seguenti per vedere e scaricare foto e video.'; T(x, m, M, y + 16, fit(x, m, PW - 2 * M, 24, '600'), '600', C.mu); y += 40; }
  return y + 14;
}
function drawCont(x, job, cfg) {
  x.fillStyle = C.p; x.fillRect(0, 0, PW, 110); x.fillStyle = C.s; x.fillRect(0, 110, PW, 6);
  T(x, bizName(cfg), M, 56, fit(x, bizName(cfg), 520, 38, '800'), '800', C.b);
  const r = `${job.client} • ${fmtDate(job.date)}`;
  T(x, r, PW - M, 56, fit(x, r, 560, 26, '600'), '600', C.s, 'right'); return 170;
}
function drawSection(x, y, title) {
  rr(x, M, y - 20, 10, 40, 5); x.fillStyle = C.s; x.fill();
  T(x, title, M + 32, y, 36, '700', C.p); return y + 56;
}
const BW = (PW - 2 * M - 40) / 2, FH = 556, RH = 686, LINKH = 44, VPP = 3, SX = 595.28 / PW, SY = 841.89 / PH, SC = 2;
function drawCell(x, X, Y, kind, has, num) {
  const before = kind === 'b', pw = 150, ph = 46;
  rr(x, X, Y, pw, ph, 23); x.fillStyle = before ? C.p : C.s; x.fill();
  T(x, before ? 'PRIMA' : 'DOPO', X + pw / 2, Y + ph / 2 + 2, 24, '700', before ? C.b : C.pd, 'center');
  if (!before && num) T(x, 'Coppia ' + num, X + BW, Y + ph / 2 + 2, 24, '600', C.mu, 'right');
  const fy = Y + 56;
  rr(x, X, fy, BW, FH, 22); x.fillStyle = C.bd; x.fill();
  if (!has) { x.save(); x.setLineDash([12, 10]); x.lineWidth = 3; x.strokeStyle = C.s; rr(x, X + 10, fy + 10, BW - 20, FH - 20, 16); x.stroke(); x.restore(); T(x, 'Nessuna foto', X + BW / 2, fy + FH / 2, 26, '600', C.mu, 'center'); }
  x.lineWidth = 2; x.strokeStyle = 'rgba(15,76,92,.25)'; rr(x, X, fy, BW, FH, 22); x.stroke();
  return fy;
}
function drawPill(x, X, Y, w, label, filled) {
  rr(x, X, Y, w, LINKH, 22);
  if (filled) { x.fillStyle = C.p; x.fill(); } else { x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = C.p; x.stroke(); }
  T(x, label, X + w / 2, Y + LINKH / 2 + 2, 22, '700', filled ? C.b : C.p, 'center');
}
const vidThumbUrl = u => String(u).replace('/upload/', '/upload/so_1,w_1100,c_limit,q_auto:good/').replace(/\.[A-Za-z0-9]+(\?.*)?$/, '.jpg');
const loadImgCors = src => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
async function getVidThumbs(vids) {
  return Promise.all(vids.map(v => Promise.race([loadImgCors(vidThumbUrl(v.url)), new Promise((_, r) => setTimeout(r, 12000))]).catch(() => null)));
}
function drawVideoPage(x, job, cfg, vids, base, thumbs) {
  drawCont(x, job, cfg); const y0 = drawSection(x, 190, 'Video dell’intervento'), out = [];
  const TW = 560, TH = 315, CH = 360, STEP = 384, RX = M + TW + 50 + 20;
  vids.forEach((v, i) => {
    const Y = y0 + i * STEP, nm = v.name || ('Video ' + (base + i + 1)), tx = M + 22, ty = Y + 22, img = thumbs && thumbs[i];
    rr(x, M, Y, PW - 2 * M, CH, 24); x.fillStyle = C.b; x.fill();
    x.save(); rr(x, tx, ty, TW, TH, 16); x.clip();
    if (img) { const s = Math.max(TW / img.naturalWidth, TH / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s; x.drawImage(img, tx + (TW - dw) / 2, ty + (TH - dh) / 2, dw, dh); }
    else { x.fillStyle = C.p; x.fillRect(tx, ty, TW, TH); }
    x.fillStyle = 'rgba(10,54,65,0.28)'; x.fillRect(tx, ty, TW, TH); x.restore();
    x.beginPath(); x.arc(tx + TW / 2, ty + TH / 2, 52, 0, 7); x.fillStyle = 'rgba(255,255,255,0.92)'; x.fill();
    x.beginPath(); x.moveTo(tx + TW / 2 - 14, ty + TH / 2 - 26); x.lineTo(tx + TW / 2 + 28, ty + TH / 2); x.lineTo(tx + TW / 2 - 14, ty + TH / 2 + 26); x.closePath(); x.fillStyle = C.p; x.fill();
    x.beginPath(); x.arc(M + 22 + 26, ty + 26, 26, 0, 7); x.fillStyle = C.p; x.fill(); T(x, String(base + i + 1), M + 48, ty + 28, 26, '800', C.b, 'center');
    const rw = PW - M - 22 - RX;
    T(x, nm, RX, Y + 70, fit(x, nm, rw, 30, '700'), '700', C.p);
    T(x, 'Tocca l’anteprima per guardare il video', RX, Y + 110, fit(x, 'Tocca l’anteprima per guardare il video', rw, 22, '600'), '600', C.mu);
    if (v.size) T(x, mb(v.size), RX, Y + 144, 22, '600', C.mu);
    const pw = (rw - 20) / 2, py = Y + 200;
    drawPill(x, RX, py, pw, 'Guarda video', false); drawPill(x, RX + pw + 20, py, pw, 'Scarica video', true);
    out.push({ X: tx, Y: ty, w: TW, h: TH, url: v.url }, { X: RX, Y: py, w: pw, h: LINKH, url: v.url }, { X: RX + pw + 20, Y: py, w: pw, h: LINKH, url: dlUrl(v.url) });
  });
  return out;
}
const toBlobP = (c, t, q) => new Promise(r => c.toBlob(r, t, q));
async function asJpeg(b) { return b.type === 'image/jpeg' ? b : resizeBlob(b, 2000, 0.88); }

async function makePdf(job, opts = {}) {
  const cfg = getCfg(); await loadFonts();
  const logoImg = cfg.logo ? await loadImg(cfg.logo).catch(() => null) : null;
  const links = !!opts.links, ups = job.uploads || {}, vids = links ? (job.videos || []).filter(v => v.url) : [];
  const P = job.pairs, SB = job.sb || [], SA = job.sa || [], pp = Math.ceil(P.length / 2), bp = Math.ceil(SB.length / 4), ap = Math.ceil(SA.length / 4), vp = Math.ceil(vids.length / VPP), bn = job.bnb && job.service === BNB ? 1 : 0, n = 1 + bn + pp + bp + ap + vp;
  const vthumbs = vids.length ? await getVidThumbs(vids) : [];
  const zk = links ? await zipKeys(job) : {}, dl = { b: zk.b && ups[zk.b.key] ? { url: ups[zk.b.key], n: zk.b.blobs.length } : null, a: zk.a && ups[zk.a.key] ? { url: ups[zk.a.key], n: zk.a.blobs.length } : null, v: vids.length ? { n: vids.length, url: vids.length === 1 ? vids[0].url : '', page: 1 + bn + pp + bp + ap } : null };
  const hasLinks = links && (vids.length > 0 || Object.keys(ups).length > 0);
  const pdfPages = [], prevs = [];
  for (let pi = 0; pi < n; pi++) {
    const c = document.createElement('canvas'); c.width = PW * SC; c.height = PH * SC;
    const x = c.getContext('2d'); x.scale(SC, SC);
    x.fillStyle = C.c; x.fillRect(0, 0, PW, PH);
    const place = [], rects = [];
    const q = pi - bn;
    if (pi === 0) drawFirst(x, job, cfg, logoImg, hasLinks, dl, rects);
    else if (bn && pi === 1) drawBnbPage(x, job, cfg);
    else if (q <= pp + bp + ap) {
      drawCont(x, job, cfg);
      const addPh = async (blob, X, fy) => {
        place.push({ blob, fx: X, fy });
        const u = links ? ups[await fp(blob)] : null;
        if (u) { drawPill(x, X, fy + FH + 8, 250, 'Guarda online', false); drawPill(x, X + 270, fy + FH + 8, 250, 'Scarica foto', true);
          rects.push({ X, Y: fy + FH + 8, w: 250, h: LINKH, url: u }, { X: X + 270, Y: fy + FH + 8, w: 250, h: LINKH, url: dlUrl(u) }); }
      };
      if (q <= pp) {
        const y0 = drawSection(x, 190, 'Foto prima e dopo l’intervento');
        for (let r = 0; r < 2; r++) {
          const idx = (q - 1) * 2 + r; if (idx >= P.length) break;
          const Y = y0 + r * RH;
          for (const [k, X] of [['b', M], ['a', M + BW + 40]]) {
            const fy = drawCell(x, X, Y, k, !!P[idx][k], idx + 1);
            if (P[idx][k]) await addPh(P[idx][k], X, fy);
          }
        }
      } else {
        const isB = q <= pp + bp, arr = isB ? SB : SA, base0 = (q - 1 - pp - (isB ? 0 : bp)) * 4;
        const y0 = drawSection(x, 190, isB ? 'Foto prima dell’intervento' : 'Foto dopo l’intervento');
        for (let r = 0; r < 2; r++) for (let cI = 0; cI < 2; cI++) {
          const idx = base0 + r * 2 + cI; if (idx >= arr.length) continue;
          const X = cI ? M + BW + 40 : M, Y = y0 + r * RH, fy = drawCell(x, X, Y, isB ? 'b' : 'a', true, 0);
          await addPh(arr[idx], X, fy);
        }
      }
    } else { const vi = q - 1 - pp - bp - ap; rects.push(...drawVideoPage(x, job, cfg, vids.slice(vi * VPP, (vi + 1) * VPP), vi * VPP, vthumbs.slice(vi * VPP, (vi + 1) * VPP))); }
    x.fillStyle = C.s; x.fillRect(M, PH - 100, PW - 2 * M, 3);
    { const last = pi === n - 1, ft = last ? 'Grazie per la fiducia. Cordiali saluti, ' + bizName(cfg) + (cfg.phone ? '  •  ' + cfg.phone : '') : bizName(cfg) + (cfg.phone ? '  •  ' + cfg.phone : ''); T(x, ft, M, PH - 58, fit(x, ft, PW - 2 * M - 230, 24, '600'), '600', C.mu); }
    T(x, `Pagina ${pi + 1} di ${n}`, PW - M, PH - 58, 24, '600', C.mu, 'right');

    const photos = [], items = [];
    for (const it of place) {
      const jb = await asJpeg(it.blob), img = await blobImg(jb);
      const iw = img.naturalWidth, ih = img.naturalHeight, s = Math.min((BW - 12) / iw, (FH - 12) / ih);
      const dw = iw * s, dh = ih * s, dx = it.fx + (BW - dw) / 2, dy = it.fy + (FH - dh) / 2;
      photos.push({ data: new Uint8Array(await jb.arrayBuffer()), w: iw, h: ih, px: dx * SX, py: 841.89 - (dy + dh) * SY, pw: dw * SX, ph: dh * SY });
      items.push({ img, dx, dy, dw, dh });
    }
    const bgBlob = await toBlobP(c, 'image/jpeg', 0.9);
    pdfPages.push({ bg: { data: new Uint8Array(await bgBlob.arrayBuffer()), w: c.width, h: c.height }, photos, links: rects.map(r => ({ x: r.X * SX, y: 841.89 - (r.Y + r.h) * SY, w: r.w * SX, h: r.h * SY, url: r.url, page: r.page })) });
    const pc = document.createElement('canvas'); pc.width = PW; pc.height = PH;
    const px = pc.getContext('2d'); px.drawImage(c, 0, 0, PW, PH);
    items.forEach(i => px.drawImage(i.img, i.dx, i.dy, i.dw, i.dh));
    prevs.push({ blob: await toBlobP(pc, 'image/jpeg', 0.8) });
    c.width = c.height = 0; pc.width = pc.height = 0;
  }
  return { jpegs: prevs, pdf: buildPdf(pdfPages) };
}

/* ====== PDF operatore: riepilogo e ricevuta di pagamento (senza nomi delle aziende) ====== */
function drawHead(x, cfg, logoImg, title, right) {
  x.fillStyle = C.p; x.fillRect(0, 0, PW, 330);
  x.save(); x.globalAlpha = .08; x.fillStyle = C.b; x.beginPath(); x.arc(PW - 110, 30, 230, 0, 7); x.fill(); x.beginPath(); x.arc(30, 340, 170, 0, 7); x.fill(); x.restore();
  x.fillStyle = C.s; x.fillRect(0, 330, PW, 8);
  const lx = M, ly = 62, ls = 150;
  if (logoImg) { rr(x, lx, ly, ls, ls, 30); x.fillStyle = C.c; x.fill(); x.save(); rr(x, lx, ly, ls, ls, 30); x.clip(); contain(x, logoImg, lx, ly, ls, ls, 14); x.restore(); }
  else { x.beginPath(); x.arc(lx + 75, ly + 75, 75, 0, 7); x.fillStyle = C.b; x.fill(); T(x, [...bizName(cfg)][0].toUpperCase(), lx + 75, ly + 80, 84, '800', C.p, 'center'); }
  const tx = lx + ls + 40, nw = PW - M - tx, name = bizName(cfg);
  T(x, name, tx, 112, fit(x, name, nw, 62, '800'), '800', C.b);
  const tag = cfg.tagline + (cfg.phone ? '  •  ' + cfg.phone : '');
  T(x, tag, tx, 172, fit(x, tag, nw, 28, '600'), '600', C.s);
  T(x, title, M, 265, 46, '700', '#FFFFFF');
  T(x, right, PW - M, 265, fit(x, right, 420, 28, '600'), '600', C.s, 'right');
}
const JR_ = 100, HR_ = 64, PR_ = 78, TH_ = 56, TT_ = 84;
function flowSection(items, title, head, rows, none, tot) {
  items.push({ k: 'title', t: title, h: TT_, need: TT_ + TH_ + (rows.length ? 78 : 70) }, { k: 'thead', c: head, h: TH_ });
  if (rows.length) rows.forEach((r, i) => items.push({ k: head === 'p' ? 'prow' : head === 'c' ? 'crow' : 'hrow', r, i, h: head === 'p' ? PR_ : HR_ })); else items.push({ k: 'none', t: none, h: 70 });
  items.push({ k: 'tot', t: tot, h: 84 }, { k: 'gap', h: 14 });
}
function drawFlowItem(x, it, links, rects) {
  const Y = it.y, W = PW - 2 * M;
  const zebra = h => { if (it.i % 2 === 0) { rr(x, M, Y, W, h - 6, 14); x.fillStyle = C.b; x.fill(); } };
  if (it.k === 'title') { rr(x, M, Y + 16, 10, 40, 5); x.fillStyle = C.s; x.fill(); T(x, it.t, M + 32, Y + 36, 36, '700', C.p); }
  else if (it.k === 'thead') {
    rr(x, M, Y, W, TH_ - 6, 14); x.fillStyle = C.p; x.fill(); const hy = Y + 25;
    if (it.c === 'ja') { T(x, 'Data', M + 24, hy, 22, '700', C.b); T(x, 'Appartamento e indirizzo', M + 190, hy, 22, '700', C.b); T(x, 'Prezzo', M + W - 24, hy, 22, '700', C.b, 'right'); }
    else if (it.c === 'j' || it.c === 'jp') { const pr = it.c === 'jp'; T(x, 'Data', M + 24, hy, 22, '700', C.b); T(x, 'Indirizzo e servizio', M + 190, hy, 22, '700', C.b); T(x, 'Orario', M + (pr ? 600 : 700), hy, 22, '700', C.b); T(x, 'Ore', M + (pr ? 860 : W - 24), hy, 22, '700', C.b, 'right'); if (pr) T(x, 'Prezzo', M + W - 24, hy, 22, '700', C.b, 'right'); }
    else if (it.c === 'l') { T(x, 'Data', M + 24, hy, 22, '700', C.b); T(x, 'Luogo', M + 230, hy, 22, '700', C.b); T(x, 'Tipo', M + 590, hy, 22, '700', C.b); T(x, 'Grandi', M + W - 150, hy, 22, '700', C.b, 'right'); T(x, 'Piccoli', M + W - 24, hy, 22, '700', C.b, 'right'); }
    else if (it.c === 'm') { T(x, 'Prodotto', M + 148, hy, 22, '700', C.b); T(x, 'Link', M + 696, hy, 22, '700', C.b); T(x, 'Quantità', M + W - 24, hy, 22, '700', C.b, 'right'); }
    else if (it.c === 'p') { T(x, 'Data', M + 24, hy, 22, '700', C.b); T(x, 'Nota', M + 250, hy, 22, '700', C.b); T(x, 'Importo', M + 760, hy, 22, '700', C.b, 'right'); T(x, 'Ricevuta', M + W - 24, hy, 22, '700', C.b, 'right'); }
    else { T(x, 'Data', M + 24, hy, 22, '700', C.b); T(x, 'Luogo', M + 250, hy, 22, '700', C.b); T(x, 'Ore', M + 790, hy, 22, '700', C.b, 'right'); T(x, 'Paga', M + 920, hy, 22, '700', C.b, 'right'); T(x, it.c === 'c' ? 'Coperto' : 'Totale', M + W - 24, hy, 22, '700', C.b, 'right'); }
  }
  else if (drawExtraRow(x, it, links, rects, Y, zebra)) { }
  else if (it.k === 'mcat') { rr(x, M, Y + 8, W, 46, 12); x.fillStyle = C.bd; x.fill(); T(x, it.t.toUpperCase(), M + 24, Y + 32, 22, '800', C.p); }
  else if (it.k === 'mrow') {
    const m = it.r, h = it.h, cy = Y + h / 2 - 3, ts = 104, ty = Y + (h - 6 - ts) / 2;
    if (it.i % 2 === 0) { rr(x, M, Y, W, h - 6, 14); x.fillStyle = C.b; x.fill(); }
    rr(x, M + 18, ty, ts, ts, 16); x.fillStyle = '#fff'; x.fill();
    if (it.img) { x.save(); rr(x, M + 18, ty, ts, ts, 16); x.clip(); const s = Math.max(ts / it.img.width, ts / it.img.height), dw = it.img.width * s, dh = it.img.height * s; x.drawImage(it.img, M + 18 + (ts - dw) / 2, ty + (ts - dh) / 2, dw, dh); x.restore(); }
    x.lineWidth = 2; x.strokeStyle = C.bd; rr(x, M + 18, ty, ts, ts, 16); x.stroke();
    T(x, m.name, M + 148, cy - 12, fit(x, m.name, 520, 29, '700'), '700', C.ink);
    const sub = [m.supplier, m.cat].filter(Boolean).join(' • '); T(x, sub, M + 148, cy + 26, fit(x, sub, 520, 21, '400'), '400', C.mu);
    if (m.link && links) { const pw = 190, px = M + 696, py = Y + (h - 6 - LINKH) / 2; drawPill(x, px, py, pw, 'Apri link', false); rects.push({ X: px, Y: py, w: pw, h: LINKH, url: safeUrl(m.link) }); }
    const q = nf(matNeed(m)); T(x, q, M + W - 24, cy - 8, 50, '800', C.p, 'right'); T(x, m.unit || 'pz', M + W - 24, cy + 32, 21, '600', C.mu, 'right');
  }
  else if (it.k === 'hrow' || it.k === 'crow') {
    zebra(HR_); const cy = Y + HR_ / 2 - 3;
    const e = it.k === 'crow' ? it.r.e : it.r, amt = it.k === 'crow' ? it.r.covered : e.hours * e.rate, hrs = it.k === 'crow' && it.r.total > 0 ? e.hours * it.r.covered / it.r.total : e.hours;
    let pl = e.place || '—'; if (it.k === 'crow') { const f = it.r.before + it.r.covered; if (f < it.r.total - 0.005) pl += ' (parziale)'; else if (it.r.before > 0.005) pl += ' (saldo)'; }
    T(x, fmtD(e.date), M + 24, cy, 26, '600', C.ink); T(x, pl, M + 250, cy, fit(x, pl, 440, 26, '400'), '400', C.ink);
    T(x, e.fix ? 'a corpo' : nf(hrs) + ' h', M + 790, cy, 26, '600', C.ink, 'right'); if (!e.fix) T(x, eur(e.rate), M + 920, cy, 24, '400', C.mu, 'right'); T(x, eur(amt), M + W - 24, cy, 26, '700', C.p, 'right');
  }
  else if (it.k === 'prow') {
    const pm = it.r; zebra(PR_); const cy = Y + PR_ / 2 - 3, nt = pm.note || 'Pagamento';
    T(x, fmtD(pm.date), M + 24, cy, 26, '600', C.ink); T(x, nt, M + 250, cy, fit(x, nt, 400, 26, '400'), '400', C.ink); T(x, eur(pm.amount), M + 760, cy, 26, '700', C.p, 'right');
    if (pm.file) {
      if (links && pm.rurl) { const pw = 240, px = M + W - 24 - pw, py = Y + (PR_ - 6 - LINKH) / 2; drawPill(x, px, py, pw, 'Vedi ricevuta', true); rects.push({ X: px, Y: py, w: pw, h: LINKH, url: pm.rurl }); }
      else T(x, 'Allegata ✓', M + W - 24, cy, 24, '600', C.mu, 'right');
    } else T(x, '—', M + W - 24, cy, 24, '400', C.mu, 'right');
  }
  else if (it.k === 'jrow' && it.am) {
    zebra(JR_); const j = it.r, cy = Y + 36, ad = j.location || '—', ty = j.apt ? (ATYPES[(S.apts.find(z => z.uid === j.apt.uid) || {}).type || j.apt.type] || [''])[0] : '', k = j.apt ? kitN(j.apt.kits || {}) : 0, sub = [ty || 'Appartamento', k ? k + ' kit' : ''].filter(Boolean).join(' • ');
    T(x, fmtD(j.date), M + 24, cy, 25, '700', C.p); T(x, ad, M + 190, cy, fit(x, ad, 600, 25, '600'), '600', C.ink); T(x, sub, M + 190, cy + 34, 22, '600', C.mu);
    T(x, revenue(j) > 0 ? eur(revenue(j)) : '—', M + W - 24, cy, 28, '700', C.p, 'right');
  }
  else if (it.k === 'jrow') {
    zebra(JR_); const j = it.r, pr = it.pr, hid = j.showHours === false, cy = Y + 36, aw = pr ? 380 : 470, ad = j.location || '—', rx = M + (pr ? 860 : W - 24);
    T(x, fmtD(j.date), M + 24, cy, 25, '700', C.p); T(x, ad, M + 190, cy, fit(x, ad, aw, 25, '600'), '600', C.ink); { const sv = j.service + (j.apt && kitN(j.apt.kits || {}) ? ' • ' + kitN(j.apt.kits) + (kitN(j.apt.kits) === 1 ? ' kit' : ' kit') : ''); T(x, sv, M + 190, cy + 34, fit(x, sv, aw, 21, '400'), '400', C.mu); }
    T(x, hid || !j.time ? '—' : j.time + (j.timeEnd ? ' – ' + j.timeEnd : ''), M + (pr ? 600 : 700), cy, 24, '600', C.ink);
    T(x, hid ? '—' : nf(j.hours) + ' h', rx, cy, 25, '700', C.ink, 'right'); if (!hid) T(x, wTxt(j.workers), rx, cy + 34, 20, '400', C.mu, 'right');
    if (pr) T(x, revenue(j) > 0 ? eur(revenue(j)) : '—', M + W - 24, cy, 26, '700', C.p, 'right');
  }
  else if (it.k === 'sumbox') {
    const bw = 580, bx = PW - M - bw;
    it.rows.forEach(([l, v, strong], i) => { const ry = Y + 10 + i * 64; if (strong) { rr(x, bx, ry, bw, 58, 14); x.fillStyle = C.pd; x.fill(); T(x, l, bx + 24, ry + 31, 24, '700', C.s); T(x, v, bx + bw - 24, ry + 31, 32, '800', C.b, 'right'); } else { T(x, l, bx + 24, ry + 31, 23, '600', C.mu); T(x, v, bx + bw - 24, ry + 31, 27, '700', C.p, 'right'); } });
  }
  else if (it.k === 'none') T(x, it.t, M + 24, Y + 32, 26, '400', C.mu);
  else if (it.k === 'note') { rr(x, M, Y + 4, W, it.h - 14, 16); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.strokeStyle = C.bd; x.stroke(); T(x, it.t, M + 28, Y + it.h / 2 - 3, fit(x, it.t, W - 56, 24, '600'), '600', C.mu); }
  else if (it.k === 'bal') {
    rr(x, M, Y, W, it.h - 10, 24); x.fillStyle = C.p; x.fill();
    T(x, it.l, M + 34, Y + 44, 25, '600', C.s); T(x, it.v, M + 34, Y + 92, 50, '800', C.b); T(x, it.s, PW - M - 34, Y + 92, 25, '600', C.b, 'right');
  }
  else if (it.k === 'tot') {
    let X = PW - M; rr(x, M, Y + 8, W, 66, 16); x.fillStyle = C.pd; x.fill();
    it.t.slice().reverse().forEach(([l, v]) => { T(x, v, X - 24, Y + 42, 30, '800', C.b, 'right'); x.font = `800 30px ${FONT}`; const vw = x.measureText(v).width; T(x, l, X - 24 - vw - 14, Y + 43, 22, '600', C.s, 'right'); x.font = `600 22px ${FONT}`; X -= 24 + vw + 14 + x.measureText(l).width + 40; });
  }
}
async function renderFlowPdf(o) {
  const { cfg, logoImg, items, links } = o;
  const pages = [[]]; let y = o.startY, pi = 0, lastHead = null;
  for (const it of items) {
    if (it.k === 'thead') lastHead = it;
    if (y + (it.need || it.h) > LIM) { pages.push([]); pi++; y = 200; if (lastHead && ['hrow', 'crow', 'prow', 'jrow', 'mrow', 'lrow'].includes(it.k)) { pages[pi].push({ ...lastHead, y }); y += lastHead.h; } }
    pages[pi].push({ ...it, y }); y += it.h;
  }
  const n = pages.length, pdfPages = [], prevs = [];
  for (let pg = 0; pg < n; pg++) {
    const c = document.createElement('canvas'); c.width = PW * SC; c.height = PH * SC;
    const x = c.getContext('2d'); x.scale(SC, SC); x.fillStyle = C.c; x.fillRect(0, 0, PW, PH);
    const rects = [];
    if (pg === 0) { drawHead(x, cfg, logoImg, o.title, o.right); o.drawTop(x, rects); }
    else {
      x.fillStyle = C.p; x.fillRect(0, 0, PW, 110); x.fillStyle = C.s; x.fillRect(0, 110, PW, 6);
      T(x, bizName(cfg), M, 56, fit(x, bizName(cfg), 520, 38, '800'), '800', C.b); T(x, o.contRight, PW - M, 56, fit(x, o.contRight, 560, 26, '600'), '600', C.s, 'right');
    }
    for (const it of pages[pg]) drawFlowItem(x, it, links, rects);
    x.fillStyle = C.s; x.fillRect(M, PH - 100, PW - 2 * M, 3);
    T(x, bizName(cfg) + (cfg.phone ? '  •  ' + cfg.phone : ''), M, PH - 58, 24, '600', C.mu); T(x, `Pagina ${pg + 1} di ${n}`, PW - M, PH - 58, 24, '600', C.mu, 'right');
    const bgBlob = await toBlobP(c, 'image/jpeg', 0.9);
    pdfPages.push({ bg: { data: new Uint8Array(await bgBlob.arrayBuffer()), w: c.width, h: c.height }, photos: [], links: rects.map(r => ({ x: r.X * SX, y: 841.89 - (r.Y + r.h) * SY, w: r.w * SX, h: r.h * SY, url: r.url })) });
    const pc = document.createElement('canvas'); pc.width = PW; pc.height = PH; pc.getContext('2d').drawImage(c, 0, 0, PW, PH);
    prevs.push({ blob: await toBlobP(pc, 'image/jpeg', 0.8) }); c.width = c.height = 0; pc.width = pc.height = 0;
  }
  return { jpegs: prevs, pdf: buildPdf(pdfPages) };
}
async function pdfBase(opts) { const cfg = getCfg(); await loadFonts(); return { cfg, logoImg: cfg.logo ? await loadImg(cfg.logo).catch(() => null) : null, links: !!opts.links }; }

async function makeWorkerPdf(w, opts = {}) {
  const base = await pdfBase(opts), { cfg } = base, [from, to] = presetRange(S.wp), st = wStats(w.id, from, to), bal = wBalance(w.id);
  const es = st.es.slice().sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id), ps = st.ps.slice().sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const per = from && to ? `${fmtD(from)} – ${fmtD(to)}` : 'Tutto il periodo', items = [];
  flowSection(items, 'Ore lavorate', 'h', es, 'Nessuna ora registrata nel periodo', [['Ore totali', nf(st.hours)], ['Maturato', eur(st.earned)]]);
  flowSection(items, 'Pagamenti ricevuti', 'p', ps, 'Nessun pagamento nel periodo', [['Totale pagato', eur(st.paid)]]);
  return renderFlowPdf({ ...base, items, title: 'Riepilogo ore e pagamenti', right: per, contRight: `${w.name} • ${per}`, startY: 825, drawTop: x => {
    infoCard(x, M, 385, PW - 2 * M, 110, 'Operatore', w.name, false);
    const cw = (PW - 2 * M - 40) / 3;
    infoCard(x, M, 515, cw, 124, 'Ore lavorate', nf(st.hours) + ' ore', false); infoCard(x, M + cw + 20, 515, cw, 124, 'Maturato', eur(st.earned), false); infoCard(x, M + 2 * (cw + 20), 515, cw, 124, 'Pagato', eur(st.paid), false);
    rr(x, M, 659, PW - 2 * M, 130, 24); x.fillStyle = C.p; x.fill();
    T(x, bal < -0.005 ? 'Anticipo già dato (totale)' : 'Saldo da pagare (totale)', M + 34, 706, 26, '600', C.s); T(x, eur(Math.abs(bal)), M + 34, 752, 52, '800', C.b);
    T(x, bal > 0.005 ? 'Maturato meno pagamenti' : bal < -0.005 ? 'Pagato più di quanto maturato' : 'Tutto saldato ✓', PW - M - 34, 752, 26, '600', C.b, 'right');
  } });
}

/* a quali ore si riferisce ogni pagamento: i pagamenti coprono le ore più vecchie per prime */
function payCover(wid) {
  const es = S.entries.filter(e => e.wid === wid).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id).map(e => ({ e, total: Math.round(e.hours * e.rate * 100), left: Math.round(e.hours * e.rate * 100) })).filter(r => r.total > 0);
  const ps = S.payments.filter(p => p.wid === wid).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id), out = new Map(); let i = 0;
  for (const p of ps) {
    let amt = Math.round(p.amount * 100); const rows = [];
    while (amt > 0 && i < es.length) { const r = es[i], take = Math.min(amt, r.left); rows.push({ e: r.e, covered: take / 100, before: (r.total - r.left) / 100, total: r.total / 100 }); r.left -= take; amt -= take; if (r.left <= 0) i++; }
    out.set(p.id, { rows, excess: amt / 100 });
  }
  return out;
}
async function makePaymentPdf(w, pm, opts = {}) {
  const base = await pdfBase(opts), cov = payCover(w.id).get(pm.id) || { rows: [], excess: pm.amount };
  const earned = S.entries.filter(e => e.wid === w.id && e.date <= pm.date).reduce((a, e) => a + e.hours * e.rate, 0);
  const paid = S.payments.filter(q => q.wid === w.id && (q.date < pm.date || (q.date === pm.date && q.id <= pm.id))).reduce((a, q) => a + q.amount, 0), bal = earned - paid;
  const covered = cov.rows.reduce((a, r) => a + r.covered, 0), hrs = cov.rows.reduce((a, r) => a + (r.total > 0 ? r.e.hours * r.covered / r.total : 0), 0), items = [];
  flowSection(items, 'Lavoro coperto da questo pagamento', 'c', cov.rows, 'Nessuna ora registrata da coprire', [['Ore', nf(hrs)], ['Totale coperto', eur(covered)]]);
  if (cov.excess > 0.005) items.push({ k: 'note', t: `Anticipo di ${eur(cov.excess)}: non ancora coperto da ore registrate`, h: 84 });
  items.push({ k: 'bal', l: `Saldo al ${fmtD(pm.date)}`, v: eur(Math.abs(bal)), s: bal > 0.005 ? 'Ancora da pagare' : bal < -0.005 ? 'Anticipo già dato' : 'Tutto saldato ✓', h: 150 });
  let ty = 659; const hasNote = !!(pm.note || '').trim(), hasRc = !!pm.file;
  return renderFlowPdf({ ...base, items, title: 'Ricevuta di pagamento', right: fmtD(pm.date), contRight: `${w.name} • ${fmtD(pm.date)}`, startY: 385 + 130 + 144 + (hasNote ? 130 : 0) + (hasRc ? 130 : 0) + 36, drawTop: (x, rects) => {
    infoCard(x, M, 385, PW - 2 * M, 110, 'Operatore', w.name, false);
    const cw = (PW - 2 * M - 20) / 2; infoCard(x, M, 515, cw, 124, 'Data del pagamento', fmtD(pm.date), false); infoCard(x, M + cw + 20, 515, cw, 124, 'Importo pagato', eur(pm.amount), true);
    if (hasNote) { infoCard(x, M, ty, PW - 2 * M, 110, 'Nota', pm.note.trim(), false); ty += 130; }
    if (hasRc) {
      rr(x, M, ty, PW - 2 * M, 110, 22); x.fillStyle = C.b; x.fill(); T(x, 'Ricevuta del bonifico', M + 28, ty + 36, 22, '600', C.mu);
      if (base.links && pm.rurl) { T(x, 'Apri il documento online', M + 28, ty + 78, 30, '700', C.p); const pw = 300, px = PW - M - 28 - pw, py = ty + 33; drawPill(x, px, py, pw, 'Vedi ricevuta', true); rects.push({ X: px, Y: py, w: pw, h: LINKH, url: pm.rurl }); }
      else T(x, 'Allegata ✓', M + 28, ty + 78, 30, '700', C.p);
      ty += 130;
    }
  } });
}

/* ====== APPARTAMENTI (B&B per azienda), KIT, MATERIALE, AGENDA OPERATORI, LAVANDERIA ====== */
const ATYPES = { mono: ['Monolocale', 1], bi: ['Bilocale', 1], tri: ['Trilocale', 2], quad: ['Quadrilocale', 2] };
const newApt = () => ({ name: '', client: '', address: '', type: 'mono', bd: 1, bs: 0, inc: 1, price: 0, pm: false, pay: 0, hours: 2, exp: [], cons: S.amats.filter(m => m.def > 0).map(m => ({ mid: m.uid, qty: m.def })), gate: '', doors: [], acc: '', memo: MEMO_DEF, video: null, videoName: '', videoUrl: '' });
const aptBeds = a => (a.bd || 0) + (a.bs || 0);
const aptAuto = a => { const p = (compOf(a.client) || {}).aprice || {}; const inc = a.inc == null ? ATYPES[a.type][1] : a.inc; return (p[a.type] || 0) + Math.max(0, aptBeds(a) - inc) * (p.bed || 0); };
const kitUnit = sz => { const c = getCfg(), l = S.laundries.find(x => x.uid === c.kitLaundry) || S.laundries[0]; if (!l) return 0; const p = (l.prices || {})[sz] || {}; return (c.kitMode === 'pick' ? p.pick : p.deliv) || 0; };
const kitN = k => (k.L || 0) + (k.S || 0);
function aptCost(j) { const a = j && j.apt; if (!a) return 0; const k = a.kits || {}, kc = a.kc || {}; return (k.L || 0) * (kc.L || 0) + (k.S || 0) * (kc.S || 0) + (a.cons || []).reduce((s, c) => s + (c.qty || 0) * (c.cost || 0), 0) + (a.exp || []).reduce((s, e) => s + (e.amount || 0), 0); }
const amatOf = u => S.amats.find(x => x.uid === u);
function aptTemplateCost(a) { const n = Math.max(1, aptBeds(a)), kits = (a.bd || 0) * kitUnit('L') + (a.bs || 0) * kitUnit('S'), cons = (a.cons || []).reduce((s, c) => s + (c.qty || 0) * n * ((amatOf(c.mid) || {}).cost || 0), 0), exp = (a.exp || []).reduce((s, e) => s + (e.amount || 0), 0); return { kits, cons, exp }; }
function aptSnapshot(a) {
  const kits = { L: a.bd || 0, S: a.bs || 0 }, n = Math.max(1, kits.L + kits.S);
  return { uid: a.uid, name: a.name, type: a.type, kits, kc: { L: kitUnit('L'), S: kitUnit('S') }, pay: a.pay || 0, exp: (a.exp || []).map(e => ({ label: e.label, amount: e.amount || 0 })),
    cons: (a.cons || []).map(c => { const m = amatOf(c.mid); return m ? { mid: m.uid, name: m.name, unit: m.unit || 'pz', qty: (c.qty || 0) * n, cost: m.cost || 0 } : null; }).filter(Boolean) };
}
async function createAptJob(a, date, wid, time) {
  if (!compOf(a.client)) await putRec('companies', { uid: uid(), name: a.client, rate: 0, basis: 'flat', note: '' }), await load();
  const no = Math.max(0, ...S.jobs.filter(x => lc(x.client) === lc(a.client)).map(x => x.no || 0)) + 1, snap = aptSnapshot(a);
  const job = { no, uid: uid(), client: a.client, date, location: a.address || '', status: 'agreed', due: '', received: 0, time: time || '', timeEnd: '', siteUid: '', expenses: [], service: BNB, showHours: false, workers: 1, hours: a.hours > 0 ? a.hours : 2, notes: '', rate: a.price || 0, basis: 'flat',
    crew: wid ? [{ wid, hours: 1, rate: a.pay || 0, ht: false, fix: true }] : [], videos: [], uploads: {}, pairs: [], sb: [], sa: [], bnb: { ...cleanBnb(newBnb()), apt: a.name, beds: aptBeds(a) }, ownerName: '', ownerPhone: '', floor: '', msgShot: null, thumb: '', created: Date.now(), apt: snap };
  await putRec('jobs', job);
}

/* --- elenco appartamenti --- */
const aptRow = a => `<div class="card click" data-act="apt" data-id="${a.id}"><div class="rowb"><b class="nm">${esc(a.name)}</b><span class="pill gold">${ATYPES[a.type][0]}</span></div>
  <div class="meta">${esc(a.address || '—')} • ${a.bd || 0} matrim. + ${a.bs || 0} sing.${a.price > 0 ? ' • ' + eur(a.price) : ''}</div></div>`;
VIEWS.apts = () => {
  const q = lc(S.sq || ''), l = S.apts.filter(a => !q || lc(a.name + ' ' + a.address + ' ' + a.client).includes(q)), cos = [...new Set(l.map(a => a.client || '—'))].sort();
  return topbar('Appartamenti', { action: `<button class="icon-btn" data-act="newapt" aria-label="Nuovo appartamento">${ic('plus')}</button>` }) + `<div class="wrap">
  ${S.apts.length ? `<div class="search" style="margin-bottom:12px">${ic('search')}<input data-aq type="search" placeholder="Cerca appartamento, via, azienda..." value="${esc(S.sq || '')}"></div><button class="btn gold addpair" data-act="aptpickday" data-d="${todayStr()}" style="margin-bottom:12px">${ic('cal')} Pianifica appartamenti in agenda</button>` : ''}
  <div id="alist">${cos.map(c => `<div class="mcat">${esc(c)}</div>${l.filter(a => (a.client || '—') === c).map(aptRow).join('')}`).join('') || '<div class="empty"><b>Nessun appartamento</b>Registra ogni appartamento una sola volta: azienda, tipo, letti, prezzo, compenso, kit, codici e video di accesso. Poi lo scegli in agenda.</div>'}</div></div>` + navHtml();
};
const aptExpHtml = a => (a.exp || []).map((x, i) => `<div class="two" style="grid-template-columns:1fr 100px 42px;align-items:end;margin-bottom:8px"><input class="in" data-ax="${i}:label" value="${esc(x.label)}" placeholder="Spesa (es: parcheggio)"><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-ax="${i}:amount" value="${x.amount || ''}" placeholder="€"><button type="button" class="icon-btn" data-act="aexrm" data-i="${i}">${ic('x')}</button></div>`).join('') + `<button type="button" class="btn sec addpair" data-act="aexadd">${ic('plus')} Aggiungi spesa</button>`;
const aptConsHtml = a => (a.cons || []).map((c, i) => { const m = amatOf(c.mid); return m ? `<div class="bq"><div><b>${esc(m.name)}</b><small>per ogni kit • ${m.cost > 0 ? eur(m.cost) + ' / ' + esc(m.unit || 'pz') : 'senza prezzo'}</small></div><div style="display:flex;gap:6px;align-items:center"><div class="step"><button type="button" data-act="acq" data-i="${i}" data-d="-1">−</button><input readonly value="${c.qty}"><button type="button" data-act="acq" data-i="${i}" data-d="1">+</button></div><button type="button" class="icon-btn" data-act="acrm" data-i="${i}">${ic('x')}</button></div></div>` : ''; }).join('')
  + (S.amats.length ? `<select class="in" data-acadd style="margin-top:8px"><option value="">+ Aggiungi materiale...</option>${S.amats.filter(m => !(a.cons || []).some(c => c.mid === m.uid)).map(m => `<option value="${m.uid}">${esc(m.name)}</option>`).join('')}</select>` : `<div class="hint">Prima crea la lista in “Materiale appartamenti”.</div>`);
const aptDoorsHtml = a => (a.doors || []).map((x, i) => `<div class="two" style="grid-template-columns:1fr 1fr 42px;align-items:end;margin-bottom:8px"><input class="in" data-ad="${i}:label" value="${esc(x.label)}" placeholder="Es: Portone, Porta int. 7"><input class="in" data-ad="${i}:code" value="${esc(x.code)}" placeholder="Codice"><button type="button" class="icon-btn" data-act="adoorrm" data-i="${i}">${ic('x')}</button></div>`).join('') + `<button type="button" class="btn sec addpair" data-act="adooradd">${ic('plus')} Aggiungi porta / codice</button>`;
const aptVideoHtml = a => a.video ? `<div class="rowb"><div><b class="nm">${esc(a.videoName || 'Video')}</b><div class="meta">${mb(a.video.size)}${a.videoUrl ? ' • già online ✓' : ' • verrà caricato online quando invii il PDF'}</div></div><button type="button" class="chip" data-act="avrm">Rimuovi</button></div>` : `<label class="btn sec fl">${ic('imgs')} Carica video di accesso<input type="file" accept="video/*" data-avideo></label>`;
function aptSumHtml(a) {
  const t = aptTemplateCost(a), pay = a.pay || 0, u = (a.price || 0) - pay - t.kits - t.cons - t.exp, row = (l, v, b) => `<div class="li slim"><div><b>${l}</b></div><div class="amt"><b ${b ? 'class="paid"' : ''}>${v}</b></div></div>`;
  return row('Prezzo dall’azienda', eur(a.price || 0)) + row('Compenso operatore', '− ' + eur(pay)) + row('Kit (lavanderia)', '− ' + eur(t.kits)) + row('Consumi', '− ' + eur(t.cons)) + row('Spese', '− ' + eur(t.exp)) + row('Utile per visita', eur(u), true)
    + (!S.laundries.length && aptBeds(a) ? '<div class="meta" style="margin-top:6px">Per includere il costo dei kit, aggiungi i prezzi in “Lavanderia”.</div>' : '');
}
const aptPriceNote = a => { const au = aptAuto(a), c = compOf(a.client); return !c ? 'Scegli l’azienda per usare il suo listino.' : a.pm ? `Prezzo modificato a mano • listino: ${eur(au)} <button type="button" class="chip" data-act="aptauto">Usa listino</button>` : au > 0 ? `Dal listino di ${esc(c.name)}: ${eur(au)}` : `Imposta i prezzi nel listino dell’azienda (Aziende ← ${esc(c.name)}).`; };
VIEWS.aptform = () => {
  const a = S.ad, ids = Object.keys(ATYPES);
  return topbar(a.id ? 'Appartamento' : 'Nuovo appartamento') + `<div class="wrap">
  <div class="card"><h2>Appartamento</h2>
    <label class="f" style="margin-top:0">Nome / riferimento</label><input class="in" data-a="name" value="${esc(a.name)}" placeholder="Es: Casa Rossi - int. 7">
    <label class="f">Azienda</label><select class="in" data-a="client"><option value="">— scegli —</option>${S.companies.map(c => `<option ${c.name === a.client ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    <label class="f">Indirizzo</label><input class="in" data-a="address" value="${esc(a.address)}" placeholder="Via, numero, città">
    <label class="f">Tipo di appartamento</label><div class="chips tight" id="atype">${ids.map(k => `<button type="button" class="chip ${a.type === k ? 'on' : ''}" data-act="atype" data-v="${k}">${ATYPES[k][0]}</button>`).join('')}</div>
    <div class="bq" style="margin-top:8px"><div><b>Letti matrimoniali</b><small>kit grande</small></div><div class="step"><button type="button" data-act="abed" data-k="bd" data-d="-1">−</button><input type="number" inputmode="numeric" min="0" data-a="bd" value="${a.bd || 0}"><button type="button" data-act="abed" data-k="bd" data-d="1">+</button></div></div>
    <div class="bq"><div><b>Letti singoli</b><small>kit piccolo</small></div><div class="step"><button type="button" data-act="abed" data-k="bs" data-d="-1">−</button><input type="number" inputmode="numeric" min="0" data-a="bs" value="${a.bs || 0}"><button type="button" data-act="abed" data-k="bs" data-d="1">+</button></div></div>
    <label class="f">Letti inclusi nel prezzo base</label><input class="in" type="number" inputmode="numeric" min="0" data-a="inc" value="${a.inc == null ? ATYPES[a.type][1] : a.inc}"><div class="meta">I letti oltre questo numero si pagano con il prezzo “letto extra” dell’azienda.</div>
  </div>
  <div class="card priv"><h2>Prezzi <small>privato • non nel PDF</small></h2>
    <label class="f" style="margin-top:0">Prezzo per questo appartamento (€)</label><input class="in" id="a-price" type="number" inputmode="decimal" step="0.5" min="0" data-a="price" value="${a.price || ''}"><div class="meta" id="a-pnote">${aptPriceNote(a)}</div>
    <div class="two"><div><label class="f">Compenso operatore (€)</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-a="pay" value="${a.pay || ''}"></div><div><label class="f">Ore previste</label><input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-a="hours" value="${a.hours || ''}"></div></div>
    <label class="f">Spese base di questo appartamento</label><div id="a-exp">${aptExpHtml(a)}</div>
  </div>
  <div class="card priv"><h2>Consumi per ogni kit <small>privato • non nel PDF</small></h2><div id="a-cons">${aptConsHtml(a)}</div><div class="hint" style="margin-top:8px">Toglie o aggiungi quello che serve in questo appartamento (es. niente macchina del caffè → togli le capsule).</div></div>
  <div class="card priv"><h2>Utile stimato</h2><div id="a-sum">${aptSumHtml(a)}</div></div>
  <div class="card"><h2>Accesso <small>va nel PDF dell’operatore</small></h2>
    <label class="f" style="margin-top:0">Codice cancello / portone esterno</label><input class="in" data-a="gate" value="${esc(a.gate)}" placeholder="Es: 1234#">
    <label class="f">Porte e codici</label><div id="a-doors">${aptDoorsHtml(a)}</div>
    <label class="f">Indicazioni per arrivare</label><textarea class="in" data-a="acc" placeholder="Es: scala B, secondo piano, chiavi nella cassetta">${esc(a.acc)}</textarea>
    <label class="f">Promemoria per l’operatore (un punto per riga)</label><textarea class="in" data-a="memo" style="min-height:120px">${esc(a.memo)}</textarea>
    <label class="f">Video per arrivare all’appartamento</label><div id="a-video">${aptVideoHtml(a)}</div>
  </div>
  ${a.id ? `<button class="btn sec" data-act="aptjob">${ic('plus')} Pianifica in agenda</button><div class="row"><button class="btn dg" data-act="delapt">${ic('trash')} Elimina appartamento</button></div>` : ''}
  </div><div class="bbar"><button class="btn" data-act="saveapt">Salva</button></div>`;
};
const aptRefresh = () => { const a = S.ad, p = $('#a-price'); if (p && !a.pm) p.value = a.price || ''; const n = $('#a-pnote'); if (n) n.innerHTML = aptPriceNote(a); const s = $('#a-sum'); if (s) s.innerHTML = aptSumHtml(a); };
async function saveApt() {
  const a = S.ad; a.name = (a.name || '').trim(); if (!a.name) return toast('Scrivi il nome dell’appartamento'); if (!a.client) return toast('Scegli l’azienda');
  if (!a.uid) a.uid = uid(); a.exp = (a.exp || []).filter(x => (x.label || '').trim() || x.amount > 0); a.doors = (a.doors || []).filter(x => (x.label || '').trim() || (x.code || '').trim()); a.inc = a.inc == null ? ATYPES[a.type][1] : a.inc;
  await putRec('apts', a); await load(); toast('Salvato ✓'); goBack();
}
/* --- materiale appartamenti (catalogo consumi) --- */
const AMAT_BASE = [['Carta igienica', 'rotoli', 2], ['Sapone', 'pz', 2], ['Shampoo', 'pz', 2], ['Capsule caffè', 'capsule', 4], ['Zucchero', 'bustine', 10]];
VIEWS.amats = () => {
  const l = S.amd;
  return topbar('Materiale appartamenti') + `<div class="wrap">${amatLow().length ? `<div class="note" style="margin:0 0 12px"><b>Da comprare:</b> ${amatLow().map(m => esc(m.name) + ' (' + nf(m.have || 0) + ')').join(', ')}</div>` : ''}<div class="hint">Elenco dei consumi che lasci negli appartamenti, con il <b>prezzo di ogni pezzo</b>. Poi in ogni appartamento scegli quanti ne servono per ogni kit.</div>
  <div id="amrows">${l.map((m, i) => `<div class="card"><div class="two" style="grid-template-columns:1fr 42px;align-items:end"><div><label class="f" style="margin-top:0">Nome</label><input class="in" data-am="${i}:name" value="${esc(m.name)}" placeholder="Es: Capsule caffè"></div><button type="button" class="icon-btn" data-act="amrm" data-i="${i}">${ic('trash')}</button></div>
    <div class="two"><div><label class="f">Unità</label><input class="in" data-am="${i}:unit" value="${esc(m.unit || 'pz')}"></div><div><label class="f">Prezzo di 1 pezzo (€)</label><input class="in" type="number" inputmode="decimal" step="0.01" min="0" data-am="${i}:cost" value="${m.cost || ''}"></div></div><label class="f">Quantità standard per ogni kit</label><input class="in" type="number" inputmode="numeric" min="0" data-am="${i}:def" value="${m.def || ''}">
    <div class="two"><div><label class="f">In magazzino ora</label><input class="in" type="number" inputmode="decimal" min="0" data-am="${i}:have" value="${m.have || ''}"></div><div><label class="f">Avvisami sotto</label><input class="in" type="number" inputmode="decimal" min="0" data-am="${i}:par" value="${m.par || ''}"></div></div></div>`).join('') || '<div class="empty"><b>Nessun materiale</b>Aggiungi i consumi o carica la lista di base.</div>'}</div>
  <button class="btn sec addpair" data-act="amadd">${ic('plus')} Aggiungi materiale</button>
  ${l.length ? '' : `<button class="btn sec" data-act="ambase" style="margin-top:8px">Carica lista di base (carta, sapone, shampoo, caffè, zucchero)</button>`}
  </div><div class="bbar"><button class="btn" data-act="saveamats">Salva</button></div>`;
};
async function saveAmats() {
  const keep = new Set();
  for (const m of S.amd) { m.name = (m.name || '').trim(); if (!m.name) continue; if (!m.uid) m.uid = uid(); const o = { ...m, cost: m.cost || 0, unit: (m.unit || 'pz').trim() || 'pz' }; const id = await putRec('amats', o); keep.add(m.id || id); }
  for (const m of S.amats) if (!keep.has(m.id)) await delRec('amats', m.id);
  await load(); toast('Salvato ✓'); goBack();
}
/* --- pianificazione appartamenti in agenda --- */
VIEWS.aptpick = () => {
  const p = S.ap, cos = [...new Set(S.apts.map(a => a.client || '—'))].sort(), n = Object.values(p.sel).filter(x => x.on).length;
  return topbar('Pianifica appartamenti') + `<div class="wrap"><div class="card"><label class="f" style="margin-top:0">Giorno</label><input class="in" type="date" data-ap="date" value="${esc(p.date)}">
    <label class="f">Ripeti</label><div class="two"><select class="in" data-apr="every">${[[0, 'Non ripetere'], [1, 'Ogni giorno'], [2, 'Ogni 2 giorni'], [3, 'Ogni 3 giorni'], [7, 'Ogni settimana'], [14, 'Ogni 2 settimane']].map(([v, l]) => `<option value="${v}" ${(p.rep || {}).every === v ? 'selected' : ''}>${l}</option>`).join('')}</select><input class="in" type="number" inputmode="numeric" min="1" max="60" data-apr="count" value="${(p.rep || {}).count || 1}" placeholder="Volte"></div><div class="meta">“Volte” = quanti giorni in totale, incluso il primo.</div></div>
  <div id="aplist">${cos.map(c => `<div class="mcat">${esc(c)}</div>${S.apts.filter(a => (a.client || '—') === c).map(a => { const s = p.sel[a.uid] || {}; return `<div class="mrow" style="flex-wrap:wrap"><button class="mck ${s.on ? 'on' : ''}" data-act="apick" data-u="${a.uid}">✓</button><div class="mmain" data-act="apick" data-u="${a.uid}"><div><span class="mname">${esc(a.name)}</span><small>${esc(a.address || '')} • ${ATYPES[a.type][0]}</small></div></div>
      ${s.on ? `<div class="two" style="width:100%;margin-top:6px"><select class="in" data-apw="${a.uid}"><option value="">Operatore…</option>${S.workers.map(w => `<option value="${w.id}" ${String(s.wid) === String(w.id) ? 'selected' : ''}>${esc(w.name)}${isSelf(w.id) ? ' (io)' : ''}</option>`).join('')}</select><input class="in" type="time" data-apt="${a.uid}" value="${esc(s.time || '')}"></div>` : ''}</div>`; }).join('')}`).join('') || '<div class="empty"><b>Nessun appartamento</b>Registrali prima in “Appartamenti”.</div>'}</div>
  </div><div class="bbar"><button class="btn" data-act="apcreate" ${n ? '' : 'disabled'}>${n ? 'Crea ' + n * (p.rep && p.rep.every > 0 ? Math.max(1, p.rep.count || 1) : 1) + ' lavori' : 'Scegli gli appartamenti'}</button></div>`;
};
async function aptCreateJobs() {
  const p = S.ap, rep = p.rep || { every: 0, count: 1 }, times = rep.every > 0 ? Math.max(1, Math.min(60, rep.count || 1)) : 1; let n = 0, dup = 0;
  for (const a of S.apts) { const s = p.sel[a.uid]; if (!s || !s.on) continue;
    for (let i = 0; i < times; i++) { const dt = addDays(p.date, i * (rep.every || 0)); if (S.jobs.some(j => j.date === dt && j.apt && j.apt.uid === a.uid)) { dup++; continue; } await createAptJob(a, dt, s.wid ? +s.wid : '', s.time || ''); n++; await load(); } }
  toast(n ? `Creati ${n} lavori in agenda ✓${dup ? ' (' + dup + ' già presenti)' : ''}` : 'Già presenti in agenda'); S.ag = weekStart(p.date); go('agenda', {}, 'replace');
}
/* --- scheda appartamento dentro il lavoro (privato, modificabile) --- */
function aptJobHtml(j) {
  const a = j.apt; if (!a) return '';
  const k = a.kits || {}, kc = a.kc || {}, kits = (k.L || 0) * (kc.L || 0) + (k.S || 0) * (kc.S || 0), cons = (a.cons || []).reduce((s, c) => s + (c.qty || 0) * (c.cost || 0), 0), exp = (a.exp || []).reduce((s, e) => s + (e.amount || 0), 0), self = (j.crew || []).length && isSelf(j.crew[0].wid), pay = (j.crew || []).reduce((s, c) => s + (isSelf(c.wid) ? 0 : c.hours * c.rate), 0), stp = (act, i, v) => `<div class="step"><button type="button" data-act="${act}" ${i !== undefined ? `data-i="${i}"` : ''} data-k="${i === undefined ? v : ''}" data-d="-1">−</button><input readonly value="${v === undefined ? '' : ''}"><button type="button" data-act="${act}" data-d="1">+</button></div>`;
  const kitRow = (sz, lbl) => `<div class="bq"><div><b>Kit ${lbl}</b><small>${kc[sz] > 0 ? eur(kc[sz]) + ' cad.' : 'senza prezzo (vedi Lavanderia)'}</small></div><div class="step"><button type="button" data-act="jk" data-k="${sz}" data-d="-1">−</button><input readonly value="${k[sz] || 0}"><button type="button" data-act="jk" data-k="${sz}" data-d="1">+</button></div></div>`;
  return `<div class="card priv"><h2>Appartamento <small>privato • non nel PDF</small></h2><div class="meta" style="margin-bottom:8px"><b>${esc(a.name)}</b>${j.location ? ' • ' + mapLink(j.location, j.location) : ''}</div>
    <label class="f" style="margin-top:0">Operatore</label>
    <div class="two"><select class="in" data-jwid><option value="">Nessuno</option>${S.workers.map(w => `<option value="${w.id}" ${(j.crew[0] || {}).wid === w.id ? 'selected' : ''}>${esc(w.name)}${isSelf(w.id) ? ' (io)' : ''}</option>`).join('')}</select>
    <input class="in" type="number" inputmode="decimal" step="0.5" min="0" data-jpay value="${j.crew[0] ? j.crew[0].rate : (a.pay || '')}" placeholder="Compenso €"></div>
    ${self ? '<div class="meta">Lavoro tuo: il compenso non viene tolto dall’utile.</div>' : ''}
    ${kitRow('L', 'grande')}${kitRow('S', 'piccolo')}
    ${(a.cons || []).map((c, i) => `<div class="bq"><div><b>${esc(c.name)}</b><small>${c.cost > 0 ? eur(c.cost) + ' / ' + esc(c.unit) : esc(c.unit)}</small></div><div style="display:flex;gap:6px;align-items:center"><div class="step"><button type="button" data-act="jc" data-i="${i}" data-d="-1">−</button><input readonly value="${c.qty}"><button type="button" data-act="jc" data-i="${i}" data-d="1">+</button></div><button type="button" class="icon-btn" data-act="jcrm" data-i="${i}">${ic('x')}</button></div></div>`).join('')}
    ${S.amats.filter(m => !(a.cons || []).some(c => c.mid === m.uid)).length ? `<select class="in" data-jcadd style="margin-top:8px"><option value="">+ Aggiungi materiale...</option>${S.amats.filter(m => !(a.cons || []).some(c => c.mid === m.uid)).map(m => `<option value="${m.uid}">${esc(m.name)}</option>`).join('')}</select>` : ''}
    ${(a.exp || []).map((e, i) => `<div class="li slim"><div><b>${esc(e.label || 'Spesa')}</b></div><div class="amt"><b>${eur(e.amount)}</b> <button type="button" class="icon-btn" data-act="jxrm" data-i="${i}">${ic('x')}</button></div></div>`).join('')}
    <div style="margin-top:10px">${[['Prezzo', eur(revenue(j))], ['Operatore', '− ' + eur(pay)], ['Kit', '− ' + eur(kits)], ['Consumi', '− ' + eur(cons)], ['Spese', '− ' + eur(exp + expTotalPlain(j))]].map(([l, v]) => `<div class="li slim"><div><b>${l}</b></div><div class="amt"><b>${v}</b></div></div>`).join('')}<div class="li slim"><div><b>Utile</b></div><div class="amt"><b class="paid">${eur(profit(j))}</b></div></div></div></div>`;
}
const expTotalPlain = j => (j.expenses || []).reduce((a, e) => a + (e.amount || 0), 0);
async function aptJobEdit(fn) {
  const id = S.job.id, rec = await getRec('jobs', id); normJob(rec); fn(rec); await putRec('jobs', rec); await syncEntries(rec); await load(); S.job = S.jobs.find(j => j.id === id) || S.job;
  const y = scrollY; render(); scrollTo(0, y);
}

/* --- agenda operatore (PDF) --- */
const wagPreset = k => { const t = todayStr(), n = { today: 1, '2d': 2, week: 7, '2w': 14, '3w': 21, month: 30 }[k]; return k === 'tomorrow' ? [addDays(t, 1), addDays(t, 1)] : [t, addDays(t, n - 1)]; };
const wagJobs = () => { const r = S.wa; return S.jobs.filter(j => (!r.from || j.date >= r.from) && (!r.to || j.date <= r.to) && (!r.wid || (j.crew || []).some(c => String(c.wid) === String(r.wid)))).sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99')); };
VIEWS.wag = () => {
  const r = S.wa, js = wagJobs();
  return topbar('Agenda operatore (PDF)') + `<div class="wrap"><div class="hint">Un PDF per l’operatore con <b>indirizzi (link Google Maps)</b>, codici di accesso, indicazioni e video per arrivare. Non mostra mai nomi di aziende o prezzi del cliente.</div>
  <div class="card"><label class="f" style="margin-top:0">Operatore</label><select class="in" data-wa="wid"><option value="">Tutti gli operatori</option>${S.workers.map(w => `<option value="${w.id}" ${String(r.wid) === String(w.id) ? 'selected' : ''}>${esc(w.name)}</option>`).join('')}</select>
    <label class="f">Periodo</label><div class="chips tight" style="flex-wrap:wrap;overflow:visible">${[['today', 'Oggi'], ['tomorrow', 'Domani'], ['2d', '2 giorni'], ['week', '1 settimana'], ['2w', '2 settimane'], ['3w', '3 settimane'], ['month', '1 mese']].map(([k, l]) => `<button class="chip" data-act="wagp" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="two"><div><label class="f">Dal giorno</label><input class="in" type="date" data-wa="from" value="${esc(r.from)}"></div><div><label class="f">Al giorno</label><input class="in" type="date" data-wa="to" value="${esc(r.to)}"></div></div></div>
  <div class="card"><div class="rowb"><div><b class="nm">Mostra il compenso</b><div class="meta">${r.pay ? 'Il compenso concordato appare per ogni lavoro' : 'Nascosto'}</div></div><button type="button" class="switch ${r.pay ? 'on' : ''}" data-act="wagpay" aria-label="Mostra il compenso"></button></div></div>
  <div class="minis q"><div><small>Interventi nel periodo</small><b>${js.length}</b></div><div><small>Con video</small><b>${js.filter(j => j.apt && (S.apts.find(a => a.uid === j.apt.uid) || {}).video).length}</b></div></div>
  </div><div class="bbar"><button class="btn gold" data-act="wagpdf">${ic('send')} Crea PDF e invia</button><button class="btn sec" style="width:auto;padding:15px 18px" data-act="wagtxt">Messaggio</button></div>`;
};
async function wagEnsureVideos(status) {
  const used = new Set(wagJobs().filter(j => j.apt).map(j => j.apt.uid)); let fail = 0;
  for (const a of S.apts) { if (!used.has(a.uid) || !a.video || a.videoUrl || !cloudCfg()) continue;
    try { status('Caricamento video ' + a.name + '...'); const r = await cloudUpload(a.video, { name: a.videoName || 'video', folder: 'appartamenti', tags: 'registro-pulizie' }); const rec = await getRec('apts', a.id); rec.videoUrl = r.secure_url; await putRec('apts', rec); a.videoUrl = r.secure_url; }
    catch (e) { fail++; } }
  return fail;
}
async function makeWagPdf() {
  const r = S.wa, js = wagJobs(), w = r.wid ? workerOf(+r.wid) : null, base = await pdfBase({ links: true }), mx = document.createElement('canvas').getContext('2d'), per = r.from || r.to ? `${r.from ? fmtD(r.from) : '…'} – ${r.to ? fmtD(r.to) : '…'}` : 'Tutto il periodo', items = [];
  items.push({ k: 'title', t: 'Programma di lavoro', h: TT_, need: TT_ + 62 + 190 });
  let cur = '';
  for (const j of js) {
    if (j.date !== cur) { cur = j.date; const d = new Date(cur + 'T00:00:00'); items.push({ k: 'mcat', t: `${DAYS_L[d.getDay()]} ${fmtD(cur)}`, h: 62, need: 62 + 190 }); }
    const a = j.apt ? S.apts.find(x => x.uid === j.apt.uid) : null, tw = PW - 2 * M - 300, L = [], gx = 'x';
    const title = (j.time ? j.time + (j.timeEnd ? '–' + j.timeEnd : '') + '  •  ' : '') + (j.apt ? j.apt.name : j.service);
    wrap(mx, title, tw, 30, '800').forEach((t, i) => L.push({ t, size: 30, wt: '800', col: C.p, gap: 40 }));
    if (j.location) wrap(mx, j.location, tw, 25, '600').forEach(t => L.push({ t, size: 25, wt: '600', col: C.ink, gap: 34, url: mapUrlPdf(j.location) }));
    if (j.apt) { const k = j.apt.kits || {}, parts = []; if (k.L) parts.push(k.L + (k.L === 1 ? ' kit grande' : ' kit grandi')); if (k.S) parts.push(k.S + (k.S === 1 ? ' kit piccolo' : ' kit piccoli')); if (parts.length) L.push({ t: 'Kit: ' + parts.join(' + '), size: 25, wt: '700', col: C.ink, gap: 36 }); }
    else if (j.service) L.push({ t: j.service, size: 24, wt: '400', col: C.mu, gap: 34 });
    if (r.pay && (j.crew || []).length && (!r.wid || (j.crew.find(c => String(c.wid) === String(r.wid)) || {}).rate > 0)) { const c = r.wid ? j.crew.find(x => String(x.wid) === String(r.wid)) : j.crew[0]; if (c && c.rate > 0) L.push({ t: 'Compenso: ' + eur(c.fix ? c.rate : c.hours * c.rate), size: 25, wt: '700', col: C.p, gap: 36 }); }
    if (a) {
      if (a.gate) L.push({ t: 'Cancello / portone: ' + a.gate, size: 26, wt: '800', col: C.pd, gap: 38 });
      (a.doors || []).forEach(d => wrap(mx, `${d.label || 'Porta'}: ${d.code || ''}`, tw, 26, '800').forEach(t => L.push({ t, size: 26, wt: '800', col: C.pd, gap: 38 })));
      if (a.acc) wrap(mx, a.acc, tw, 23, '400').slice(0, 4).forEach(t => L.push({ t, size: 23, wt: '400', col: C.mu, gap: 31 }));
      { const ml = (a.memo || '').split('\n').map(z => z.trim()).filter(Boolean).slice(0, 8); if (ml.length) { L.push({ t: 'Da fare:', size: 23, wt: '800', col: C.p, gap: 36 }); ml.forEach(m => wrap(mx, '- ' + m, tw, 22, '400').forEach(t => L.push({ t, size: 22, wt: '400', col: C.ink, gap: 30 }))); } }
    }
    const pills = []; if (j.location) pills.push({ label: 'Apri mappa', url: mapUrlPdf(j.location) });
    if (a && a.videoUrl) pills.push({ label: 'Video di accesso', url: a.videoUrl });
    const hLines = 36 + L.reduce((s, l) => s + l.gap, 0) + 30, hPills = 30 + pills.length * (LINKH + 16) + 20;
    items.push({ k: 'arow', lines: L, pills, h: Math.max(hLines, hPills) + 14 });
  }
  if (!js.length) items.push({ k: 'none', t: 'Nessun intervento nel periodo', h: 70 });
  const who = w ? w.name : 'Tutti gli operatori';
  return renderFlowPdf({ ...base, items, title: 'Programma di lavoro', right: per, contRight: `${who} • ${per}`, startY: 685, drawTop: x => {
    infoCard(x, M, 385, PW - 2 * M, 110, 'Operatore', who, false);
    const cw = (PW - 2 * M - 20) / 2; infoCard(x, M, 515, cw, 124, 'Periodo', per, false); infoCard(x, M + cw + 20, 515, cw, 124, 'Interventi', String(js.length), false);
  } });
}
function wagText() {
  const r = S.wa, js = wagJobs(), w = r.wid ? workerOf(+r.wid) : null; let t = `*Programma di lavoro*${w ? ' - ' + w.name : ''}\n${fmtD(r.from)} - ${fmtD(r.to)}\n`, cur = '';
  for (const j of js) {
    if (j.date !== cur) { cur = j.date; t += `\n📅 *${DAYS_L[new Date(cur + 'T00:00:00').getDay()]} ${fmtD(cur)}*\n`; }
    const a = j.apt ? S.apts.find(x => x.uid === j.apt.uid) : null, k = (j.apt || {}).kits || {};
    t += `\n🏠 ${j.time ? j.time + ' - ' : ''}*${j.apt ? j.apt.name : j.service}*\n`;
    if (j.location) t += `📍 ${j.location}\n${mapUrlPdf(j.location)}\n`;
    if (kitN(k)) t += `🧺 Kit: ${[k.L ? k.L + ' grandi' : '', k.S ? k.S + ' piccoli' : ''].filter(Boolean).join(' + ')}\n`;
    if (a) { if (a.gate) t += `🔑 Cancello/portone: ${a.gate}\n`; (a.doors || []).forEach(d => t += `🔑 ${d.label || 'Porta'}: ${d.code}\n`); if (a.acc) t += `ℹ️ ${a.acc}\n`; if (a.memo) t += '📝 Da fare:\n' + a.memo.split('\n').map(z => z.trim()).filter(Boolean).map(z => '  - ' + z).join('\n') + '\n'; if (a.videoUrl) t += `🎥 Video: ${a.videoUrl}\n`; }
    if (r.pay) { const c = r.wid ? (j.crew || []).find(x => String(x.wid) === String(r.wid)) : (j.crew || [])[0]; if (c && c.rate > 0) t += `💶 Compenso: ${eur(c.fix ? c.rate : c.hours * c.rate)}\n`; }
  }
  return t + '\n📸 Invia le foto prima/dopo su WhatsApp.\n✅ Rispondi OK per confermare.';
}
async function sendWagText() {
  if (!wagJobs().length) return toast('Nessun intervento nel periodo scelto');
  toast('Preparazione messaggio...'); await wagEnsureVideos(() => { }); const t = wagText();
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
}
async function openWagPdf() {
  if (!wagJobs().length) return toast('Nessun intervento nel periodo scelto');
  $('#modal').innerHTML = `<div class="modal"><div class="load"><div class="spin"></div><span id="wagst">Preparazione del programma...</span></div></div>`;
  history.pushState({ v: 'modal' }, '');
  try {
    const fail = await wagEnsureVideos(t => { const e = $('#wagst'); if (e) e.textContent = t; }); if (fail) toast('Video non caricato online (connessione): il PDF esce senza link video');
    const { jpegs, pdf } = await makeWagPdf(), urls = jpegs.map(p => URL.createObjectURL(p.blob)); S.mUrls = urls;
    const nm = S.wa.wid ? safeName((workerOf(+S.wa.wid) || {}).name || 'operatore') : 'Tutti';
    S.pdf = { blob: pdf, name: `Programma-${nm}-${S.wa.from || 'inizio'}_${S.wa.to || 'oggi'}.pdf`, alt: `Programma-${nm.replace(/[^A-Za-z0-9]+/g, '') || 'x'}.pdf` };
    pdfModal(urls, 'Anteprima programma');
  } catch (e) { console.error(e); closeModal(); toast('Problema nella creazione del PDF, riprova'); }
}

/* --- LAVANDERIA --- */
const LTYPE = { in: 'Puliti consegnati', out: 'Sporchi ritirati' };
const lOf = u => S.laundries.find(l => l.uid === u);
const lMoveAmt = m => m.type === 'in' ? (m.L || 0) * (m.pl || 0) + (m.S || 0) * (m.ps || 0) : 0;
const lStats = u => { const ms = S.lmoves.filter(m => m.lid === u), ps = S.lpays.filter(p => p.lid === u), s = { inL: 0, inS: 0, outL: 0, outS: 0, due: 0, paid: 0 };
  ms.forEach(m => { if (m.type === 'in') { s.inL += m.L || 0; s.inS += m.S || 0; s.due += lMoveAmt(m); } else { s.outL += m.L || 0; s.outS += m.S || 0; } }); ps.forEach(p => s.paid += p.amount || 0); s.bal = s.due - s.paid; return s; };
const lFiltered = () => { const [f, t] = S.lp === 'all' ? ['', ''] : presetRange(S.lp), x = S.lf || { from: '', to: '' }, from = S.lp === 'custom' ? x.from : f, to = S.lp === 'custom' ? x.to : t;
  return S.lmoves.filter(m => m.lid === S.lid && (!from || m.date >= from) && (!to || m.date <= to) && (!S.lpl || m.place === S.lpl)).sort((a, b) => b.date.localeCompare(a.date) || (b.time || '').localeCompare(a.time || '') || b.id - a.id); };
const newMove = () => { const l = lOf(S.lid) || {}; return { lid: S.lid, date: todayStr(), time: new Date().toTimeString().slice(0, 5), place: '', type: 'in', by: 'laundry', L: 0, S: 0, pl: 0, ps: 0, note: '' }; };
const moveAutoPrice = m => { const l = lOf(m.lid) || {}, p = l.prices || {}, k = m.by === 'me' ? 'pick' : 'deliv'; m.pl = (p.L || {})[k] || 0; m.ps = (p.S || {})[k] || 0; };
VIEWS.laundry = () => {
  const ls = S.laundries; if (ls.length && !lOf(S.lid)) S.lid = ls[0].uid;
  const l = lOf(S.lid), c = getCfg();
  if (!l) return topbar('Lavanderia') + `<div class="wrap"><div class="empty"><b>Nessuna lavanderia</b>Aggiungi la lavanderia con il listino prezzi dei kit (grande e piccolo; consegna o ritiro).</div><button class="btn" data-act="newlaundry">${ic('plus')} Aggiungi lavanderia</button></div>` + navHtml();
  const st = lStats(l.uid), ms = lFiltered(), places = [...new Set(S.lmoves.filter(m => m.lid === l.uid && m.place).map(m => m.place))].sort(), fs = ms.reduce((a, m) => { const p = a[m.place || '—'] = a[m.place || '—'] || { iL: 0, iS: 0, oL: 0, oS: 0 }; if (m.type === 'in') { p.iL += m.L || 0; p.iS += m.S || 0; } else { p.oL += m.L || 0; p.oS += m.S || 0; } return a; }, {});
  const tot = ms.reduce((a, m) => { a.iL += m.type === 'in' ? m.L || 0 : 0; a.iS += m.type === 'in' ? m.S || 0 : 0; a.oL += m.type === 'out' ? m.L || 0 : 0; a.oS += m.type === 'out' ? m.S || 0 : 0; a.amt += lMoveAmt(m); return a; }, { iL: 0, iS: 0, oL: 0, oS: 0, amt: 0 });
  const pays = S.lpays.filter(p => p.lid === l.uid).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  return topbar('Lavanderia', { action: `<button class="icon-btn" data-act="newlaundry" aria-label="Nuova lavanderia">${ic('plus')}</button>` }) + `<div class="wrap">
  ${ls.length > 1 ? `<div class="chips tight" style="margin-bottom:10px">${ls.map(x => `<button class="chip ${x.uid === l.uid ? 'on' : ''}" data-act="lsel" data-u="${x.uid}">${esc(x.name)}</button>`).join('')}</div>` : ''}
  <div class="balance ${st.bal > 0.005 ? 'due' : ''}"><small>${esc(l.name)} • ${st.bal < -0.005 ? 'Anticipo già dato' : 'Da pagare'}</small><b>${eur(Math.abs(st.bal))}</b><span>Totale puliti ${eur(st.due)} − pagato ${eur(st.paid)}</span></div>
  <div class="minis q" style="grid-template-columns:repeat(2,1fr)"><div><small>Kit grandi in lavanderia</small><b>${nf(st.outL - st.inL)}</b></div><div><small>Kit piccoli in lavanderia</small><b>${nf(st.outS - st.inS)}</b></div></div>
  <div class="row"><button class="btn" data-act="newmove" data-t="in">${ic('plus')} Puliti consegnati</button><button class="btn sec" data-act="newmove" data-t="out">${ic('plus')} Sporchi ritirati</button></div>
  <div class="row"><button class="btn gold" data-act="newlpay">${ic('euro')} Pagamento</button><button class="btn sec" data-act="editlaundry" style="width:auto;padding:15px 18px">Listino</button></div>
  <h3 class="sec">Filtro</h3>
  <div class="chips tight">${[['all', 'Tutto'], ['month', 'Questo mese'], ['lastmonth', 'Mese scorso']].map(([k, t]) => `<button class="chip ${S.lp === k ? 'on' : ''}" data-act="lper" data-k="${k}">${t}</button>`).join('')}</div>
  <div class="two"><input class="in" type="date" data-lf="from" value="${esc((S.lf || {}).from || '')}"><input class="in" type="date" data-lf="to" value="${esc((S.lf || {}).to || '')}"></div>
  <select class="in" data-lpl style="margin-top:8px"><option value="">Tutti i luoghi</option>${places.map(p => `<option ${p === S.lpl ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
  <div class="stats2 three" style="margin-top:12px"><div class="stat"><b>${nf(tot.iL)} + ${nf(tot.iS)}</b><span>Puliti (G + P)</span></div><div class="stat"><b>${nf(tot.oL)} + ${nf(tot.oS)}</b><span>Sporchi (G + P)</span></div><div class="stat"><b>${eur(tot.amt)}</b><span>Importo</span></div></div>
  ${Object.keys(fs).length ? `<h3 class="sec">Distribuzione per luogo</h3>${Object.entries(fs).map(([p, v]) => `<div class="li slim"><div><b>${esc(p)}</b><small>Puliti ${v.iL} G + ${v.iS} P • Sporchi ${v.oL} G + ${v.oS} P</small></div></div>`).join('')}` : ''}
  <button class="btn sec" data-act="lpdf" style="margin:12px 0">${ic('send')} Report per la lavanderia (PDF)</button>
  <h3 class="sec">Movimenti</h3>
  ${ms.map(m => `<div class="li" data-act="editmove" data-id="${m.id}"><div><b>${esc(fmtD(m.date))}${m.time ? ' ' + esc(m.time) : ''} • ${LTYPE[m.type]}</b><small>${esc(m.place || '—')} • ${m.by === 'me' ? 'portati da me' : 'portati dalla lavanderia'}${m.note ? ' • ' + esc(m.note) : ''}</small></div><div class="amt"><b>${m.L || 0} G + ${m.S || 0} P</b>${m.type === 'in' ? `<small>${eur(lMoveAmt(m))}</small>` : ''}</div></div>`).join('') || '<div class="none">Nessun movimento</div>'}
  <h3 class="sec">Pagamenti alla lavanderia</h3>
  ${pays.map(p => `<div class="li" data-act="editlpay" data-id="${p.id}"><div><b>${esc(fmtD(p.date))}</b><small>${esc(p.note || 'Pagamento')}</small></div><div class="amt"><b class="paid">− ${eur(p.amount)}</b></div></div>`).join('') || '<div class="none">Nessun pagamento</div>'}
  <div class="card priv" style="margin-top:14px"><h2>Costo dei kit negli appartamenti</h2><div class="meta" style="margin-bottom:8px">Quale listino usare per calcolare l’utile degli appartamenti.</div>
    <select class="in" data-kitl>${ls.map(x => `<option value="${x.uid}" ${(c.kitLaundry || ls[0].uid) === x.uid ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    <select class="in" data-kitm style="margin-top:8px"><option value="deliv" ${c.kitMode !== 'pick' ? 'selected' : ''}>Prezzo con consegna della lavanderia</option><option value="pick" ${c.kitMode === 'pick' ? 'selected' : ''}>Prezzo con ritiro da parte mia</option></select></div>
  </div>` + navHtml();
};
const dlist = () => `<datalist id="lplaces">${[...new Set([...S.apts.map(a => a.name), ...S.lmoves.map(m => m.place), 'Magazzino'].filter(Boolean))].map(p => `<option value="${esc(p)}">`).join('')}</datalist>`;
VIEWS.lmove = () => {
  const m = S.lmd, l = lOf(m.lid) || {};
  return topbar(m.id ? 'Movimento' : 'Nuovo movimento') + `<div class="wrap"><div class="card"><h2>${esc(l.name || '')}</h2>
    <div class="chips tight" id="lmtype">${Object.entries(LTYPE).map(([k, t]) => `<button type="button" class="chip ${m.type === k ? 'on' : ''}" data-act="lmtype" data-v="${k}">${t}</button>`).join('')}</div>
    <div class="two"><div><label class="f">Data</label><input class="in" type="date" data-lm="date" value="${esc(m.date)}"></div><div><label class="f">Ora</label><input class="in" type="time" data-lm="time" value="${esc(m.time)}"></div></div>
    <label class="f">Luogo (appartamento, magazzino...)</label><input class="in" data-lm="place" list="lplaces" value="${esc(m.place)}" placeholder="Es: Casa Rossi">${dlist()}
    <label class="f" id="lm-by-l">${m.type === 'in' ? 'Chi ha portato i kit puliti?' : 'Chi ha portato i kit sporchi?'}</label>
    <div class="chips tight" id="lmby"><button type="button" class="chip ${m.by === 'laundry' ? 'on' : ''}" data-act="lmby" data-v="laundry">La lavanderia</button><button type="button" class="chip ${m.by === 'me' ? 'on' : ''}" data-act="lmby" data-v="me">Io</button></div>
    <div class="bq" style="margin-top:8px"><div><b>Kit grandi</b></div><div class="step"><button type="button" data-act="lmq" data-k="L" data-d="-1">−</button><input type="number" inputmode="numeric" min="0" data-lm="L" value="${m.L || 0}"><button type="button" data-act="lmq" data-k="L" data-d="1">+</button></div></div>
    <div class="bq"><div><b>Kit piccoli</b></div><div class="step"><button type="button" data-act="lmq" data-k="S" data-d="-1">−</button><input type="number" inputmode="numeric" min="0" data-lm="S" value="${m.S || 0}"><button type="button" data-act="lmq" data-k="S" data-d="1">+</button></div></div>
    <div id="lm-prices">${lmPricesHtml(m)}</div>
    <label class="f">Note (facoltativo)</label><input class="in" data-lm="note" value="${esc(m.note)}">
  </div>${m.id ? `<div class="row"><button class="btn dg" data-act="dellmove">${ic('trash')} Elimina movimento</button></div>` : ''}</div><div class="bbar"><button class="btn" data-act="savemove">Salva</button></div>`;
};
const lmPricesHtml = m => m.type === 'in' ? `<div class="two"><div><label class="f">Prezzo kit grande (€)</label><input class="in" type="number" inputmode="decimal" step="0.01" min="0" data-lm="pl" value="${m.pl || ''}"></div><div><label class="f">Prezzo kit piccolo (€)</label><input class="in" type="number" inputmode="decimal" step="0.01" min="0" data-lm="ps" value="${m.ps || ''}"></div></div><div class="meta" id="lm-tot" style="margin-top:8px">Importo: <b>${eur(lMoveAmt(m))}</b></div>` : '<div class="meta" style="margin-top:8px">I kit sporchi non hanno costo: servono per sapere quanti sono in lavanderia.</div>';
VIEWS.lpay = () => { const p = S.lpd; return topbar(p.id ? 'Pagamento' : 'Nuovo pagamento') + `<div class="wrap"><div class="card"><h2>${esc((lOf(p.lid) || {}).name || '')}</h2>
  <label class="f">Data</label><input class="in" type="date" data-o="lpd" data-k="date" value="${esc(p.date)}">
  <label class="f">Importo pagato (€)</label><input class="in" type="number" inputmode="decimal" step="0.01" min="0" data-o="lpd" data-k="amount" data-t="n" value="${p.amount || ''}">
  <label class="f">Nota (facoltativo)</label><input class="in" data-o="lpd" data-k="note" value="${esc(p.note)}" placeholder="Es: contanti, bonifico"></div>
  ${p.id ? `<div class="row"><button class="btn dg" data-act="dellpay">${ic('trash')} Elimina pagamento</button></div>` : ''}</div><div class="bbar"><button class="btn" data-act="savelpay">Salva</button></div>`; };
VIEWS.lform = () => { const l = S.ld, p = l.prices; return topbar(l.id ? 'Lavanderia' : 'Nuova lavanderia') + `<div class="wrap"><div class="card"><h2>Dati</h2>
  <label class="f" style="margin-top:0">Nome lavanderia</label><input class="in" data-o="ld" data-k="name" value="${esc(l.name)}"><label class="f">Telefono</label><input class="in" inputmode="tel" data-o="ld" data-k="phone" value="${esc(l.phone)}"></div>
  <div class="card priv"><h2>Listino prezzi <small>per kit • privato</small></h2><div class="meta">Il prezzo cambia se consegna la lavanderia o se vai a ritirare tu. Se i prezzi cambiano, aggiornali qui.</div>
  ${[['L', 'Kit grande'], ['S', 'Kit piccolo']].map(([s, t]) => `<label class="f">${t}</label><div class="two"><div><small class="meta">Consegna lavanderia (€)</small><input class="in" type="number" inputmode="decimal" step="0.01" min="0" data-lp="${s}:deliv" value="${p[s].deliv || ''}"></div><div><small class="meta">Ritiro da parte mia (€)</small><input class="in" type="number" inputmode="decimal" step="0.01" min="0" data-lp="${s}:pick" value="${p[s].pick || ''}"></div></div>`).join('')}</div>
  <div class="note">I movimenti già registrati mantengono il prezzo di quando sono stati inseriti.</div>
  ${l.id ? `<div class="row"><button class="btn dg" data-act="dellaundry">${ic('trash')} Elimina lavanderia</button></div>` : ''}</div><div class="bbar"><button class="btn" data-act="savelaundry">Salva</button></div>`; };
async function makeLaundryPdf() {
  const l = lOf(S.lid), ms = lFiltered().slice().reverse(), base = await pdfBase({}), items = [], st = lStats(l.uid);
  const tot = ms.reduce((a, m) => { a.iL += m.type === 'in' ? m.L || 0 : 0; a.iS += m.type === 'in' ? m.S || 0 : 0; a.oL += m.type === 'out' ? m.L || 0 : 0; a.oS += m.type === 'out' ? m.S || 0 : 0; return a; }, { iL: 0, iS: 0, oL: 0, oS: 0 });
  items.push({ k: 'title', t: 'Movimenti dei kit', h: TT_, need: TT_ + TH_ + 84 }, { k: 'thead', c: 'l', h: TH_ });
  if (ms.length) ms.forEach((m, i) => items.push({ k: 'lrow', r: m, i, h: 88 })); else items.push({ k: 'none', t: 'Nessun movimento nel periodo', h: 70 });
  items.push({ k: 'tot', t: [['Puliti (G + P)', tot.iL + ' + ' + tot.iS], ['Sporchi (G + P)', tot.oL + ' + ' + tot.oS]], h: 84 });
  const pl = S.lp === 'all' ? 'Tutto il periodo' : S.lp === 'custom' ? `${fmtD((S.lf || {}).from || '')} – ${fmtD((S.lf || {}).to || '')}` : { month: 'Questo mese', lastmonth: 'Mese scorso' }[S.lp] || '';
  return renderFlowPdf({ ...base, items, title: 'Report kit lavanderia', right: pl, contRight: `${l.name} • ${pl}`, startY: 685, drawTop: x => {
    infoCard(x, M, 385, PW - 2 * M, 110, 'Lavanderia', l.name, false);
    const cw = (PW - 2 * M - 40) / 3; infoCard(x, M, 515, cw, 124, 'Puliti consegnati', `${tot.iL} G + ${tot.iS} P`, false); infoCard(x, M + cw + 20, 515, cw, 124, 'Sporchi ritirati', `${tot.oL} G + ${tot.oS} P`, false); infoCard(x, M + 2 * (cw + 20), 515, cw, 124, 'Ancora da restituire', `${nf(st.outL - st.inL)} G + ${nf(st.outS - st.inS)} P`, false);
  } });
}
async function openLaundryPdf() {
  $('#modal').innerHTML = `<div class="modal"><div class="load"><div class="spin"></div>Preparazione del report...</div></div>`; history.pushState({ v: 'modal' }, '');
  try { const { jpegs, pdf } = await makeLaundryPdf(), urls = jpegs.map(p => URL.createObjectURL(p.blob)); S.mUrls = urls; const nm = safeName((lOf(S.lid) || {}).name || 'lavanderia'); S.pdf = { blob: pdf, name: `Kit-${nm}-${todayStr()}.pdf`, alt: `Kit-${nm.replace(/[^A-Za-z0-9]+/g, '') || 'x'}.pdf` }; pdfModal(urls, 'Anteprima report'); }
  catch (e) { console.error(e); closeModal(); toast('Problema nella creazione del PDF, riprova'); }
}
/* disegno righe PDF per agenda operatore e lavanderia (chiamato da drawFlowItem) */
function drawExtraRow(x, it, links, rects, Y, zebra) {
  const W = PW - 2 * M;
  if (it.k === 'arow') {
    rr(x, M, Y + 4, W, it.h - 14, 18); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2; x.strokeStyle = C.bd; x.stroke();
    let yy = Y + 44; it.lines.forEach(l => { T(x, l.t, M + 30, yy, l.size, l.wt, l.col); if (l.url) { x.font = `${l.wt} ${l.size}px ${FONT}`; const tw_ = x.measureText(l.t).width; x.fillStyle = C.s; x.fillRect(M + 30, yy + l.size * 0.55, tw_, 3); }
    if (l.url && links) rects.push({ X: M + 30, Y: yy - l.gap / 2 - 4, w: W - 300, h: l.gap, url: l.url }); yy += l.gap; });
    it.pills.forEach((p, i) => { const px = M + W - 30 - 220, py = Y + 28 + i * (LINKH + 16); drawPill(x, px, py, 220, p.label, i === 0); if (links && p.url) rects.push({ X: px, Y: py, w: 220, h: LINKH, url: p.url }); });
    return true;
  }
  if (it.k === 'lrow') {
    zebra(88); const m = it.r, cy = Y + 38;
    T(x, fmtD(m.date), M + 24, cy, 25, '700', C.p); if (m.time) T(x, m.time, M + 24, cy + 30, 21, '400', C.mu);
    const pl = m.place || '—'; T(x, pl, M + 230, cy, fit(x, pl, 330, 25, '600'), '600', C.ink);
    T(x, LTYPE[m.type], M + 590, cy, 24, '600', m.type === 'in' ? C.p : C.mu);
    T(x, String(m.L || 0), M + W - 170, cy, 30, '800', C.p, 'right'); T(x, String(m.S || 0), M + W - 24, cy, 30, '800', C.p, 'right');
    return true;
  }
  return false;
}

/* ====== Hook: click / input / change ====== */
const aptRerender = () => { const y = scrollY; render(); scrollTo(0, y); };
const cloneApt = a => ({ ...a, exp: (a.exp || []).map(e => ({ ...e })), doors: (a.doors || []).map(e => ({ ...e })), cons: (a.cons || []).map(e => ({ ...e })) });
const aptDefInc = a => { a.inc = ATYPES[a.type][1]; };
const aptRecalc = () => { const a = S.ad; if (!a.pm) a.price = aptAuto(a) || a.price || 0; };
const lmLimit = (m, k) => { m[k] = Math.max(0, Math.round(m[k] || 0)); };
async function aptClick(a, d) {
  const A = S.ad;
  switch (a) {
    case 'newapt': go('aptform', { ad: newApt() }); return true;
    case 'apt': { const x = S.apts.find(z => z.id === +d.id); if (x) go('aptform', { ad: cloneApt(x) }); return true; }
    case 'atype': A.type = d.v; aptDefInc(A); aptRecalc(); aptRerender(); return true;
    case 'abed': A[d.k] = Math.max(0, (A[d.k] || 0) + +d.d); aptRecalc(); aptRerender(); return true;
    case 'aptauto': A.pm = false; aptRecalc(); aptRerender(); return true;
    case 'aexadd': A.exp.push({ label: '', amount: 0 }); aptRerender(); return true;
    case 'aexrm': A.exp.splice(+d.i, 1); aptRerender(); return true;
    case 'adooradd': A.doors.push({ label: '', code: '' }); aptRerender(); return true;
    case 'adoorrm': A.doors.splice(+d.i, 1); aptRerender(); return true;
    case 'acq': { const c = A.cons[+d.i]; c.qty = Math.max(0, (c.qty || 0) + +d.d); aptRerender(); return true; }
    case 'acrm': A.cons.splice(+d.i, 1); aptRerender(); return true;
    case 'avrm': A.video = null; A.videoName = ''; A.videoUrl = ''; aptRerender(); return true;
    case 'saveapt': await saveApt(); return true;
    case 'delapt': if (confirm('Eliminare questo appartamento? I lavori già creati restano.')) { await delRec('apts', A.id); await load(); toast('Eliminato'); goBack(); } return true;
    case 'aptjob': go('aptpick', { ap: { date: todayStr(), sel: { [A.uid]: { on: true } } } }); return true;
    case 'aptpickday': $('.psheet')?.remove(); go('aptpick', { ap: { date: d.d || todayStr(), sel: {} } }); return true;
    case 'apick': { const s = S.ap.sel[d.u] = S.ap.sel[d.u] || {}; s.on = !s.on; if (s.on && !s.wid) { const ap = S.apts.find(z => z.uid === d.u); const last = S.jobs.find(j => j.apt && j.apt.uid === d.u && (j.crew || [])[0]); if (last) s.wid = last.crew[0].wid; } aptRerender(); return true; }
    case 'apcreate': await aptCreateJobs(); return true;
    case 'goapts': go('apts', { sq: '' }); return true;
    case 'goamats': go('amats', { amd: S.amats.map(m => ({ ...m })) }); return true;
    case 'amadd': S.amd.push({ name: '', unit: 'pz', cost: 0 }); aptRerender(); return true;
    case 'amrm': S.amd.splice(+d.i, 1); aptRerender(); return true;
    case 'ambase': AMAT_BASE.forEach(([n, u, q]) => S.amd.push({ name: n, unit: u, cost: 0, def: q })); aptRerender(); return true;
    case 'saveamats': await saveAmats(); return true;
    /* scheda lavoro */
    case 'jk': await aptJobEdit(r => { r.apt.kits[d.k] = Math.max(0, (r.apt.kits[d.k] || 0) + +d.d); }); return true;
    case 'jc': await aptJobEdit(r => { const c = r.apt.cons[+d.i]; c.qty = Math.max(0, (c.qty || 0) + +d.d); }); return true;
    case 'jcrm': await aptJobEdit(r => { r.apt.cons.splice(+d.i, 1); }); return true;
    case 'jxrm': await aptJobEdit(r => { r.apt.exp.splice(+d.i, 1); }); return true;
    /* agenda operatore */
    case 'jconf': await aptJobEdit(r => { r.conf = !r.conf; }); return true;
    case 'gowagday': go('wag', { wa: { wid: '', from: todayStr(), to: addDays(todayStr(), 1), pay: false } }); return true;
    case 'solcomp': await sendSollecito(d.c); return true;
    case 'pinset': pinSet(); return true;
    case 'prepco': { const [f, t] = presetRange('lastmonth'); go('prep', { pr: { co: d.c, from: f, to: t, price: false, iva: false } }); return true; }
    case 'gowag': go('wag', { wa: { wid: '', from: todayStr(), to: addDays(todayStr(), 6), pay: false } }); return true;
    case 'wagw': go('wag', { wa: { wid: S.wid, from: todayStr(), to: addDays(todayStr(), 6), pay: false } }); return true;
    case 'wagp': { const [f, t] = wagPreset(d.k); S.wa.from = f; S.wa.to = t; aptRerender(); return true; }
    case 'wagpay': S.wa.pay = !S.wa.pay; aptRerender(); return true;
    case 'wagpdf': await openWagPdf(); return true;
    case 'wagtxt': await sendWagText(); return true;
    /* lavanderia */
    case 'golaundry': go('laundry', { lp: 'all', lf: { from: '', to: '' }, lpl: '' }); return true;
    case 'lsel': S.lid = d.u; S.lpl = ''; aptRerender(); return true;
    case 'newlaundry': go('lform', { ld: { name: '', phone: '', prices: { L: { deliv: 0, pick: 0 }, S: { deliv: 0, pick: 0 } } } }); return true;
    case 'editlaundry': { const l = lOf(S.lid); go('lform', { ld: JSON.parse(JSON.stringify(l)) }); return true; }
    case 'savelaundry': { const l = S.ld; l.name = (l.name || '').trim(); if (!l.name) { toast('Scrivi il nome della lavanderia'); return true; } if (!l.uid) l.uid = uid(); const id = await putRec('laundries', l); S.lid = l.uid; await load(); toast('Salvato ✓'); goBack(); return true; }
    case 'dellaundry': if (confirm('Eliminare questa lavanderia con tutti i suoi movimenti e pagamenti?')) { const u = S.ld.uid; for (const m of S.lmoves.filter(x => x.lid === u)) await delRec('lmoves', m.id); for (const p of S.lpays.filter(x => x.lid === u)) await delRec('lpays', p.id); await delRec('laundries', S.ld.id); S.lid = ''; await load(); goBack(); } return true;
    case 'newmove': { const m = newMove(); m.type = d.t; m.by = d.t === 'in' ? 'laundry' : 'me'; if (m.type === 'in') moveAutoPrice(m); go('lmove', { lmd: m }); return true; }
    case 'editmove': { const m = S.lmoves.find(x => x.id === +d.id); if (m) go('lmove', { lmd: { ...m } }); return true; }
    case 'lmtype': { const m = S.lmd; m.type = d.v; if (m.type === 'in') moveAutoPrice(m); aptRerender(); return true; }
    case 'lmby': { const m = S.lmd; m.by = d.v; if (m.type === 'in') moveAutoPrice(m); aptRerender(); return true; }
    case 'lmq': { const m = S.lmd; m[d.k] = Math.max(0, (m[d.k] || 0) + +d.d); aptRerender(); return true; }
    case 'savemove': { const m = S.lmd; if (!(m.L > 0 || m.S > 0)) { toast('Inserisci almeno un kit'); return true; } if (!m.uid) m.uid = uid(); if (m.type === 'out') { m.pl = 0; m.ps = 0; } await putRec('lmoves', m); await load(); toast('Salvato ✓'); goBack(); return true; }
    case 'dellmove': if (confirm('Eliminare questo movimento?')) { await delRec('lmoves', S.lmd.id); await load(); goBack(); } return true;
    case 'newlpay': go('lpay', { lpd: { lid: S.lid, date: todayStr(), amount: 0, note: '' } }); return true;
    case 'editlpay': { const p = S.lpays.find(x => x.id === +d.id); if (p) go('lpay', { lpd: { ...p } }); return true; }
    case 'savelpay': { const p = S.lpd; if (!(p.amount > 0)) { toast('Inserisci l’importo'); return true; } if (!p.uid) p.uid = uid(); await putRec('lpays', p); await load(); toast('Salvato ✓'); goBack(); return true; }
    case 'dellpay': if (confirm('Eliminare questo pagamento?')) { await delRec('lpays', S.lpd.id); await load(); goBack(); } return true;
    case 'lper': S.lp = d.k; S.lf = { from: '', to: '' }; aptRerender(); return true;
    case 'lpdf': await openLaundryPdf(); return true;
  }
  return false;
}
function aptInput(el) {
  const ds = el.dataset;
  if (ds.a !== undefined && S.ad) {
    const k = ds.a, A = S.ad, num_ = ['bd', 'bs', 'inc', 'price', 'pay', 'hours'].includes(k);
    A[k] = num_ ? (parseFloat(el.value) || 0) : el.value;
    if (k === 'price') A.pm = true;
    if (k === 'client' || k === 'bd' || k === 'bs' || k === 'inc') { A.pm = k === 'price' ? true : A.pm; aptRecalc(); }
    if (['client', 'bd', 'bs', 'inc', 'price', 'pay', 'hours'].includes(k)) aptRefresh();
    return true;
  }
  if (ds.ax !== undefined && S.ad) { const [i, k] = ds.ax.split(':'); S.ad.exp[+i][k] = k === 'amount' ? (parseFloat(el.value) || 0) : el.value; const s = $('#a-sum'); if (s) s.innerHTML = aptSumHtml(S.ad); return true; }
  if (ds.ad !== undefined && S.ad) { const [i, k] = ds.ad.split(':'); S.ad.doors[+i][k] = el.value; return true; }
  if (ds.am !== undefined && S.amd) { const [i, k] = ds.am.split(':'); S.amd[+i][k] = k === 'cost' || k === 'def' || k === 'have' || k === 'par' ? (parseFloat(el.value) || 0) : el.value; return true; }
  if (ds.apr !== undefined && S.ap) { S.ap.rep = S.ap.rep || { every: 0, count: 1 }; S.ap.rep[ds.apr] = parseInt(el.value) || 0; return true; }
  if (ds.ap !== undefined && S.ap) { S.ap[ds.ap] = el.value; return true; }
  if (ds.apt !== undefined && S.ap) { (S.ap.sel[ds.apt] = S.ap.sel[ds.apt] || {}).time = el.value; return true; }
  if (ds.apw !== undefined && S.ap) { (S.ap.sel[ds.apw] = S.ap.sel[ds.apw] || {}).wid = el.value; return true; }
  if (ds.aq !== undefined) { S.sq = el.value; const l = $('#alist'); if (l) { const q = lc(S.sq), arr = S.apts.filter(a => !q || lc(a.name + ' ' + a.address + ' ' + a.client).includes(q)), cos = [...new Set(arr.map(a => a.client || '—'))].sort(); l.innerHTML = cos.map(c => `<div class="mcat">${esc(c)}</div>${arr.filter(a => (a.client || '—') === c).map(aptRow).join('')}`).join(''); } return true; }
  if (ds.wa !== undefined && S.wa) { S.wa[ds.wa] = el.value; return true; }
  if (ds.lm !== undefined && S.lmd) { const k = ds.lm, m = S.lmd; m[k] = ['L', 'S', 'pl', 'ps'].includes(k) ? (parseFloat(el.value) || 0) : el.value; const t = $('#lm-tot'); if (t) t.innerHTML = 'Importo: <b>' + eur(lMoveAmt(m)) + '</b>'; return true; }
  if (ds.lp !== undefined && S.ld) { const [s, k] = ds.lp.split(':'); S.ld.prices[s][k] = parseFloat(el.value) || 0; return true; }
  if (ds.lf !== undefined) { S.lf = S.lf || {}; S.lf[ds.lf] = el.value; S.lp = 'custom'; aptRerender(); return true; }
  if (ds.lpl !== undefined) { S.lpl = el.value; aptRerender(); return true; }
  if (ds.kitl !== undefined) { const c = getCfg(); c.kitLaundry = el.value; setCfg(c); return true; }
  if (ds.kitm !== undefined) { const c = getCfg(); c.kitMode = el.value; setCfg(c); return true; }
  if (ds.cap !== undefined && S.cd) { const k = ds.cap; S.cd.aprice = S.cd.aprice || {}; S.cd.aprice[k] = parseFloat(el.value) || 0; return true; }
  return false;
}
async function aptChange(el) {
  const ds = el.dataset;
  if (ds.linkapt !== undefined) { const a = S.apts.find(x => x.uid === el.value); if (a) await aptJobEdit(r => { const snap = aptSnapshot(a); r.apt = snap; r.service = BNB; r.showHours = false; r.bnb = r.bnb || cleanBnb(newBnb()); r.bnb.apt = r.bnb.apt || a.name; if (!(r.rate > 0)) { r.rate = a.price || 0; r.basis = 'flat'; } if (!r.location) r.location = a.address || ''; if ((r.crew || []).length === 1 && !r.crew[0].fix) { const c = r.crew[0]; r.crew = [{ wid: c.wid, hours: 1, rate: c.hours * c.rate, ht: false, fix: true }]; } }); return true; }
  if (ds.acadd !== undefined) { if (el.value) { S.ad.cons.push({ mid: el.value, qty: (amatOf(el.value) || {}).def || 1 }); aptRerender(); } return true; }
  if (ds.avideo !== undefined && el.files[0]) { const f = el.files[0]; el.value = ''; S.ad.video = f; S.ad.videoName = f.name; S.ad.videoUrl = ''; aptRerender(); return true; }
  if (ds.jcadd !== undefined) { const m = amatOf(el.value); if (m) await aptJobEdit(r => { r.apt.cons.push({ mid: m.uid, name: m.name, unit: m.unit || 'pz', qty: 1, cost: m.cost || 0 }); }); return true; }
  if (ds.jwid !== undefined) { const wid = +el.value || ''; await aptJobEdit(r => { const pay = r.crew[0] ? r.crew[0].rate : (r.apt.pay || 0); r.crew = wid ? [{ wid, hours: 1, rate: pay, ht: false, fix: true }] : []; }); return true; }
  if (ds.jpay !== undefined) { const v = Math.max(0, num(el.value)); await aptJobEdit(r => { if (r.crew[0]) r.crew[0].rate = v; }); return true; }
  return false;
}


/* ====== VIP: oggi, conferme, ripetizioni, report per appartamento, consumi, solleciti, PIN ====== */
const MEMO_DEF = 'Cambia lenzuola e asciugamani\nControlla bagno e cucina\nRifornisci i consumi\nFoto prima e dopo (inviale su WhatsApp)\nChiudi bene e lascia le chiavi';
const warnBox = (icn, t, s, act, lbl) => `<div class="warn">${ic(icn)}<div><b>${t}</b><span>${s}</span></div><button class="btn gold sm" data-act="${act}">${lbl}</button></div>`;
function kitBanner() {
  for (const l of S.laundries) { const s = lStats(l.uid), pL = s.outL - s.inL, pS = s.outS - s.inS;
    if (pL < 0 || pS < 0) return warnBox('jobs', 'Conteggio kit da controllare', `${esc(l.name)}: hai registrato più kit puliti consegnati che sporchi ritirati`, 'golaundry', 'Apri');
    if (pL > 0 || pS > 0) { const last = S.lmoves.filter(m => m.lid === l.uid && m.type === 'out').sort((a, b) => b.date.localeCompare(a.date))[0], dd = last ? Math.floor((Date.now() - new Date(last.date + 'T00:00:00')) / 864e5) : 0;
      if (dd >= 3) return warnBox('jobs', `${pL} grandi + ${pS} piccoli ancora in lavanderia`, `${esc(l.name)}: da ${dd} giorni`, 'golaundry', 'Apri'); } }
  return '';
}
const amatLow = () => S.amats.filter(m => m.par > 0 && (m.have || 0) <= m.par);
const amatBanner = () => { const n = amatLow().length; return n ? warnBox('jobs', `${n} ${n === 1 ? 'consumo' : 'consumi'} in esaurimento`, amatLow().slice(0, 3).map(m => esc(m.name)).join(', '), 'goamats', 'Apri') : ''; };
function aptLinkHtml(j) {
  if (j.apt || !S.apts.length) return '';
  const l = S.apts.slice().sort((a, b) => (b.client === j.client) - (a.client === j.client));
  return `<div class="card priv"><h2>Collega a un appartamento <small>privato</small></h2><div class="meta" style="margin-bottom:8px">Prende prezzo, kit, consumi e codici dall’appartamento registrato.</div><select class="in" data-linkapt><option value="">— scegli —</option>${l.map(a => `<option value="${a.uid}">${esc(a.name)} (${esc(a.client)})</option>`).join('')}</select></div>`;
}
const confHtml = j => isPlanned(j) && (j.crew || []).length ? `<div class="card priv"><div class="rowb"><div><b class="nm">Conferma dell’operatore</b><div class="meta">${j.conf ? 'Confermato ✓' : 'Segna quando ti risponde OK'}</div></div><button type="button" class="chip ${j.conf ? 'on' : ''}" data-act="jconf">${j.conf ? '✓ Confermato' : 'Segna confermato'}</button></div></div>` : '';
function aptRepHtml(js) {
  const byA = {}; js.forEach(j => { const k = j.apt ? j.apt.name : (j.location || '—'); const g = byA[k] = byA[k] || { n: 0, f: 0, u: 0 }; g.n++; g.f += revenue(j); g.u += profit(j); });
  const byW = {}; js.forEach(j => (j.crew || []).forEach(c => { const w = workerOf(c.wid), k = (w ? w.name : 'Eliminato') + (isSelf(c.wid) ? ' (tu)' : ''), g = byW[k] = byW[k] || { n: 0, p: 0 }; g.n++; g.p += isSelf(c.wid) ? 0 : c.hours * c.rate; }));
  const ra = Object.keys(byA).sort((a, b) => byA[b].u - byA[a].u).map(k => `<div class="li slim"><div><b>${esc(k)}</b><div class="meta">${byA[k].n} ${byA[k].n === 1 ? 'volta' : 'volte'} • fatturato ${eur(byA[k].f)}</div></div><div class="amt"><b class="${byA[k].u < 0 ? 'bad' : 'paid'}">${eur(byA[k].u)}</b><small>utile</small></div></div>`).join('');
  const rw = Object.keys(byW).sort((a, b) => byW[b].p - byW[a].p).map(k => `<div class="li slim"><div><b>${esc(k)}</b><div class="meta">${byW[k].n} ${byW[k].n === 1 ? 'lavoro' : 'lavori'}</div></div><div class="amt"><b>${eur(byW[k].p)}</b></div></div>`).join('');
  return (ra ? `<div class="card priv"><h2>Per appartamento / luogo <small>utile</small></h2>${ra}</div>` : '') + (rw ? `<div class="card priv"><h2>Per operatore <small>compensi</small></h2>${rw}</div>` : '');
}
async function shareText(t) {
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank');
}
async function sendSollecito(c) {
  const js = S.jobs.filter(j => j.client === c && outstanding(j) > 0).sort((a, b) => a.date.localeCompare(b.date)), tot = js.reduce((a, j) => a + outstanding(j), 0), cf = getCfg();
  if (!js.length) return toast('Niente da incassare');
  await shareText(`Buongiorno,\nle ricordo i lavori ancora da saldare:\n\n${js.map(j => `• N. ${pad(j.no || j.id, 4)} - ${fmtD(j.date)} - ${j.location || j.service}: ${eur(outstanding(j))}${isOverdue(j) ? ' (scaduto)' : ''}`).join('\n')}\n\n*Totale: ${eur(tot)}*\n\nGrazie e cordiali saluti,\n${bizName(cf)}${cf.phone ? ' - ' + cf.phone : ''}`);
}
/* --- blocco con codice --- */
const pinHash = p => { let h = 2166136261; for (const ch of 'tv' + p) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return String(h); };
function showLock() {
  const c = getCfg(); if (!c.pinh || $('#lock')) return;
  const d = document.createElement('div'); d.id = 'lock'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0F4C5C;color:#FBF7EF;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;font-family:inherit';
  const key = k => `<button type="button" data-k="${k}" style="width:76px;height:76px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#FBF7EF;font-size:28px;font-weight:700;margin:7px">${k}</button>`;
  d.innerHTML = `<div style="font-size:24px;font-weight:800;margin-bottom:6px">${esc(bizName(c))}</div><div style="color:#C8A878;margin-bottom:22px">Inserisci il codice</div><div id="ldots" style="font-size:34px;letter-spacing:12px;height:44px"></div><div style="display:grid;grid-template-columns:repeat(3,auto);margin:10px 0">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(key).join('')}<span></span>${key(0)}<button type="button" data-k="del" style="width:76px;height:76px;border-radius:50%;border:0;background:transparent;color:#FBF7EF;font-size:26px;margin:7px">⌫</button></div><button type="button" data-k="forgot" style="background:none;border:0;color:#C8A878;font-size:15px;margin-top:8px">Codice dimenticato?</button>`;
  document.body.appendChild(d); let v = ''; const dots = () => { $('#ldots').textContent = '●'.repeat(v.length) + '○'.repeat(4 - v.length); }; dots();
  d.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k;
    if (k === 'forgot') { const r = prompt('Scrivi il codice di recupero che hai ricevuto quando hai impostato il blocco:'); if (r && pinHash(r.trim()) === getCfg().pinr) { const cc = getCfg(); delete cc.pinh; delete cc.pinr; setCfg(cc); d.remove(); toast('Blocco rimosso'); } else if (r) toast('Codice di recupero errato'); return; }
    if (k === 'del') v = v.slice(0, -1); else if (v.length < 4) v += k; dots();
    if (v.length === 4) { if (pinHash(v) === getCfg().pinh) d.remove(); else { v = ''; d.firstChild.style.color = '#ff9b9b'; setTimeout(() => { dots(); d.firstChild.style.color = ''; }, 350); if (navigator.vibrate) navigator.vibrate(120); } } });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) S._hid = Date.now(); else if (getCfg().pinh && S._hid && Date.now() - S._hid > 60000) showLock(); });
function pinSet() {
  const c = getCfg();
  if (c.pinh) { const p = prompt('Per rimuovere il blocco scrivi il codice attuale:'); if (p === null) return; if (pinHash(p.trim()) !== c.pinh) return toast('Codice errato'); delete c.pinh; delete c.pinr; setCfg(c); toast('Blocco rimosso'); render(); return; }
  const p = prompt('Scegli un codice di 4 cifre:'); if (p === null) return; if (!/^\d{4}$/.test(p.trim())) return toast('Servono 4 cifre');
  const rec = String(Math.floor(10000000 + Math.random() * 89999999)); c.pinh = pinHash(p.trim()); c.pinr = pinHash(rec); setCfg(c);
  alert('Blocco attivato.\n\nCODICE DI RECUPERO: ' + rec + '\n\nSalvalo in un posto sicuro (es. una nota): ti serve se dimentichi il codice.'); render();
}

function plusSheet() {
  $('.psheet')?.remove(); const d = document.createElement('div'); d.className = 'psheet';
  d.innerHTML = `<div class="pbox"><b>Cosa vuoi aggiungere?</b><button data-act="aptpickday">${ic('building')}<div><span>Appartamenti in agenda</span><small>Scegli appartamenti, giorno e operatore</small></div></button><button data-act="new">${ic('jobs')}<div><span>Nuovo lavoro</span><small>Pulizia, condominio, altro</small></div></button><button class="cx" data-act="shx">Annulla</button></div>`;
  d.addEventListener('click', e => { if (e.target === d) d.remove(); }); document.body.appendChild(d);
}

/* ====== Avvio ====== */
(async function init() {
  try { await load(); } catch (e) { console.error(e); showBoot('Impossibile aprire i dati: ' + ((e && e.message) || e) + '.<br>Chiudi tutte le schede dell’app e riprova.'); return; }
  S.view = getCfg().name ? 'home' : 'settings'; S.tab = 'home'; showLock();
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  if (/[?&]shared=1/.test(location.search)) {
    history.replaceState({}, '', location.pathname);
    try {
      const c = await caches.open('cl-share'), r = await c.match('./shared-backup');
      if (r) {
        const nm = decodeURIComponent(r.headers.get('X-Name') || 'backup'), f = new File([await r.blob()], nm); await c.delete('./shared-backup');
        if (confirm('Ripristinare i dati dal file “' + nm + '”?\n(I dati già presenti non vengono duplicati)')) {
          toast('Ripristino in corso...'); const k = await restoreBackup(f); await load(); render();
          toast(`Ripristinati: ${k.jobs} lavori, ${k.workers} operatori, ${k.entries} ore, ${k.payments} pagamenti`);
        }
      }
    } catch (err) { console.error(err); toast('Errore: ' + (err && err.message || err)); }
  }
})();
