'use strict';
/* OINZ Lead Desk. Estates and prices from OINZ flyers; every buyer and agent here is made up. */
const KEY = 'oinz-desk-v1';
const DAY = 864e5;
const ESTATES = {
  bay: { name: 'OINZ Bay', area: 'Eyin-Osa, Epe', plots: [[500, 65]] },
  bx:  { name: 'Bethel Extension 02', area: 'Folu-Ise, Ibeju-Lekki', plots: [[500, 18]] },
  bg:  { name: 'Bethel Gardens Ph. 2', area: 'Folu-Ise, Ibeju-Lekki', plots: [[500, 14.5]] },
  pre: { name: 'Prestige Extension', area: 'Okun-Ise, Ibeju-Lekki', plots: [[300, 9.5], [500, 14.5]] },
  hh:  { name: 'Harmony Haven City', area: 'Igbooye, Epe', plots: [[500, 5.5]] },
  re:  { name: 'Royal Empire Gardens', area: 'Isiwo, Ogun', plots: [[500, 4]] },
};
const AGENTS = { tb: 'Tunde Bakare', ne: 'Ngozi Eze', ka: 'Kemi Ajayi', is: 'Ibrahim Sule' };
const STATES = [
  { id: 'new', label: 'Not called', color: '#1E5EEB' },
  { id: 'na', label: 'No answer yet', color: '#86A6EE' },
  { id: 'fu', label: 'Follow up', color: '#D9A83C' },
  { id: 'rdy', label: 'Ready to pay', color: '#0F7A51' },
  { id: 'paid', label: 'Deposit paid', color: '#0A1B4D' },
  { id: 'lost', label: 'Not interested', color: '#C3C8D3' },
];
const SL = Object.fromEntries(STATES.map(s => [s.id, s]));

/* ---------- dates: the inspection is always the most recent Saturday at least 4 days ago ---------- */
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const TODAY = startOfDay(new Date());
const iso = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const T = iso(TODAY);
const addDays = (d, n) => new Date(new Date(d).getTime() + n * DAY);
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((startOfDay(parse(b)) - startOfDay(parse(a))) / DAY);
const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = s => { const d = parse(s); return DN[d.getDay()] + ' ' + d.getDate() + ' ' + MN[d.getMonth()]; };
const rel = s => { const n = daysBetween(T, s); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n === -1 ? 'yesterday' : fmt(s); };
const FULLDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* ---------- seed ---------- */
// [name, estate, sqm, agent, state, extra]
const SEED = [
  ['Bisi Adebayo', 'bx', 500, 'tb', 'new'], ['Chinedu Obi', 'bay', 500, 'tb', 'new'], ['Funmi Lawal', 'pre', 300, 'tb', 'new'],
  ['Segun Ojo', 'hh', 500, 'tb', 'new'], ['Amaka Nwosu', 'bg', 500, 'tb', 'new'], ['Yusuf Danjuma', 're', 500, 'ne', 'new'],
  ['Tola Bankole', 'bx', 500, 'ne', 'new'], ['Efe Omoregie', 'pre', 500, 'ka', 'new'], ['Halima Garba', 'hh', 500, 'is', 'new'],
  ['Dapo Fashola', 'pre', 300, 'tb', 'new'], ['Ifeoma Chukwu', 'bg', 500, 'tb', 'new'],
  ['Kunle Ade', 'bx', 500, 'tb', 'na', { tries: 2 }], ['Ruth Okon', 'pre', 300, 'ne', 'na', { tries: 1 }],
  ['Emeka Udo', 'hh', 500, 'ka', 'na', { tries: 3 }], ['Sade Alabi', 're', 500, 'is', 'na', { tries: 1 }],
  ['Victor Etim', 'bg', 500, 'tb', 'na', { tries: 1 }],
  ['Gbenga Salako', 'bx', 500, 'ka', 'fu', { due: 3, note: 'Wants to bring his wife to see the plot.' }],
  ['Nneka Ibe', 'hh', 500, 'ne', 'fu', { due: 0, note: 'Asked for the payment plan details.' }],
  ['Olumide Ayo', 'pre', 500, 'tb', 'fu', { due: -1, note: 'Call after salary.' }],
  ['Zainab Lawan', 're', 500, 'is', 'fu', { due: 1, note: 'Comparing with another estate in Ogun.' }],
  ['Chidi Okeke', 'bay', 500, 'ka', 'fu', { due: 2, note: 'Wants a copy of the C of O first.' }],
  ['Yemi Oduya', 'bg', 500, 'ne', 'fu', { due: -2, note: 'Asked about the 6-month plan.' }],
  ['Ada Nnaji', 'hh', 500, 'is', 'fu', { due: 0, note: 'Will decide this week.' }],
  ['Musa Abdullahi', 'bx', 500, 'tb', 'rdy', { musa: true }],
  ['Bukola Ige', 'pre', 300, 'ka', 'rdy', { note: 'Paying in full next week.' }],
  ['Femi Ogun', 're', 500, 'ne', 'rdy', { note: 'Waiting for his bank to raise his transfer limit.' }],
  ['Grace Udoh', 'hh', 500, 'is', 'rdy', { note: 'Paying the deposit on Monday.' }],
  ['Tayo Akin', 'bg', 500, 'ka', 'paid', { dep: 3 }], ['Hauwa Sani', 're', 500, 'is', 'paid', { dep: 1 }],
  ['Peter Obasi', 'pre', 500, 'ne', 'lost', { note: 'Budget too high for now.' }],
  ['Lola Dada', 'hh', 500, 'tb', 'lost', { note: 'Bought somewhere else.' }],
];
function seed() {
  let back = (TODAY.getDay() + 1) % 7; if (back < 4) back += 7; // days since Saturday
  const visit = addDays(TODAY, -back), V = iso(visit), at = n => iso(addDays(visit, n));
  let clock = 0; const ev = (d, type, title, text, by) => ({ d, type, title, text: text || '', by: by || '', t: ++clock });
  const visitors = SEED.map((r, i) => {
    const [name, estate, sqm, agent, state, x = {}] = r;
    const price = ESTATES[estate].plots.find(p => p[0] === sqm)[1];
    const first = AGENTS[agent].split(' ')[0];
    const v = { id: i + 1, name, estate, sqm, price, agent, state, phone: '0803 555 0' + String(101 + i * 7).padStart(3, '0'), visit: V, tries: 0, events: [] };
    const E = (...a) => v.events.push(ev(...a));
    E(V, 'visit', 'Inspected ' + ESTATES[estate].name, 'Added on site by ' + first, agent);
    if (state === 'na') { for (let k = 1; k <= x.tries; k++) E(at(k), 'na', 'No answer', 'Try ' + k + ' · ' + first, agent); v.tries = x.tries; }
    if (state === 'fu') { const d = x.due < -1 ? 1 : 2; E(at(d), 'spoke', 'Spoke on the phone', '"' + x.note + '" · ' + first, agent); v.due = iso(addDays(TODAY, x.due)); v.note = x.note; }
    if (state === 'rdy' && x.musa) {
      const pay = addDays(TODAY, 2);
      E(at(1), 'na', 'No answer', 'Try 1 · Tunde', agent); v.tries = 1;
      E(at(2), 'spoke', 'Spoke for 6 minutes', '"Wants the 6-month plan." · Tunde', agent);
      E(at(3), 'msg', 'Payment plan sent on WhatsApp', '6-month plan for 500sqm · Tunde', agent);
      E(at(3), 'rdy', 'Ready to pay', '"Sending the deposit on ' + FULLDAY[pay.getDay()] + '." · Tunde', agent);
      v.due = iso(pay); v.note = 'Sending the deposit on ' + FULLDAY[pay.getDay()] + '.'; v.next = 'Confirm the deposit';
    } else if (state === 'rdy') { E(at(1), 'spoke', 'Spoke on the phone', 'Interested in the ' + sqm + 'sqm plot · ' + first, agent); E(at(3), 'rdy', 'Ready to pay', '"' + x.note + '" · ' + first, agent); v.note = x.note; }
    if (state === 'paid') { E(at(1), 'spoke', 'Spoke on the phone', 'Asked about documents · ' + first, agent); E(at(2), 'rdy', 'Ready to pay', 'Agreed on the 500sqm plot · ' + first, agent); E(at(3), 'paid', 'Deposit paid', '₦' + x.dep + 'M received · ' + first, agent); v.dep = x.dep; }
    if (state === 'lost') { E(at(2), 'lost', 'Not interested', '"' + x.note + '" · ' + first, agent); v.note = x.note; }
    return v;
  });
  return { visitors, role: 'ceo', me: 'tb', tip: true, made: T };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
if (!S || !S.visitors) S = seed();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
save();

/* ---------- helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const naira = m => '₦' + (m >= 1 ? (Math.round(m * 10) / 10).toLocaleString('en-NG') + 'M' : Math.round(m * 1000) + 'K');
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const ini = n => n.trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const avc = n => 'c' + (n.length % 5);
const first = k => AGENTS[k].split(' ')[0];
const isWaiting = v => v.state === 'new' || v.state === 'na';
const isOverdue = v => (v.state === 'fu' || v.state === 'rdy') && v.due && v.due < T;
const byId = id => S.visitors.find(v => v.id === +id);
const est = v => ESTATES[v.estate];
const callsMade = v => v.events.filter(e => ['na', 'spoke', 'msg', 'rdy', 'lost'].includes(e.type)).length;
const sinceVisit = v => { const n = daysBetween(v.visit, T); return n <= 0 ? 'visited today' : n === 1 ? '1 day since visit' : n + ' days since visit'; };
const needsCall = v => v.loggedOn !== T && (isWaiting(v) || ((v.state === 'fu' || v.state === 'rdy') && v.due && v.due <= T));
const I = {
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  chat: '<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5z"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M6 9l6 6 6-6"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', swap: '<path d="M7 4 3 8l4 4M3 8h13M17 20l4-4-4-4M21 16H8"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
};
const ic = (n, s = 20) => `<svg class="ic" style="width:${s}px;height:${s}px" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const av = (n, size) => `<span class="av ${avc(n)}"${size ? ` style="width:${size}px;height:${size}px;font-size:${size / 2.9}px"` : ''} aria-hidden="true">${esc(ini(n))}</span>`;
let toastT;
function toast(msg) { const t = document.getElementById('toast'); t.innerHTML = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

/* ---------- router ---------- */
const go = h => { if (location.hash === h) render(); else location.hash = h; };
let navs = 0;
window.addEventListener('hashchange', () => { navs++; render(); });
const route = () => { const h = location.hash.replace(/^#\/?/, ''); const [p, a] = h.split('/'); return { p: p || (S.role === 'ceo' ? 'ceo' : 'today'), a }; };

function tabs(cur) {
  const T1 = S.role === 'ceo'
    ? [['ceo', 'home', 'Overview'], ['visitors', 'users', 'Visitors'], ['team', 'list', 'Team'], ['add', 'plus', 'Add visitor']]
    : [['today', 'list', 'Today'], ['visitors', 'users', 'My visitors'], ['add', 'plus', 'Add visitor']];
  return `<nav class="tabs" aria-label="Main">${T1.map(t => `<a href="#/${t[0]}" ${t[0] === cur ? 'aria-current="page"' : ''} ${t[0] === 'add' ? 'data-act="add"' : ''}>${ic(t[1], 23)}${t[2]}</a>`).join('')}</nav>`;
}
const roleBtn = light => `<button class="pill role ${light ? 'light' : ''}" data-act="menu" aria-label="Switch view">${S.role === 'ceo' ? 'CEO view' : esc(first(S.me)) + ' · Agent'} ${ic('down', 14)}</button>`;

let lastBig = null;
function render() {
  const r = route();
  if (r.p === 'add') { history.replaceState(null, '', '#/' + (S.role === 'ceo' ? 'ceo' : 'today')); openAdd(); return render(); }
  if (S.role !== 'ceo' && (r.p === 'ceo' || r.p === 'team')) { S.role = 'ceo'; save(); }
  if (S.role === 'ceo' && r.p === 'today') { S.role = 'agent'; save(); }
  const views = { ceo: vCEO, today: vToday, visitors: vVisitors, team: vTeam, v: vBuyer };
  const html = (views[r.p] || vCEO)(r.a);
  document.getElementById('app').innerHTML = html;
  document.title = 'OINZ Lead Desk';
  const big = document.getElementById('big');
  if (big) { const to = +big.dataset.v; tween(big, lastBig == null ? to : lastBig, to); lastBig = to; }
}
function tween(el, from, to) {
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = naira(to); return; }
  const t0 = performance.now(), dur = 900;
  const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = naira(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ---------- CEO home ---------- */
function vCEO() {
  const V = S.visitors, W = V.filter(isWaiting), wSum = sum(W, v => v.price);
  const R = V.filter(v => v.state === 'rdy'), P = V.filter(v => v.state === 'paid');
  const insp = V.filter(v => v.visit === V[0].visit).length;
  const ag = Object.keys(AGENTS).map(k => ({ k, w: W.filter(v => v.agent === k).length, od: V.filter(v => v.agent === k && isOverdue(v)).length })).sort((a, b) => b.w - a.w || b.od - a.od);
  const lead = ag[0], cnt = s => V.filter(v => v.state === s).length;
  const oldest = W.length ? Math.max(...W.map(v => daysBetween(v.visit, T))) : 0;
  const alert = lead.w
    ? `<div class="row g12" style="align-items:flex-start"><span class="alert-ic">${ic('clock', 20)}</span><div><h2 style="font-size:17px;line-height:1.35">${esc(first(lead.k))} has ${lead.w} of the ${W.length} waiting.</h2><p class="mut" style="font-size:14px;margin-top:3px">Some have waited ${oldest} days for a first call.</p></div></div>
       <div class="row g10" style="margin-top:14px"><button class="btn pri" style="flex:1" data-act="viewas" data-k="${lead.k}">Open ${esc(first(lead.k))}'s list</button><button class="btn sec" data-act="move" data-k="${lead.k}">Reassign</button></div>`
    : `<div class="row g12"><span class="alert-ic" style="background:#E3F4EC;color:var(--green)">${ic('check', 20)}</span><h2 style="font-size:17px">Every visitor has heard from the team.</h2></div>`;
  return `<div class="view">
  <header class="hero">
    <div class="row btw"><div class="row g10"><span class="mark" aria-hidden="true">O</span><h1 class="brand">OINZ <span>Lead Desk</span></h1></div>${roleBtn()}</div>
    <div style="text-align:center;margin-top:30px">
      <span class="pill chip">${fmt(V[0].visit)} inspection · ${insp} came</span>
      <div class="big" id="big" data-v="${wSum}">${naira(wSum)}</div>
      <p class="cap">in plots asked about by <b>${W.length} visitor${W.length === 1 ? '' : 's'}</b><br>nobody has reached yet</p>
    </div>
    <div class="split">
      <div><div class="k">Ready to pay</div><div class="v">${R.length} · ${naira(sum(R, v => v.price))}</div></div>
      <div><div class="k">Deposits received</div><div class="v" style="color:var(--gold2)">${naira(sum(P, v => v.dep || 0))}</div></div>
    </div>
  </header>
  <div class="sheetwrap">
    ${S.tip ? `<div class="tip">${ic('bulb', 18)}<div><b>Start here.</b> Open ${esc(first(lead.k))}'s list, log one call, then come back. This number moves.</div><button class="ibtn" data-act="tipx" aria-label="Hide tip" style="margin:-10px -10px -10px auto;color:var(--mut)">${ic('x', 18)}</button></div>` : ''}
    <section class="card alert">${alert}</section>
    <div class="row btw sec-h"><h2>Where all ${V.length} visitors are</h2><a class="link" href="#/visitors">See all</a></div>
    <section class="card"><div class="bar" role="img" aria-label="Visitors by stage">${STATES.map(s => `<i style="flex:${cnt(s.id)};background:${s.color}"></i>`).join('')}</div>
      <div class="legend">${STATES.map(s => `<button data-act="filter" data-s="${s.id}"><i class="dot" style="background:${s.color}"></i><span>${s.label}</span><b>${cnt(s.id)}</b></button>`).join('')}</div>
    </section>
    <div class="row btw sec-h"><h2>Team</h2><span class="mut" style="font-size:12.5px;font-weight:600">Waiting · Overdue</span></div>
    <section class="card" style="padding:2px 16px">${ag.map(a => `<button class="list-row" data-act="viewas" data-k="${a.k}">${av(AGENTS[a.k])}<span class="who"><b>${esc(AGENTS[a.k])}</b></span><b style="font-size:15.5px;width:34px;text-align:right">${a.w}</b><b style="width:40px;text-align:right" class="${a.od ? 'overdue' : 'mut'}">${a.od}</b></button>`).join('')}</section>
    <p class="mut" style="font-size:12.5px;text-align:center;margin:22px 10px 0;line-height:1.5">Plot prices are from OINZ flyers. Buyers and agents shown are sample data.</p>
  </div></div>${tabs('ceo')}`;
}

/* ---------- agent: today ---------- */
function vToday() {
  const mine = S.visitors.filter(v => v.agent === S.me);
  const od = mine.filter(v => needsCall(v) && isOverdue(v));
  const due = mine.filter(v => needsCall(v) && !isOverdue(v) && !isWaiting(v));
  const nw = mine.filter(v => needsCall(v) && v.state === 'new').sort((a, b) => a.visit < b.visit ? -1 : 1);
  const na = mine.filter(v => needsCall(v) && v.state === 'na');
  const done = mine.filter(v => v.loggedOn === T);
  const left = od.length + due.length + nw.length + na.length, total = left + done.length;
  const row = (v, sub) => `<div class="list-row"><button class="row g12" style="flex:1;min-width:0" data-act="open" data-id="${v.id}">${av(v.name)}<span class="who"><b>${esc(v.name)}</b><small>${sub}</small></span></button>
    <button class="ibtn call" data-act="call" data-id="${v.id}" aria-label="Call ${esc(v.name)}">${ic('phone', 19)}</button><button class="ibtn wa" data-act="wa" data-id="${v.id}" aria-label="WhatsApp ${esc(v.name)}">${ic('chat', 19)}</button></div>`;
  const sec = (t, list, color, sub) => list.length ? `<div class="row btw sec-h"><div class="row g8"><i class="dot" style="background:${color}"></i><h2>${t}</h2></div><b class="mut">${list.length}</b></div><div class="card" style="padding:2px 14px">${list.map(v => row(v, sub(v))).join('')}</div>` : '';
  const h = new Date().getHours(), greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  return `<div class="view">
  <header class="top">
    <div class="row btw"><div class="row g10"><span class="mark" aria-hidden="true">O</span><b style="font-size:15.5px">Today</b></div>${roleBtn(true)}</div>
    <h1>${greet}, ${esc(first(S.me))}</h1>
    <p class="mut" style="font-size:15px;margin-top:4px">${left ? `${left} ${left === 1 ? 'person' : 'people'} to call. Oldest first.` : 'All done for today.'}</p>
    <div class="row g10" style="margin-top:16px"><div class="prog"><i style="width:${total ? done.length / total * 100 : 100}%"></i></div><b style="font-size:13.5px">${done.length} of ${total} done</b></div>
  </header>
  <div style="padding:0 16px">
    ${sec('Overdue', od, 'var(--red)', v => `${esc(est(v).name)} · <span class="overdue">was due ${fmt(v.due)}</span>`)}
    ${sec('Due today', due, 'var(--gold)', v => `${esc(est(v).name)} · ${esc(v.next || 'Follow up')}`)}
    ${sec('Not called yet', nw, SL.new.color, v => `${esc(est(v).name)} · ${sinceVisit(v)}`)}
    ${sec('No answer, try again', na, SL.na.color, v => `${esc(est(v).name)} · tried ${v.tries}×`)}
    ${done.length ? `<div class="row btw sec-h"><div class="row g8"><i class="dot" style="background:var(--green)"></i><h2>Done today</h2></div><b class="mut">${done.length}</b></div><div class="card" style="padding:2px 14px">${done.map(v => `<button class="list-row" data-act="open" data-id="${v.id}">${av(v.name)}<span class="who"><b>${esc(v.name)}</b><small>${esc(SL[v.state].label)}</small></span><span class="tag st-${v.state}">${ic('check', 14)}</span></button>`).join('')}</div>` : ''}
    ${!total ? `<div class="empty">Nobody is waiting on you. Add new visitors from the next inspection with the + button.</div>` : ''}
  </div></div>${tabs('today')}`;
}

/* ---------- visitors list ---------- */
let filt = 'all', q = '';
function vVisitors() {
  let L = S.role === 'ceo' ? S.visitors : S.visitors.filter(v => v.agent === S.me);
  const counts = Object.fromEntries(STATES.map(s => [s.id, L.filter(v => v.state === s.id).length]));
  const all = L.length;
  if (filt !== 'all') L = L.filter(v => v.state === filt);
  if (q) L = L.filter(v => (v.name + ' ' + est(v).name + ' ' + AGENTS[v.agent]).toLowerCase().includes(q.toLowerCase()));
  L = L.slice().sort((a, b) => (isOverdue(b) - isOverdue(a)) || STATES.findIndex(s => s.id === a.state) - STATES.findIndex(s => s.id === b.state) || b.price - a.price);
  const sub = v => {
    const bits = [esc(est(v).name)];
    if (S.role === 'ceo') bits.push(esc(first(v.agent)));
    if (isOverdue(v)) bits.push(`<span class="overdue">overdue</span>`);
    else if (v.state === 'fu' && v.due) bits.push('call ' + rel(v.due));
    else if (v.state === 'na') bits.push('tried ' + v.tries + '×');
    return bits.join(' · ');
  };
  return `<div class="view">
  <header class="top" style="padding-bottom:14px"><div class="row btw"><div class="row g10"><span class="mark" aria-hidden="true">O</span><h1 class="brand">${S.role === 'ceo' ? 'All visitors' : 'My visitors'}</h1></div>${roleBtn(true)}</div></header>
  <label class="search">${ic('search', 18)}<input type="search" id="q" placeholder="Search name or estate" value="${esc(q)}" aria-label="Search visitors"></label>
  <div class="chips" role="group" aria-label="Filter by stage"><button class="chip-b" data-act="filter" data-s="all" aria-pressed="${filt === 'all'}">All ${all}</button>${STATES.map(s => `<button class="chip-b" data-act="filter" data-s="${s.id}" aria-pressed="${filt === s.id}">${s.label} ${counts[s.id]}</button>`).join('')}</div>
  <div style="padding:8px 16px 0">${L.length ? `<div class="card" style="padding:2px 14px">${L.map(v => `<button class="list-row" data-act="open" data-id="${v.id}">${av(v.name)}<span class="who"><b>${esc(v.name)}</b><small>${sub(v)}</small></span><span style="text-align:right"><b style="font-size:14px;display:block">${naira(v.price)}</b><span class="tag st-${v.state}">${SL[v.state].label}</span></span></button>`).join('')}</div>` : `<div class="empty">No visitors match.</div>`}</div>
  </div>${tabs('visitors')}`;
}

/* ---------- team ---------- */
function vTeam() {
  const V = S.visitors;
  return `<div class="view">
  <header class="top" style="padding-bottom:14px"><div class="row btw"><div class="row g10"><span class="mark" aria-hidden="true">O</span><h1 class="brand">Team</h1></div>${roleBtn(true)}</div></header>
  <div style="padding:6px 16px 0">${Object.keys(AGENTS).map(k => {
    const M = V.filter(v => v.agent === k), w = M.filter(isWaiting), od = M.filter(isOverdue), rd = M.filter(v => v.state === 'rdy'), pd = M.filter(v => v.state === 'paid');
    return `<section class="card" style="margin-top:12px"><div class="row g12">${av(AGENTS[k])}<div class="who"><b>${esc(AGENTS[k])}</b><small>${M.length} visitors</small></div></div>
      <dl class="tstats">${[['Waiting', w.length], ['Overdue', od.length], ['Ready', rd.length], ['Deposits', naira(sum(pd, v => v.dep || 0))]].map((s, i) => `<div><dt>${s[0]}</dt><dd class="${i === 1 && s[1] ? 'overdue' : ''}">${s[1]}</dd></div>`).join('')}</dl>
      <div class="row g10" style="margin-top:12px"><button class="btn sec" style="flex:1" data-act="viewas" data-k="${k}">Open list</button><button class="btn sec" style="flex:1" data-act="move" data-k="${k}" ${w.length ? '' : 'disabled'}>${ic('swap', 18)} Reassign</button></div></section>`;
  }).join('')}</div></div>${tabs('team')}`;
}

/* ---------- buyer story ---------- */
function vBuyer(id) {
  const v = byId(id); if (!v) return vVisitors();
  const E = v.events.slice().sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.t - a.t);
  const col = { visit: SL.new.color, na: SL.na.color, spoke: 'var(--gold)', msg: 'var(--green)', rdy: 'var(--green)', paid: 'var(--navy)', lost: '#9AA2B3', move: '#9AA2B3' };
  const upcoming = (v.state === 'fu' || v.state === 'rdy') && v.due ? { d: v.due, title: v.next || (v.state === 'rdy' ? 'Confirm payment' : 'Call back'), text: 'Reminder for ' + first(v.agent) } : null;
  const items = (upcoming ? [Object.assign({ up: true }, upcoming)] : []).concat(E);
  const od = isOverdue(v);
  return `<div class="view">
  <header class="top" style="padding-top:calc(10px + env(safe-area-inset-top,0px))">
    <div class="row btw"><button class="ibtn" data-act="back" aria-label="Back">${ic('back', 22)}</button><button class="pill role light" data-act="move1" data-id="${v.id}">${ic('swap', 15)} ${esc(first(v.agent))}</button></div>
    <div class="row g12" style="margin-top:10px">${av(v.name, 58)}<div style="min-width:0"><h1 style="font-size:23px;font-weight:800;letter-spacing:-.4px">${esc(v.name)}</h1><span class="tag st-${v.state}" style="display:inline-block;margin-top:6px;font-size:12.5px;padding:4px 9px">${SL[v.state].label}${v.state === 'na' ? ' · ' + v.tries + ' tries' : ''}</span></div></div>
    <div class="row g10" style="margin-top:18px"><button class="btn pri" style="flex:1" data-act="log" data-id="${v.id}">Log call</button><button class="ibtn call" style="width:50px;height:50px" data-act="call" data-id="${v.id}" aria-label="Call">${ic('phone')}</button><button class="ibtn wa" style="width:50px;height:50px" data-act="wa" data-id="${v.id}" aria-label="WhatsApp">${ic('chat')}</button></div>
  </header>
  <div style="padding:14px 16px 0">
    <section class="card est"><span class="pin">${ic('pin', 22)}</span><div style="flex:1;min-width:0"><b style="font-size:15px">${esc(est(v).name)}</b><div class="mut" style="font-size:13px;margin-top:2px">${esc(est(v).area)} · ${v.sqm}sqm</div></div><b style="font-size:17px">${naira(v.price)}</b></section>
    <div class="stats">${[['Agent', AGENTS[v.agent].replace(/ (\w)\w+$/, ' $1.')], ['Since visit', (n => n <= 0 ? 'Today' : n === 1 ? '1 day' : n + ' days')(daysBetween(v.visit, T))], ['Follow-ups', callsMade(v)]].map(s => `<div class="card"><div class="k">${s[0]}</div><div class="v">${esc(s[1])}</div></div>`).join('')}</div>
    ${v.state === 'paid' ? `<section class="card" style="margin-top:10px;background:var(--navy);color:#fff;border:0"><p style="font-size:20px;font-weight:800">${naira(v.dep)} received <span style="font-weight:600;font-size:15px;color:var(--gold2)">of ${naira(v.price)}</span></p></section>` : ''}
    ${od ? `<p class="warn" style="margin-top:10px">This follow-up was due ${fmt(v.due)}. ${esc(first(v.agent))} has not logged it yet.</p>` : ''}
    <h2 class="sec-h">Story so far</h2>
    <section class="card tl">${items.map((e, i) => `<div class="tl-i"><div class="tl-r"><i style="${e.up ? 'border:2px dashed #A9B0BF' : 'background:' + (col[e.type] || '#9AA2B3')}"></i>${i < items.length - 1 ? '<u></u>' : ''}</div><div style="flex:1;min-width:0"><div class="row btw g8" style="align-items:flex-start"><b style="${e.up ? 'color:var(--mut)' : ''}">${esc(e.title)}</b><span class="tl-d">${e.up ? (od ? 'was due ' : '') + fmt(e.d) : fmt(e.d)}</span></div>${e.text ? `<p>${esc(e.text)}</p>` : ''}</div></div>`).join('')}</section>
  </div></div>${tabs('visitors')}`;
}

/* ---------- sheets ---------- */
function sheet(html, onMount) {
  const root = document.getElementById('sheet-root');
  document.getElementById('toast').classList.remove('on');
  sheetOpener = document.activeElement;
  root.innerHTML = `<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t" tabindex="-1"><div class="grab"></div>${html}</div>`;
  const sh = root.querySelector('.sheet'); const t = sh.querySelector('h3'); if (t) t.id = 'sh-t';
  if (onMount) onMount(sh);
  const f = sh.querySelector('input,textarea'); (f || sh).focus({ preventScroll: true });
  return sh;
}
let sheetOpener = null;
function closeSheet() { const root = document.getElementById('sheet-root'), sh = root.querySelector('.sheet'); if (!sh) return; sh.classList.add('out'); root.querySelector('.scrim').style.opacity = 0; setTimeout(() => root.innerHTML = '', 220); if (sheetOpener && document.contains(sheetOpener)) sheetOpener.focus({ preventScroll: true }); }
document.addEventListener('keydown', e => {
  const sh = document.querySelector('#sheet-root .sheet'); if (!sh) return;
  if (e.key === 'Escape') return closeSheet();
  if (e.key === 'Tab') { const F = [...sh.querySelectorAll('button:not([disabled]),input,textarea')]; if (!F.length) return; const a = F[0], z = F[F.length - 1];
    if (e.shiftKey && (document.activeElement === a || document.activeElement === sh)) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});

function openLog(v, via) {
  const opts = [['rdy', 'Ready to pay'], ['fu', 'Follow up later'], ['na', via === 'wa' ? 'No reply' : 'No answer'], ['lost', 'Not interested']];
  if (v.state === 'rdy') opts.push(['paid', 'Deposit paid']);
  const dates = [[1, 'Tomorrow'], [3, null], [7, 'Next week']].map(d => [iso(addDays(TODAY, d[0])), d[1] || fmt(iso(addDays(TODAY, d[0])))]);
  const st = { out: null, due: dates[0][0], reason: null };
  const sh = sheet(`
    <h3>${via === 'wa' ? 'How did the WhatsApp chat with ' : 'How did the call with '}${esc(v.name.split(' ')[0])} go?</h3>
    ${v.note ? `<p class="mut" style="font-size:13.5px;margin-top:5px">Last note: "${esc(v.note.replace(/\.$/, ''))}"</p>` : `<p class="mut" style="font-size:13.5px;margin-top:5px">${esc(est(v).name)} · ${v.sqm}sqm · ${naira(v.price)}</p>`}
    <div class="opts" role="group" aria-label="Outcome">${opts.map(o => `<button class="opt o-${o[0]}" data-o="${o[0]}" aria-pressed="false">${o[1]}</button>`).join('')}</div>
    <div id="extra"></div>
    <label class="lbl" for="note">Short note <span class="mut" id="req" style="font-weight:600"></span></label>
    <textarea class="field" id="note" placeholder="What did they say?"></textarea>
    <button class="btn pri" id="save" style="width:100%;margin-top:14px" disabled>Choose an outcome</button>`, sh => {
    const extra = sh.querySelector('#extra'), note = sh.querySelector('#note'), btn = sh.querySelector('#save'), req = sh.querySelector('#req');
    const needNote = () => st.out && st.out !== 'na' && st.out !== 'paid' && !(st.out === 'lost' && st.reason);
    const check = () => {
      const ok = st.out && (!needNote() || note.value.trim().length >= 3) && (st.out !== 'paid' || +((sh.querySelector('#amt') || {}).value) > 0);
      btn.disabled = !ok;
      btn.textContent = !st.out ? 'Choose an outcome' : !ok ? (st.out === 'paid' ? 'Enter the amount' : 'Add a short note') : (S.role === 'agent' && route().p === 'today' ? 'Save and go to next' : 'Save');
      req.textContent = needNote() ? '(needed)' : '(optional)';
    };
    const chips = (list, key) => `<div class="row g8" style="flex-wrap:wrap">${list.map(d => `<button class="chip-b" data-${key}="${esc(d[0])}" aria-pressed="${st[key === 'd' ? 'due' : 'reason'] === d[0]}">${esc(d[1])}</button>`).join('')}</div>`;
    const drawExtra = () => {
      if (st.out === 'fu') extra.innerHTML = `<span class="lbl">When should ${esc(first(v.agent))} call back?</span>${chips(dates, 'd')}<label class="lbl" for="pick" style="font-weight:600;color:var(--mut);margin:12px 0 6px">Or pick another date</label><input type="date" class="field" id="pick" min="${T}">`;
      else if (st.out === 'rdy') extra.innerHTML = `<span class="lbl">When will they pay? <span class="mut" style="font-weight:600">(optional)</span></span>${chips(dates, 'd')}`;
      else if (st.out === 'lost') extra.innerHTML = `<span class="lbl">Why?</span>${chips([['Budget too high', 'Budget too high'], ['Bought elsewhere', 'Bought elsewhere'], ['Not this year', 'Not this year'], ['Wrong number', 'Wrong number']], 'r')}`;
      else if (st.out === 'paid') extra.innerHTML = `<label class="lbl" for="amt">Deposit received (₦ millions)</label><input class="field" id="amt" type="number" inputmode="decimal" min="0.1" step="0.1" placeholder="e.g. 3">`;
      else extra.innerHTML = st.out === 'na' ? `<p class="mut" style="font-size:13.5px;margin-top:14px">They stay on the list as waiting. This will be try ${v.tries + 1}.</p>` : '';
    };
    sh.addEventListener('click', e => {
      const o = e.target.closest('[data-o]'), d = e.target.closest('[data-d]'), r = e.target.closest('[data-r]');
      if (o) { st.out = o.dataset.o; st.due = st.out === 'fu' ? dates[0][0] : null; st.reason = null; sh.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', b === o)); drawExtra(); }
      if (d) { st.due = d.dataset.d; sh.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', b === d)); }
      if (r) { st.reason = r.dataset.r; sh.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b === r)); }
      if (e.target.id === 'save') saveLog(v, st, note.value.trim(), (sh.querySelector('#amt') || {}).value, via);
      check();
    });
    sh.addEventListener('input', e => { if (e.target.id === 'pick' && e.target.value) { st.due = e.target.value; sh.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', false)); } check(); });
    check();
  });
}
function saveLog(v, st, note, amt, via) {
  const before = sum(S.visitors.filter(isWaiting), x => x.price);
  const by = first(v.agent), who = ' · ' + by, q = n => n ? '"' + n.replace(/\.$/, '') + '."' : '';
  const ev = (type, title, text) => v.events.push({ d: T, type, title, text, by: v.agent, t: Date.now() });
  const how = via === 'wa' ? 'Chatted on WhatsApp' : 'Spoke on the phone';
  if (st.out === 'na') {
    v.tries = (v.tries || 0) + 1; ev('na', via === 'wa' ? 'No reply on WhatsApp' : 'No answer', 'Try ' + v.tries + who + (note ? ' · ' + note : ''));
    if (v.state === 'new') v.state = 'na'; else if (!isWaiting(v)) v.due = iso(addDays(TODAY, 1));
  } else if (st.out === 'fu') { v.state = 'fu'; v.due = st.due; v.next = null; v.note = note; ev('spoke', how, q(note) + ' Call back ' + fmt(st.due) + who); }
  else if (st.out === 'rdy') { v.state = 'rdy'; v.due = st.due; v.next = 'Confirm payment'; v.note = note; ev('rdy', 'Ready to pay', q(note) + (st.due ? ' Paying by ' + fmt(st.due) : '') + who); }
  else if (st.out === 'lost') { v.state = 'lost'; v.due = null; v.note = st.reason || note; ev('lost', 'Not interested', [st.reason, note].filter(Boolean).join(' · ') + who); }
  else if (st.out === 'paid') { v.state = 'paid'; v.dep = +amt; v.due = null; ev('paid', 'Deposit paid', naira(+amt) + ' received' + (note ? ' · ' + note : '') + who); }
  v.loggedOn = T; save(); closeSheet();
  const after = sum(S.visitors.filter(isWaiting), x => x.price);
  toast(after !== before ? `Saved. Not reached yet: <b>${naira(after)}</b> (was ${naira(before)})` : `Saved to ${esc(v.name.split(' ')[0])}'s story.`);
  render();
}

function openAdd() {
  const st = { estate: null, sqm: null, agent: S.role === 'ceo' ? 'tb' : S.me };
  sheet(`<h3>Add a visitor</h3><p class="mut" style="font-size:13.5px;margin-top:5px">Takes 10 seconds on site. Works with no network.</p>
    <label class="lbl" for="an">Name</label><input class="field" id="an" autocomplete="off" placeholder="Full name">
    <label class="lbl" for="ap">Phone</label><input class="field" id="ap" type="tel" inputmode="tel" placeholder="0803 000 0000">
    <div id="dup"></div>
    <span class="lbl">Which estate?</span><div class="row g8" style="flex-wrap:wrap">${Object.keys(ESTATES).map(k => `<button class="chip-b" data-e="${k}" aria-pressed="false">${esc(ESTATES[k].name)}</button>`).join('')}</div>
    <div id="plot"></div>
    ${S.role === 'ceo' ? `<span class="lbl">Agent</span><div class="row g8" style="flex-wrap:wrap">${Object.keys(AGENTS).map(k => `<button class="chip-b" data-g="${k}" aria-pressed="${k === st.agent}">${esc(first(k))}</button>`).join('')}</div>` : ''}
    <button class="btn pri" id="addsave" style="width:100%;margin-top:18px" disabled>Add visitor</button>`, sh => {
    const name = sh.querySelector('#an'), phone = sh.querySelector('#ap'), btn = sh.querySelector('#addsave'), dup = sh.querySelector('#dup'), plot = sh.querySelector('#plot');
    let clash = null;
    const digits = s => s.replace(/\D/g, '').replace(/^234/, '0');
    const check = () => {
      const p = digits(phone.value); clash = p.length >= 10 ? S.visitors.find(v => digits(v.phone) === p) : null;
      dup.innerHTML = clash ? `<div class="warn">This number is already here: <b>${esc(clash.name)}</b>, ${esc(first(clash.agent))}'s visitor. <button class="link" data-act="open" data-id="${clash.id}" style="color:#8E1F1F;text-decoration:underline;padding:0">Open their story</button></div>` : '';
      btn.disabled = !(name.value.trim().length > 1 && p.length >= 10 && !clash && st.estate && st.sqm);
    };
    sh.addEventListener('input', check);
    sh.addEventListener('click', e => {
      const eb = e.target.closest('[data-e]'), pb = e.target.closest('[data-p]'), gb = e.target.closest('[data-g]');
      if (eb) { st.estate = eb.dataset.e; const P = ESTATES[st.estate].plots; st.sqm = P.length === 1 ? P[0][0] : null; sh.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', b === eb));
        plot.innerHTML = P.length > 1 ? `<span class="lbl">Plot size</span><div class="row g8">${P.map(p => `<button class="chip-b" data-p="${p[0]}" aria-pressed="false">${p[0]}sqm · ${naira(p[1])}</button>`).join('')}</div>` : `<p class="mut" style="font-size:13.5px;margin-top:8px">${P[0][0]}sqm · ${naira(P[0][1])}</p>`; }
      if (pb) { st.sqm = +pb.dataset.p; sh.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b === pb)); }
      if (gb) { st.agent = gb.dataset.g; sh.querySelectorAll('[data-g]').forEach(b => b.setAttribute('aria-pressed', b === gb)); }
      if (e.target.id === 'addsave') {
        const v = { id: Math.max(...S.visitors.map(x => x.id)) + 1, name: name.value.trim(), phone: phone.value.trim(), estate: st.estate, sqm: st.sqm, price: ESTATES[st.estate].plots.find(p => p[0] === st.sqm)[1], agent: st.agent, state: 'new', visit: T, tries: 0,
          events: [{ d: T, type: 'visit', title: 'Inspected ' + ESTATES[st.estate].name, text: 'Added on site by ' + (S.role === 'ceo' ? 'the CEO' : first(S.me)), t: Date.now() }] };
        S.visitors.push(v); save(); closeSheet(); toast(`${esc(v.name)} added to ${esc(first(v.agent))}'s calls.`); render();
      }
      check();
    });
  });
}

function openMove(k, single) {
  const L = single ? [single] : S.visitors.filter(v => v.agent === k && isWaiting(v));
  let to = null;
  sheet(`<h3>${single ? 'Move ' + esc(single.name) : 'Move ' + esc(first(k)) + "'s waiting visitors"}</h3>
    <p class="mut" style="font-size:13.5px;margin-top:5px">${single ? 'Now with ' + esc(AGENTS[single.agent]) + '.' : L.length + ' visitor' + (L.length === 1 ? '' : 's') + ' · ' + naira(sum(L, v => v.price)) + ' in plots.'} Their story moves with them.</p>
    <span class="lbl">Give to</span><div class="row g8" style="flex-wrap:wrap">${Object.keys(AGENTS).filter(a => a !== (single ? single.agent : k)).map(a => `<button class="chip-b" data-to="${a}" aria-pressed="false">${esc(AGENTS[a])} · ${S.visitors.filter(v => v.agent === a && isWaiting(v)).length} waiting</button>`).join('')}</div>
    <button class="btn pri" id="mv" style="width:100%;margin-top:18px" disabled>Move</button>`, sh => {
    sh.addEventListener('click', e => {
      const b = e.target.closest('[data-to]');
      if (b) { to = b.dataset.to; sh.querySelectorAll('[data-to]').forEach(x => x.setAttribute('aria-pressed', x === b)); const m = sh.querySelector('#mv'); m.disabled = false; m.textContent = 'Move to ' + first(to); }
      if (e.target.id === 'mv' && to) {
        L.forEach(v => { v.events.push({ d: T, type: 'move', title: 'Moved to ' + first(to), text: 'From ' + first(v.agent), t: Date.now() }); v.agent = to; });
        save(); closeSheet(); toast(`${L.length === 1 ? esc(L[0].name) + ' is' : L.length + ' visitors are'} now on ${esc(first(to))}'s list.`); render();
      }
    });
  });
}

function openMenu() {
  sheet(`<h3>View as</h3><p class="mut" style="font-size:13.5px;margin-top:5px">The CEO sees everything. Each agent sees only their own list.</p>
    <div style="margin-top:8px"><button class="menu-i" data-k="ceo" aria-pressed="${S.role === 'ceo'}"><span class="mark" aria-hidden="true">O</span>CEO</button>
    ${Object.keys(AGENTS).map(k => `<button class="menu-i" data-k="${k}" aria-pressed="${S.role === 'agent' && S.me === k}">${av(AGENTS[k])}${esc(AGENTS[k])} · Agent</button>`).join('')}</div>
    <button class="btn sec" id="reset" style="width:100%;margin-top:18px">Reset to the start</button>`, sh => {
    sh.addEventListener('click', e => {
      const b = e.target.closest('[data-k]');
      if (b) { viewAs(b.dataset.k); closeSheet(); }
      if (e.target.id === 'reset') { if (confirm('Start again from the beginning? Calls you logged will be cleared.')) { S = seed(); save(); lastBig = null; filt = 'all'; q = ''; closeSheet(); go('#/ceo'); toast('Back to the start.'); } }
    });
  });
}
function viewAs(k) { if (k === 'ceo') { S.role = 'ceo'; save(); go('#/ceo'); } else { S.role = 'agent'; S.me = k; save(); go('#/today'); } }

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.id && byId(b.dataset.id);
  if (a === 'close') return closeSheet();
  if (a === 'menu') return openMenu();
  if (a === 'add') { e.preventDefault(); return openAdd(); }
  if (a === 'open') { closeSheet(); return go('#/v/' + b.dataset.id); }
  if (a === 'back') return navs > 1 ? history.back() : go(S.role === 'ceo' ? '#/visitors' : '#/today');
  if (a === 'viewas') return viewAs(b.dataset.k);
  if (a === 'move') return openMove(b.dataset.k);
  if (a === 'move1') return openMove(null, byId(b.dataset.id));
  if (a === 'log') return openLog(v, 'call');
  if (a === 'call') { toast('Calling ' + esc(v.name.split(' ')[0]) + '…'); return setTimeout(() => openLog(v, 'call'), 900); }
  if (a === 'wa') { toast('Opening WhatsApp chat with ' + esc(v.name.split(' ')[0]) + '…'); return setTimeout(() => openLog(v, 'wa'), 900); }
  if (a === 'tipx') { S.tip = false; save(); return render(); }
  if (a === 'filter') { filt = b.dataset.s; if (route().p !== 'visitors') return go('#/visitors'); return render(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { q = e.target.value; const pos = e.target.selectionStart; const app = document.getElementById('app'); app.classList.add('quiet'); render(); setTimeout(() => app.classList.remove('quiet'), 50); const n = document.getElementById('q'); n.focus(); n.setSelectionRange(pos, pos); }
});
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
