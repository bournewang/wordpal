import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data', '人教版');
const outFile = path.join(__dirname, '..', 'src', 'data', 'words.json');

const result = {};

for (const level of ['小学', '初中']) {
  const levelDir = path.join(dataDir, level);
  if (!fs.existsSync(levelDir)) continue;
  result[level] = {};

  for (const file of fs.readdirSync(levelDir).filter(f => f.endsWith('.csv'))) {
    const match = file.replace('.csv', '').match(/^(.+?年级)(上册|下册|全)-(.+)$/);
    if (!match) continue;
    const [, grade, semester, unit] = match;

    result[level][grade] ??= {};
    result[level][grade][semester] ??= {};

    const csv = fs.readFileSync(path.join(levelDir, file), 'utf-8');
    const lines = csv.trim().split('\n').slice(1); // skip header
    result[level][grade][semester][unit] = lines
      .filter(l => l.trim())
      .map(line => {
        const idx = line.indexOf(',');
        return { word: line.slice(0, idx), meaning: line.slice(idx + 1) };
      });
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(result, null, 2));
console.log('Built words.json');
