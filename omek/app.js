'use strict';
/* Omek Payments. Estates, prices and plan shapes come from omekproperties.com (read 3 Dec 2026).
   Every buyer, staff name, date, payment and reminder here is made up. */
const KEY = 'omek-payments-v1';
const DAY = 864e5;
const ESTATES = {
  r1: 'Ruby Parks Phase 1', r2: 'Ruby Parks Phase 2', r3: 'Ruby Parks Phase 3',
  mowe: 'Omek Estate, Mowe', elev: 'Elevation Estate, Mowe', atan: 'Omek Estate, Atan',
  sky: 'Skylite, Sokoto Road', farm: 'Sunlight Farm, Kobape', bung: '3-bed bungalow, Kobape',
};
const STAFF = { ke: 'Kemi A.', un: 'Uche N.', ru: 'Ruth E.', ba: 'Bayo O.' };
const CHANNELS = ['WhatsApp', 'Call', 'SMS', 'In person'];

/* ---------- dates ---------- */
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const TODAY = startOfDay(new Date());
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const T = iso(TODAY);
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const addMonths = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth() + n, 1); x.setDate(Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const daysFrom = (s) => Math.round((parse(s) - TODAY) / DAY);
const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dm = (s) => { const d = parse(s); return d.getDate() + ' ' + MN[d.getMonth()]; };
const dow = (s) => DN[parse(s).getDay()];
const relDay = (s) => { const n = daysFrom(s); return n === 0 ? 'today' : n === -1 ? 'yesterday' : n === 1 ? 'tomorrow' : dm(s); };

/* ---------- money ---------- */
const N = (n) => '₦' + n.toLocaleString('en-US');
const short = (n) => n >= 1e6 ? (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(n);
const sum = (xs) => xs.reduce((a, x) => a + x.amt, 0);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- seed: price x plots = deposit + payments x monthly, always ---------- */
// [name, estate, plots, staff, deposit, payments, monthly, current payment no., due in days, reminder for it logged N days ago or null]
const SEED = [
  ['Chukwuemeka Obi', 'bung', 1, 'ke', 2000000, 10, 1000000, 6, 2, null],
  ['Folasade Adeyemi', 'mowe', 2, 'un', 1000000, 12, 500000, 4, 1, 2],
  ['Ibrahim Lawal', 'elev', 1, 'ba', 700000, 12, 150000, 9, 0, 1],
  ['Grace Okafor', 'r1', 1, 'ke', 300000, 12, 100000, 3, 4, null],
  ['Tolu Bankole', 'r2', 2, 'ru', 560000, 12, 170000, 7, 3, null],
  ['Musa Danjuma', 'atan', 1, 'un', 500000, 12, 100000, 5, 5, null],
  ['Bimpe Coker', 'sky', 1, 'ba', 300000, 12, 75000, 10, 6, null],
  ['Emeka Nwosu', 'mowe', 1, 'ru', 500000, 12, 250000, 2, 5, 1],
  ['Halima Bello', 'r3', 1, 'ba', 280000, 12, 60000, 8, 1, null],
  ['Yemi Ajayi', 'farm', 2, 'un', 270000, 6, 55000, 4, 2, 3],
  ['Seun Adebayo', 'r1', 2, 'ke', 600000, 12, 200000, 6, -5, null],
  ['Ngozi Eze', 'mowe', 1, 'ba', 500000, 12, 250000, 3, -3, 6],
  ['Dapo Ogunleye', 'bung', 1, 'ru', 2000000, 10, 1000000, 4, -2, null],
  ['Aisha Yusuf', 'atan', 1, 'un', 500000, 12, 100000, 7, -8, null],
  ['Kunle Fashola', 'sky', 1, 'ke', 300000, 12, 75000, 5, -13, 12],
];
function seed() {
  return { on: T, buyers: SEED.map((r, i) => {
    const [name, estate, plots, staff, deposit, n, monthly, k, dueIn, remAgo] = r;
    const cur = addDays(TODAY, dueIn);
    const sched = [];
    for (let j = 1; j <= n; j++) sched.push({ no: j, due: iso(addMonths(cur, j - k)), amt: monthly });
    const payments = [{ no: 0, d: iso(addMonths(cur, -k)), amt: deposit }];
    const reminders = [];
    for (let j = 1; j < k; j++) {
      const due = parse(sched[j - 1].due);
      payments.push({ no: j, d: iso(addDays(due, -(j % 3))), amt: monthly });
      if ((i + j) % 3) reminders.push({ no: j, d: iso(addDays(due, -3)), ch: CHANNELS[(i + j) % 2], by: staff });
    }
    if (remAgo !== null) reminders.push({ no: k, d: iso(addDays(TODAY, -remAgo)), ch: 'WhatsApp', by: staff });
    return { id: i + 1, name, estate, plots, staff, deposit, sched, payments, reminders };
  }) };
}

/* ---------- state ---------- */
let S;
function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  // dates are built relative to today, so a new day starts a fresh demo
  if (!S || S.on !== T || !Array.isArray(S.buyers)) { S = seed(); save(); }
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: keep working in memory */ } };
const buyer = (id) => S.buyers.find((b) => b.id === id);
const total = (b) => b.deposit + sum(b.sched);
const paidNos = (b) => new Set(b.payments.map((p) => p.no));
const lastReminder = (b, no) => b.reminders.filter((r) => r.no === no).sort((a, c) => (a.d < c.d ? -1 : a.d > c.d ? 1 : 0)).pop();

/* Every unpaid payment due before the end of the 7-day window lands in exactly one bucket:
   'late' (due date passed, no payment recorded) or 'week' (due today to 6 days from now). */
function items() {
  const end = iso(addDays(TODAY, 6)), out = [];
  for (const b of S.buyers) {
    const paid = paidNos(b);
    for (const p of b.sched) {
      if (paid.has(p.no) || p.due > end) continue;
      out.push({ b, p, amt: p.amt, bucket: p.due < T ? 'late' : 'week', rem: lastReminder(b, p.no) });
    }
  }
  return out;
}
const buyersIn = (xs) => new Set(xs.map((x) => x.b.id)).size;

/* ---------- icons ---------- */
const svg = (d, w = 20, sw = 2) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { back: 'M15 6l-6 6 6 6', next: 'M9 6l6 6-6 6', check: 'M5 12l5 5 9-10', arrow: 'M5 12h14M13 6l6 6-6 6' };

/* ---------- screens ---------- */
const app = document.getElementById('app');
function route() {
  const h = location.hash.slice(1);
  let m;
  if ((m = h.match(/^\/list\/(week|late)$/))) return list(m[1]);
  if ((m = h.match(/^\/b\/(\d+)$/)) && buyer(+m[1])) return detail(buyer(+m[1]));
  return home();
}
function render() { route(); }

function home() {
  const all = items(), wk = all.filter((x) => x.bucket === 'week'), lt = all.filter((x) => x.bucket === 'late');
  const wkR = wk.filter((x) => x.rem), wkN = wk.filter((x) => !x.rem), ltN = lt.filter((x) => !x.rem);
  const days = [...Array(7)].map((_, i) => {
    const d = iso(addDays(TODAY, i)), xs = wk.filter((x) => x.p.due === d);
    return { d, r: sum(xs.filter((x) => x.rem)), n: sum(xs.filter((x) => !x.rem)), t: sum(xs) };
  });
  const max = Math.max(...days.map((d) => d.t), 1), h = (v) => (v ? Math.max(4, Math.round((v / max) * 56)) : 0);
  const staff = Object.keys(STAFF).map((id) => {
    const xs = all.filter((x) => x.b.staff === id);
    return { id, xs, amt: sum(xs), miss: xs.filter((x) => !x.rem).length };
  }).filter((s) => s.xs.length).sort((a, c) => c.amt - a.amt);
  app.innerHTML = `<div class="pad">
    <header class="top"><span class="brand"><span class="mark" aria-hidden="true">O</span>Omek Properties</span><span class="date">${dow(T)} ${dm(T)}</span></header>
    <section class="card hero" aria-labelledby="due-h">
      <p id="due-h">Due in the next 7 days · ${buyersIn(wk)} buyers</p>
      <h1 class="big" id="due-total">${N(sum(wk))}</h1>
      <div class="split">
        <div><span>${svg(I.check, 13, 2.6)}Reminded</span><b id="due-r">${N(sum(wkR))}</b></div>
        <div class="no"><span>Not reminded yet</span><b id="due-n">${N(sum(wkN))}</b></div>
      </div>
      <div class="week" role="img" aria-label="Naira due each day for the next 7 days, split into reminded and not reminded yet">
        ${days.map((d, i) => `<div class="day${i ? '' : ' today'}"><div class="stack"><i class="n" style="height:${h(d.n)}px"></i><i style="height:${h(d.r)}px"></i></div><b>${d.t ? short(d.t) : '0'}</b><span>${i ? dow(d.d) : 'Today'}</span></div>`).join('')}
      </div>
      <div class="key" aria-hidden="true"><span><i></i>Reminded</span><span><i class="n"></i>Not reminded yet</span></div>
    </section>
    <a class="late" href="#/list/late">
      <span><small>Past due date, no payment recorded</small><b id="late-total">${N(sum(lt))}</b><span>${buyersIn(lt)} buyers · ${ltN.length ? ltN.length + ' with no reminder logged' : 'all reminded'}</span></span>${svg(I.next)}
    </a>
    <section class="list" aria-labelledby="staff-h">
      <h2 id="staff-h">By staff, due and late</h2>
      ${staff.map((s) => `<a class="person" href="#/list/${s.xs.some((x) => x.bucket === 'week') ? 'week' : 'late'}" data-staff="${s.id}">
        <span class="ini" aria-hidden="true">${STAFF[s.id].split(' ').map((w) => w[0]).join('')}</span>
        <span class="grow"><b>${STAFF[s.id]}</b><span>${buyersIn(s.xs)} buyers</span></span>
        <span class="right"><b data-staff-total>${N(s.amt)}</b>${s.miss ? `<span class="miss">${s.miss} not reminded</span>` : '<span class="ok">All reminded</span>'}</span></a>`).join('')}
    </section>
    <button class="talk" data-talk>Want this set up with your real numbers? 15 minutes.${svg(I.arrow)}</button>
    <button class="reset" data-reset>Reset demo</button>
  </div>`;
}

function list(tab) {
  const all = items(), xs = all.filter((x) => x.bucket === tab);
  xs.sort((a, c) => (a.p.due < c.p.due ? -1 : a.p.due > c.p.due ? 1 : c.amt - a.amt));
  const groups = Object.keys(STAFF).map((id) => ({ id, xs: xs.filter((x) => x.b.staff === id) }))
    .filter((g) => g.xs.length).sort((a, c) => sum(c.xs.filter((x) => !x.rem)) - sum(a.xs.filter((x) => !x.rem)) || sum(c.xs) - sum(a.xs));
  const tabBtn = (t, label) => `<a class="tab${t === 'late' ? ' late-t' : ''}" role="tab" aria-selected="${t === tab}" href="#/list/${t}" data-replace>${label} · ${N(sum(all.filter((x) => x.bucket === t)))}</a>`;
  app.innerHTML = `<header class="bar">
      <div class="row"><a class="back" href="#/" data-back aria-label="Back">${svg(I.back, 22)}</a><h1>Who pays, by staff</h1></div>
      <nav class="tabs" role="tablist" aria-label="Which payments">${tabBtn('week', 'Next 7 days')}${tabBtn('late', 'Late')}</nav>
    </header>
    <div class="pad">
      ${groups.length ? groups.map((g) => `<section class="group" id="staff-${g.id}" aria-labelledby="g-${g.id}">
        <div class="ghead"><h2 id="g-${g.id}">${STAFF[g.id]}</h2><span data-group-total>${N(sum(g.xs))}</span></div>
        <div class="rows">${g.xs.map((x) => row(x, tab)).join('')}</div>
      </section>`).join('') : `<p class="empty">${tab === 'late' ? 'Nothing past its due date.' : 'Nothing due in the next 7 days.'}</p>`}
    </div>`;
}
function row(x, tab) {
  const late = tab === 'late', n = -daysFrom(x.p.due);
  const status = x.rem ? `<span class="ok">Reminded ${relDay(x.rem.d)}</span>` : '<span class="miss">Not reminded yet</span>';
  return `<a class="item" href="#/b/${x.b.id}">
    <span class="tile${late ? ' red' : ''}" aria-hidden="true"><small>${!late && x.p.due === T ? 'TODAY' : dow(x.p.due).toUpperCase()}</small><b>${parse(x.p.due).getDate()}</b></span>
    <span class="grow"><b>${esc(x.b.name)}</b><span>${ESTATES[x.b.estate]}${x.b.plots > 1 ? ' · ' + x.b.plots + ' plots' : ''}</span>${late ? `<span class="pastdue">${n} day${n === 1 ? '' : 's'} past due date</span>` : ''}</span>
    <span class="right"><b data-amt="${x.amt}">${N(x.amt)}</b>${status}</span>
  </a>`;
}

function detail(b) {
  const paid = paidNos(b), n = b.sched.length;
  const open = b.sched.find((p) => !paid.has(p.no));
  const paidSum = b.payments.reduce((a, p) => a + p.amt, 0);
  const segs = [`<i class="p" title="Deposit"></i>`].concat(b.sched.map((p) => `<i class="${paid.has(p.no) ? 'p' : open && p.no === open.no ? 'c' : ''}"></i>`)).join('');
  const donePay = b.sched.filter((p) => paid.has(p.no)).length;
  let card = '', rest = '';
  if (open) {
    const dd = daysFrom(open.due), rem = lastReminder(b, open.no);
    const when = dd < 0 ? `due date passed ${-dd} day${dd === -1 ? '' : 's'} ago, no payment recorded` : dd === 0 ? 'due today' : dd === 1 ? 'due tomorrow' : `due in ${dd} days`;
    card = `<section class="next${rem ? ' done' : ''}" aria-labelledby="next-h">
      <div class="row"><span class="tile" aria-hidden="true"><small>${dow(open.due).toUpperCase()}</small><b>${parse(open.due).getDate()}</b></span>
      <span class="grow"><b class="amt" id="next-h">${N(open.amt)}</b><span>Payment ${open.no} of ${n} · ${when}</span></span></div>
      ${rem ? `<p class="status">${svg(I.check, 18, 2.4)}<span>Reminded ${relDay(rem.d)} on ${rem.ch} · logged by ${STAFF[rem.by]}</span></p>` : '<p class="status">No reminder logged for this payment yet</p>'}
      <button class="btn${rem ? ' ghost' : ''}" data-log="${b.id}">${rem ? 'Log another reminder' : 'Log reminder'}</button>
    </section>`;
    const after = b.sched.filter((p) => p.no > open.no && !paid.has(p.no));
    if (after.length) rest = `<div><span>Payments ${after[0].no} to ${after[after.length - 1].no} · ${MN[parse(after[0].due).getMonth()]} to ${MN[parse(after[after.length - 1].due).getMonth()]}</span><b>${N(sum(after))}</b></div>`;
  }
  const log = b.reminders.slice().sort((a, c) => (a.d < c.d ? 1 : a.d > c.d ? -1 : 0));
  app.innerHTML = `<header class="bar flat">
      <a class="back" href="#/" data-back aria-label="Back">${svg(I.back, 22)}</a>
      <div class="who">
        <h1>${esc(b.name)}</h1>
        <p>${ESTATES[b.estate]}${b.plots > 1 ? ' · ' + b.plots + ' plots' : ''} · ${STAFF[b.staff]}</p>
        <p class="paid">${N(paidSum)} <span>paid of ${N(total(b))}</span></p>
        <div class="segs" style="grid-template-columns:repeat(${n + 1},minmax(0,1fr))" role="img" aria-label="Deposit and ${donePay} of ${n} payments recorded"></div>
        <p class="note">Deposit and ${donePay} of ${n} payments recorded · Allocation after full payment</p>
      </div>
    </header>
    <div class="pad">
      ${card || '<p class="empty">Every payment on this plan is recorded.</p>'}
      <section class="plan" aria-label="Payment plan">
        <div><span>Deposit${donePay ? ` and payments 1 to ${donePay}` : ''}</span><b>${N(paidSum)}<span class="pill">Paid</span></b></div>
        ${open ? `<div><span>Payment ${open.no} · ${dm(open.due)}</span><b>${N(open.amt)}</b></div>` : ''}${rest}
      </section>
      <section class="log" aria-labelledby="log-h">
        <h2 id="log-h">Reminder log</h2>
        ${log.length ? `<ol>${log.map((r) => `<li><time datetime="${r.d}">${dm(r.d)}</time><span>${esc(r.ch)}, for payment ${r.no} · logged by ${STAFF[r.by]}${r.note ? `<q>${esc(r.note)}</q>` : ''}</span></li>`).join('')}</ol>` : '<p class="empty">No reminders logged yet.</p>'}
      </section>
      <button class="talk sticky" data-talk>Want this set up with your real numbers? 15 minutes.${svg(I.arrow)}</button>
    </div>`;
  app.querySelector('.segs').innerHTML = segs;
}

/* ---------- sheets ---------- */
const sheet = document.getElementById('sheet');
function logSheet(b) {
  const paid = paidNos(b), open = b.sched.find((p) => !paid.has(p.no));
  if (!open) return;
  sheet.innerHTML = `<form method="dialog" id="log-form">
    <h2 id="sheet-title">Log a reminder</h2>
    <p>${esc(b.name)} · payment ${open.no}, ${N(open.amt)} due ${dm(open.due)}. This records that a reminder went out. It does not send one.</p>
    <fieldset><legend>How was ${esc(b.name.split(' ')[0])} reminded?</legend>
      <div class="chips">${CHANNELS.map((c, i) => `<label><input type="radio" name="ch" value="${c}"${i ? '' : ' checked'}><span>${c}</span></label>`).join('')}</div>
    </fieldset>
    <div class="field"><label class="l" for="by">Logged by</label>
      <select id="by" name="by">${Object.entries(STAFF).map(([id, nm]) => `<option value="${id}"${id === b.staff ? ' selected' : ''}>${nm}</option>`).join('')}</select></div>
    <div class="field"><label class="l" for="note">Note (optional)</label>
      <textarea id="note" name="note" maxlength="140" placeholder="For example: said he will pay Friday"></textarea></div>
    <div class="acts"><button class="btn ghost" value="cancel" formnovalidate>Cancel</button><button class="btn" value="save">Save reminder</button></div>
  </form>`;
  sheet.onclose = () => {
    if (sheet.returnValue !== 'save') return;
    const f = new FormData(sheet.querySelector('form'));
    const ch = CHANNELS.includes(f.get('ch')) ? f.get('ch') : CHANNELS[0];
    const by = STAFF[f.get('by')] ? f.get('by') : b.staff;
    const wasNew = !lastReminder(b, open.no) && open.due <= iso(addDays(TODAY, 6));
    b.reminders.push({ no: open.no, d: T, ch, by, note: String(f.get('note') || '').trim().slice(0, 140) });
    save(); render();
    toast(wasNew ? `Reminder logged. ${N(open.amt)} now counts as reminded.` : 'Reminder logged.');
    const c = app.querySelector('.next'); if (c) c.classList.add('flash');
  };
  sheet.returnValue = '';
  sheet.showModal();
}
function talkSheet() {
  sheet.innerHTML = `<form method="dialog">
    <h2 id="sheet-title">Want this set up with your real numbers?</h2>
    <p>15 minutes. Reply to the message this link came with, and we'll pick a time that suits you.</p>
    <p>Your buyers, your staff, your payment plans. Reminders still go out the way your team sends them now; this just shows who was reminded and who wasn't.</p>
    <div class="acts" style="grid-template-columns:1fr"><button class="btn" value="ok">OK</button></div>
  </form>`;
  sheet.onclose = null;
  sheet.showModal();
}
let tt;
function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ---------- wiring ---------- */
document.addEventListener('click', (e) => {
  const a = e.target.closest('a,button');
  if (!a) return;
  if (a.dataset.log) return logSheet(buyer(+a.dataset.log));
  if ('talk' in a.dataset) return talkSheet();
  if ('reset' in a.dataset) {
    if (confirm('Reset the demo? Reminders you logged will be cleared.')) { S = seed(); save(); location.hash = '#/'; render(); toast('Demo reset.'); }
    return;
  }
  if ('back' in a.dataset && history.length > 1 && sessionStorage.getItem('omek-nav')) { e.preventDefault(); history.back(); return; }
  if ('replace' in a.dataset) { e.preventDefault(); location.replace(a.getAttribute('href')); }
  if (a.dataset.staff) sessionStorage.setItem('omek-staff', a.dataset.staff);
});
window.addEventListener('hashchange', () => {
  sessionStorage.setItem('omek-nav', '1');
  render(); window.scrollTo(0, 0);
  const st = sessionStorage.getItem('omek-staff');
  if (st) { sessionStorage.removeItem('omek-staff'); const g = document.getElementById('staff-' + st); if (g) g.scrollIntoView({ block: 'start' }); }
});
load(); render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
