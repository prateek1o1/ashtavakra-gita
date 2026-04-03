// storage.js — All localStorage operations

const KEYS = {
  BOOKMARKS: 'ag_bookmarks',
  NOTES: 'ag_notes',
  READ: 'ag_read',
  THEME: 'ag_theme',
  FONT_SCALE: 'ag_font_scale',
  STREAK: 'ag_streak',
  LAST_READ_DATE: 'ag_last_read_date',
  LAST_SHLOKA: 'ag_last_shloka',
};

function getJSON(key, fallback = {}) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; }
  catch { return fallback; }
}

function setJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getBookmarks() { return getJSON(KEYS.BOOKMARKS, []); }
export function isBookmarked(ch, sl) {
  return getBookmarks().some(b => b.ch === ch && b.sl === sl);
}
export function toggleBookmark(ch, sl, preview) {
  let bm = getBookmarks();
  const idx = bm.findIndex(b => b.ch === ch && b.sl === sl);
  if (idx >= 0) bm.splice(idx, 1);
  else bm.push({ ch, sl, preview });
  setJSON(KEYS.BOOKMARKS, bm);
  return idx < 0;
}

export function getNote(ch, sl) {
  return getJSON(KEYS.NOTES, {})[`${ch}_${sl}`] || '';
}
export function saveNote(ch, sl, text) {
  const notes = getJSON(KEYS.NOTES, {});
  notes[`${ch}_${sl}`] = text;
  setJSON(KEYS.NOTES, notes);
}

export function getReadSet() { return getJSON(KEYS.READ, {}); }
export function isRead(ch, sl) { return !!getReadSet()[`${ch}_${sl}`]; }
export function markRead(ch, sl) {
  const r = getReadSet();
  r[`${ch}_${sl}`] = true;
  setJSON(KEYS.READ, r);
  updateStreak();
}
export function unmarkRead(ch, sl) {
  const r = getReadSet();
  delete r[`${ch}_${sl}`];
  setJSON(KEYS.READ, r);
}
export function getChapterProgress(ch, total) {
  const r = getReadSet();
  let count = 0;
  for (let i = 1; i <= total; i++) if (r[`${ch}_${i}`]) count++;
  return count;
}
export function getTotalRead() {
  return Object.keys(getReadSet()).length;
}

export function getTheme() { return localStorage.getItem(KEYS.THEME) || 'light'; }
export function setTheme(t) { localStorage.setItem(KEYS.THEME, t); }

export function getFontScale() { return parseFloat(localStorage.getItem(KEYS.FONT_SCALE)) || 1; }
export function setFontScale(s) { localStorage.setItem(KEYS.FONT_SCALE, s); }

export function getStreak() { return parseInt(localStorage.getItem(KEYS.STREAK)) || 0; }
function updateStreak() {
  const today = new Date().toDateString();
  const last = localStorage.getItem(KEYS.LAST_READ_DATE);
  if (last === today) return;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const streak = last === yesterday ? getStreak() + 1 : 1;
  localStorage.setItem(KEYS.STREAK, streak);
  localStorage.setItem(KEYS.LAST_READ_DATE, today);
}

export function setLastShloka(ch, sl) {
  localStorage.setItem(KEYS.LAST_SHLOKA, JSON.stringify({ ch, sl }));
}
export function getLastShloka() {
  try { return JSON.parse(localStorage.getItem(KEYS.LAST_SHLOKA)); }
  catch { return null; }
}
