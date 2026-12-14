import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
export const IS_VERCEL = Boolean(process.env.VERCEL || process.env.NOW_REGION);
export const UPLOADS_DIR = IS_VERCEL ? '/tmp/ceymira-uploads' : path.join(PUBLIC_DIR, 'uploads');
export const DATA_DIR = IS_VERCEL ? '/tmp/ceymira-data' : path.join(ROOT_DIR, 'data');
export const SEED_DATA_DIR = path.join(ROOT_DIR, 'data');

export function ensureDirs() {
  for (const dir of [UPLOADS_DIR, DATA_DIR]) {
    try {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    } catch {
      // ignore on read-only fs
    }
  }
  if (IS_VERCEL) {
    const seedProducts = path.join(SEED_DATA_DIR, 'products.json');
    const tmpProducts = path.join(DATA_DIR, 'products.json');
    try {
      if (fs.existsSync(seedProducts) && !fs.existsSync(tmpProducts)) {
        fs.copyFileSync(seedProducts, tmpProducts);
      }
    } catch {
      // ignore
    }
  }
}

export function readJson(fileName, fallback) {
  const filePath = path.join(DATA_DIR, fileName);
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    const seedPath = path.join(SEED_DATA_DIR, fileName);
    if (IS_VERCEL && fs.existsSync(seedPath)) {
      return JSON.parse(fs.readFileSync(seedPath, 'utf8'));
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(fileName, data) {
  try {
    ensureDirs();
    fs.writeFileSync(path.join(DATA_DIR, fileName), JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.warn(`Storage write warning (${fileName}):`, err.message);
  }
}
