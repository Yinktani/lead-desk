/* Zuzlon lead desk demo: shared data, rules and screens.
   Estate, plot sizes, prices and deposit are Zuzlon's own (zuzlonproperties.com/phase-1, read 3 Dec 2026).
   Every buyer and agent here is made up. */
(function () {
  const DAY = 864e5;
  const PRICE = { 300: 36e6, 500: 60e6 };
  const DEPOSIT = 3e6;
  const ESTATE = 'Zuzlon Luxury Homes, Phase 1';
  const AGENTS = [
    { id: 'tobi', name: 'Tobi Adewale' },
    { id: 'ngozi', name: 'Ngozi Eze' },
    { id: 'kunle', name: 'Kunle Bakare' },
    { id: 'halima', name: 'Halima Musa' }
  ];
  // Every buyer sits in exactly one of these.
  const STAGE = {
    new: 'Not reached yet',
    talking: 'Spoke, no inspection yet',
    booked: 'Inspection booked',
    inspected: 'Inspected, no deposit',
    deposit: 'Deposit paid',
    full: 'Paid in full',
    lost: 'Dropped'
  };
  const OPEN = ['new', 'talking', 'booked', 'inspected'];
  const ORDER = ['new', 'talking', 'booked', 'inspected', 'deposit', 'full'];

  // name, place, source, plot, agent, created (days ago), stage, last contact (days ago), next call (days from today, minus = late), attempts/dropAt, note
  const SEED = [
    ['Mr. Victor Eboh', 'Ikeja', 'Instagram', 300, 'kunle', 2, 'new', null, -2, 0, ''],
    ['Mrs. Sade Oni', 'Houston, USA', 'Website', 500, 'kunle', 3, 'new', 3, -3, 1, 'Called. No answer. Houston is 6 hours behind Lagos.'],
    ['Mr. Jide Balogun', 'Ajah', 'WhatsApp', 300, 'tobi', 0, 'new', null, 0, 0, ''],
    ['Ms. Temi Adeleke', 'Yaba', 'TikTok', 300, 'halima', 1, 'new', 1, 0, 1, 'Called. No answer. Sent a WhatsApp hello.'],
    ['Mr. Emeka Obi', 'Lekki', 'Instagram', 500, 'kunle', 12, 'talking', 8, -5, 0, 'Wants 500sqm for a duplex. Asked when the C of O will be ready.'],
    ['Mrs. Funke Adeyemi', 'Ikoyi', 'Referral', 500, 'ngozi', 6, 'talking', 1, 2, 0, 'Referred by Mrs. Bankole. Wants to come with her husband.'],
    ['Dr. Ibrahim Sule', 'Abuja', 'Website', 500, 'tobi', 10, 'talking', 4, -1, 0, 'Flying in from Abuja on the 12th. Wants to inspect then.'],
    ['Ms. Chioma Nwosu', 'London, UK', 'Website', 300, 'halima', 9, 'talking', 3, 1, 0, 'Lives abroad. Wants a site video before she decides.'],
    ['Mr. Segun Ogunleye', 'Lekki', 'Instagram', 300, 'kunle', 15, 'talking', 11, -8, 0, 'Asked for the 12-month payment plan in writing.'],
    ['Mrs. Aisha Bello', 'Ikeja', 'WhatsApp', 300, 'ngozi', 5, 'talking', 2, 0, 0, 'Comparing with a plot in Ibeju-Lekki. Call back today.'],
    ['Mr. Dayo Akinola', 'Surulere', 'TikTok', 300, 'tobi', 8, 'talking', 6, -3, 0, 'Saw the estate video. Asked how far it is from the Lekki airport site.'],
    ['Mrs. Ifeoma Okeke', 'Toronto, Canada', 'Referral', 500, 'halima', 4, 'talking', 1, 3, 0, 'Buying from abroad. Wants to know how power of attorney works.'],
    ['Mr. Yusuf Danjuma', 'Lekki', 'Website', 500, 'ngozi', 7, 'booked', 2, 2, 0, 'Inspection booked for Saturday, 10am.'],
    ['Ms. Bisi Olatunji', 'Ajah', 'Instagram', 300, 'tobi', 11, 'booked', 3, 1, 0, 'Inspection booked. Bringing her sister.'],
    ['Mr. Kelechi Udeh', 'Ikeja', 'Referral', 500, 'kunle', 14, 'booked', 9, -6, 0, 'Inspection was booked for last Saturday. Nothing logged since.'],
    ['Mrs. Ronke Alabi', 'Lekki', 'WhatsApp', 300, 'halima', 6, 'booked', 2, 4, 0, 'Inspection booked for next week.'],
    ['Mr. Femi Coker', 'Ikoyi', 'Referral', 500, 'kunle', 24, 'inspected', 12, -9, 0, 'Inspected with his wife. Liked the roads and drainage. Asked for a corner plot.'],
    ['Mrs. Uche Anyanwu', 'Lekki', 'Instagram', 500, 'kunle', 20, 'inspected', 10, -7, 0, 'Inspected. Said she will pay the deposit after her bonus.'],
    ['Mr. Bayo Salami', 'Houston, USA', 'Website', 500, 'tobi', 22, 'inspected', 9, -6, 0, 'His brother inspected for him. Wants the title papers by email.'],
    ['Ms. Zainab Lawal', 'Abuja', 'Website', 300, 'halima', 18, 'inspected', 4, -1, 0, 'Inspected. Asked if she can pay the deposit in two parts.'],
    ['Mr. Chinedu Agu', 'Lekki', 'WhatsApp', 300, 'ngozi', 16, 'inspected', 2, 1, 0, 'Inspected. Sending deposit on Friday.'],
    ['Mrs. Yewande Ojo', 'Ikeja', 'Instagram', 300, 'ngozi', 13, 'inspected', 3, 0, 0, 'Inspected. Wants to see the layout plan again.'],
    ['Mr. Obinna Eze', 'Ajah', 'TikTok', 500, 'tobi', 19, 'inspected', 7, -4, 0, 'Inspected. Asked for a discount on 500sqm.'],
    ['Mr. Gbenga Afolabi', 'Lekki', 'Referral', 500, 'ngozi', 28, 'deposit', 5, null, 0, ''],
    ['Mrs. Hauwa Garba', 'Abuja', 'Website', 300, 'ngozi', 26, 'deposit', 8, null, 0, ''],
    ['Mr. Tayo Oyewole', 'London, UK', 'Website', 500, 'halima', 27, 'deposit', 6, null, 0, ''],
    ['Ms. Amara Okafor', 'Ikoyi', 'Instagram', 300, 'tobi', 21, 'deposit', 4, null, 0, ''],
    ['Mr. Musa Abdullahi', 'Lekki', 'WhatsApp', 300, 'kunle', 25, 'deposit', 3, null, 0, ''],
    ['Mrs. Toyin Bankole', 'Ikoyi', 'Referral', 300, 'ngozi', 29, 'full', 2, null, 0, ''],
    ['Mr. Ikenna Nnadi', 'Ikeja', 'Instagram', 300, 'kunle', 20, 'lost', 14, null, 'new', 'Never answered after 4 tries.'],
    ['Mrs. Folake Adebayo', 'Ajah', 'TikTok', 300, 'tobi', 17, 'lost', 12, null, 'new', 'Number not reachable.'],
    ['Mr. Rotimi Ajayi', 'Yaba', 'Instagram', 300, 'kunle', 23, 'lost', 15, null, 'talking', 'Budget is under N20M.'],
    ['Ms. Nkechi Obiora', 'Lekki', 'Website', 500, 'halima', 21, 'lost', 13, null, 'talking', 'Only wants Lekki, not Epe.'],
    ['Mr. Lanre Shittu', 'Ikeja', 'WhatsApp', 300, 'tobi', 26, 'lost', 16, null, 'talking', 'Bought from another firm.'],
    ['Mrs. Kemi Odunsi', 'Surulere', 'TikTok', 300, 'kunle', 25, 'lost', 10, null, 'talking', 'Went quiet after 3 follow-ups.'],
    ['Mr. Ahmed Yakubu', 'Abuja', 'Website', 500, 'ngozi', 22, 'lost', 11, null, 'booked', 'Missed the inspection twice.'],
    ['Mrs. Ada Nwachukwu', 'Lekki', 'Instagram', 300, 'halima', 27, 'lost', 9, null, 'inspected', 'Chose a cheaper estate in Ibeju-Lekki.'],
    ['Mr. Seun Olaniyan', 'Ikoyi', 'Referral', 500, 'kunle', 28, 'lost', 8, null, 'inspected', 'Wants a finished house, not land.']
  ];

  const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return +d; };
  const at = (daysAgo, hour) => today0() - daysAgo * DAY + (hour || 10) * 36e5;
  const STEP_TEXT = {
    talking: 'Called. Spoke. Sent the Phase 1 brochure and price list.',
    booked: 'Inspection booked.',
    inspected: 'Inspected the site in Ketu-Epe.',
    deposit: 'Deposit of N3,000,000 received. On the 12-month plan.',
    full: 'Paid in full.'
  };

  function build() {
    return SEED.map((r, i) => {
      const [name, place, source, plot, agent, created, stage, lc, next, extra, note] = r;
      const L = { id: 'b' + (i + 1), name, place, source, plot, agent, stage, attempts: 0, paid: 0, due: null, dropAt: null, reason: '', log: [] };
      const lastC = lc == null ? created : lc;
      L.log.push({ t: at(created, 9), by: source, text: 'Enquiry from ' + source + ': ' + plot + 'sqm plot, ' + ESTATE + '.' });
      const reached = stage === 'lost' ? extra : stage;
      const steps = ORDER.slice(1, ORDER.indexOf(reached) + 1);
      if (stage === 'lost' && extra === 'new') steps.length = 0;
      const total = steps.length + (stage === 'lost' ? 1 : 0);
      const span = Math.max(created - lastC, 0);
      steps.forEach((s, k) => {
        const d = total === 1 ? lastC : created - Math.round(span * (k + 1) / total);
        L.log.push({ t: at(d, 11 + k), by: agent, text: (k === steps.length - 1 && stage !== 'lost' && note) ? (s === 'talking' ? 'Spoke. ' + note : note) : STEP_TEXT[s] });
      });
      if (stage === 'new' && extra) { L.attempts = extra; L.log.push({ t: at(lastC, 15), by: agent, text: note }); }
      if (stage === 'lost') { L.dropAt = extra; L.reason = note; L.log.push({ t: at(lastC, 16), by: agent, text: 'Dropped. ' + note }); }
      if (stage === 'deposit') L.paid = DEPOSIT;
      if (stage === 'full') L.paid = PRICE[plot];
      if (next != null) L.due = today0() + next * DAY;
      L.phone = '0809 555 ' + String(1000 + i * 37).slice(0, 4);
      return L;
    });
  }

  const KEY = 'zuzlon-desk-v1';
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!S || !S.leads) S = { leads: build(), role: 'ceo', agent: 'kunle', doneToday: 0 };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  // ---- rules ----
  const value = L => PRICE[L.plot];
  const isOpen = L => OPEN.includes(L.stage);
  const waiting = L => isOpen(L) && L.due != null && L.due < today0() + DAY;
  const lateDays = L => waiting(L) ? Math.max(0, Math.round((today0() - L.due) / DAY)) : 0;
  const lastTouch = L => L.log[L.log.length - 1].t;
  const quietDays = L => Math.floor((today0() + DAY - lastTouch(L)) / DAY);
  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const agentName = id => (AGENTS.find(a => a.id === id) || {}).name || id;
  const first = n => n.replace(/^(Mr|Mrs|Ms|Dr)\.\s/, '').split(' ')[0];

  function report() {
    const L = S.leads, by = st => L.filter(x => x.stage === st), lostAt = st => L.filter(x => x.stage === 'lost' && x.dropAt === st);
    const gaps = [
      { key: 'g1', from: 'Enquired', title: 'Never reached', open: by('new'), lost: lostAt('new') },
      { key: 'g2', from: 'Spoke', title: 'Stopped before inspecting', open: by('talking').concat(by('booked')), lost: lostAt('talking').concat(lostAt('booked')) },
      { key: 'g3', from: 'Inspected', title: 'Inspected, no deposit', open: by('inspected'), lost: lostAt('inspected') }
    ];
    const paid = by('deposit').concat(by('full'));
    const total = L.length;
    const spoke = total - gaps[0].open.length - gaps[0].lost.length;
    const inspected = spoke - gaps[1].open.length - gaps[1].lost.length;
    const steps = [
      { label: 'Enquired', n: total },
      { label: 'Spoke', n: spoke },
      { label: 'Inspected', n: inspected },
      { label: 'Paid deposit', n: paid.length }
    ];
    const W = L.filter(waiting);
    const check = sum(gaps, g => g.open.length + g.lost.length) + paid.length;
    return {
      total, steps, gaps, paid, check, ok: check === total,
      waiting: W, waitingValue: sum(W, value), late: W.filter(x => lateDays(x) > 0),
      collected: sum(L, x => x.paid), pipeline: sum(L, value),
      stuck: by('inspected'), stuckValue: sum(by('inspected'), value),
      team: AGENTS.map(a => {
        const mine = L.filter(x => x.agent === a.id);
        const w = mine.filter(waiting);
        return { ...a, waiting: w.length, late: w.filter(x => lateDays(x) > 0).length, lateValue: sum(w.filter(x => lateDays(x) > 0), value), paid: mine.filter(x => x.paid > 0).length, total: mine.length };
      }).sort((a, b) => b.late - a.late || b.lateValue - a.lateValue),
      sources: ['Instagram', 'Website', 'WhatsApp', 'Referral', 'TikTok'].map(s => {
        const m = L.filter(x => x.source === s);
        return { s, n: m.length, paid: m.filter(x => x.paid > 0).length };
      }).sort((a, b) => b.n - a.n)
    };
  }

  // ---- format ----
  const naira = n => {
    if (n >= 1e9) return 'N' + (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'bn';
    if (n >= 1e6) return 'N' + (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    return 'N' + n.toLocaleString('en-NG');
  };
  const N = s => s.replace(/N(?=[\d,.]+(bn|M|,|\b))/g, '₦');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ago = d => d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
  const dateStr = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const why = L => {
    const q = quietDays(L);
    if (L.stage === 'new') return L.attempts ? L.attempts + ' tr' + (L.attempts > 1 ? 'ies' : 'y') + ', no answer yet' : 'New enquiry, not called yet';
    if (L.stage === 'inspected') return 'Inspected. Nothing logged for ' + q + ' day' + (q === 1 ? '' : 's');
    if (L.stage === 'booked') return L.due < today0() ? 'Inspection date passed, nothing logged' : 'Inspection booked';
    return 'Last spoke ' + ago(q);
  };
  const dueLabel = L => {
    if (!isOpen(L) || L.due == null) return '';
    const d = lateDays(L);
    if (d > 0) return d + ' day' + (d > 1 ? 's' : '') + ' late';
    if (L.due < today0() + DAY) return 'Due today';
    return 'Next call ' + dateStr(L.due);
  };
  const abroad = L => /USA|UK|Canada/.test(L.place);

  // ---- shared screens ----
  const row = L => {
    const late = lateDays(L) > 0;
    const tag = L.stage === 'lost' ? '<span class="pill lost">Dropped</span>' : isOpen(L) ? `<span class="pill ${late ? 'late' : waiting(L) ? 'due' : 'ok'}">${dueLabel(L)}</span>` : '<span class="pill paid">' + STAGE[L.stage] + '</span>';
    return `<a class="row" href="#/buyer/${L.id}">
      <div class="row-main"><b>${esc(L.name)}</b><span>${L.stage === 'lost' ? esc(L.reason) : esc(why(L))}</span></div>
      <div class="row-side"><span class="num">${N(naira(value(L)))}</span>${tag}</div></a>`;
  };
  const sortCalls = arr => arr.slice().sort((a, b) => lateDays(b) - lateDays(a) || value(b) - value(a));

  function listScreen(key) {
    const R = report();
    let title, sub, items;
    const g = R.gaps.find(x => x.key === key);
    if (g) { title = g.title; sub = g.open.length + ' still open, ' + g.lost.length + ' dropped'; items = sortCalls(g.open).concat(g.lost); }
    else if (key === 'waiting') { title = 'Waiting on a call'; sub = R.waiting.length + ' buyers, ' + N(naira(R.waitingValue)) + ' of plots'; items = sortCalls(R.waiting); }
    else if (key === 'paid') { title = 'Paid'; sub = N(naira(R.collected)) + ' collected'; items = R.paid; }
    else if (key === 'all') { title = 'All enquiries'; sub = R.total + ' in the last 30 days'; items = S.leads.slice().sort((a, b) => ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage)); }
    else if (key.startsWith('agent-')) { const id = key.slice(6); title = agentName(id); sub = 'All buyers on this desk'; items = sortCalls(S.leads.filter(x => x.agent === id && isOpen(x))).concat(S.leads.filter(x => x.agent === id && !isOpen(x))); }
    return `<section class="page">${back()}<h1 class="h1">${title}</h1><p class="sub">${sub}</p><div class="list">${items.map(row).join('') || '<p class="empty">Nobody here.</p>'}</div></section>`;
  }

  function agentScreen() {
    const id = S.agent;
    const mine = sortCalls(S.leads.filter(x => x.agent === id && waiting(x)));
    const later = S.leads.filter(x => x.agent === id && isOpen(x) && !waiting(x));
    const late = mine.filter(x => lateDays(x) > 0).length;
    return `<section class="page agent">
      <div class="chips">${AGENTS.map(a => `<button class="chip ${a.id === id ? 'on' : ''}" data-agent="${a.id}">${first(a.name)}</button>`).join('')}</div>
      <p class="eyebrow">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
      <h1 class="h1">${first(agentName(id))}, call these ${mine.length} today</h1>
      <p class="sub">${late ? late + ' are late. ' : ''}${N(naira(sum(mine, value)))} of plots between them.${S.doneToday ? ' You logged ' + S.doneToday + ' so far.' : ''}</p>
      <div class="list calls">${mine.map(row).join('') || '<p class="empty">All caught up. Nice.</p>'}</div>
      ${later.length ? `<h2 class="h2">Coming up</h2><div class="list">${later.map(row).join('')}</div>` : ''}
      <button class="btn ghost wide" data-act="add">+ New enquiry</button>
    </section>`;
  }

  function buyerScreen(id) {
    const L = S.leads.find(x => x.id === id);
    if (!L) return listScreen('all');
    const reach = L.stage === 'lost' ? L.dropAt : L.stage;
    const idx = ORDER.indexOf(reach);
    const dots = ['Enquired', 'Spoke', 'Booked', 'Inspected', 'Deposit', 'Paid'].map((s, i) => `<li class="${i <= idx ? 'done' : ''} ${i === idx ? 'now' : ''}">${s}</li>`).join('');
    const late = lateDays(L);
    const next = L.stage === 'lost' ? `<div class="next lost"><b>Dropped</b><span>${esc(L.reason)}</span></div>`
      : isOpen(L) ? `<div class="next ${late ? 'late' : ''}"><b>${dueLabel(L)}</b><span>${esc(why(L))}${abroad(L) ? '. Lives abroad, check the time there before calling' : ''}.</span></div>`
      : `<div class="next ok"><b>${N(naira(L.paid))} paid</b><span>${L.stage === 'deposit' ? 'On the 12-month plan. Balance ' + N(naira(value(L) - L.paid)) + '.' : 'Plot fully paid.'}</span></div>`;
    return `<section class="page buyer">${back()}
      <p class="eyebrow">${esc(L.source)} enquiry &middot; ${esc(agentName(L.agent))}</p>
      <h1 class="h1">${esc(L.name)}</h1>
      <p class="sub">${esc(L.place)} &middot; ${L.plot}sqm, ${ESTATE} &middot; <span class="num">${N(naira(value(L)))}</span></p>
      <ol class="steps">${dots}</ol>
      ${next}
      ${isOpen(L) || L.stage === 'deposit' ? `<div class="actions">
        <button class="btn ghost" data-act="dial">Call</button>
        <button class="btn ghost" data-act="wa">WhatsApp</button>
        <button class="btn main" data-act="log" data-id="${L.id}">Log call</button></div>` : ''}
      <h2 class="h2">What has happened</h2>
      <ol class="tl">${L.log.slice().reverse().map(e => `<li><time>${dateStr(e.t)}</time><p>${esc(N(e.text))}</p><small>${esc(AGENTS.some(a => a.id === e.by) ? agentName(e.by) : e.by)}</small></li>`).join('')}</ol>
    </section>`;
  }

  const back = () => `<button class="back" data-act="back" aria-label="Back">&larr; Back</button>`;

  // ---- sheets ----
  function sheet(html, onMount) {
    const root = document.getElementById('sheet-root');
    root.innerHTML = `<div class="scrim" data-act="close"></div><div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    root.classList.add('open');
    const sh = root.querySelector('.sheet');
    onMount && onMount(sh);
    const f = sh.querySelector('input,textarea,button'); f && f.focus({ preventScroll: true });
  }
  const closeSheet = () => { const r = document.getElementById('sheet-root'); r.classList.remove('open'); r.innerHTML = ''; };

  const plusDays = n => new Date(today0() + n * DAY).toISOString().slice(0, 10);
  function logSheet(L) {
    const opts = L.stage === 'deposit' ? [['full', 'Paid the balance in full']] : [
      ['noanswer', 'No answer'],
      ['spoke', 'Spoke, call again later'],
      ...(['new', 'talking'].includes(L.stage) ? [['booked', 'Booked an inspection']] : []),
      ...(L.stage !== 'inspected' ? [['inspected', 'Has inspected']] : []),
      ['deposit', 'Paid the N3M deposit'],
      ['lost', 'Not interested']
    ];
    sheet(`<h2 class="h2">Log call: ${esc(L.name)}</h2>
      <div class="opts">${opts.map(([v, t], i) => `<label class="opt"><input type="radio" name="o" value="${v}" ${i === 0 ? 'checked' : ''}><span>${N(t)}</span></label>`).join('')}</div>
      <label class="fld" id="f-date"><span>Next call</span><input type="date" name="d" value="${plusDays(2)}"></label>
      <label class="fld"><span id="f-note-l">What did they say?</span><textarea name="n" rows="2" placeholder="One short line"></textarea></label>
      <p class="err" id="err"></p>
      <div class="actions"><button class="btn ghost" data-act="close">Cancel</button><button class="btn main" data-act="save" data-id="${L.id}">Save</button></div>`, sh => {
      const sync = () => {
        const o = sh.querySelector('[name=o]:checked').value;
        sh.querySelector('#f-date').style.display = ['spoke', 'booked', 'inspected'].includes(o) ? '' : 'none';
        sh.querySelector('#f-date span').textContent = o === 'booked' ? 'Inspection date' : 'Next call';
        sh.querySelector('#f-note-l').textContent = o === 'lost' ? 'Why? (needed)' : o === 'noanswer' ? 'Note (optional)' : 'What did they say?';
      };
      sh.addEventListener('change', sync); sync();
    });
  }

  function saveLog(id) {
    const sh = document.querySelector('.sheet'), L = S.leads.find(x => x.id === id);
    const o = sh.querySelector('[name=o]:checked').value;
    const note = sh.querySelector('[name=n]').value.trim();
    const d = sh.querySelector('[name=d]').value;
    const err = sh.querySelector('#err');
    if (o !== 'noanswer' && !note) { err.textContent = 'Add one short line so the next person knows what happened.'; return; }
    const dueAt = d ? +new Date(d + 'T00:00:00') : today0() + 2 * DAY;
    if (['spoke', 'booked', 'inspected'].includes(o) && dueAt < today0()) { err.textContent = 'Pick today or a later date.'; return; }
    const before = report().waitingValue;
    const who = S.role === 'agent' ? S.agent : L.agent;
    const add = text => L.log.push({ t: Date.now(), by: who, text });
    if (o === 'noanswer') { L.attempts++; L.due = today0() + DAY; add('Called. No answer.' + (note ? ' ' + note : '')); }
    if (o === 'spoke') { if (L.stage === 'new') L.stage = 'talking'; L.due = dueAt; add('Spoke. ' + note); }
    if (o === 'booked') { L.stage = 'booked'; L.due = dueAt + DAY; add('Inspection booked for ' + dateStr(dueAt) + '. ' + note); }
    if (o === 'inspected') { L.stage = 'inspected'; L.due = dueAt; add('Inspected the site. ' + note); }
    if (o === 'deposit') { L.stage = 'deposit'; L.paid = DEPOSIT; L.due = null; add('Deposit of N3,000,000 received. ' + note); }
    if (o === 'full') { L.stage = 'full'; L.paid = value(L); add('Paid in full. ' + note); }
    if (o === 'lost') { L.dropAt = L.stage; L.stage = 'lost'; L.reason = note; L.due = null; add('Dropped. ' + note); }
    S.doneToday++; save(); closeSheet();
    const after = report().waitingValue;
    toast(after !== before ? 'Saved. Waiting on a call: ' + N(naira(after)) + ' (was ' + N(naira(before)) + ')' : 'Saved to ' + first(L.name) + "'s story.");
    render();
  }

  function addSheet() {
    sheet(`<h2 class="h2">New enquiry</h2>
      <label class="fld"><span>Name</span><input name="name" autocomplete="off" placeholder="Mr. / Mrs. ..."></label>
      <label class="fld"><span>Phone</span><input name="phone" inputmode="tel" placeholder="0803 ..."></label>
      <div class="two"><label class="fld"><span>Plot</span><select name="plot"><option value="300">300sqm</option><option value="500">500sqm</option></select></label>
      <label class="fld"><span>Came from</span><select name="src">${['Instagram', 'WhatsApp', 'Website', 'Referral', 'TikTok'].map(s => `<option>${s}</option>`).join('')}</select></label></div>
      <p class="err" id="err"></p>
      <div class="actions"><button class="btn ghost" data-act="close">Cancel</button><button class="btn main" data-act="addsave">Add</button></div>`);
  }
  function saveAdd() {
    const sh = document.querySelector('.sheet'), v = n => sh.querySelector(`[name=${n}]`).value.trim();
    const err = sh.querySelector('#err'), digits = v('phone').replace(/\D/g, '').slice(-10);
    if (!v('name')) { err.textContent = 'Add a name.'; return; }
    if (digits.length < 10) { err.textContent = 'Add a full phone number.'; return; }
    const dup = S.leads.find(x => x.phone.replace(/\D/g, '').slice(-10) === digits);
    if (dup) { err.innerHTML = `Already on the desk: <a href="#/buyer/${dup.id}">${esc(dup.name)}</a> (${esc(agentName(dup.agent))}).`; return; }
    const id = 'b' + (S.leads.length + 1) + 'x' + Date.now().toString(36).slice(-3);
    const agent = S.role === 'agent' ? S.agent : 'tobi';
    S.leads.push({ id, name: v('name'), place: 'Lagos', source: v('src'), plot: +v('plot'), agent, stage: 'new', attempts: 0, paid: 0, due: today0(), dropAt: null, reason: '', phone: v('phone'), log: [{ t: Date.now(), by: v('src'), text: 'Enquiry from ' + v('src') + ': ' + v('plot') + 'sqm plot, ' + ESTATE + '.' }] });
    save(); closeSheet(); toast('Added. It is on ' + first(agentName(agent)) + "'s list for today."); render();
  }

  let tt;
  function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }

  // ---- shell ----
  let depth = 0;
  let V; // variant hooks: { ceo(R) }
  function shell() {
    return `<header class="top"><a class="brand" href="#/"><span class="mark">Z</span><span>Zuzlon <em>Lead desk</em></span></a>
      <div class="seg" role="tablist"><button role="tab" aria-selected="${S.role === 'ceo'}" data-role="ceo">CEO</button><button role="tab" aria-selected="${S.role === 'agent'}" data-role="agent">Agent</button></div></header>
      <div id="view"></div>
      <footer class="demo">Demo. The estate and prices are Zuzlon's own. Buyers and agents are made up. <button data-act="reset">Reset</button></footer>`;
  }
  let lastHash = null;
  function render() {
    const h = location.hash.replace(/^#\/?/, '');
    const [a, b] = h.split('/');
    const view = document.getElementById('view');
    let html;
    if (a === 'buyer') html = buyerScreen(b);
    else if (a === 'list') html = listScreen(b);
    else html = S.role === 'agent' ? agentScreen() : V.ceo(report());
    view.innerHTML = html;
    document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-selected', x.dataset.role === S.role));
    if (h !== lastHash) { window.scrollTo(0, 0); view.firstElementChild && view.firstElementChild.classList.add('enter'); }
    lastHash = h;
    V.after && V.after(view);
  }

  function start(variant) {
    V = variant;
    document.getElementById('app').innerHTML = shell();
    document.addEventListener('click', e => {
      const t = e.target.closest('[data-act],[data-role],[data-agent]');
      if (!t) return;
      if (t.dataset.role) { S.role = t.dataset.role; save(); location.hash = '#/'; render(); return; }
      if (t.dataset.agent) { S.agent = t.dataset.agent; S.doneToday = 0; save(); render(); return; }
      const act = t.dataset.act;
      if (act === 'back') { if (depth > 0) { depth -= 2; history.back(); } else location.hash = '#/'; }
      if (act === 'log') logSheet(S.leads.find(x => x.id === t.dataset.id));
      if (act === 'save') saveLog(t.dataset.id);
      if (act === 'close') closeSheet();
      if (act === 'add') addSheet();
      if (act === 'addsave') saveAdd();
      if (act === 'dial' || act === 'wa') toast('In the live desk this opens ' + (act === 'wa' ? 'WhatsApp' : 'the phone dialer') + ' with their number.');
      if (act === 'reset' && confirm('Reset the demo to the start?')) { localStorage.removeItem(KEY); S = { leads: build(), role: 'ceo', agent: 'kunle', doneToday: 0 }; save(); location.hash = '#/'; render(); toast('Back to the start.'); }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
    window.addEventListener('hashchange', () => { depth++; closeSheet(); render(); });
    render();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  window.Desk = { start, report, naira, N, esc, AGENTS, STAGE, ESTATE, PRICE, agentName, first, sum, value, lateDays, row, sortCalls, toast, S: () => S };
})();
