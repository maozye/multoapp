import { createWriteStream, mkdirSync, readdirSync } from 'fs';
import { pipeline } from 'stream/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const API_KEY = 'V91o0pBuwNvLZAzJ8JHLAdLhwfjTuxkX';
const BASE = 'https://api.giphy.com/v1/gifs/search';
const TARGET = 200;
const BATCH = 50;

const CATEGORIES = {
  success: [
    'kids celebration happy dance',
    'winning excited funny',
    'hooray congratulations',
    'yes! achievement kids',
    'great job well done funny',
  ],
  fail: [
    'funny oops silly fail kids',
  ],
};

async function fetchBatch(query, offset) {
  const url = `${BASE}?api_key=${API_KEY}&q=${encodeURIComponent(query)}&rating=g&limit=${BATCH}&offset=${offset}&lang=en`;
  const res = await fetch(url);
  const json = await res.json();
  return (json.data ?? []).map(g => ({
    id: g.id,
    url: g.images.fixed_height.url,
  }));
}

async function downloadFile(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  await pipeline(res.body, createWriteStream(dest));
}

async function downloadCategory(category, queries) {
  const dir = path.join(ROOT, 'public', 'gifs', category);
  mkdirSync(dir, { recursive: true });

  // Count already downloaded files
  const existing = readdirSync(dir).filter(f => f.endsWith('.gif')).length;
  if (existing >= TARGET) {
    console.log(`  [${category}] Already has ${existing} GIFs, skipping.`);
    return existing;
  }

  const collected = new Map();

  for (const query of queries) {
    if (collected.size >= TARGET) break;
    for (let offset = 0; ; offset += BATCH) {
      const batch = await fetchBatch(query, offset);
      if (batch.length === 0) break;
      for (const gif of batch) {
        if (!collected.has(gif.id)) collected.set(gif.id, gif.url);
      }
      console.log(`  [${category}] "${query}" offset=${offset} → ${collected.size} unique so far`);
      if (batch.length < BATCH || collected.size >= TARGET) break;
      await new Promise(r => setTimeout(r, 300));
    }
  }

  const urls = Array.from(collected.values()).slice(0, TARGET);
  console.log(`  [${category}] Downloading ${urls.length} GIFs (starting from #${existing + 1})...`);

  let done = 0;
  for (const [i, url] of urls.entries()) {
    if (i < existing) continue; // skip already downloaded
    const dest = path.join(dir, `${String(i + 1).padStart(3, '0')}.gif`);
    try {
      await downloadFile(url, dest);
      done++;
      if (done % 20 === 0) console.log(`  [${category}] +${done} downloaded`);
    } catch (err) {
      console.warn(`  [${category}] Skipped ${url}: ${err.message}`);
    }
    await new Promise(r => setTimeout(r, 50));
  }

  const total = readdirSync(dir).filter(f => f.endsWith('.gif')).length;
  console.log(`  [${category}] Done — ${total} GIFs in public/gifs/${category}/`);
  return total;
}

console.log('Downloading GIFs from Giphy...\n');
for (const [category, queries] of Object.entries(CATEGORIES)) {
  await downloadCategory(category, queries);
  console.log();
}
console.log('All done.');
