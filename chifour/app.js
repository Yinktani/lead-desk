'use strict';
/* Chifour Sales. Plain JS, no build step. Data lives in localStorage. */

const KEY = 'chifour-sales-v2';
const DAY = 86400000;

/* ---------- dates (local, day precision) ---------- */
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const TODAY = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); })();
const TODAY_ISO = iso(TODAY);
const off = (n) => iso(new Date(TODAY.getTime() + n * DAY));
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
const ago = (s) => daysBetween(s, TODAY_ISO);
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WDL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MOL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dshort = (s) => { const d = parse(s); return `${WD[d.getDay()]} ${d.getDate()} ${MO[d.getMonth()]}`; };
const dday = (s) => { const d = parse(s); return `${d.getDate()} ${MO[d.getMonth()]}`; };
const drel = (s) => { const n = ago(s); if (n === 0) return 'Today'; if (n === 1) return 'Yesterday'; if (n === -1) return 'Tomorrow'; return dshort(s); };
const janDate = () => { const y = TODAY.getMonth() === 0 && TODAY.getDate() < 6 ? TODAY.getFullYear() : TODAY.getFullYear() + 1; return iso(new Date(y, 0, 6)); };

/* ---------- reference data (real Chifour estates and prices, chifourpay.com, 2 Dec 2026) ---------- */
const ESTATES = {
  mene: { name: "Mene's Court", full: "Mene's Court, Saakpenwa", price: 3.5 },
  geru12: { name: "Geru's Court Ph 1 & 2", full: "Geru's Court Ph 1 & 2, Igwurutta", price: 5 },
  geru3: { name: "Geru's Court Ph 3", full: "Geru's Court Ph 3, Igwurutta", price: 9 },
  royal: { name: 'Royal View', full: 'Royal View Estate, Oyigbo', price: 4 },
  agro: { name: 'Chifour Agro City', full: 'Chifour Agro City, Isiokpo', price: 2 },
};
/* Everyone below is made up. */
const PEOPLE = {
  tamuno: { name: 'Tamuno Briggs', short: 'Tamuno', role: 'Realtor' },
  ebere: { name: 'Ebere Okafor', short: 'Ebere', role: 'Realtor' },
  ibim: { name: 'Ibim George', short: 'Ibim', role: 'Realtor' },
  desk: { name: 'Blessing Ogan', short: 'Sales desk', role: 'Sales desk' },
  chidi: { name: 'Chidi Nwosu', short: 'Chidi', role: 'Realtor' },
  kelechi: { name: 'Kelechi Ojo', short: 'Kelechi', role: 'Realtor' },
};
const SOURCES = ['Instagram', 'Office line', 'Realtor contacts', 'Walk-in'];
const STAGES = ['enquired', 'inspected', 'paying', 'allocated', 'lost'];
const STAGE_LABEL = { enquired: 'Enquired', inspected: 'Inspected', paying: 'Paying', allocated: 'Allocated', lost: 'Lost' };
const LOST_REASONS = ['Price', 'Location', 'Timing', 'Bought elsewhere', 'Other'];

/* ---------- seed: 46 promo buyers ----------
   [name, estate, owner, stage, days since last log, next call (days from today, null = none, 'jan'), source index] */
const SEED = [
  // 18 waiting on a call
  ['Ngozi Amadi', 'mene', 'tamuno', 'enquired', 12, -9, 0],
  ['Ibiso Dagogo', 'geru3', 'tamuno', 'inspected', 11, -7, 0],
  ['Tonye Harry', 'geru12', 'ebere', 'inspected', 10, -6, 2],
  ['Boma Hart', 'royal', 'ibim', 'inspected', 9, -5, 1],
  ['Sunday Ike', 'royal', 'desk', 'enquired', 8, null, 1],
  ['Amaka Eze', 'royal', 'ebere', 'inspected', 8, -4, 0],
  ['Ibinabo West', 'mene', 'ebere', 'enquired', 7, -4, 0],
  ['Soye Jack', 'royal', 'tamuno', 'enquired', 6, -3, 2],
  ['Victor Okon', 'royal', 'chidi', 'enquired', 6, -2, 0],
  ['Tari Ekiye', 'mene', 'ibim', 'enquired', 5, -2, 0],
  ['Chinwe Okoro', 'agro', 'ebere', 'enquired', 5, null, 3],
  ['Obinna Ude', 'agro', 'ebere', 'enquired', 4, -1, 0],
  ['Emeka Obi', 'agro', 'tamuno', 'enquired', 4, -1, 1],
  ['Preye Alabo', 'geru12', 'tamuno', 'enquired', 3, null, 0],
  ['Ifeoma Nwachukwu', 'agro', 'ibim', 'enquired', 3, -1, 2],
  ['Uche Nnamdi', 'agro', 'tamuno', 'enquired', 2, null, 0],
  ['Gift Amachree', 'agro', 'desk', 'enquired', 2, -1, 1],
  ['Promise Ekeke', 'agro', 'chidi', 'enquired', 1, -1, 0],
  // 17 open with a call date today or later
  ['Chioma Daniel', 'geru12', 'tamuno', 'enquired', 2, 0, 0],
  ['Belema Jumbo', 'mene', 'tamuno', 'inspected', 3, 0, 2],
  ['Dumo Lulu', 'geru3', 'tamuno', 'inspected', 4, 'jan', 2],
  ['Grace Ekpo', 'royal', 'tamuno', 'inspected', 6, 'jan', 0],
  ['Nkechi Obi', 'agro', 'tamuno', 'enquired', 1, 3, 0],
  ['Ayeba Cookey', 'mene', 'tamuno', 'enquired', 1, 2, 1],
  ['Opuene Iyalla', 'agro', 'tamuno', 'enquired', 2, 6, 3],
  ['Chidinma Eke', 'geru12', 'ebere', 'inspected', 5, 'jan', 0],
  ['Kenneth Uzor', 'mene', 'ebere', 'enquired', 3, 'jan', 1],
  ['Faith Bob-Manuel', 'agro', 'ebere', 'enquired', 1, 1, 0],
  ['Ndidi Okeke', 'royal', 'ebere', 'enquired', 2, 4, 2],
  ['Sotonye Pepple', 'mene', 'ibim', 'inspected', 4, 'jan', 0],
  ['Data Horsfall', 'agro', 'ibim', 'enquired', 1, 2, 1],
  ['Mercy Isaac', 'agro', 'desk', 'enquired', 2, 'jan', 1],
  ['Paul Ogbu', 'geru12', 'chidi', 'enquired', 2, 3, 3],
  ['Rita Akpan', 'agro', 'kelechi', 'inspected', 3, 'jan', 2],
  ['Ebi Clark', 'royal', 'kelechi', 'enquired', 0, 1, 0],
  // 9 sales: 6 paying, 3 allocated
  ['Kingsley Daniel', 'royal', 'kelechi', 'paying', 0, null, 2],
  ['Ruth Ogbonna', 'agro', 'ibim', 'paying', 1, null, 0],
  ['Joy Ezenwa', 'geru3', 'ebere', 'paying', 2, null, 0],
  ['Tekena Owen', 'geru12', 'tamuno', 'paying', 4, null, 2],
  ['Ibifuro Dokubo', 'mene', 'tamuno', 'paying', 7, null, 1],
  ['Ifeanyi Nwankwo', 'royal', 'desk', 'paying', 3, null, 3],
  ['Florence Opara', 'mene', 'kelechi', 'allocated', 0, null, 0],
  ['Alali Ikiriko', 'agro', 'tamuno', 'allocated', 9, null, 2],
  ['Stella Nnadi', 'royal', 'ebere', 'allocated', 12, null, 0],
  // 2 lost
  ['Samuel Daka', 'royal', 'desk', 'lost', 3, null, 1, 'Price'],
  ['Lucky Bassey', 'agro', 'ebere', 'lost', 5, null, 0, 'Location'],
];

const ENQ_NOTES = {
  0: 'Saw the Christmas promo post. Asked for the price and payment plan.',
  1: 'Called the office line about the promo. Asked about free documentation.',
  2: 'Came through my contacts. Interested in the promo price.',
  3: 'Walked into the office. Asked which estates are in the promo.',
};
const CALL_NOTES = ['Asked if the 6-month plan starts from N300k. Will think about it.', 'Wants to see the land first. Asked about road access.', 'Busy at work. Said to call back.', 'Comparing two estates. Asked for the layout.', 'Asked if the promo gifts still apply.'];

function phoneFor(i) { return `0803 4${pad(10 + i)} ${String(7700 + i * 37).slice(-4)}`; }

function seed() {
  const buyers = SEED.map((r, i) => {
    const [name, estate, owner, stage, lastAgo, next, src, lostReason] = r;
    const created = -(lastAgo + 3 + (i % 5));
    const events = [{ d: off(created), by: owner, t: 'enquiry', title: `Enquired via ${SOURCES[src]}`, text: ENQ_NOTES[src] }];
    const lastD = off(-lastAgo);
    if (stage === 'inspected') {
      events.push({ d: off(created + 1), by: owner, t: 'call', title: 'Called, booked inspection', text: 'Asked if documentation is really free in the promo. Yes.' });
      events.push({ d: lastD, by: owner, t: 'inspect', title: 'Came to inspection', text: 'Liked the plots near the gate. Wants the 6-month plan.' });
    } else if (stage === 'paying' || stage === 'allocated') {
      events.push({ d: off(created + 1), by: owner, t: 'inspect', title: 'Came to inspection', text: 'Picked a plot on the day.' });
      events.push({ d: off(-lastAgo - (stage === 'allocated' ? 2 : 0)), by: 'desk', t: 'pay', title: 'First payment recorded', text: 'Recorded by the sales desk from Chifour Pay.' });
      if (stage === 'allocated') events.push({ d: lastD, by: 'desk', t: 'alloc', title: 'Plot allocated', text: `Plot ${14 + i} allocated.` });
    } else if (stage === 'lost') {
      events.push({ d: lastD, by: owner, t: 'lost', title: 'Not buying', text: `Reason: ${lostReason}.` });
    } else if (lastAgo !== -created) {
      events.push({ d: lastD, by: owner, t: 'call', title: 'Called', text: CALL_NOTES[i % CALL_NOTES.length] });
    }
    let nextCall = null, jan = false;
    if (next === 'jan') { nextCall = janDate(); jan = true; events.push({ d: lastD, by: owner, t: 'jan', title: 'Will pay in January', text: 'Salary or year-end bonus comes in January. Call then.' }); }
    else if (typeof next === 'number') nextCall = off(next);
    return { id: 'b' + i, name, phone: phoneFor(i), estate, owner, stage, source: SOURCES[src], nextCall, jan, lostReason: lostReason || null, loggedBy: owner, loggedOn: off(created), events };
  });
  // Ibiso's story, exactly as designed
  const ib = buyers.find((b) => b.name === 'Ibiso Dagogo');
  ib.phone = '0803 412 7790';
  ib.events = [
    { d: off(-15), by: 'tamuno', t: 'enquiry', title: 'Enquired on Instagram', text: "Saw the Christmas promo post. Asked for the Geru's Court price." },
    { d: off(-13), by: 'tamuno', t: 'call', title: 'Called, booked inspection', text: 'Asked if documentation is really free in the promo. Yes.' },
    { d: off(-11), by: 'tamuno', t: 'inspect', title: 'Came to inspection', text: 'Liked plot 14. Wants the 6-month plan. "Let me talk to my husband."' },
  ];
  ib.loggedOn = off(-15);
  return { v: 1, seededOn: TODAY_ISO, buyers };
}

/* keep the story current: shift every date by the days since it was saved */
function shift(state) {
  const n = daysBetween(state.seededOn, TODAY_ISO);
  if (!n) return state;
  const s = (d) => (d ? off(daysBetween(TODAY_ISO, d) + n) : d);
  state.buyers.forEach((b) => {
    b.loggedOn = s(b.loggedOn);
    if (b.nextCall && !b.jan) b.nextCall = s(b.nextCall);
    b.events.forEach((e) => { e.d = s(e.d); });
  });
  state.seededOn = TODAY_ISO;
  return state;
}

let S;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { S = shift(JSON.parse(raw)); save(); return; } } catch (e) { /* fall through */ }
  S = seed(); save();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep in memory */ } }

/* ---------- derived ---------- */
const isOpen = (b) => b.stage === 'enquired' || b.stage === 'inspected';
const value = (b) => ESTATES[b.estate].price;
const lastLog = (b) => b.events[b.events.length - 1].d;
const waitDays = (b) => ago(lastLog(b));
const isWaiting = (b) => isOpen(b) && (!b.nextCall || b.nextCall < TODAY_ISO);
const isToday = (b) => isOpen(b) && b.nextCall === TODAY_ISO;
const isLater = (b) => isOpen(b) && !!b.nextCall && b.nextCall > TODAY_ISO;
const sum = (xs) => xs.reduce((a, b) => a + value(b), 0);
const byOldest = (a, b) => waitDays(b) - waitDays(a) || value(b) - value(a);
const waiting = (owner) => S.buyers.filter((b) => isWaiting(b) && (!owner || b.owner === owner)).sort(byOldest);
const jans = () => S.buyers.filter((b) => isOpen(b) && b.jan);

/* invariants, checked on every render; a failure shows in the console */
function check() {
  const n = S.buyers.length;
  const stages = STAGES.map((s) => S.buyers.filter((b) => b.stage === s).length);
  console.assert(stages.reduce((a, b) => a + b, 0) === n, 'stages do not sum to all buyers');
  const open = S.buyers.filter(isOpen);
  const buckets = open.filter(isWaiting).length + open.filter(isToday).length + open.filter(isLater).length;
  console.assert(buckets === open.length, 'call buckets do not cover every open buyer');
  const perPerson = Object.keys(PEOPLE).reduce((a, p) => a + waiting(p).length, 0);
  console.assert(perPerson === waiting().length, 'per-person waiting does not sum to the total');
  return { n, stages, open: open.length, waiting: waiting().length, today: open.filter(isToday).length, later: open.filter(isLater).length };
}
window.chifourCheck = check;

/* ---------- formatting ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function naira(m) {
  if (m === 0) return '₦0';
  if (m < 1) return `₦${Math.round(m * 1000)}k`;
  const r = Math.round(m * 10) / 10;
  return Number.isInteger(r) ? `₦${r}M` : `₦${r.toFixed(1)}M`;
}
const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');
const who = (id) => (id === 'ceo' ? 'CEO' : PEOPLE[id] ? PEOPLE[id].short : id);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const I = {
  back: '<path d="M15 6l-6 6 6 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', chev: '<path d="M9 6l6 6-6 6"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>', list: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
  add: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  chat: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/>', move: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  check: '<path d="M5 12l5 5 9-10"/>', warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>', eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7M4 4v4.7h4.7"/>', calls: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
};
const svg = (n, s = 20, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

/* ---------- app state ---------- */
const UI = { viewAs: sessionStorage.getItem('viewAs') || 'ceo', heroFrom: null, undo: null };
const me = () => UI.viewAs; // 'ceo' or a person id
const isCEO = () => me() === 'ceo';

function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
window.addEventListener('hashchange', () => { closeSheet(true); render(); window.scrollTo(0, 0); });

/* ---------- shared bits ---------- */
function nav(active) {
  const items = isCEO()
    ? [['Home', '#/', 'home'], ['Buyers', '#/buyers', 'list'], ['Team', '#/team', 'team'], ['Add', '#/add', 'add']]
    : [['My calls', '#/', 'calls'], ['My buyers', '#/buyers', 'list'], ['Add', '#/add', 'add']];
  return `<nav class="nav" aria-label="Main">${items.map(([l, h, ic]) => `<a href="${h}" ${l === active ? 'aria-current="page"' : ''}>${svg(ic, 22)}${l}</a>`).join('')}</nav>`;
}
function viewAsBar() {
  if (isCEO()) return '';
  const p = PEOPLE[me()];
  return `<button class="viewas" data-act="ceo"><span>Viewing as <b>${esc(p.name)}</b>, ${p.role.toLowerCase()}</span><b>Back to CEO</b></button>`;
}
function backBar(right = '') {
  return `<div class="backbar"><button class="round" data-act="back" aria-label="Back">${svg('back', 20, 2.2)}</button>${right}</div>`;
}
function waitRow(b, { owner = true, call = false } = {}) {
  const d = waitDays(b);
  const noDate = !b.nextCall;
  const meta = owner ? `${esc(ESTATES[b.estate].name)} · ${esc(who(b.owner))}` : esc(ESTATES[b.estate].name);
  const right = call
    ? `<button class="callbtn" data-call="${b.id}" aria-label="Call ${esc(b.name)}">${svg('phone', 20)}</button>`
    : `<span class="amt">${naira(value(b))}</span>`;
  return `<div class="row" data-row="${b.id}">
    <div class="rail"><b class="${noDate ? 'plain' : ''}">${d}d</b><small>waiting</small></div>
    <a class="main" href="#/buyer/${b.id}"><b>${esc(b.name)}</b><span>${meta}${call ? ' · ' + naira(value(b)) : ''}</span>${noDate ? '<span class="tag">No call date set</span>' : ''}</a>
    ${right}</div>`;
}
function dateRow(b) {
  const label = b.nextCall === TODAY_ISO ? 'Today' : b.jan ? 'Jan' : WD[parse(b.nextCall).getDay()];
  const sub = b.nextCall === TODAY_ISO ? 'due' : dday(b.nextCall);
  return `<div class="row" data-row="${b.id}">
    <div class="rail"><b class="ok">${label}</b><small>${sub}</small></div>
    <a class="main" href="#/buyer/${b.id}"><b>${esc(b.name)}</b><span>${esc(ESTATES[b.estate].name)} · ${naira(value(b))}</span></a>
    <button class="callbtn" data-call="${b.id}" aria-label="Call ${esc(b.name)}">${svg('phone', 20)}</button></div>`;
}
function stageOf(b) {
  if (isOpen(b) && b.jan) return ['jan', 'Call in Jan'];
  return [b.stage, STAGE_LABEL[b.stage]];
}

/* ---------- screens ---------- */
function screenHome() {
  if (!isCEO()) return screenCalls();
  const w = waiting();
  const total = sum(w);
  const oldest = w.length ? waitDays(w[0]) : 0;
  const greet = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const promoStart = off(-29);
  const people = Object.keys(PEOPLE).map((id) => ({ id, w: waiting(id) })).sort((a, b) => sum(b.w) - sum(a.w) || b.w.length - a.w.length);
  const withW = people.filter((p) => p.w.length);
  const top = withW.slice(0, 3), restP = withW.slice(3);
  const max = top.length ? sum(top[0].w) : 1;
  const stageN = STAGES.map((s) => S.buyers.filter((b) => b.stage === s).length);
  const lost = S.buyers.filter((b) => b.stage === 'lost');
  const reasons = LOST_REASONS.map((r) => [r, lost.filter((b) => b.lostReason === r).length]).filter((x) => x[1]);
  const src = SOURCES.map((s) => [s, S.buyers.filter((b) => b.source === s).length]).filter((x) => x[1]);
  const j = jans();
  const delta = UI.heroFrom !== null && UI.heroFrom > total ? `<span class="delta">−${naira(UI.heroFrom - total)} just now</span>` : '';
  const hero = w.length
    ? `<div class="hero">
        <div class="hrow"><span class="promo">Christmas promo · since ${dday(promoStart)}</span><span class="live">Live</span></div>
        <div style="display:flex;flex-direction:column;gap:4px">
          <span class="label">Promo buyers waiting on a call ${delta}</span>
          <span class="big" id="hero-num">${naira(total)}</span>
          <span class="sub">in plots · ${plural(w.length, 'buyer')} · oldest waiting <b>${plural(oldest, 'day')}</b></span>
        </div>
        <a class="btn-light" href="#/waiting">See who's waiting ${svg('arrow', 16, 2.2)}</a></div>`
    : `<div class="hero calm">
        <div class="hrow"><span class="promo">Christmas promo · since ${dday(promoStart)}</span><span class="live">Live</span></div>
        <span class="big">Every promo buyer has a next call</span>
        <span class="sub" style="color:#C9D3CC">${plural(S.buyers.filter(isToday).length, 'call')} due today.</span></div>`;
  const personRows = top.map((p) => `<a class="person" href="#/person/${p.id}">
      <span class="r1"><span>${esc(PEOPLE[p.id].name)}</span><b class="num">${naira(sum(p.w))}</b></span>
      <span class="bar"><span class="track"><span class="fill" style="display:block;width:${Math.max(6, Math.round((sum(p.w) / max) * 100))}%"></span></span><small>${plural(p.w.length, 'buyer')}</small></span></a>`).join('');
  const restRow = restP.length
    ? `<a class="rest" href="#/team"><span>${esc(restP.map((p) => (p.id === 'desk' ? 'Sales desk' : PEOPLE[p.id].name)).join(' and '))}</span><span class="num">${plural(restP.reduce((a, p) => a + p.w.length, 0), 'buyer')} · ${naira(restP.reduce((a, p) => a + sum(p.w), 0))}</span></a>`
    : '';
  const colors = ['#C9D3CC', '#7FA58E', '#1F7A45', '#0E2418', '#E3D5C6'];
  return `<section class="screen enter">
    <header class="top"><div><div class="date">${WDL[TODAY.getDay()]}, ${TODAY.getDate()} ${MOL[TODAY.getMonth()]}</div><div class="hello">${greet}, Sir</div></div>
      <button class="mark" data-act="menu" aria-label="Menu and switch view">C4</button></header>
    <div class="stack">
      ${hero}
      <div class="card card-pad" style="padding-bottom:6px">
        <div class="card-head"><h2>Waiting, by person</h2><a class="link" href="#/team">Team</a></div>
        ${personRows || '<div class="allcalled">Nobody is waiting on a call.</div>'}${restRow}
      </div>
      <div class="card card-pad">
        <div class="card-head"><h2>Promo so far</h2><span class="muted" style="font-size:13px">${S.buyers.length} buyers</span></div>
        <div class="funnel" aria-hidden="true">${stageN.map((n, i) => (n ? `<span style="flex:${n};background:${colors[i]}"></span>` : '')).join('')}</div>
        <div class="fgrid">${STAGES.map((s, i) => `<div><b>${stageN[i]}</b><small>${STAGE_LABEL[s]}</small></div>`).join('')}</div>
        <div class="facts">
          <span><b>Came from:</b> ${src.map(([s, n]) => `${esc(s)} ${n}`).join(' · ')}</span>
          ${reasons.length ? `<span><b>Lost because:</b> ${reasons.map(([r, n]) => `${r.toLowerCase()} ${n}`).join(', ')}</span>` : ''}
        </div>
      </div>
      <a class="card tile" href="#/buyers/jan">
        <span class="ic">${svg('cal', 20)}</span>
        <span class="tx"><b>Call in January</b><span>${plural(j.length, 'buyer')} · ${naira(sum(j))} in plots · calls set for ${dday(janDate())}</span></span>
        ${svg('chev', 18)}</a>
    </div>
    ${nav('Home')}</section>`;
}

function screenWaiting(filter) {
  const all = waiting();
  const list = filter ? waiting(filter) : all;
  const people = Object.keys(PEOPLE).filter((id) => waiting(id).length);
  return `<section class="screen enter">
    ${backBar()}
    <div class="title"><h1>Waiting on a call</h1><p>${plural(all.length, 'buyer')} · ${naira(sum(all))} in plots · oldest first</p></div>
    <div class="chips" role="group" aria-label="Filter by person">
      <a class="chip" href="#/waiting" aria-pressed="${!filter}">Everyone ${all.length}</a>
      ${people.map((id) => `<a class="chip" href="#/waiting/${id}" aria-pressed="${filter === id}">${esc(who(id))} ${waiting(id).length}</a>`).join('')}
    </div>
    <p class="note">Waiting means the next call date has passed, or none was set. Days count from the last logged call.</p>
    <div class="pad" style="padding-top:10px">${list.length ? `<div class="list">${list.map((b) => waitRow(b)).join('')}</div>` : '<div class="list"><div class="empty"><b>Nobody waiting</b>Every buyer here has a next call date.</div></div>'}</div>
    ${nav('Home')}</section>`;
}

function screenCalls(tab = 'need') {
  const id = me();
  const open = S.buyers.filter((b) => isOpen(b) && b.owner === id);
  const need = waiting(id);
  const due = need.filter((b) => b.nextCall), nodate = need.filter((b) => !b.nextCall);
  const today = open.filter(isToday);
  const later = open.filter(isLater).sort((a, b) => (a.nextCall < b.nextCall ? -1 : 1));
  const seg = (k, l, n, hot) => `<a href="#/calls/${k}" role="button" aria-pressed="${tab === k}" style="height:40px;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:14px;${tab === k ? 'background:#fff;font-weight:600' : 'color:var(--ink2)'}">${l} ${hot && n ? `<span class="hot">${n}</span>` : `<span class="count">${n}</span>`}</a>`;
  let body;
  if (tab === 'need') {
    body = need.length
      ? `${due.length ? `<div class="section">Call was due · oldest first</div><div class="pad"><div class="list">${due.map((b) => waitRow(b, { owner: false, call: true })).join('')}</div></div>` : ''}
         ${nodate.length ? `<div class="section">No next call set</div><div class="pad"><div class="list">${nodate.map((b) => waitRow(b, { owner: false, call: true })).join('')}</div></div>` : ''}`
      : '<div class="pad" style="padding-top:12px"><div class="list"><div class="empty"><b>All caught up</b>Every one of your buyers has a next call date.</div></div></div>';
  } else {
    const xs = tab === 'today' ? today : later;
    body = `<div class="pad" style="padding-top:12px"><div class="list">${xs.length ? xs.map(dateRow).join('') : '<div class="empty"><b>Nothing here</b>No calls set for this time.</div>'}</div></div>`;
  }
  return `<section class="screen enter">
    ${viewAsBar()}
    <div class="title" style="padding-top:16px"><h1>My calls</h1><p>${need.length ? `${plural(need.length, 'buyer')} need a call · ${naira(sum(need))} in plots` : 'Nobody is waiting on you'}</p></div>
    <div class="seg" role="group" aria-label="Calls">${seg('need', 'Needs a call', need.length, true)}${seg('today', 'Today', today.length)}${seg('later', 'Later', later.length)}</div>
    ${body}
    ${nav('My calls')}</section>`;
}

function screenBuyers(filter = 'all', q = '') {
  const mine = isCEO() ? S.buyers : S.buyers.filter((b) => b.owner === me());
  const count = (f) => mine.filter((b) => (f === 'all' ? true : f === 'jan' ? isOpen(b) && b.jan : b.stage === f)).length;
  const qq = q.trim().toLowerCase(), qd = q.replace(/\D/g, '');
  let list = mine.filter((b) => (filter === 'all' ? true : filter === 'jan' ? isOpen(b) && b.jan : b.stage === filter));
  if (qq) list = list.filter((b) => b.name.toLowerCase().includes(qq) || (qd.length > 2 && b.phone.replace(/\D/g, '').includes(qd)));
  list = list.slice().sort((a, b) => (lastLog(a) < lastLog(b) ? 1 : -1));
  const chips = [['all', 'All'], ...STAGES.map((s) => [s, STAGE_LABEL[s]]), ['jan', 'Call in Jan']];
  return `<section class="screen enter">
    ${viewAsBar()}
    <div class="title" style="padding-top:20px"><h1>${isCEO() ? 'Buyers' : 'My buyers'}</h1><p>Christmas promo · ${plural(mine.length, 'buyer')}</p></div>
    <label class="search">${svg('search', 18)}<span style="position:absolute;left:-9999px">Search buyers</span><input id="q" type="search" placeholder="Name or phone number" value="${esc(q)}" autocomplete="off"></label>
    <div class="chips" role="group" aria-label="Filter by stage">${chips.map(([k, l]) => `<a class="chip" href="#/buyers/${k}" aria-pressed="${filter === k}">${l} ${count(k)}</a>`).join('')}</div>
    <div class="pad" style="padding-top:8px"><div class="list" id="blist">${list.length ? list.map(buyerRow).join('') : '<div class="empty"><b>No buyers match</b>Try another name or number.</div>'}</div></div>
    ${nav(isCEO() ? 'Buyers' : 'My buyers')}</section>`;
}
function buyerRow(b) {
  const [k, l] = stageOf(b);
  return `<a class="row" href="#/buyer/${b.id}"><span class="main"><b>${esc(b.name)}</b><span>${esc(ESTATES[b.estate].name)} · ${esc(who(b.owner))}</span></span>
    <span class="side"><span class="pill st-${k}">${l}</span><small>${drel(lastLog(b))}</small></span></a>`;
}

function screenBuyer(id) {
  const b = S.buyers.find((x) => x.id === id);
  if (!b) return `<section class="screen enter">${backBar()}<div class="empty"><b>Buyer not found</b>They may have been removed.</div></section>`;
  const est = ESTATES[b.estate];
  let badge, nextHtml;
  const last = b.events[b.events.length - 1];
  if (isWaiting(b)) {
    badge = `<span class="badge late">Waiting ${plural(waitDays(b), 'day')}</span>`;
    nextHtml = b.nextCall
      ? `<b>Next call was due ${dshort(b.nextCall)}</b><span>Last logged ${dday(last.d)}: ${esc(last.title.toLowerCase())}. Nothing since.</span>`
      : `<b>No next call set</b><span>Last logged ${dday(last.d)}: ${esc(last.title.toLowerCase())}.</span>`;
  } else if (isOpen(b)) {
    badge = b.jan ? '<span class="badge calm">Call in January</span>' : `<span class="badge ok">${b.nextCall === TODAY_ISO ? 'Call today' : 'Next call ' + dshort(b.nextCall)}</span>`;
    nextHtml = `<b>Next call ${b.nextCall === TODAY_ISO ? 'today' : dshort(b.nextCall)}</b><span>Last logged ${dday(last.d)}: ${esc(last.title.toLowerCase())}.</span>`;
  } else {
    badge = `<span class="badge ${b.stage === 'lost' ? 'calm' : 'ok'}">${STAGE_LABEL[b.stage]}</span>`;
    nextHtml = `<b>${b.stage === 'lost' ? 'Not buying · ' + esc(b.lostReason || '') : b.stage === 'allocated' ? 'Plot allocated' : 'Paying'}</b><span>${b.stage === 'paying' ? 'Payments are tracked in Chifour Pay.' : 'No calls needed.'}</span>`;
  }
  const dotColor = isWaiting(b) ? 'var(--late)' : 'var(--green)';
  // group events by week, newest first
  const evs = b.events.slice().reverse();
  const monday = (s) => { const d = parse(s); const k = (d.getDay() + 6) % 7; return iso(new Date(d.getTime() - k * DAY)); };
  const thisMon = monday(TODAY_ISO);
  const weekLabel = (s) => { const m = monday(s); const n = daysBetween(m, thisMon) / 7; return n === 0 ? 'This week' : n === 1 ? 'Last week' : `Week of ${dday(m)}`; };
  const dotFor = { enquiry: '#C9D3CC', call: '#7FA58E', inspect: '#1F7A45', pay: '#1F7A45', alloc: '#0E2418', lost: '#B78D65', move: '#B78D65', jan: '#B78D65' };
  let tl = '', cur = '';
  evs.forEach((e, i) => {
    const wl = weekLabel(e.d);
    if (wl !== cur) { tl += `<span class="wk">${wl}</span>`; cur = wl; }
    tl += `<div class="ev"><div class="ln"><i style="background:${dotFor[e.t] || '#7FA58E'}"></i>${i < evs.length - 1 ? '<em></em>' : ''}</div>
      <div class="bd"><div class="h"><b>${esc(e.title)}</b><small>${dshort(e.d)}</small></div>${e.text ? `<p>${esc(e.text)}</p>` : ''}<span class="by">by ${esc(who(e.by))}</span></div></div>`;
  });
  return `<section class="screen no-nav enter">
    ${backBar(badge)}
    <div class="who"><div class="avatar">${initials(b.name)}</div><h1>${esc(b.name)}</h1>
      <p>${esc(est.full)} · <b>${naira(est.price)} plot</b></p><p class="num" style="font-size:13px">${esc(b.phone)}</p></div>
    <div class="actions">
      <button data-call="${b.id}">${'<span>' + svg('phone', 22) + '</span>'}Call</button>
      <button data-wa="${b.id}">${'<span>' + svg('chat', 22) + '</span>'}WhatsApp</button>
      <button data-move="${b.id}" ${isOpen(b) ? '' : 'disabled style="opacity:.4"'}>${'<span>' + svg('move', 22) + '</span>'}Move</button>
    </div>
    <div class="stack">
      <div class="card next"><div class="r"><i class="dot" style="background:${dotColor}"></i><div>${nextHtml}</div></div>
        <div class="kv"><div><small>With</small><span>${esc(PEOPLE[b.owner].name)}</span></div><div><small>Logged by</small><span>${esc(who(b.loggedBy))}, ${dday(b.loggedOn)}</span></div><div><small>Came from</small><span>${esc(b.source)}</span></div></div></div>
      <div class="card tl">${tl}</div>
    </div>
    ${isOpen(b) ? `<div class="dock"><button class="btn" data-log="${b.id}">Log what happened</button></div>` : ''}
  </section>`;
}

function screenTeam() {
  const rows = Object.keys(PEOPLE).map((id) => {
    const w = waiting(id), open = S.buyers.filter((b) => isOpen(b) && b.owner === id);
    const sales = S.buyers.filter((b) => b.owner === id && (b.stage === 'paying' || b.stage === 'allocated')).length;
    const mineEv = S.buyers.flatMap((b) => b.events.filter((e) => e.by === id)).map((e) => e.d).sort();
    const last = mineEv.length ? drel(mineEv[mineEv.length - 1]) : 'never';
    return { id, w, open: open.length, sales, last };
  }).sort((a, b) => sum(b.w) - sum(a.w));
  const open = S.buyers.filter(isOpen).length, sales = S.buyers.filter((b) => b.stage === 'paying' || b.stage === 'allocated').length;
  return `<section class="screen enter">
    <div class="title" style="padding-top:20px"><h1>Team</h1><p>${Object.keys(PEOPLE).length} people · ${open} open buyers · ${plural(sales, 'sale')}</p></div>
    <div class="stack" style="padding-top:12px;gap:8px">
      ${rows.map((r) => `<a class="tcard" href="#/person/${r.id}"><span class="ini">${initials(PEOPLE[r.id].name)}</span>
        <span class="tx"><span class="r1"><b>${esc(PEOPLE[r.id].name)}</b>${r.w.length ? `<span class="w">${r.w.length} waiting · ${naira(sum(r.w))}</span>` : '<span class="w ok">Nobody waiting</span>'}</span>
        <small>${PEOPLE[r.id].role} · ${r.open} open · ${plural(r.sales, 'sale')} · last logged ${r.last.toLowerCase().startsWith('to') || r.last === 'Yesterday' ? r.last.toLowerCase() : r.last}</small></span></a>`).join('')}
      <p class="note" style="margin:4px 4px 0">A sale means a first payment was logged.</p>
    </div>
    ${nav('Team')}</section>`;
}

function screenPerson(id) {
  const p = PEOPLE[id];
  if (!p) return screenTeam();
  const w = waiting(id), open = S.buyers.filter((b) => isOpen(b) && b.owner === id);
  const sales = S.buyers.filter((b) => b.owner === id && (b.stage === 'paying' || b.stage === 'allocated')).length;
  const mineEv = S.buyers.flatMap((b) => b.events.filter((e) => e.by === id)).map((e) => e.d).sort();
  return `<section class="screen enter">
    ${backBar()}
    <div class="phead"><div class="avatar">${initials(p.name)}</div><div><h1>${esc(p.name)}</h1><p>${p.role} · last logged ${mineEv.length ? drel(mineEv[mineEv.length - 1]).toLowerCase() : 'never'}</p></div></div>
    <div class="card stats"><div><b class="${w.length ? 'late' : ''}">${w.length}</b><small>need a call</small></div><div><b>${open.length}</b><small>open buyers</small></div><div><b>${sales}</b><small>${sales === 1 ? 'sale' : 'sales'}</small></div></div>
    <div class="pad" style="padding-top:12px"><button class="btn" data-viewas="${id}">${svg('eye', 18)}Open ${esc(p.short === 'Sales desk' ? 'the sales desk' : p.short + "'s")} view</button></div>
    <div class="section">Waiting on a call${w.length ? ' · ' + naira(sum(w)) : ''}</div>
    <div class="pad">${w.length ? `<div class="list">${w.map((b) => waitRow(b, { owner: false })).join('')}</div>` : '<div class="list"><div class="empty"><b>Nobody waiting</b>Every open buyer has a next call date.</div></div>'}</div>
    ${nav('Team')}</section>`;
}

const ADD = { name: '', phone: '', estate: null, source: 'Instagram', owner: 'desk', first: 1 };
function digits(p) { let d = String(p).replace(/\D/g, ''); if (d.startsWith('234')) d = '0' + d.slice(3); return d; }
function clash() {
  const d = digits(ADD.phone);
  if (d.length < 10) return null;
  return S.buyers.find((b) => digits(b.phone) === d) || null;
}
function screenAdd() {
  if (!isCEO()) ADD.owner = me();
  const c = clash();
  const ownerMine = c && c.owner === (isCEO() ? ADD.owner : me());
  const filled = ADD.name.trim().length > 1 && digits(ADD.phone).length >= 10 && !c;
  const ok = filled && !!ADD.estate;
  const opt = (group, val, label, on) => `<button class="opt" data-set="${group}" data-val="${esc(val)}" aria-pressed="${on}">${on ? svg('check', 16, 2.6) : ''}${esc(label)}</button>`;
  return `<section class="screen no-nav enter">
    ${viewAsBar()}
    <div class="backbar" style="padding:14px 16px 0 20px"><h1 style="margin:0;font-size:24px;font-weight:600;letter-spacing:-.3px">Add a buyer</h1><button class="round" data-act="back" aria-label="Close">${svg('close', 18, 2.2)}</button></div>
    <div class="form">
      <label><span class="flabel">Name</span><input class="input" id="f-name" value="${esc(ADD.name)}" autocomplete="off" placeholder="Buyer's name"></label>
      <div><label><span class="flabel">Phone</span><input class="input num ${c ? 'bad' : ''}" id="f-phone" inputmode="tel" value="${esc(ADD.phone)}" autocomplete="off" placeholder="0803 000 0000"></label>
        <div id="clash">${c ? `<div class="alert" role="alert">${svg('warn', 18)}<div><b>${ownerMine ? 'Already in this list' : `Already with ${esc(PEOPLE[c.owner].name)} since ${dday(c.loggedOn)}`}</b><span>${ownerMine ? 'Open the buyer instead of adding them again.' : "This buyer can't be added twice. Ask the sales desk if it should move."}</span></div></div>` : ''}</div></div>
      <div><span class="flabel">Estate</span><div class="opts">${Object.keys(ESTATES).map((k) => opt('estate', k, ESTATES[k].name, ADD.estate === k)).join('')}</div></div>
      <div><span class="flabel">Came from</span><div class="opts">${SOURCES.map((s) => opt('source', s, s, ADD.source === s)).join('')}</div></div>
      ${isCEO() ? `<div><span class="flabel">Give to</span><div class="opts">${Object.keys(PEOPLE).map((k) => opt('owner', k, who(k), ADD.owner === k)).join('')}</div></div>` : ''}
      <div><span class="flabel">First call</span><div class="opts">${[[0, 'Today'], [1, 'Tomorrow'], [3, 'In 3 days']].map(([n, l]) => opt('first', String(n), l, ADD.first === n)).join('')}</div></div>
    </div>
    <div class="dock"><button class="btn" id="f-save" ${ok ? '' : 'disabled'}>${filled && !ADD.estate ? 'Pick an estate' : 'Save buyer'}</button></div>
  </section>`;
}

/* ---------- router ---------- */
function render() {
  check();
  const h = location.hash.replace(/^#\/?/, '').split('/');
  let html;
  switch (h[0]) {
    case 'waiting': html = screenWaiting(h[1]); break;
    case 'calls': html = isCEO() ? screenHome() : screenCalls(h[1] || 'need'); break;
    case 'buyers': html = screenBuyers(h[1] || 'all', UI.q || ''); break;
    case 'buyer': html = screenBuyer(h[1]); break;
    case 'team': html = isCEO() ? screenTeam() : screenCalls(); break;
    case 'person': html = screenPerson(h[1]); break;
    case 'add': html = screenAdd(); break;
    default: html = screenHome();
  }
  document.getElementById('app').innerHTML = html;
  if ((h[0] === '' || h[0] === undefined) && isCEO() && UI.heroFrom !== null) countDown();
}

function countDown() {
  const el = document.getElementById('hero-num');
  const from = UI.heroFrom, to = sum(waiting());
  UI.heroFrom = null;
  if (!el || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const t0 = performance.now(), dur = 900;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - k, 3); el.textContent = naira(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); else el.textContent = naira(to); };
  requestAnimationFrame(step);
}

/* ---------- sheets ---------- */
function openSheet(html) {
  const root = document.getElementById('sheet-root');
  root.innerHTML = `<div class="scrim" data-act="close-sheet"></div><div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  const first = root.querySelector('button, input');
  if (first) setTimeout(() => first.focus({ preventScroll: true }), 50);
}
function closeSheet(now) {
  const root = document.getElementById('sheet-root');
  if (!root.firstChild) return;
  if (now || matchMedia('(prefers-reduced-motion: reduce)').matches) { root.innerHTML = ''; return; }
  root.querySelectorAll('.sheet,.scrim').forEach((n) => n.classList.add('closing'));
  setTimeout(() => { root.innerHTML = ''; }, 190);
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

const LOG = { id: null, outcome: null, when: 1, note: '', reason: null, via: 'Call' };
const OUTCOMES = [
  ['noanswer', 'No answer'], ['deciding', 'Still deciding'], ['inspect', 'Booked inspection'],
  ['jan', 'Will pay in January'], ['paid', 'Made first payment'], ['lost', 'Not buying'],
];
const WHEN = () => [[1, 'Tomorrow'], [3, 'In 3 days'], [7, 'In a week'], ['jan', 'January']];
function whenDate(w) { return w === 'jan' ? janDate() : off(w); }
function logSheet() {
  const b = S.buyers.find((x) => x.id === LOG.id);
  const needDate = LOG.outcome && LOG.outcome !== 'lost' && LOG.outcome !== 'paid';
  const ok = LOG.outcome && (LOG.outcome === 'lost' ? !!LOG.reason : LOG.outcome === 'paid' || !!LOG.when);
  const saveLabel = !LOG.outcome ? 'Pick what happened' : LOG.outcome === 'lost' ? 'Save · mark as lost' : LOG.outcome === 'paid' ? 'Save · move to Paying' :`Save · next call ${LOG.when === 'jan' ? dday(janDate()) : dday(whenDate(LOG.when))}`;
  return `<div class="grip"><i></i></div>
    <div class="shead"><div><small>${LOG.via} with ${esc(b.name)}</small><h2>What happened?</h2></div><button class="round" data-act="close-sheet" aria-label="Close">${svg('close', 18, 2.2)}</button></div>
    <div class="opts" role="group" aria-label="Outcome">${OUTCOMES.map(([k, l]) => `<button class="opt" data-out="${k}" aria-pressed="${LOG.outcome === k}">${LOG.outcome === k ? svg('check', 16, 2.6) : ''}${l}</button>`).join('')}</div>
    ${LOG.outcome === 'lost'
      ? `<div><span class="flabel">Why not?</span><div class="opts">${LOST_REASONS.map((r) => `<button class="opt" data-reason="${r}" aria-pressed="${LOG.reason === r}">${r}</button>`).join('')}</div></div>`
      : `<div style="${needDate ? '' : 'opacity:.45;pointer-events:none'}"><span class="flabel">Next call</span><div class="dates">${WHEN().map(([k, l]) => `<button data-when="${k}" aria-pressed="${LOG.when === k}"><b>${l}</b><small>${dshort(whenDate(k))}</small></button>`).join('')}</div></div>`}
    <label><span class="flabel">Note <em>(optional)</em></span><input class="input" id="log-note" value="${esc(LOG.note)}" autocomplete="off" placeholder="What did they say?"></label>
    <button class="btn" data-act="save-log" ${ok ? '' : 'disabled'}>${saveLabel}</button>`;
}
function openLog(id, via) {
  Object.assign(LOG, { id, outcome: null, when: 1, note: '', reason: null, via });
  openSheet(logSheet());
}
function refreshLog() {
  const note = document.getElementById('log-note');
  if (note) LOG.note = note.value;
  const sh = document.querySelector('.sheet');
  if (sh) sh.innerHTML = logSheet();
}

function snapshot() { return JSON.stringify(S); }
function toast(msg, undoable) {
  const t = document.getElementById('toast');
  t.innerHTML = `<span>${svg('check', 18, 2.6).replace('currentColor', '#8FD3A8')}${msg}</span>${undoable ? '<button data-act="undo">Undo</button>' : ''}`;
  t.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('on'), 5000);
}

function saveLog() {
  const b = S.buyers.find((x) => x.id === LOG.id);
  const before = snapshot();
  const heroBefore = sum(waiting());
  const by = me();
  const note = (document.getElementById('log-note') || {}).value || '';
  const label = OUTCOMES.find((o) => o[0] === LOG.outcome)[1];
  const title = { noanswer: `${LOG.via === 'Call' ? 'Called' : 'Messaged'}, no answer`, deciding: 'Still deciding', inspect: 'Booked inspection', jan: 'Will pay in January', paid: 'Made first payment', lost: 'Not buying' }[LOG.outcome];
  const text = LOG.outcome === 'lost' ? `Reason: ${LOG.reason}.${note ? ' ' + note : ''}` : note;
  b.events.push({ d: TODAY_ISO, by, t: { lost: 'lost', jan: 'jan', paid: 'pay' }[LOG.outcome] || 'call', title, text });
  if (LOG.outcome === 'lost') { b.stage = 'lost'; b.lostReason = LOG.reason; b.nextCall = null; b.jan = false; }
  else if (LOG.outcome === 'paid') { b.stage = 'paying'; b.nextCall = null; b.jan = false; }
  else { b.nextCall = whenDate(LOG.when); b.jan = LOG.when === 'jan'; }
  save();
  UI.undo = before;
  closeSheet();
  const first = b.name.split(' ')[0];
  const msg = LOG.outcome === 'lost' ? `${esc(first)} marked as lost` : LOG.outcome === 'paid' ? `${esc(first)} moved to Paying · ${naira(value(b))}` : LOG.when === 'jan' ? `${esc(first)} moved to January · ${naira(value(b))}` : `${esc(first)}: ${label.toLowerCase()} · next call ${dday(b.nextCall)}`;
  const row = document.querySelector(`[data-row="${b.id}"]`);
  const after = () => {
    if (isCEO()) { UI.heroFrom = heroBefore; go('#/'); }
    else render();
    toast(msg, true);
  };
  if (row && !isWaiting(b)) { row.classList.add('gone'); setTimeout(after, 260); } else after();
}

function moveSheet(id) {
  const b = S.buyers.find((x) => x.id === id);
  return `<div class="grip"><i></i></div>
    <div class="shead"><div><small>${esc(b.name)} is with ${esc(PEOPLE[b.owner].name)}</small><h2>Move to</h2></div><button class="round" data-act="close-sheet" aria-label="Close">${svg('close', 18, 2.2)}</button></div>
    <div class="plist">${Object.keys(PEOPLE).filter((k) => k !== b.owner).map((k) => `<button data-moveto="${k}" data-id="${id}"><span class="ini">${initials(PEOPLE[k].name)}</span><span class="tx"><b>${esc(PEOPLE[k].name)}</b><small>${PEOPLE[k].role} · ${waiting(k).length} waiting</small></span>${svg('chev', 18)}</button>`).join('')}</div>`;
}
function doMove(id, to) {
  const b = S.buyers.find((x) => x.id === id);
  UI.undo = snapshot();
  const from = b.owner;
  b.owner = to;
  b.events.push({ d: TODAY_ISO, by: me(), t: 'move', title: `Moved from ${who(from)} to ${who(to)}`, text: '' });
  save();
  closeSheet();
  render();
  toast(`${esc(b.name.split(' ')[0])} moved to ${esc(who(to))}`, true);
}

function menuSheet() {
  return `<div class="grip"><i></i></div>
    <div class="shead"><div><small>Chifour Sales</small><h2>See the app as</h2></div><button class="round" data-act="close-sheet" aria-label="Close">${svg('close', 18, 2.2)}</button></div>
    <div class="plist">${Object.keys(PEOPLE).map((k) => `<button data-viewas="${k}"><span class="ini">${initials(PEOPLE[k].name)}</span><span class="tx"><b>${esc(PEOPLE[k].name)}</b><small>${PEOPLE[k].role} · ${waiting(k).length} waiting</small></span>${svg('chev', 18)}</button>`).join('')}</div>
    <button class="danger" data-act="reset">${svg('reset', 18)}Reset data to the start</button>`;
}

/* ---------- events ---------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (!t) return;
  const d = t.dataset;
  if (d.act === 'back') { e.preventDefault(); if (history.length > 1) history.back(); else go('#/'); return; }
  if (d.act === 'ceo') { UI.viewAs = 'ceo'; sessionStorage.setItem('viewAs', 'ceo'); go('#/'); return; }
  if (d.act === 'menu') { openSheet(menuSheet()); return; }
  if (d.act === 'close-sheet') { closeSheet(); return; }
  if (d.act === 'reset') { if (confirm('Reset all buyers and calls to the start?')) { S = seed(); save(); UI.viewAs = 'ceo'; sessionStorage.setItem('viewAs', 'ceo'); closeSheet(true); go('#/'); toast('Data reset to the start', false); } return; }
  if (d.act === 'undo') { if (UI.undo) { S = JSON.parse(UI.undo); UI.undo = null; save(); render(); } document.getElementById('toast').classList.remove('on'); return; }
  if (d.act === 'save-log') { saveLog(); return; }
  if (d.viewas) { UI.viewAs = d.viewas; sessionStorage.setItem('viewAs', d.viewas); closeSheet(true); go('#/'); return; }
  if (d.call) { e.preventDefault(); openLog(d.call, 'Call'); return; }
  if (d.wa) { openLog(d.wa, 'WhatsApp'); return; }
  if (d.log) { openLog(d.log, 'Call'); return; }
  if (d.move) { openSheet(moveSheet(d.move)); return; }
  if (d.moveto) { doMove(d.id, d.moveto); return; }
  if (d.out) { LOG.outcome = d.out; if (d.out === 'jan') LOG.when = 'jan'; else if (LOG.when === 'jan') LOG.when = 1; if (d.out === 'inspect' && LOG.when === 1) LOG.when = 3; refreshLog(); return; }
  if (d.when) { LOG.when = d.when === 'jan' ? 'jan' : Number(d.when); if (LOG.when === 'jan') LOG.outcome = 'jan'; else if (LOG.outcome === 'jan') LOG.outcome = 'deciding'; refreshLog(); return; }
  if (d.reason) { LOG.reason = d.reason; refreshLog(); return; }
  if (d.set) { ADD[d.set] = d.set === 'first' ? Number(d.val) : d.val; render(); return; }
  if (t.id === 'f-save') { addBuyer(); return; }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') {
    UI.q = e.target.value;
    const h = location.hash.replace(/^#\/?/, '').split('/');
    const tmp = document.createElement('div');
    tmp.innerHTML = screenBuyers(h[1] || 'all', UI.q);
    document.getElementById('blist').innerHTML = tmp.querySelector('#blist').innerHTML;
  }
  if (e.target.id === 'f-name' || e.target.id === 'f-phone') {
    ADD[e.target.id === 'f-name' ? 'name' : 'phone'] = e.target.value;
    const c = clash();
    const tmp = document.createElement('div');
    tmp.innerHTML = screenAdd();
    document.getElementById('clash').innerHTML = tmp.querySelector('#clash').innerHTML;
    document.getElementById('f-phone').classList.toggle('bad', !!c);
    const fs = document.getElementById('f-save'), nfs = tmp.querySelector('#f-save');
    fs.disabled = nfs.disabled; fs.textContent = nfs.textContent;
  }
});
function addBuyer() {
  if (clash()) return;
  UI.undo = snapshot();
  const owner = isCEO() ? ADD.owner : me();
  const id = 'n' + Date.now();
  S.buyers.push({ id, name: ADD.name.trim(), phone: ADD.phone.trim(), estate: ADD.estate, owner, stage: 'enquired', source: ADD.source, nextCall: off(ADD.first), jan: false, lostReason: null, loggedBy: isCEO() ? 'ceo' : me(), loggedOn: TODAY_ISO,
    events: [{ d: TODAY_ISO, by: isCEO() ? 'ceo' : me(), t: 'enquiry', title: `Enquired via ${ADD.source}`, text: '' }] });
  save();
  const name = ADD.name.trim().split(' ')[0];
  const when = ADD.first === 0 ? 'today' : dday(off(ADD.first));
  Object.assign(ADD, { name: '', phone: '', estate: null, first: 1 });
  go('#/buyer/' + id);
  toast(`${esc(name)} added · first call ${when}`, true);
}

/* ---------- start ---------- */
load();
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
