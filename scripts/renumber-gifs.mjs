import { readdirSync, renameSync, mkdtempSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function renumber(category) {
  const dir = join(ROOT, 'public', 'gifs', category);
  const files = readdirSync(dir)
    .filter(f => f.toLowerCase().endsWith('.gif'))
    .sort();

  const tmp = mkdtempSync(join(tmpdir(), 'gifs-'));

  // Move all to temp dir first to avoid name collisions
  for (const f of files) {
    renameSync(join(dir, f), join(tmp, f));
  }

  // Move back with sequential names
  for (const [i, f] of files.entries()) {
    const newName = `${String(i + 1).padStart(3, '0')}.gif`;
    renameSync(join(tmp, f), join(dir, newName));
  }

  rmSync(tmp, { recursive: true });
  console.log(`[${category}] Renumbered ${files.length} GIFs → 001.gif … ${String(files.length).padStart(3, '0')}.gif`);
  return files.length;
}

for (const cat of ['success', 'fail']) {
  renumber(cat);
}
