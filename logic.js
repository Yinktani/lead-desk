// Lead desk demo: data and rules. No UI here, so check.js can run it in Node.
// All data is made up. Dates are built relative to the day the demo is opened.

const STAGES = ['enquiry', 'inspection', 'paying', 'allocation'];
const STAGE_LABEL = { enquiry: 'Enquiry', inspection: 'Inspection', paying: 'Paying', allocation: 'Allocation' };
const AGENTS = ['Tunde', 'Chiamaka', 'Bisi'];
const ESTATES = {
  fields: { name: 'Ivaro Fields, Ewekoro', price: 1170000, deposit: 270000, monthly: 150000, months: 6 },
  court: { name: 'Ivaro Court, Ibafo', price: 2100000, deposit: 300000, monthly: 150000, months: 12 },
  gardens: { name: 'Ivaro Gardens, Mowe', price: 3500000, deposit: 500000, monthly: 250000, months: 12 },
};

// ---- dates (local calendar days as 'YYYY-MM-DD') ----
const pad = n => String(n).padStart(2, '0');
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toDate = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const todayIso = () => isoOf(new Date());
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return isoOf(d); };
function addMonths(s, n) {
  const d = toDate(s), day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return isoOf(d);
}
// "4 Dec 2026", the one display format for dates in history text
const dayText = s => toDate(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const daysBetween = (a, b) => Math.round((toDate(b) - toDate(a)) / 86400000);

// ---- rules ----
const waitingReply = b => !!b.lastBuyerMsg && (!b.lastAgentMsg || b.lastBuyerMsg > b.lastAgentMsg);

function followUp(b, today) {
  if (!b.nextFollowUp || b.stage === 'allocation') return null;
  const late = daysBetween(b.nextFollowUp, today);
  if (late > 0) return { kind: 'overdue', days: late };
  if (late === 0) return { kind: 'today' };
  return { kind: 'later', days: -late };
}

function inspectionState(b, today) {
  const i = b.inspection;
  if (b.stage !== 'inspection' || !i) return null;
  if (i.outcome) return i.outcome; // 'came' | 'no-show'
  if (i.date === today) return 'today';
  return i.date < today ? 'passed-no-outcome' : 'booked';
}

function planStatus(b, today) {
  const p = b.plan;
  if (!p) return null;
  const paid = p.payments.reduce((s, x) => s + x.amount, 0);
  const total = p.deposit + p.monthly * p.months;
  let duesPassed = 0; // monthly due dates strictly before today
  for (let k = 1; k <= p.months; k++) if (addMonths(p.start, k) < today) duesPassed++;
  const expected = p.deposit + p.monthly * duesPassed;
  const covered = Math.min(p.months, Math.floor(Math.max(0, paid - p.deposit) / p.monthly));
  const nextDue = covered < p.months ? addMonths(p.start, covered + 1) : null;
  const behindBy = Math.max(0, expected - paid);
  return {
    paid, total, expected, behindBy, nextDue,
    behind: behindBy > 0,
    missedDues: Math.max(0, duesPassed - covered),
    dueToday: nextDue === today,
    paidInFull: paid >= total,
  };
}

function stageCounts(buyers) {
  const c = Object.fromEntries(STAGES.map(s => [s, 0]));
  for (const b of buyers) c[b.stage]++;
  return c;
}

// Every buyer must sit in exactly one known stage, and the counts must add up.
function checkStages(buyers) {
  const bad = buyers.filter(b => !STAGES.includes(b.stage));
  const c = stageCounts(buyers);
  const sum = STAGES.reduce((s, k) => s + c[k], 0);
  return { ok: bad.length === 0 && sum === buyers.length, sum, total: buyers.length, bad };
}

function managerSummary(buyers, today) {
  const behind = buyers
    .map(b => ({ b, s: planStatus(b, today) }))
    .filter(x => x.s && x.s.behind)
    .sort((x, y) => y.s.behindBy - x.s.behindBy);
  const perAgent = AGENTS.map(a => {
    const mine = buyers.filter(b => b.agent === a);
    return {
      agent: a,
      buyers: mine.length,
      overdue: mine.filter(b => (followUp(b, today) || {}).kind === 'overdue').length,
      waiting: mine.filter(waitingReply).length,
    };
  });
  const bySource = {};
  for (const b of buyers) {
    const r = bySource[b.source] || (bySource[b.source] = { source: b.source, buyers: 0, paying: 0 });
    r.buyers++;
    if (b.stage === 'paying' || b.stage === 'allocation') r.paying++;
  }
  const sources = Object.values(bySource).sort((x, y) => y.buyers - x.buyers || y.paying - x.paying);
  return { counts: stageCounts(buyers), behind, perAgent, sources };
}

// ---- actions (mutate the buyer, add a history line) ----
const nowStamp = () => { const d = new Date(); return `${isoOf(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const log = (b, text, at = nowStamp()) => b.history.push({ at, text });

function logFollowUp(b, note, nextDate) {
  const at = nowStamp();
  b.lastAgentMsg = at;
  b.nextFollowUp = nextDate || null;
  log(b, `${b.agent} logged a follow-up: ${note || 'no note'}` + (nextDate ? `. Next follow-up set for ${dayText(nextDate)}.` : '.'), at);
}

function advance(b, opts = {}) {
  const today = todayIso();
  if (b.stage === 'enquiry') {
    if (!opts.inspectionDate) throw new Error('Pick an inspection date');
    b.stage = 'inspection';
    b.inspection = { date: opts.inspectionDate, outcome: null };
    log(b, `Moved to Inspection. Inspection booked for ${dayText(opts.inspectionDate)}.`);
  } else if (b.stage === 'inspection') {
    const e = ESTATES[b.estate];
    b.stage = 'paying';
    b.plan = { deposit: e.deposit, monthly: e.monthly, months: e.months, start: today, payments: [{ date: today, amount: e.deposit }] };
    b.nextFollowUp = null;
    log(b, `Moved to Paying. Deposit of ${naira(e.deposit)} recorded.`);
  } else if (b.stage === 'paying') {
    if (!planStatus(b, today).paidInFull) throw new Error('Plot is not fully paid yet');
    b.stage = 'allocation';
    b.allocated = false;
    log(b, 'Moved to Allocation. Paid in full.');
  }
}

function recordPayment(b, amount) {
  const today = todayIso();
  b.plan.payments.push({ date: today, amount });
  log(b, `Payment of ${naira(amount)} recorded.`);
}

function setInspectionOutcome(b, outcome) {
  b.inspection.outcome = outcome;
  log(b, outcome === 'came' ? 'Marked: buyer came for inspection.' : 'Marked: buyer did not come for inspection.');
}

function markAllocated(b) {
  b.allocated = true;
  log(b, 'Plot allocation logged.');
}

const naira = n => '₦' + Number(n).toLocaleString('en-NG'); // Number(): stored values never reach the page as markup

// ---- seed data: 22 made-up buyers ----
// d = days ago, t = time; ago(m, d) = m months and d days ago.
function seed(today = todayIso()) {
  const at = (d, t) => `${addDays(today, -d)}T${t}`;
  const ago = (m, d) => addDays(addMonths(today, -m), -d);
  const rows = [
    // Enquiry
    { name: 'Yemisi Olatunji', agent: 'Tunde', source: 'December promo (Instagram ad)', estate: 'gardens', stage: 'enquiry', enq: 0,
      buyer: at(0, '08:40'), fu: 0, notes: 'Asked if the December price holds for 2 plots.' },
    { name: 'Emeka Nwosu', agent: 'Chiamaka', source: 'Facebook ad: Mowe plots', estate: 'court', stage: 'enquiry', enq: 4,
      buyer: at(1, '19:10'), agentMsg: at(2, '11:00'), fu: -1, notes: 'Wants to know if the title is Gazette or C of O.' },
    { name: 'Halima Musa', agent: 'Bisi', source: 'December promo (Instagram ad)', estate: 'fields', stage: 'enquiry', enq: 3,
      buyer: at(3, '09:05'), agentMsg: at(3, '09:30'), fu: 0, notes: 'Sent price list. Said she will talk to her husband.' },
    { name: 'Kunle Adebayo', agent: 'Tunde', source: 'Referral', estate: 'gardens', stage: 'enquiry', enq: 9,
      buyer: at(6, '14:20'), agentMsg: at(5, '10:00'), fu: -3, notes: 'Referred by an existing buyer.' },
    { name: 'Ifeoma Eze', agent: 'Chiamaka', source: 'December promo (Instagram ad)', estate: 'fields', stage: 'enquiry', enq: 1,
      buyer: at(1, '12:00'), agentMsg: at(1, '12:25'), fu: 2, notes: 'Lives in Abuja. Prefers video inspection.' },
    { name: 'Ibrahim Sani', agent: 'Bisi', source: 'Walk-in or call', estate: 'court', stage: 'enquiry', enq: 0,
      buyer: at(0, '10:15'), fu: 0, notes: 'Called the office line.' },
    // Inspection
    { name: 'Segun Ogunleye', agent: 'Tunde', source: 'Facebook ad: Mowe plots', estate: 'gardens', stage: 'inspection', enq: 8,
      buyer: at(2, '16:00'), agentMsg: at(2, '16:30'), fu: 0, insp: { d: 0 }, notes: 'Coming with his brother.' },
    { name: 'Funmi Alabi', agent: 'Chiamaka', source: 'December promo (Instagram ad)', estate: 'court', stage: 'inspection', enq: 10,
      buyer: at(3, '09:00'), agentMsg: at(3, '09:40'), fu: -1, insp: { d: 1 }, notes: 'Booked for Saturday bus.' },
    { name: 'Chinedu Okafor', agent: 'Bisi', source: 'December promo (Instagram ad)', estate: 'fields', stage: 'inspection', enq: 6,
      buyer: at(1, '18:45'), agentMsg: at(1, '19:00'), fu: 0, insp: { d: 0 }, notes: 'Wants a corner piece.' },
    { name: 'Aisha Bello', agent: 'Tunde', source: 'Referral', estate: 'fields', stage: 'inspection', enq: 12,
      buyer: at(2, '13:00'), agentMsg: at(2, '13:20'), fu: 0, insp: { d: 2, outcome: 'came' }, notes: 'Liked the site. Asked for the 6-month plan.' },
    { name: 'Ngozi Uche', agent: 'Chiamaka', source: 'Facebook ad: Mowe plots', estate: 'gardens', stage: 'inspection', enq: 5,
      buyer: at(0, '07:55'), agentMsg: at(1, '17:00'), fu: 1, insp: { d: -3 }, notes: 'Asked for directions from Berger.' },
    // Paying
    { name: 'Damilare Oyelaran', agent: 'Tunde', source: 'December promo (Instagram ad)', estate: 'fields', stage: 'paying', enq: 110,
      agentMsg: at(10, '10:00'), fu: 12, plan: { start: ago(3, 5), paidMonths: 3 }, notes: 'Pays by transfer, usually early.' },
    { name: 'Blessing Etim', agent: 'Chiamaka', source: 'Facebook ad: Mowe plots', estate: 'court', stage: 'paying', enq: 140,
      agentMsg: at(9, '11:30'), fu: -4, plan: { start: ago(4, 10), paidMonths: 2 }, notes: 'Said salary was delayed in October.' },
    { name: 'Kemi Odunsi', agent: 'Bisi', source: 'December promo (Instagram ad)', estate: 'gardens', stage: 'paying', enq: 75,
      agentMsg: at(4, '15:00'), fu: 20, plan: { start: ago(2, 3), paidMonths: 2 }, notes: '' },
    { name: 'Uche Nnamdi', agent: 'Tunde', source: 'Referral', estate: 'court', stage: 'paying', enq: 210,
      agentMsg: at(6, '12:10'), fu: 1, plan: { start: ago(6, 4), paidMonths: 5 }, notes: 'Promised to pay this week.' },
    { name: 'Ronke Afolabi', agent: 'Chiamaka', source: 'December promo (Instagram ad)', estate: 'fields', stage: 'paying', enq: 100,
      agentMsg: at(3, '10:00'), fu: 25, plan: { start: ago(3, 1), paidMonths: 3 }, notes: '' },
    { name: 'Femi Adewale', agent: 'Bisi', source: 'Walk-in or call', estate: 'gardens', stage: 'paying', enq: 170,
      agentMsg: at(14, '09:00'), fu: 0, plan: { start: ago(5, 7), paidMonths: 3 }, notes: 'Phone was switched off last two calls.' },
    { name: 'Zainab Lawal', agent: 'Tunde', source: 'December promo (Instagram ad)', estate: 'court', stage: 'paying', enq: 70,
      agentMsg: at(2, '09:30'), fu: 0, plan: { start: ago(2, 0), paidMonths: 1 }, notes: 'Second monthly payment falls due today.' },
    { name: 'Obinna Ike', agent: 'Chiamaka', source: 'Facebook ad: Mowe plots', estate: 'fields', stage: 'paying', enq: 50,
      agentMsg: at(5, '14:00'), fu: 15, plan: { start: ago(1, 10), paidMonths: 1 }, notes: '' },
    // Allocation
    { name: 'Toyin Badmus', agent: 'Bisi', source: 'Referral', estate: 'fields', stage: 'allocation', enq: 230,
      agentMsg: at(12, '10:00'), plan: { start: ago(7, 2), paidMonths: 6 }, allocated: true, notes: 'Collected allocation letter.' },
    { name: 'Tobi Ajayi', agent: 'Tunde', source: 'December promo (Instagram ad)', estate: 'fields', stage: 'allocation', enq: 225,
      agentMsg: at(3, '16:00'), plan: { start: ago(7, 0), paidMonths: 6 }, allocated: false, notes: 'Waiting on survey team for plot number.' },
    { name: 'Kelechi Amadi', agent: 'Chiamaka', source: 'Walk-in or call', estate: 'court', stage: 'allocation', enq: 420,
      agentMsg: at(20, '11:00'), plan: { start: ago(13, 0), paidMonths: 12 }, allocated: true, notes: '' },
  ];

  const buyers = rows.map((r, i) => {
    const e = ESTATES[r.estate];
    const b = {
      id: i + 1, name: r.name, agent: r.agent, source: r.source, estate: r.estate, stage: r.stage,
      enquired: addDays(today, -r.enq), lastBuyerMsg: r.buyer || null, lastAgentMsg: r.agentMsg || null,
      nextFollowUp: r.fu === undefined ? null : addDays(today, r.fu), notes: r.notes, history: [],
      inspection: null, plan: null, allocated: !!r.allocated,
    };
    b.history.push({ at: `${b.enquired}T07:30`, text: `Enquiry came in from ${r.source}.` });
    if (r.insp) {
      const date = addDays(today, -r.insp.d);
      b.inspection = { date, outcome: r.insp.outcome || null };
      b.history.push({ at: `${addDays(b.enquired, 1)}T10:00`, text: `Inspection booked for ${dayText(date)}.` });
      if (r.insp.outcome === 'came') b.history.push({ at: `${date}T14:00`, text: 'Marked: buyer came for inspection.' });
    }
    if (r.plan) {
      const payments = [{ date: r.plan.start, amount: e.deposit }];
      for (let k = 1; k <= r.plan.paidMonths; k++) payments.push({ date: addDays(addMonths(r.plan.start, k), -1), amount: e.monthly });
      b.plan = { deposit: e.deposit, monthly: e.monthly, months: e.months, start: r.plan.start, payments };
      b.history.push({ at: `${r.plan.start}T12:00`, text: `Deposit of ${naira(e.deposit)} recorded.` });
      payments.slice(1).forEach(p => b.history.push({ at: `${p.date}T12:00`, text: `Payment of ${naira(p.amount)} recorded.` }));
    }
    if (r.agentMsg) b.history.push({ at: r.agentMsg, text: `${r.agent} logged a follow-up.` });
    if (r.buyer) b.history.push({ at: r.buyer, text: 'Buyer sent a message.' });
    if (r.allocated) b.history.push({ at: `${addDays(today, -10)}T11:00`, text: 'Plot allocation logged.' });
    return b;
  });
  return { seededOn: today, buyers };
}

if (typeof module !== 'undefined') {
  module.exports = { STAGES, STAGE_LABEL, AGENTS, ESTATES, todayIso, addDays, addMonths, daysBetween, waitingReply, followUp,
    inspectionState, planStatus, stageCounts, checkStages, managerSummary, logFollowUp, advance, recordPayment,
    setInspectionOutcome, markAllocated, naira, seed };
}
