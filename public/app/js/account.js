// The Simon Allmer account: one name across every World.
// Firebase Authentication keeps the email and password; Firestore keeps the name:
//   usernames/{name in lowercase} → { uid }                              one person per username
//   users/{uid}                   → { username, displayName, createdAt } one username per person
// username is the @handle (unique, fixed); displayName is the name shown, written freely ("Madonna", "Justin Bieber").
// firestore.rules (in the project folder) enforces both. The project's web config lives in firebase-config.js.
import { CONFIG } from './firebase-config.js';

const SDK = 'https://www.gstatic.com/firebasejs/12.6.0/firebase-';
const KEY = 'sa.account';                 // { username, displayName, since }
const CAMINO_KEY = 'camino_guest_v1';     // Casino Camino's own copy of the name, kept in step (same account once it uses this project)
export const NAME = /^[A-Za-z0-9_]{3,20}$/;
export const cleanDisplay = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 50);

const OUT = { status: 'out', username: null, displayName: null, email: null, since: null };
let state = OUT;
try {
  const cached = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (cached && NAME.test(cached.username)) state = { status: 'in', username: cached.username, displayName: cached.displayName || null, email: null, since: cached.since ?? null };
} catch { /* ignore */ }

const listeners = new Set();
function set(next) {
  state = next;
  try {
    if (state.username) {
      localStorage.setItem(KEY, JSON.stringify({ username: state.username, displayName: state.displayName, since: state.since }));
      localStorage.setItem(CAMINO_KEY, state.username);
    } else {
      localStorage.removeItem(KEY);
      localStorage.removeItem(CAMINO_KEY);
    }
  } catch { /* ignore */ }
  listeners.forEach(fn => fn(state));
}

// ── Firebase, fetched only once it is needed
let loading = null, joining = false, turn = 0;
function load() {
  return loading ??= (async () => {
    if (!CONFIG.apiKey || CONFIG.apiKey.startsWith('PASTE')) throw Object.assign(new Error('no config'), { code: 'auth/configuration-not-found' });
    const [App, A, F] = await Promise.all(['app', 'auth', 'firestore-lite'].map(m => import(`${SDK}${m}.js`)));
    const app = App.initializeApp(CONFIG);
    const fb = { A, F, auth: A.getAuth(app), db: F.getFirestore(app) };
    await fb.auth.authStateReady();
    A.onAuthStateChanged(fb.auth, () => { if (!joining) recognise(fb); });
    return fb;
  })().catch(err => { loading = null; throw err; });
}

const since = data => {
  const t = data?.createdAt;
  return t?.toMillis ? t.toMillis() : null;
};

async function recognise(fb) {
  const mine = ++turn, user = fb.auth.currentUser;
  if (!user) { set(OUT); return; }
  try {
    const snap = await fb.F.getDoc(fb.F.doc(fb.db, 'users', user.uid));
    if (mine !== turn) return;
    set(snap.exists()
      ? { status: 'in', username: snap.data().username, displayName: snap.data().displayName || null, email: user.email, since: since(snap.data()) }
      : { ...OUT, status: 'unnamed', email: user.email });
  } catch (err) {
    console.warn('account:', err);
    if (mine === turn && state.status === 'in') set({ ...state, email: user.email });
  }
}

const fail = code => Object.assign(new Error(code), { code });
const nameDoc = (fb, name) => fb.F.doc(fb.db, 'usernames', name.toLowerCase());

async function claim(fb, user, name, displayName) {
  const shown = cleanDisplay(displayName);
  const batch = fb.F.writeBatch(fb.db);
  batch.set(nameDoc(fb, name), { uid: user.uid });
  batch.set(fb.F.doc(fb.db, 'users', user.uid), { username: name, ...(shown ? { displayName: shown } : {}), createdAt: fb.F.serverTimestamp() });
  try {
    await batch.commit();
  } catch (err) {
    const owner = await fb.F.getDoc(nameDoc(fb, name)).catch(() => null);
    if (owner?.exists() && owner.data().uid !== user.uid) throw fail('name-taken');
    throw err;
  }
  turn++;
  set({ status: 'in', username: name, displayName: shown || null, email: user.email, since: Date.now() });
}

export const account = {
  get state() { return state; },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  // check in with Firebase in the background (confirms a remembered name, or notices a sign-out elsewhere)
  wake() { return load().then(fb => recognise(fb)).catch(err => console.warn('account:', err)); },

  async available(name) {
    if (!NAME.test(name)) return false;
    const fb = await load();
    return !(await fb.F.getDoc(nameDoc(fb, name))).exists();
  },

  async join(name, displayName, email, password) {
    if (!NAME.test(name)) throw fail('name-shape');
    const fb = await load();
    if ((await fb.F.getDoc(nameDoc(fb, name))).exists()) throw fail('name-taken');
    joining = true;
    try {
      const { user } = await fb.A.createUserWithEmailAndPassword(fb.auth, email, password);
      try {
        await claim(fb, user, name, displayName);
      } catch (err) {
        set({ ...OUT, status: 'unnamed', email: user.email });
        throw err;
      }
    } finally { joining = false; }
  },

  // signed in, but no name yet (the name was taken in the same moment, or the account came from elsewhere)
  async name(name, displayName) {
    if (!NAME.test(name)) throw fail('name-shape');
    const fb = await load();
    if (!fb.auth.currentUser) throw fail('auth/user-not-found');
    await claim(fb, fb.auth.currentUser, name, displayName);
  },

  // change the name shown (the @username stays)
  async rename(displayName) {
    const shown = cleanDisplay(displayName);
    const fb = await load();
    const user = fb.auth.currentUser;
    if (!user) throw fail('auth/user-not-found');
    const ref = fb.F.doc(fb.db, 'users', user.uid);
    await (shown ? fb.F.updateDoc(ref, { displayName: shown }) : fb.F.updateDoc(ref, { displayName: fb.F.deleteField() }));
    set({ ...state, displayName: shown || null });
  },

  async signIn(email, password) {
    const fb = await load();
    joining = true;
    try { await fb.A.signInWithEmailAndPassword(fb.auth, email, password); } finally { joining = false; }
    await recognise(fb);
  },

  async reset(email) {
    const fb = await load();
    await fb.A.sendPasswordResetEmail(fb.auth, email);
  },

  async signOut() {
    const fb = await load();
    await fb.A.signOut(fb.auth);
    turn++;
    set(OUT);
  },
};

export function explain(err) {
  switch (err?.code) {
    case 'name-shape': return 'A username is 3 to 20 letters, numbers or underscores, without spaces.';
    case 'name-taken': return 'That username is already taken.';
    case 'permission-denied': return 'That change wasn’t allowed. Try again in a moment.';
    case 'auth/email-already-in-use': return 'That email already has an account. Sign in instead.';
    case 'auth/invalid-email': case 'auth/missing-email': return 'That doesn’t look like an email address.';
    case 'auth/weak-password': case 'auth/missing-password': case 'auth/password-does-not-meet-requirements': return 'Choose a password of at least 6 characters.';
    case 'auth/invalid-credential': case 'auth/wrong-password': case 'auth/user-not-found': return 'That email and password don’t match.';
    case 'auth/too-many-requests': return 'Too many tries. Give it a few minutes.';
    case 'auth/network-request-failed': case 'unavailable': return 'No connection right now. Check your network and try again.';
    case 'auth/operation-not-allowed': case 'auth/configuration-not-found': return 'Accounts aren’t open yet. Come back a little later.';
    default: console.error(err); return 'Something went wrong. Try again in a moment.';
  }
}
