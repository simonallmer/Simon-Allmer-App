import { WORLDS, SOON, NEWS, STORE_URL, ORACLE_EXTRA, ORACLE_PROMPTS } from './worlds.js';
import { account, explain, NAME } from './account.js';

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const worldById = id => WORLDS.find(w => w.id === id);

// ── what you've opened, kept on this device (moves to the account once cloud saves are on)
const ACTIVITY = 'sa.activity';
function activity() { try { return JSON.parse(localStorage.getItem(ACTIVITY)) || {}; } catch { return {}; } }
function record(id) {
  const all = activity(), now = Date.now();
  const e = all[id] ?? { first: now, opens: 0 };
  e.last = now; e.opens += 1; all[id] = e;
  try { localStorage.setItem(ACTIVITY, JSON.stringify(all)); } catch { /* ignore */ }
}

// ── splash: once per session
function splash() {
  const el = $('#splash');
  let seen = false;
  try { seen = sessionStorage.getItem('sa.splash') === '1'; sessionStorage.setItem('sa.splash', '1'); } catch { /* ignore */ }
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.remove(); return; }
  el.classList.add('show');
  setTimeout(() => el.classList.add('leave'), 1700);
  setTimeout(() => el.remove(), 2500);
}

// ── home
// A World's card is its thumbnail when it has one; otherwise it is drawn in its brand here.
const DRAWN = {
  'chronicle': () => `
      <img class="cover" src="brands/chronicle/cover.jpg" alt="Chronicle — Years of Change" loading="lazy">`,
  'cosmographia': w => `
      <div class="mark">
        <img class="logo" src="brands/cosmographia/emblem.jpg" alt="Cosmographia" loading="lazy">
        <p class="sub">${esc(w.tagline)}</p>
      </div>`,
};
const thumb = w => `<img class="cover" src="brands/${w.id}/thumb.webp" alt="${esc(w.name)}" loading="lazy">`;

function worldCard(w) {
  const art = w.thumb ? thumb(w) : (DRAWN[w.id]?.(w) ?? `<div class="mark"><h3 class="title">${esc(w.name)}</h3></div>`);
  return `
    <a class="world" href="#/world/${w.id}" aria-label="Open ${esc(w.name)}">
      <div class="art w-${w.id}${w.thumb ? ' has-thumb' : ''}">${art}</div>
      <div class="caption">
        <span class="name">${esc(w.name)}</span>
        <span class="kinds">${w.kinds.map(esc).join('<i>·</i>')}</span>
      </div>
    </a>`;
}

function soonCard(s) {
  return `
    <li>
      <div class="art${s.thumb ? ' has-thumb' : ' blank'}">${s.thumb ? thumb(s) : `<span>${esc(s.name)}</span>`}</div>
      <div class="caption"><span class="name">${esc(s.name)}</span></div>
    </li>`;
}

const shownName = st => st.displayName || `@${st.username}`;

function renderHome() {
  const lead = NEWS[0];
  const signedIn = account.state.status === 'in';
  $('#home').innerHTML = `
    <section class="news">
      <p class="eyebrow">${esc(lead.eyebrow)}</p>
      <h1 class="headline">${esc(lead.headline)}</h1>
      <p class="dek">${esc(lead.dek)}</p>
      ${signedIn
        ? `<p class="greeting">Welcome back, <b>${esc(shownName(account.state))}</b></p>`
        : `<a class="cta" href="#/profile">Reserve your name <span aria-hidden="true">→</span></a>`}
    </section>

    <section class="worlds" aria-labelledby="worlds-h">
      <header class="section-head"><h2 id="worlds-h">Worlds</h2></header>
      <div class="grid">${WORLDS.map(worldCard).join('')}</div>
    </section>

    <section class="soon" aria-labelledby="soon-h">
      <header class="section-head"><h2 id="soon-h">Coming soon</h2></header>
      <ul>${SOON.map(soonCard).join('')}</ul>
    </section>

    <footer class="foot"><img src="app/img/sa-mark.png" alt="SA"><p>© 2020–${new Date().getFullYear()} Simon Allmer Entertainment</p></footer>`;
}

// ── store
function renderStore() {
  $('#store').innerHTML = `
    <section class="page-head">
      <p class="eyebrow">The Store</p>
      <h1 class="headline">Objects from the studios.</h1>
      <p class="dek">Board games, cards and goods from every world, made to be held. The store moves into the app soon — until then it lives at simonallmer.com/store.</p>
      <a class="cta" href="${esc(STORE_URL)}" target="_blank" rel="noopener">Visit the store <span aria-hidden="true">↗</span></a>
    </section>`;
}

// ── profile
let profileMode = 'join';   // join | signin | reset
let editingName = false;
let profileMsg = '';

function fmtDate(ms) {
  return ms ? new Date(ms).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : null;
}
function ago(ms) {
  const d = Math.round((Date.now() - ms) / 86400000);
  return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d < 30 ? `${d} days ago` : fmtDate(ms);
}

function renderProfile() {
  const s = account.state;
  const el = $('#profile');
  if (s.status === 'in') {
    const act = activity();
    const visited = WORLDS.filter(w => act[w.id]).sort((a, b) => act[b.id].last - act[a.id].last);
    const opens = visited.reduce((n, w) => n + act[w.id].opens, 0);
    el.innerHTML = `
      <section class="page-head me">
        <p class="eyebrow">Your account</p>
        ${editingName ? `
          <form class="form rename" data-form="rename" novalidate>
            <label><span>Name</span><input name="displayName" autocomplete="name" maxlength="50" value="${esc(s.displayName || '')}" placeholder="Your name, as you'd like it shown"></label>
            <p class="msg" role="alert">${esc(profileMsg)}</p>
            <div class="row"><button class="cta solid" type="submit">Save</button><button class="link" type="button" data-act="rename-cancel">Cancel</button></div>
          </form>` : `
          <h1 class="display">${esc(shownName(s))}</h1>
          ${s.displayName ? `<p class="at">@${esc(s.username)}</p>` : ''}`}
        ${s.since && !editingName ? `<p class="dek">Member since ${esc(fmtDate(s.since))}</p>` : ''}
        ${editingName ? '' : `<button class="link edit-name" data-act="rename">${s.displayName ? 'Edit name' : 'Add your name'}</button>`}
      </section>
      <section class="stats">
        <div><b>${visited.length}</b><span>of ${WORLDS.length} worlds visited</span></div>
        <div><b>${opens}</b><span>visits</span></div>
      </section>
      <section class="list">
        <header class="section-head"><h2>Recently opened</h2></header>
        ${visited.length
          ? `<ul>${visited.map(w => `<li><a href="#/world/${w.id}"><span>${esc(w.name)}</span><em>${esc(ago(act[w.id].last))}</em></a></li>`).join('')}</ul>`
          : `<p class="empty">Worlds you open show up here.</p>`}
      </section>
      <section class="list">
        <header class="section-head"><h2>Watchlist</h2></header>
        <p class="empty">Films and series you save will be kept here.</p>
      </section>
      <section class="actions"><button class="link" data-act="signout">Sign out</button></section>`;
    return;
  }

  const unnamed = s.status === 'unnamed';
  const mode = unnamed ? 'name' : profileMode;
  const title = { join: 'Reserve your name.', signin: 'Welcome back.', reset: 'Reset your password.', name: 'Choose your username.' }[mode];
  const dek = {
    join: 'Your name and a username of your own, across every world.',
    signin: 'Sign in with the email you reserved your name with.',
    reset: 'We’ll send a link to set a new password.',
    name: `You’re signed in as ${esc(s.email)}. Pick the username the worlds will know you by.`,
  }[mode];
  el.innerHTML = `
    <section class="page-head">
      <p class="eyebrow">Profile</p>
      <h1 class="headline">${title}</h1>
      <p class="dek">${dek}</p>
    </section>
    <form class="form" data-form="${mode}" novalidate>
      ${mode === 'join' || mode === 'name' ? `
        <label><span>Name</span>
          <input name="displayName" autocomplete="name" maxlength="50" placeholder="Madonna, or Justin Bieber">
          <small class="hint">However you’d like it shown. You can change it anytime.</small>
        </label>
        <label><span>Username</span>
          <div class="handle-input"><i>@</i><input name="name" autocomplete="username" autocapitalize="off" spellcheck="false" maxlength="20" required></div>
          <small class="hint" id="name-hint">3–20 letters, numbers or underscores.</small>
        </label>` : ''}
      ${mode !== 'name' ? `<label><span>Email</span><input name="email" type="email" autocomplete="email" required></label>` : ''}
      ${mode === 'join' || mode === 'signin' ? `<label><span>Password</span><input name="password" type="password" autocomplete="${mode === 'join' ? 'new-password' : 'current-password'}" minlength="6" required></label>` : ''}
      <p class="msg" role="alert">${esc(profileMsg)}</p>
      <button class="cta solid" type="submit">${{ join: 'Reserve', signin: 'Sign in', reset: 'Send link', name: 'Reserve' }[mode]}</button>
    </form>
    ${mode !== 'name' ? `<nav class="switch">
      ${mode !== 'join' ? `<button class="link" data-mode="join">New here? Reserve a name</button>` : ''}
      ${mode !== 'signin' ? `<button class="link" data-mode="signin">Already have a name? Sign in</button>` : ''}
      ${mode === 'signin' ? `<button class="link" data-mode="reset">Forgot password</button>` : ''}
    </nav>` : `<nav class="switch"><button class="link" data-act="signout">Sign out</button></nav>`}`;

  const nameInput = $('input[name=name]', el);
  if (nameInput) {
    let t;
    nameInput.addEventListener('input', () => {
      const v = nameInput.value.trim(), hint = $('#name-hint', el);
      clearTimeout(t); hint.className = 'hint';
      if (!v) { hint.textContent = '3–20 letters, numbers or underscores.'; return; }
      if (!NAME.test(v)) { hint.textContent = '3–20 letters, numbers or underscores, no spaces.'; hint.classList.add('bad'); return; }
      hint.textContent = 'Checking…';
      t = setTimeout(async () => {
        try {
          const free = await account.available(v);
          if (nameInput.value.trim() !== v) return;
          hint.textContent = free ? `@${v} is available.` : `@${v} is already taken.`;
          hint.classList.add(free ? 'good' : 'bad');
        } catch { hint.textContent = '3–20 letters, numbers or underscores.'; }
      }, 350);
    });
  }
}

async function onProfileSubmit(form) {
  const f = Object.fromEntries(new FormData(form));
  const btn = $('button[type=submit]', form);
  btn.disabled = true; profileMsg = '';
  $('.msg', form).textContent = '';
  try {
    const mode = form.dataset.form;
    if (mode === 'join') await account.join(f.name.trim(), f.displayName, f.email.trim(), f.password);
    else if (mode === 'signin') await account.signIn(f.email.trim(), f.password);
    else if (mode === 'name') await account.name(f.name.trim(), f.displayName);
    else if (mode === 'rename') { await account.rename(f.displayName); editingName = false; renderProfile(); return; }
    else if (mode === 'reset') { await account.reset(f.email.trim()); profileMode = 'signin'; profileMsg = 'Check your inbox for the reset link.'; renderProfile(); return; }
  } catch (err) {
    profileMsg = explain(err);
    $('.msg', form).textContent = profileMsg;
  } finally { btn.disabled = false; }
}

// ── the Oracle: say what you're in the mood for, and it points to the World for it.
// It matches your words against each World's tags (worlds.js); anything not in the app yet is announced as coming soon.
const ORACLE = [
  ...WORLDS.map(w => ({ ...w, href: `#/world/${w.id}`, line: w.tagline })),
  ...SOON.map(s => ({ ...s, soon: true })),
  ...ORACLE_EXTRA,
];
const KIND_WORDS = {
  Play: ['play', 'game', 'games', 'gaming'],
  Read: ['read', 'reading', 'journal', 'journals', 'book', 'books'],
  Listen: ['listen', 'music'],
  Watch: ['watch', 'film', 'movie', 'video'],
};
const norm = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const stem = w => w.length > 4 && w.endsWith('ies') ? w.slice(0, -3) + 'y' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;

function consult(question) {
  const text = ` ${norm(question).replace(/[^a-z0-9ß\u3040-\u9fff-]+/g, ' ').replace(/\s+/g, ' ').trim()} `;
  const words = new Set(text.trim().split(' ').map(stem));
  const hit = tag => {
    const t = norm(tag);
    return t.includes(' ') ? text.includes(` ${t} `) : words.has(stem(t));
  };
  return ORACLE.map(e => {
    let score = 0;
    if (text.includes(` ${norm(e.name)} `) || hit(e.name)) score += 10;
    for (const t of e.tags ?? []) if (hit(t)) score += t.includes(' ') ? 3 : 2;
    for (const k of e.kinds ?? []) if ((KIND_WORDS[k] ?? []).some(hit)) score += 1;
    return { e, score, rank: score - (e.soon ? 0.5 : 0) };   // on a tie, what you can open now comes first
  }).filter(r => r.score >= 2).sort((a, b) => b.rank - a.rank).map(r => r.e);
}

let oracleQuestion = '';
function oracleAnswer() {
  if (!oracleQuestion) return '';
  const found = consult(oracleQuestion);
  if (!found.length) return `
    <section class="answer none">
      <p class="eyebrow">The Oracle</p>
      <p class="verdict">The Oracle has no answer for that yet.</p>
      <p class="dek">Ask about a kind of game, something to read, to watch or to listen to.</p>
    </section>`;
  const [top, ...rest] = found;
  const art = top.thumb ? `<img src="brands/${top.id}/thumb.webp" alt="">` : top.id === 'store' ? '' : `<span>${esc(top.name)}</span>`;
  const main = top.soon
    ? `<p class="verdict"><b>${esc(top.name)}</b> will come soon to the Simon Allmer App.</p>`
    : `<p class="verdict"><b>${esc(top.name)}</b></p>${top.line ? `<p class="dek">${esc(top.line)}</p>` : ''}
       <a class="cta" href="${top.href}">${top.id === 'store' ? 'Open the Store' : `Enter ${esc(top.name)}`} <span aria-hidden="true">→</span></a>`;
  const also = rest.filter(r => !r.soon || r.thumb).slice(0, 3);
  return `
    <section class="answer${top.soon ? ' soon' : ''}">
      <p class="eyebrow">The Oracle points you to</p>
      <div class="pick">
        ${art ? `<${top.soon ? 'div' : `a href="${top.href}"`} class="art${top.thumb ? ' has-thumb' : ' blank'}">${art}</${top.soon ? 'div' : 'a'}>` : ''}
        <div class="why">${main}</div>
      </div>
      ${also.length ? `<div class="also"><p class="eyebrow">Also</p><ul>${also.map(r => `<li>${r.soon
        ? `<div><span>${esc(r.name)}</span><em>Coming soon</em></div>`
        : `<a href="${r.href}"><span>${esc(r.name)}</span><em>${esc((r.kinds ?? ['Open']).join(' · '))}</em></a>`}</li>`).join('')}</ul></div>` : ''}
    </section>`;
}

function renderOracle() {
  $('#oracle').innerHTML = `
    <section class="page-head oracle">
      <p class="eyebrow">The Oracle</p>
      <h1 class="headline">What are you in the mood for?</h1>
      <form class="ask" data-form="oracle" autocomplete="off">
        <input name="q" value="${esc(oracleQuestion)}" placeholder="Ask the Oracle…" enterkeyhint="go" aria-label="Ask the Oracle">
        <button type="submit" aria-label="Ask"><span aria-hidden="true">→</span></button>
      </form>
      <div class="prompts">${ORACLE_PROMPTS.map(p => `<button type="button" data-ask="${esc(p)}">${esc(p)}</button>`).join('')}</div>
    </section>
    <div id="oracle-answer">${oracleAnswer()}</div>`;
}
function ask(question) {
  oracleQuestion = String(question || '').trim().slice(0, 140);
  const input = $('#oracle input[name=q]');
  if (input) input.value = oracleQuestion;
  $('#oracle-answer').innerHTML = oracleAnswer();
  $('#oracle-answer').firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── the bridge: the Worlds were built for simonallmer.com, so their links point there.
// Inside the app, the way home comes back to the app, and links to another World open that World here.
// Anything else (subscribe, about pages, journals not in the app yet) opens outside, as before.
const SITE_PATHS = {
  '': 'home', 'arcade': 'home', 'library': 'home',
  'sevenwonders': 'seven-wonders', 'seven-wonders': 'seven-wonders',
  'futory': 'futory', 'futorycards': 'futory',
  'casinocamino': 'casino-camino', 'casino-camino': 'casino-camino',
  'believe': 'believe',
  'chronicle': 'chronicle', 'americanchronicle': 'chronicle',
  'cosmographia': 'cosmographia',
  'crosslink': 'crosslink',
  'elements': 'elements',
};
function siteTarget(href) {
  let u; try { u = new URL(href); } catch { return null; }
  if (!/^(www\.)?simonallmer\.com$/.test(u.hostname)) return null;
  return SITE_PATHS[u.pathname.replace(/^\/+|\/+$/g, '').toLowerCase()] ?? null;
}
function bridge(frame) {
  let doc; try { doc = frame.contentDocument; } catch { return; }
  if (!doc || doc.__saBridge) return;
  doc.__saBridge = true;
  // hide the page under the veil the moment it starts to leave, so a website never flashes inside the app
  frame.contentWindow.addEventListener('pagehide', () => layer().classList.remove('ready'));
  doc.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    const to = siteTarget(a.href);
    if (!to) return;
    e.preventDefault(); e.stopPropagation();
    if (to === 'home') leaveWorld();
    else if (to !== layer().dataset.id) location.hash = `#/world/${to}`;
  }, true);
}

// ── a world, opened full screen
const layer = () => $('#world');
function openWorld(w) {
  const el = layer();
  if (el.dataset.id === w.id) return;
  record(w.id);
  el.dataset.id = w.id;
  el.className = `exit-${w.exit || 'bl'}`;
  el.hidden = false;
  document.documentElement.classList.add('in-world');
  $('#world-name').textContent = w.name;
  const frame = document.createElement('iframe');
  frame.title = w.name;
  frame.allow = 'fullscreen; autoplay; gamepad; clipboard-write';
  frame.src = `worlds/${w.id}/index.html`;
  frame.addEventListener('load', () => {
    // A World that sends itself off to a website from a script (Crosslink's close button, for one) has left the app:
    // the page it lands on is not ours to show, so close the World and go home.
    let here = null;
    try { here = frame.contentWindow.location.href; } catch { /* another site: we can't even look */ }
    if (!here || here === 'about:blank' || !new URL(here).pathname.includes('/worlds/')) { if (el.dataset.id === w.id) leaveWorld(); return; }
    el.classList.add('ready');
    bridge(frame);
  });
  $('#world-frame').replaceChildren(frame);
  requestAnimationFrame(() => el.classList.add('open'));
}
function closeWorld() {
  const el = layer();
  if (el.hidden) return;
  el.classList.remove('open');
  document.documentElement.classList.remove('in-world');
  delete el.dataset.id;
  setTimeout(() => { if (!el.dataset.id) { el.hidden = true; el.classList.remove('ready'); $('#world-frame').replaceChildren(); } }, 450);
}

// ── routing: #/, #/store, #/profile, #/world/<id>
function route() {
  const [, page = '', arg] = (location.hash || '#/').split('/');
  if (page === 'world') {
    const w = worldById(arg);
    if (w) return openWorld(w);
    location.replace('#/');
    return;
  }
  closeWorld();
  try { homeKey = window.navigation?.currentEntry?.key ?? null; } catch { homeKey = null; }
  const view = ['store', 'oracle', 'profile'].includes(page) ? page : 'home';
  document.querySelectorAll('main > .view').forEach(v => { v.hidden = v.id !== view; });
  document.querySelectorAll('.tabs a').forEach(a => a.toggleAttribute('aria-current', a.dataset.view === view));
  if (view === 'profile') renderProfile();
  if (view === 'home') renderHome();
  if (view === 'store') renderStore();
  if (view === 'oracle') renderOracle();
  window.scrollTo(0, 0);
}

function paintAvatar() {
  const s = account.state, btn = $('#avatar');
  btn.classList.toggle('in', s.status === 'in');
  btn.querySelector('span').textContent = s.status === 'in' ? (s.displayName || s.username)[0].toUpperCase() : '';
  btn.setAttribute('aria-label', s.status === 'in' ? `Profile, ${shownName(s)}` : 'Profile');
}

// ── wiring
document.addEventListener('click', e => {
  const q = e.target.closest('button[data-ask]');
  if (q) { ask(q.dataset.ask); return; }
  const t = e.target.closest('button[data-mode],button[data-act]');
  if (!t) return;
  if (t.dataset.mode) { profileMode = t.dataset.mode; profileMsg = ''; renderProfile(); }
  if (t.dataset.act === 'signout') { editingName = false; account.signOut().catch(err => alert(explain(err))); }
  if (t.dataset.act === 'rename' || t.dataset.act === 'rename-cancel') { editingName = t.dataset.act === 'rename'; profileMsg = ''; renderProfile(); if (editingName) $('#profile input[name=displayName]')?.focus(); }
});
document.addEventListener('submit', e => {
  if (e.target.matches('#profile form')) { e.preventDefault(); onProfileSubmit(e.target); }
  if (e.target.matches('#oracle form')) { e.preventDefault(); ask(new FormData(e.target).get('q')); e.target.q.blur(); }
});
// Leaving a World returns to the app page you came from. Pages a World opens inside itself also join the browser's
// history, so instead of counting steps back we remember the app page's own history entry and jump straight to it
// (Navigation API: Chrome, Android, recent Safari). Without it, or when the World was opened by a direct link, go home.
let homeKey = null;
function leaveWorld() {
  const nav = window.navigation;
  if (nav && homeKey && nav.entries().some(e => e.key === homeKey)) { nav.traverseTo(homeKey); return; }
  location.replace('#/');
}
$('#world-exit').addEventListener('click', leaveWorld);
addEventListener('hashchange', route);
account.subscribe(() => {
  paintAvatar();
  const page = (location.hash.split('/')[1] || '');
  if (page === 'profile') renderProfile();
  else if (!page) renderHome();
});

splash();
paintAvatar();
route();
if (account.state.status === 'in') account.wake();
