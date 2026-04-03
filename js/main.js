// main.js
import { getTheme, setTheme, getFontScale, setFontScale } from './storage.js';

export function initTheme() {
  const theme = getTheme();
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}

export function initFontScale() {
  document.documentElement.style.setProperty('--font-scale', getFontScale());
}

export function initControls() {
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type = 'square';
    o.frequency.value = 800;
    g.gain.setValueAtTime(0.4, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    o.start(); o.stop(ctx.currentTime + 0.12);
    ctx.resume();

    const next = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    document.getElementById('theme-toggle').textContent = next === 'dark' ? '☀️' : '🌙';
  });

  const slider = document.getElementById('font-slider');
  const label = document.getElementById('font-label');
  if (slider) {
    const saved = Math.round(getFontScale() * 100);
    slider.value = saved;
    if (label) label.textContent = saved + '%';
    slider.addEventListener('input', () => {
      const s = slider.value / 100;
      setFontScale(s);
      document.documentElement.style.setProperty('--font-scale', s);
      if (label) label.textContent = slider.value + '%';
    });
  }
}

export function initReadingProgress() {
  const bar = document.getElementById('reading-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const el = document.documentElement;
    const pct = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
    bar.style.width = pct + '%';
  });
}

export async function fetchChapter(num) {
  const res = await fetch(`data/chapter${num}.json`);
  if (!res.ok) throw new Error('Chapter not found');
  return res.json();
}

export function getDailyVerseRef(totalVerses = 247) {
  const day = Math.floor(Date.now() / 86400000);
  const idx = day % totalVerses;
  // Map flat index to chapter/verse
  const totals = [20,25,14,6,4,4,5,4,8,8,8,1,3,4,3,5,3,100,8,14];
  let remaining = idx;
  for (let i = 0; i < totals.length; i++) {
    if (remaining < totals[i]) return { ch: i + 1, sl: remaining + 1 };
    remaining -= totals[i];
  }
  return { ch: 1, sl: 1 };
}
