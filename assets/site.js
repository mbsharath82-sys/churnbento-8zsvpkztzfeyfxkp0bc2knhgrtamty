/* Churnaut site. No dependencies.
   1. fit()     stretches type to the exact width of its panel using the font's width axis
   2. render()  adapts the page: layout and paint come from [data-role] in CSS, words from COPY
   3. the rest  small working pieces of the product */
(() => {
const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 999px)');
const wait = ms => new Promise(r => setTimeout(r, ms));
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

/* ── state: stays in this browser ── */
const KEY = 'churnaut-demo';
const ROLES = { founder: 'a founder', sdr: 'an SDR leader', revops: 'RevOps' };
const state = { role: '', company: '', generic: false };
try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (ROLES[s.role]) state.role = s.role; if (typeof s.company === 'string') state.company = s.company.slice(0, 24); } catch {}
const fromLink = /^#for-(founder|sdr|revops)$/.exec(location.hash);
if (fromLink) state.role = fromLink[1];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ role: state.role, company: state.company })); } catch {} };
const version = () => state.generic ? '' : state.role || (state.company ? 'guest' : '');

/* ── words. {co} is the typed company; *stars* mark what changed. The generic words live in the HTML. ── */
const COPY = {
  founder: {
    h1: ['You pitch every prospect *differently.* Now your website does too.', 'You pitch every prospect *differently.* Now *{co}’s* website does too.'],
    sub: 'Churnaut recognises the prospects you’re already contacting and shows each one their own headline, case study, logos and CTA. Plans start at $199 a month.',
    pick: 'You’re a founder. The page moved.', link: 'It starts with a link', swap: 'What each prospect sees', alert: 'You hear about it in Slack',
    setup: 'Live before your next call', ip: 'No IP guessing', price: 'Starter $199', pricesub: '500 clicks, 1 domain and HubSpot sync.',
    how: 'You already know what each prospect cares about. This is how your website finds out too.',
    ch: 'Send it the way you’d send it anyway. The only thing that changes is the end of the link.',
    al: 'You can’t watch every visit. Scout AI sends the account owner a short summary instead. It’s included in Growth.',
    ipl: 'Your buyers work from home. Move Priya around and see who still recognises them.',
    se: 'Paste it, connect your CRM, write one rule. It takes less time than your next stand-up.',
    pr: 'Three plans, billed monthly in US dollars. Start with the clicks you expect, not the seats you have.',
    de: 'Bring one prospect you’re trying to win. We’ll show you what they’d see.',
  },
  sdr: {
    h1: ['Your reps personalise the *message.* Now the *page* matches.', '*{co}’s* reps personalise the *message.* Now the *page* matches.'],
    sub: 'Every link your team sends carries a token. The click opens a page about that prospect, and the account owner gets a Slack summary of the visit.',
    pick: 'You lead SDRs. The page moved.', link: 'Email to Priya', swap: 'What they land on', alert: 'What your reps get back',
    setup: 'One script', setupsub: 'About 2KB, added once.', ip: 'Works for buyers at home', ipsub: 'The link does the recognising.', price: 'Scout AI from $399', pricesub: 'In the Growth plan, with 5,000 clicks a month.',
    how: 'Your reps change nothing about how they send. The link does the work after the click.',
    ch: 'Your reps stay in the tools they use. One prospect, one token, on any channel.',
    al: 'Reps see what a prospect read before they follow up. Scout AI writes the summary and it’s included in Growth.',
    ipl: 'Your prospects aren’t sitting on the office network. Move Priya and see what survives.',
    se: 'Someone on your web team pastes one line. Your reps don’t install anything.',
    pr: 'Count the tokenised links your team expects to be clicked, then pick the plan that covers them.',
    de: 'Bring one sequence your team is running. We’ll show you the page at the end of it.',
  },
  revops: {
    h1: ['Your CRM knows *who’s clicking.* Now your website does too.', '*{co}’s* CRM knows *who’s clicking.* Now its website does too.'],
    sub: 'The token in the link is matched to the CRM record. The match comes from your own data, so nobody guesses a company from an IP address.',
    pick: 'You run RevOps. The page moved.', link: 'The token is the join key', swap: 'The swap', alert: 'Slack alerts',
    setup: 'One 2KB script in the head', ip: 'A match, not a guess from an IP address', ipsub: 'Remote buyers resolve the same way as office buyers.',
    price: 'From $199', pricesub: 'A month, with HubSpot sync.',
    how: 'One ID travels from the link to the CRM and back to the page. Here is each hop.',
    ch: 'Add the token wherever your tools can merge a field into a link.',
    al: 'The visit is tied to a known record, so Scout AI can name the person, not just the company.',
    ipl: 'Same person, four networks. Compare what each method can write to a record.',
    se: 'You mark what may change, then write rules against CRM fields. Everything else on the page stays put.',
    pr: 'HubSpot on Starter. Pipedrive and Zoho from Growth. Every CRM integration on Pro.',
    de: 'Tell us your CRM and the fields you trust. We’ll show you a rule running on them.',
  },
  guest: {
    h1: '*{co}’s* website, rewritten for each prospect you contact.',
    pick: 'The page now knows {co}', swap: 'A prospect at {co}, recognised', alert: 'Someone at {co} clicked',
    ip: 'No IP guessing', ipsub: 'You typed {co}. A prospect’s link would have said it.',
    de: 'Tell us {co}’s domain and CRM. We’ll show you the swap on a page like yours.',
  },
};
const ORDER = {
  '': ['how', 'channels', 'alerts', 'ip', 'setup', 'pricing', 'faq', 'demo'],
  founder: ['how', 'pricing', 'setup', 'alerts', 'channels', 'ip', 'faq', 'demo'],
  sdr: ['channels', 'alerts', 'how', 'pricing', 'ip', 'setup', 'faq', 'demo'],
  revops: ['setup', 'ip', 'how', 'channels', 'alerts', 'pricing', 'faq', 'demo'],
  guest: ['how', 'alerts', 'channels', 'ip', 'setup', 'pricing', 'faq', 'demo'],
};
const NAMES = { how: 'How it works', channels: 'Channels', alerts: 'Sales alerts', ip: 'Versus IP tools', setup: 'Setup', pricing: 'Pricing' };
const TILES = { 't-lead': 'Headline', 't-pick': 'This menu', 't-link': 'Links', 't-swap': 'Page swap', 't-alert': 'Slack alert', 't-setup': 'Setup', 't-crm': 'CRM record', 't-ip': 'Versus IP tools', 't-price': 'Pricing' };
const PARTS = { 't-link': ['t-link', 't-link2', 't-link3'], 't-price': ['t-price', 't-price2', 't-price3'] };
const keyed = $$('[data-k]'), generic = new Map(keyed.map(e => [e, e.textContent]));
const wording = (k, el, v = version()) => {
  let t = COPY[v]?.[k]; if (t === undefined) return generic.get(el);
  if (Array.isArray(t)) t = t[state.company ? 1 : 0];
  return t.replaceAll('{co}', state.company);
};

/* ── 1. fit ── */
const STOPS = [50, 75, 100, 125, 150], widthCache = new Map();
const probe = document.createElement('span');
probe.setAttribute('aria-hidden', 'true');
probe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font:800 100px Anybody;letter-spacing:-.015em';
/* natural width of each string at 100px, at five stops on the width axis */
function measure(strings) {
  const need = [...new Set(strings)].filter(s => !widthCache.has(s)); if (!need.length) return;
  probe.replaceChildren(...need.flatMap(s => STOPS.map(w => { const e = document.createElement('span'); e.style.cssText = `position:absolute;font-stretch:${w}%`; e.textContent = s; return e; })));
  document.body.append(probe);
  const kids = [...probe.children].map(e => e.getBoundingClientRect().width / 100);
  need.forEach((s, i) => widthCache.set(s, kids.slice(i * 5, i * 5 + 5)));
  probe.remove();
}
/* font-stretch (50..150) at which a string at `size` is `W` wide */
function stretchFor(s, size, W) {
  const w = widthCache.get(s), t = W / size;
  if (t <= w[0]) return 50; if (t >= w[4]) return 150;
  const i = w.findIndex(x => x >= t);
  return STOPS[i - 1] + 25 * (t - w[i - 1]) / (w[i] - w[i - 1]);
}
const words = str => { let on = false; return str.split(/\s+/).filter(Boolean).map(w => { const a = w.startsWith('*'), z = w.endsWith('*'); if (a) on = true; const o = { t: w.replaceAll('*', ''), m: on }; if (z) on = false; return o; }); };
/* choose line breaks and size: biggest type whose every line can reach both walls */
function solve(ws, W, H, max, lh, maxLines, minLines = 1) {
  const n = ws.length, join = (a, b) => ws.slice(a, b).map(w => w.t).join(' ');
  const all = []; for (let a = 0; a < n; a++) for (let b = a + 1; b <= n; b++) all.push(join(a, b));
  measure(all);
  let best = null;
  const walk = (a, lines) => {
    if (a === n) {
      if (lines.length < minLines) return;
      const ls = lines.map(([x, y]) => widthCache.get(join(x, y)));
      const size = Math.min(max, H / (lines.length * lh + .06), ...ls.map(w => W / (w[0] + (w[1] - w[0]) * (narrow.matches ? .5 : .75))));
      let score = size;
      for (const w of ls) { const reach = Math.min(1, size * w[4] / W), tight = size * w[1] > W ? .06 : 0; score *= (1 - (1 - reach) * .55) * (1 - tight); }
      if (!best || score > best.score) best = { score, size, lines };
      return;
    }
    if (lines.length === maxLines) return;
    for (let b = a + 1; b <= n; b++) walk(b, [...lines, [a, b]]);
  };
  walk(0, []);
  return best;
}
function fit(el, raw, enter) {
  const spec = el.dataset.fit; if (spec === undefined) return;
  raw ??= el.dataset.raw ?? el.textContent.trim(); el.dataset.raw = raw;
  const ws = words(raw), box = el.closest('.pane, .skin'), inBox = el.parentElement, cs = getComputedStyle(inBox);
  let W = inBox.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), H, max, lh = .93, lines = 7;
  if (W < 40) return;
  if (spec === 'lead') { el.replaceChildren(); el.style.fontSize = ''; H = el.clientHeight - 2; max = 260; lh = .88; }
  else {
    const [share, cap] = spec.split(' ').map(Number); max = cap;
    const inPane = box.classList.contains('pane');
    H = inPane ? (inBox.clientHeight - parseFloat(cs.paddingTop) * 2) * share : innerHeight * (narrow.matches ? .5 : .62) * share;
    if (!inPane && share === 1 && !narrow.matches) lines = ws.length > 6 ? 2 : 1;
  }
  const best = solve(ws, W, Math.max(24, H), max, lh, lines, +el.dataset.min || 1);
  el.style.fontSize = best.size.toFixed(2) + 'px'; el.style.lineHeight = lh;
  el.replaceChildren(...best.lines.flatMap(([a, b], i) => {
    const s = document.createElement('span'), txt = ws.slice(a, b).map(w => w.t).join(' '); s.className = 'ln' + (enter ? first ? ' enter first' : ' enter' : ''); s.style.setProperty('--n', i);
    s.style.fontStretch = stretchFor(txt, best.size, W - .5).toFixed(2) + '%';
    for (let k = a; k < b; k++) { if (k > a) s.append(' '); if (ws[k].m) { const p = s.lastChild; let m = document.createElement('mark'); m.textContent = ws[k].t; if (k > a && ws[k - 1].m) { p?.remove(); s.lastChild.append(' ' + ws[k].t); } else s.append(m); } else s.append(ws[k].t); }
    return i ? [' ', s] : [s];
  }));
  el.classList.add('fitted');
}
/* the split headline: fixed size and breaks, so only the stretch changes as the wall moves */
const HALVES = { wide: { us: ['It reads the link,'], ip: ['not the IP', 'address'] }, tall: { us: ['It reads', 'the link,'], ip: ['not the IP', 'address'] } };
function fitHalves() {
  const HALF = narrow.matches ? HALVES.tall : HALVES.wide;
  const box = $('.versus'), W = box.clientWidth, k = parseFloat(getComputedStyle(box).getPropertyValue('--k')), stack = narrow.matches;
  measure(Object.values(HALF).flat());
  for (const id in HALF) {
    const el = $(`[data-half=${id}]`), pad = parseFloat(getComputedStyle(el).paddingLeft) * 2 + 3, share = id === 'us' ? 1 - k : k, least = id === 'us' ? .54 : .27;
    const wide = stack ? W - pad : W * share - pad, tight = stack ? W - pad : W * least - pad, at = l => { const w = widthCache.get(l); return w[0] + (w[1] - w[0]) * (stack ? 1 : .6); };
    const size = Math.min(...HALF[id].map(l => tight / at(l)), stack ? 96 : 210);
    if ($$('.ln', el).map(x => x.textContent).join() !== HALF[id].join()) el.replaceChildren(...HALF[id].flatMap((l, i) => { const x = document.createElement('span'); x.className = 'ln'; x.textContent = l; return i ? [' ', x] : [x]; }));
    el.style.fontSize = size.toFixed(1) + 'px'; $$('.ln', el).forEach((x, i) => x.style.fontStretch = stretchFor(HALF[id][i], size, wide).toFixed(1) + '%');
  }
}
/* the link line: one string, one stretch */
function fitUrl(el) {
  const box = el.closest('.in'), cs = getComputedStyle(box), W = box.clientWidth - parseFloat(cs.paddingLeft) * 2, H = box.clientHeight; if (W < 60) return;
  el.style.fontSize = '100px';
  const w = STOPS.map(s => { el.style.fontStretch = s + '%'; return el.getBoundingClientRect().width / 100; });
  const size = Math.min(W / (w[0] + (w[1] - w[0]) * .7), H * .42, 96), t = W / size;
  let i = w.findIndex(x => x >= t); const st = i < 1 ? (i === 0 ? 50 : 150) : STOPS[i - 1] + 25 * (t - w[i - 1]) / (w[i] - w[i - 1]);
  el.style.fontSize = size.toFixed(1) + 'px'; el.style.fontStretch = st.toFixed(1) + '%';
}
const fits = $$('[data-fit]');
const refit = () => { fits.forEach(e => e.dataset.k === 'h1' || e.closest('[inert]') || fit(e)); $$('.board .url').forEach(fitUrl); };

/* ── 2. render ── */
const board = $('#top'), main = $('#main'), h1 = $('h1'), dock = $('.dock'), diff = $('#diff');
const tiles = $$('.board .tile'); tiles.forEach((t, i) => t.style.setProperty('--i', i));
const nameOf = t => [...t.classList].find(c => c.startsWith('t-'));
/* read every layout straight from the stylesheet, so the "what changed" list can't drift from the design.
   Done up front: measuring switches transitions off, which would cancel a wall already on the move. */
let AREAS = {};
const survey = () => { AREAS = Object.fromEntries(Object.keys(ORDER).map(v => [v, areas(v)])); };
function areas(v) {
  const keep = root.dataset.role, all = 24 * 16, out = {};
  root.classList.add('still'); v ? root.dataset.role = v : delete root.dataset.role;
  const b = getComputedStyle(board), total = b.getPropertyValue('--cols') * b.getPropertyValue('--rows');
  tiles.forEach(t => { const c = getComputedStyle(t); out[nameOf(t)] = c.getPropertyValue('--w') * c.getPropertyValue('--h') / total * 100; });
  keep ? root.dataset.role = keep : delete root.dataset.role; void board.offsetWidth; root.classList.remove('still');
  return out;
}
function setInert() { tiles.forEach(t => { const c = getComputedStyle(t); t.inert = !(c.getPropertyValue('--w') * c.getPropertyValue('--h')); }); }
function reorder(v) {
  const secs = ORDER[v].map(id => $('#' + id)); if (secs.every((s, i) => main.children[i + 1] === s)) return;
  /* keep whatever the visitor is reading exactly where it is */
  const anchor = [board, ...secs].find(s => { const r = s.getBoundingClientRect(); return r.top <= 120 && r.bottom > 120; }), y = anchor?.getBoundingClientRect().top;
  main.append(...secs);
  if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - y, behavior: 'instant' });
}
const co = () => !state.generic && state.company || 'Fernhollow Foods';
let ticket = 0, first = true;
async function render() {
  const mine = ++ticket, v = version(), move = !first && !calm.matches;
  if (move) {
    root.classList.add('shift'); $('.versus').classList.add('fade');
    const g = h1.cloneNode(true), r = h1.getBoundingClientRect(), p = h1.parentElement.getBoundingClientRect();
    $$('.t-lead .leaving').forEach(x => x.remove()); g.removeAttribute('data-k'); g.setAttribute('aria-hidden', 'true'); g.className = 'leaving fitted'; g.style.cssText += `;left:${r.left - p.left}px;top:${r.top - p.top}px;width:${r.width}px`;
    h1.parentElement.append(g); h1.style.visibility = 'hidden';
    $$('.ln', g).forEach((l, i, a) => l.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-.35em)', opacity: 0 }], { duration: 170, delay: i * 14, easing: 'ease-in', fill: 'both' }));
    await Promise.all([wait(190), headFont(1500)]); g.remove(); if (mine !== ticket) return;
  } else if (!first) { await headFont(1500); if (mine !== ticket) return; }
  v ? root.dataset.role = v : delete root.dataset.role;
  reorder(v); setInert();
  keyed.forEach(e => { const t = wording(e.dataset.k, e); if (e === h1) return; e.dataset.fit === undefined ? e.textContent = t.replaceAll('*', '') : e.dataset.raw = t; });
  $$('[data-x=co]').forEach(e => e.textContent = co());
  const site = !state.generic && state.company ? state.company.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'your-site' : 'brindle';
  $$('[data-x=site]').forEach(e => e.textContent = site);
  $$('[data-x=ph]').forEach(e => e.textContent = !state.generic && state.company ? `Route planning for ${state.company}` : 'Every chilled drop, on time');
  h1.style.visibility = ''; fit(h1, wording('h1', h1), !calm.matches); refit();
  if (v) showWho('priya'); else if (!first) showWho('none');
  $$('[data-role-pick]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rolePick === state.role));
  mail(v); setNet($('.versus').dataset.net); openChannel(v === 'sdr' ? 'ch-li' : v === 'revops' ? 'ch-news' : 'ch-email');
  if (v) setClicks({ founder: 24, sdr: 62, revops: 88 }[v] ?? 56);
  /* the dock */
  const any = state.role || state.company; dock.hidden = !any;
  $('[data-generic]').setAttribute('aria-checked', state.generic); $('[data-generic]').textContent = state.generic ? 'Show my version' : 'Show generic';
  listChanges(); steps(true);
  root.classList.remove('shift'); $('.versus').classList.remove('fade');
  if (!first) $('[data-status]').textContent = state.generic ? 'Showing the generic page.' : v ? `Page adapted for ${state.role ? ROLES[state.role] : state.company}. ${$('[data-count]').textContent} things changed.` : 'Page reset.';
  first = false;
}
function listChanges() {
  const v = state.role || (state.company ? 'guest' : ''); if (!v) return;
  const a = AREAS[''], b = AREAS[v], rows = []; let words = 0;
  const sum = (o, k) => (PARTS[k] || [k]).reduce((s, x) => s + (o[x] || 0), 0);
  for (const k in TILES) {
    const x = Math.round(sum(a, k)), y = Math.round(sum(b, k)), el = $('.' + k); el.dataset.was = '';
    if (x === y) continue;
    const split = PARTS[k] && !(b[k + '2'] === 0);
    rows.push([TILES[k] + (split ? ', split into 3' : x ? '' : ', new'), `${x}% to ${y}%`, Math.abs(x - y)]);
    if (!state.generic) el.dataset.was = x ? `Was ${x}%, now ${y}%` : 'New for you';
  }
  rows.sort((p, q) => q[2] - p[2]);
  keyed.forEach(e => { const w = COPY[v]?.[e.dataset.k]; if (w !== undefined) words++; });
  const moved = ORDER[v].filter((id, i) => ORDER[''][i] !== id && NAMES[id]);
  if (moved.length) rows.push([ORDER[v][0] === ORDER[''][0] ? 'Sections reordered' : `${NAMES[ORDER[v][0]]} section comes first`, `${moved.length} moved`]);
  rows.push(['Pieces of text rewritten', String(words)]);
  $('[data-diff-h]').textContent = state.role ? `Changed for ${ROLES[state.role]}` : `Changed for ${state.company}`;
  $('[data-diff]').replaceChildren(...rows.map(([l, r]) => { const li = document.createElement('li'), s = document.createElement('span'), t = document.createElement('b'); s.textContent = l; t.textContent = r; li.append(s, t); return li; }));
  $('[data-count]').textContent = rows.length - 1 + words;
}
diff.addEventListener('toggle', e => root.classList.toggle('diffing', e.newState === 'open'));

/* controls */
$$('[data-role-pick]').forEach(b => b.addEventListener('click', () => { state.role = state.role === b.dataset.rolePick ? '' : b.dataset.rolePick; state.generic = false; save(); note(state.role ? `Chose ${b.textContent}` : 'Cleared the role'); render(); }));
const field = $('#company'); field.value = state.company;
$('.company').addEventListener('submit', e => { e.preventDefault(); const c = field.value.trim().replace(/[*{}]/g, '').replace(/\s+/g, ' ').slice(0, 24); if (c === state.company) return; state.company = c; state.generic = false; save(); if (narrow.matches) field.blur(); note(c ? 'Typed a company name' : 'Cleared the company'); render(); });
$('[data-generic]').addEventListener('click', () => { state.generic = !state.generic; if (state.generic) note('Compared with the generic page'); render(); });
$('[data-reset]').addEventListener('click', () => { state.role = state.company = ''; state.generic = false; field.value = ''; save(); diff.hidePopover?.(); if (/^#for-/.test(location.hash)) history.replaceState(null, '', location.pathname); render(); });
async function copy(btn, text) { const t = btn.textContent; try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Copy failed'; } setTimeout(() => btn.textContent = t, 1600); }
$('[data-copy-link]').addEventListener('click', e => copy(e.currentTarget, location.href.split('#')[0] + (state.role ? '#for-' + state.role : '')));
$('[data-copy-mail]').addEventListener('click', e => copy(e.currentTarget, 'contact@churnaut.com'));
$('[data-copy-code]').addEventListener('click', e => copy(e.currentTarget, $('.tp:not([hidden]) code').textContent));
addEventListener('hashchange', () => { const m = /^#for-(founder|sdr|revops)$/.exec(location.hash); if (m && m[1] !== state.role) { state.role = m[1]; state.generic = false; save(); render(); } });

/* ── 3. working pieces ── */
/* swap: one panel text slides out, the next slides in */
const WHO = {
  none: { h: () => 'Route planning for busy depots', c: 'Case study: Pell Haulage', l: ['Varno', 'Tollgate', 'Pell'], a: 'See how it works' },
  priya: { h: () => !state.generic && state.company ? `Route planning for ${state.company}` : 'Every chilled drop, on time', c: 'Case study: Larkmoor Dairy', l: ['Larkmoor', 'Frostwell', 'Greycombe'], a: 'Plan a chilled route' },
  tom: { h: () => 'Same-day runs for every pharmacy', c: 'Case study: Wexcombe Chemists', l: ['Wexcombe', 'Dispenso', 'Hallam'], a: 'Map your branches' },
};
const mini = $('[data-mini]');
function showWho(id) {
  const w = WHO[id]; $$('[data-who]').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === id));
  const next = { h: w.h(), c: w.c, l: w.l, a: w.a };
  mini.classList.toggle('hit', id !== 'none');
  for (const k in next) {
    const p = $(`[data-part=${k}]`, mini), old = p.lastElementChild, s = document.createElement('span');
    if (Array.isArray(next[k])) s.append(...next[k].map(x => { const i = document.createElement('i'); i.textContent = x; return i; })); else s.textContent = next[k];
    if (old.textContent === s.textContent) continue;
    [...p.children].slice(0, -1).forEach(x => x.remove()); p.append(s);
    if (calm.matches || !s.animate) { old.remove(); continue; }
    const d = { h: 0, c: 70, l: 140, a: 210 }[k], o = { duration: 520, delay: d, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
    old.animate([{ transform: 'none' }, { transform: 'translateY(-160%)' }], o).finished.then(() => old.remove(), () => {}); s.animate([{ transform: 'translateY(160%)' }, { transform: 'none' }], o);
  }
}
$$('[data-who]').forEach(b => b.addEventListener('click', () => { showWho(b.dataset.who); note('Swapped the example page'); }));

/* tokenising a link */
const ABC = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newToken = () => [...crypto.getRandomValues(new Uint8Array(8))].map(n => ABC[n % ABC.length]).join('');
$('[data-new-token]').addEventListener('click', async () => {
  const el = $('.t-link [data-token]'), t = newToken(), line = el.parentElement;
  if (!calm.matches) for (let i = 0; i <= 8; i++) { el.textContent = t.slice(0, i) + newToken().slice(i); await wait(38); }
  el.textContent = t; fitUrl(line);
});

/* four jobs: scroll moves the walls */
const pin = $('.pin'), stepEls = $$('.steps .tile'), wordEls = $$('[data-word]');
const FRAMES = { wide: [[1, 0, 0, 0], [.2, .8, 0, 0], [.13, .17, .7, 0], [.11, .13, .16, .6]], tall: [[1, 0, 0, 0], [.13, .87, 0, 0], [.1, .11, .79, 0], [.09, .1, .11, .7]] };
let shown = -1, raf = 0;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function drawSteps(p) {
  const F = narrow.matches ? FRAMES.tall : FRAMES.wide, i = Math.min(2, Math.floor(p)), t = ease(clamp((p - i - .3) / .7, 0, 1));
  const share = F[0].map((_, k) => F[i][k] + (F[i + 1][k] - F[i][k]) * t); let a = 0;
  const box = pin.firstElementChild, W = box.clientWidth, H = box.clientHeight, pad = narrow.matches ? 32 : Math.min(56, W * .038) + 8;
  stepEls.forEach((el, k) => {
    const peak = F[k][k], s = share[k], o = clamp((s - .24) / (peak - .24), 0, 1);
    el.style.cssText = `--a:${a.toFixed(4)};--s:${s.toFixed(4)};--o:${o.toFixed(3)};--peak:${narrow.matches ? 1 : peak}`; el.style.visibility = s < .004 ? 'hidden' : ''; a += s;
    const word = wordEls[k], txt = word.textContent, tw = (narrow.matches ? W : s * W) - pad; if (tw < 20) return;
    const c = widthCache.get(txt), size = narrow.matches ? clamp(s * H * .62, 34, Math.min(tw / c[2], H * .2)) : Math.min(tw / (c[0] + (c[1] - c[0]) * .45), H * .34);
    word.style.fontSize = size.toFixed(1) + 'px'; word.style.fontStretch = (narrow.matches && o === 0 ? 70 : stretchFor(txt, size, tw)).toFixed(1) + '%';
    const q = k === 0 ? 1 : clamp((p - k + .45) / .75, 0, 1);
    $$('[data-at]', el).forEach(x => x.classList.toggle('on', q > x.dataset.at));
  });
}
const typed = $('[data-type]'), full = typed.textContent;
function steps(force) {
  if (!root.classList.contains('live')) return;
  const r = pin.getBoundingClientRect(), span = pin.offsetHeight - pin.firstElementChild.offsetHeight, bar = $('.bar').offsetHeight;
  const n = Math.round(clamp((innerHeight * .62 - r.top) / (innerHeight * .5), 0, 1) * full.length); if (typed.textContent.length !== n) typed.textContent = full.slice(0, n);
  const target = clamp((bar - r.top) / span, 0, 1) * 3;
  if (shown < 0 || force || r.top > innerHeight || r.bottom < 0) shown = target;
  shown += (target - shown) * .2; if (Math.abs(target - shown) < .002) shown = target;
  drawSteps(shown);
  if (shown !== target) { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => steps()); }
}

/* channels */
const chans = $$('.chans .tile');
function openChannel(cls) { chans.forEach(t => { const on = t.classList.contains(cls); t.classList.toggle('open', on); $('button', t).setAttribute('aria-expanded', on); }); }
chans.forEach(t => $('button', t).addEventListener('click', () => { openChannel([...t.classList].find(c => c.startsWith('ch-'))); note(`Looked at ${$('button', t).textContent}`); }));

/* who does each method see? */
const NET = {
  office: { ip: () => co(), ips: 'The company network. Not who is reading.', us: () => `Priya Raman, ${co()}`, uss: 'The person, matched from the token in the link.' },
  home: { ip: () => 'A home broadband provider', ips: 'No company and no person.', us: () => `Priya Raman, ${co()}`, uss: 'Matched from the token in the link. The network doesn’t matter.' },
  mobile: { ip: () => 'A mobile carrier', ips: 'No company and no person.', us: () => `Priya Raman, ${co()}`, uss: 'Same token, same match, on any connection.' },
  fwd: { ip: () => 'Whichever network the colleague is on', ips: 'Sometimes a company. Never a person.', us: () => 'Priya Raman’s token', uss: 'A forwarded link still carries the original recipient’s token, so the visit is matched to Priya, whoever opened it.' },
};
const versus = $('.versus');
function setNet(id) { const n = NET[id]; versus.dataset.net = id; $$('[data-net]', $('.seg')).forEach(b => b.setAttribute('aria-pressed', b.dataset.net === id)); for (const k of ['ip', 'ips', 'us', 'uss']) { const v = n[k]; $(`[data-v=${k}]`).textContent = typeof v === 'function' ? v() : v; } if (fontsReady) fitHalves(); }
$$('.seg [data-net]').forEach(b => b.addEventListener('click', async () => { versus.classList.add('fade'); await wait(calm.matches ? 0 : 130); setNet(b.dataset.net); versus.classList.remove('fade'); note('Compared with IP tools'); }));

/* setup */
const tabs = $$('[role=tab]');
const pickTab = t => tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
tabs.forEach((t, i) => { t.addEventListener('click', () => pickTab(t)); t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + 3) % 3]; pickTab(n); n.focus(); } }); });
const kb = $('[data-kb]'); kb.textContent = (solve.toString() + fit.toString() + stretchFor.toString() + measure.toString()).replace(/\s+/g, ' ').slice(0, 2048);
/* exactly 2,048 characters, set at whatever size fills the panel */
function fitKb() { const w = kb.clientWidth - 20, h = kb.clientHeight - 16, cols = s => Math.floor(w / (s * .6021)); let s = 14; while (s > 3 && Math.ceil(2048 / cols(s)) * s * 1.25 > h) s -= .1; kb.style.fontSize = s.toFixed(1) + 'px'; }
$$('[data-cells]').forEach(c => { const n = c.dataset.cells === '3' ? 2.7 : 5; c.append(...Array.from({ length: 60 }, (_, i) => { const e = document.createElement('i'); e.style.setProperty('--f', clamp(n - i, 0, 1) * 100 + '%'); return e; })); });

/* pricing: slide the ball, the walls follow */
const range = $('#clicks'), plans = $('.plans'), say = $('[data-say]');
const NICE = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
const nice = x => { const d = 10 ** Math.floor(Math.log10(x)); return Math.round(NICE.reduce((a, b) => Math.abs(b - x / d) < Math.abs(a - x / d) ? b : a) * d); };
function setClicks(v) {
  range.value = v; const raw = 50 * 600 ** (v / 100), n = v >= 99.5 ? 30000 : nice(raw), plan = n <= 500 ? 'starter' : n <= 5000 ? 'growth' : 'pro';
  range.style.setProperty('--p', v + '%'); const name = plan[0].toUpperCase() + plan.slice(1), num = n.toLocaleString('en-US') + (v >= 99.5 ? '+' : '');
  range.setAttribute('aria-valuetext', `${num} clicks, ${name} plan`);
  const text = `${num} clicks a month? That’s ${name}.`; if (say.dataset.raw !== text) { say.dataset.raw = text; if (fontsReady) fit(say); }
  if (plans.dataset.plan !== plan) { plans.dataset.plan = plan; if (fontsReady) $$('.amt').forEach(a => fitPlan(a)); }
}
/* prices stretch to the panel's final width, in step with the wall */
function fitPlan(a) {
  const on = a.closest('.tile').classList.contains('p-' + plans.dataset.plan), pad = parseFloat(getComputedStyle(a.parentElement).paddingLeft) * 2 + 6, W = plans.clientWidth * (on ? 2.1 : 1) / 4.1 - pad, t = a.dataset.raw ?? a.textContent.trim(); a.dataset.raw = t;
  measure([t]); const c = widthCache.get(t); let s = $('.ln', a); if (!s) { s = document.createElement('span'); s.className = 'ln'; s.textContent = t; a.replaceChildren(s); }
  const full = plans.clientWidth - pad, size = narrow.matches ? Math.min(full / (c[2] * 1.12), 170) : Math.min((plans.clientWidth / 4.1 - pad) / c[0], 190);
  a.style.fontSize = size.toFixed(1) + 'px'; s.style.fontStretch = narrow.matches ? (on ? stretchFor(t, size, full) : 62) + '%' : stretchFor(t, size, W) + '%'; a.classList.add('fitted');
}
range.addEventListener('input', () => setClicks(+range.value)); range.addEventListener('change', () => note(`Priced up ${plans.dataset.plan[0].toUpperCase() + plans.dataset.plan.slice(1)}`));

/* the demo email */
function mail(v) {
  const c = state.generic ? '' : state.company, s = c ? `Churnaut demo for ${c}` : 'Churnaut demo';
  const who = { founder: 'I’m a founder', sdr: 'I lead an SDR team', revops: 'I run RevOps' }[v], b = `Hi, ${who ? `${who}${c ? ` at ${c}` : ''} and ` : ''}I’d like to see Churnaut on our website. When could we talk?`;
  $('[data-mail=s]').textContent = s; $('[data-mail=b]').textContent = b; $('[data-mailto]').href = `mailto:contact@churnaut.com?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
}

/* Scout, watching this visit. Everything below stays in the page. */
const t0 = performance.now(), log = [['Opened the page', 0]], dwell = {}; let current = '';
const clock = s => s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`;
function note(t) { if (log[log.length - 1][0] === t) return; log.push([t, (performance.now() - t0) / 1000]); }
const TIP = { how: 'Try opening with how the swap runs before the paint.', channels: 'Try opening with the channel they already use most.', ip: 'Try opening with their remote buyers.', setup: 'Try opening with their CRM and who owns the website.', pricing: 'Try opening with how many clicks they expect a month.', faq: 'Try opening with the question they had open.' };
function scout() {
  const total = (performance.now() - t0) / 1000, rank = Object.entries(dwell).filter(([k, s]) => s > 2 && k !== 'alerts' && NAMES[k]).sort((a, b) => b[1] - a[1]);
  const who = `${state.role ? { founder: 'A founder', sdr: 'An SDR leader', revops: 'Someone in RevOps' }[state.role] : 'A visitor'}${state.company ? ` at ${state.company}` : ''}`;
  let t = `${who} has spent ${clock(total)} on churnaut.com.`;
  if (rank[0]) t += ` They stayed longest on ${NAMES[rank[0][0]]} (${clock(rank[0][1])})${rank[1] ? `, then ${NAMES[rank[1][0]]}` : ''}.`;
  if (log.some(l => l[0].startsWith('Compared with the generic'))) t += ' They compared their version with the generic one.';
  $('[data-scout]').textContent = t; $('[data-scout-tip]').textContent = rank[0] ? TIP[rank[0][0]] || '' : '';
  $('[data-log]').replaceChildren(...log.slice(-6).map(([l, s]) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('time'); a.textContent = l; b.textContent = clock(s); li.append(a, b); return li; }));
}
setInterval(() => { if (document.hidden) return; if (current) { dwell[current] = (dwell[current] || 0) + 1; if (dwell[current] === 3 && NAMES[current]) note(`Read ${NAMES[current]}`); } if (current === 'alerts') scout(); }, 1000);
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { current = e.target.id; if (current === 'alerts') scout(); } }), { rootMargin: '-50% 0px -49% 0px' });
[board, ...$$('.sec')].forEach(s => seen.observe(s));


/* a tile opens into its section */
$$('.door, .bar-nav a, #menu a, .lead-foot a[href="#how"]').forEach(a => a.addEventListener('click', e => {
  const sec = $(a.getAttribute('href')); if (!sec || e.metaKey || e.ctrlKey) return; e.preventDefault(); $('#menu').hidePopover?.();
  const tile = a.classList.contains('door') ? a.closest('.skin') : null, head = $('.skin', sec), go = () => { sec.scrollIntoView({ behavior: 'instant' }); $('h2', sec).focus({ preventScroll: true }); };
  history.pushState(null, '', a.getAttribute('href'));
  if (calm.matches || !document.startViewTransition) return go();
  if (tile) tile.style.viewTransitionName = 'door';
  const vt = document.startViewTransition(() => { if (tile) { tile.style.viewTransitionName = ''; head.style.viewTransitionName = 'door'; } go(); });
  vt.finished.finally(() => head.style.viewTransitionName = '');
}));

/* footer: eight panels, one word, walls follow the pointer */
const cells = $$('.letters .tile'), lets = cells.map(c => c.firstElementChild);
let aim = null, at = cells.map(() => 1), lraf = 0;
function letters() {
  const W = cells[0].parentElement.clientWidth, size = parseFloat(getComputedStyle(lets[0]).fontSize); let busy = false;
  const want = cells.map((_, i) => aim === null ? [1.25, .8, 1, .7, .95, .85, 1, .6][i] : .55 + 1.9 * Math.exp(-((((i + .5) / 8 - aim) * 6) ** 2)));
  at = at.map((v, i) => { const n = v + (want[i] - v) * .16; if (Math.abs(want[i] - n) > .003) busy = true; return n; });
  const sum = at.reduce((a, b) => a + b);
  cells.forEach((c, i) => { c.style.flexGrow = at[i].toFixed(4); lets[i].style.fontStretch = stretchFor(lets[i].textContent, size, W * at[i] / sum - 14).toFixed(1) + '%'; });
  lraf = busy ? requestAnimationFrame(letters) : 0;
}
const kick = () => { if (!lraf) lraf = requestAnimationFrame(letters); };
if (!calm.matches) { const l = $('.letters'); l.addEventListener('pointermove', e => { aim = e.clientX / innerWidth; kick(); }); l.addEventListener('pointerleave', () => { aim = null; kick(); }); }

/* ── start ── */
let fontsReady = false;
function setup() { root.classList.toggle('live', !calm.matches); $$('.amt').forEach(fitPlan); fitHalves(); steps(true); }
const measureAll = () => measure([...wordEls.map(w => w.textContent), ...'Churnaut', '$199', '$399', '$799']);
/* Type is measured, so its font has to be there first, including any accented letters in a typed company name.
   If the font takes longer than the limit, carry on and measure again when it lands. */
async function headFont(limit) {
  let late = true;
  const font = document.fonts.load('800 100px Anybody', 'Your website' + state.company).catch(() => {});
  await Promise.race([font.then(() => late = false), wait(limit)]);
  if (late) font.then(() => { widthCache.clear(); measureAll(); fit(h1); refit(); setup(); refitRest(); at = at.map(x => x + .01); kick(); });
}
async function start() {
  await headFont(2000);
  fontsReady = true; survey(); measureAll();
  setClicks(+range.value); await render(); setup(); refitRest(); kick();
  if (!version()) { await wait(1500); if (!version() && $('[data-who=none]').getAttribute('aria-pressed') === 'true') showWho('priya'); }
}
const refitRest = () => { fitKb(); fits.forEach(e => { if (!e.closest('.board') && !e.classList.contains('amt')) fit(e); }); };
let w0 = innerWidth, h0 = innerHeight, rt;
addEventListener('resize', () => { if (innerWidth === w0 && (narrow.matches || innerHeight === h0)) return; w0 = innerWidth; h0 = innerHeight; clearTimeout(rt); rt = setTimeout(() => { survey(); setInert(); fit(h1); refit(); setup(); refitRest(); listChanges(); at = at.map(x => x + .01); kick(); }, 60); });
addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => steps()); }, { passive: true });
calm.addEventListener('change', setup);
start();
})();
