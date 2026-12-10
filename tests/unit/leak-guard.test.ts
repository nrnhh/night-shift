import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = path.resolve(__dirname, '../..');

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (!/\.(png|jpg|jpeg|webp|woff2?|ico)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

const FORBIDDEN: Array<{ name: string; re: RegExp }> = [
  { name: 'IPv4 address', re: /\b(?:\d{1,3}\.){3}\d{1,3}\b/ },
  { name: 'port number', re: /:\d{4}\b/ },
  { name: 'server path /home/', re: /\/home\//i },
  { name: 'server path /opt/', re: /\/opt\//i },
  { name: 'server path /usr/local', re: /\/usr\/local/i },
  { name: 'internal env/host name', re: /\b(?:bot_env|airflow-prod|prod-server)\b/i },
  { name: 'FONET schema prefix', re: /\b(?:YTK_|FONETLOG|H_HASTA|H_ISLEM|VZN_|LOG_H_|RIS_RAPOR|STOK_)/ },
  { name: 'FONET vendor name', re: /fonet/i },
  { name: 'secret/credential term', re: /\b(?:chat_id|token|password|secret)\b/i },
  { name: 'AI mention', re: /\b(?:claude|chatgpt|openai|anthropic|gemini|llm)\b/i },
];

describe('content leak guard', () => {
  it('src/ and public/ contain no forbidden patterns', () => {
    const files = [...walk(path.join(ROOT, 'src')), ...walk(path.join(ROOT, 'public')), path.join(ROOT, 'index.html')];
    const findings: string[] = [];
    for (const file of files) {
      if (!fs.existsSync(file)) continue;
      const text = fs.readFileSync(file, 'utf8');
      for (const rule of FORBIDDEN) {
        if (rule.re.test(text)) {
          findings.push(`${path.relative(ROOT, file)} matched ${rule.name}`);
        }
      }
    }
    expect(findings).toEqual([]);
  });

  it('links only to allowed GitHub URLs', () => {
    const files = [...walk(path.join(ROOT, 'src')), ...walk(path.join(ROOT, 'public'))];
    const badLinks: string[] = [];
    const allowed = new Set([
      'https://github.com/nrnhh',
      'https://github.com/nrnhh/airflow-reporting-platform',
    ]);
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      const matches = text.match(/https:\/\/github\.com\/[^\s"'<>)]+/g) ?? [];
      for (const m of matches) {
        if (!allowed.has(m)) {
          badLinks.push(`${path.relative(ROOT, file)}: ${m}`);
        }
      }
    }
    expect(badLinks).toEqual([]);
  });
});
