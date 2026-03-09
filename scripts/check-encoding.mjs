#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('src');
const exts = new Set(['.ts', '.tsx', '.js', '.jsx', '.css', '.html']);
const suspect = /(Ã.|Ä.|á»|áº|Æ°|â€¢|â€“|â€”|â€|ðŸ|�)/;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      walk(full, out);
    } else if (exts.has(path.extname(full))) {
      out.push(full);
    }
  }
  return out;
}

const files = fs.existsSync(root) ? walk(root) : [];
const hits = [];

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (suspect.test(line)) {
      hits.push(`${path.relative(process.cwd(), file)}:${idx + 1}: ${line.trim().slice(0, 160)}`);
    }
  });
}

if (hits.length > 0) {
  console.error('Detected possible mojibake/encoding issues:');
  for (const h of hits) console.error('- ' + h);
  process.exit(1);
}

console.log('Encoding check passed.');
