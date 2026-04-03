// search.js
import { fetchChapter } from './main.js';

const CHAPTER_TOTALS = [20,25,14,6,4,4,5,4,8,8,8,1,3,4,3,5,3,100,8,14];

export async function searchVerses(query, chapterFilter = 0) {
  query = query.toLowerCase().trim();
  if (!query) return [];
  const results = [];
  const chapters = chapterFilter > 0 ? [chapterFilter] : CHAPTER_TOTALS.map((_, i) => i + 1);

  for (const ch of chapters) {
    let data;
    try { data = await fetchChapter(ch); } catch { continue; }
    for (const s of data.verses) {
      const haystack = [
        s.sanskrit, s.transliteration, s.english_translation,
        ...(s.tags || []),
        ...(s.word_meanings || []).map(w => w.meaning)
      ].join(' ').toLowerCase();
      if (haystack.includes(query)) results.push(s);
    }
  }
  return results;
}
