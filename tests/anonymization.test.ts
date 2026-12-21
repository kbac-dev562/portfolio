import { describe, expect, test } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const FORBIDDEN_PATTERNS: { label: string; regex: RegExp }[] = [
  { label: 'MaxMagic', regex: /maxmagic/i },
  { label: 'sys-magic domain', regex: /sys-magic/i },
  { label: 'KBA Store', regex: /kba[\s_-]?store/i },
  { label: 'WB Amazing', regex: /wb\s+amazing|amazing/i },
  { label: 'RNP internal name', regex: /\brnp[-_]?web\b|\brnp[-_]?map\b|\bрнп\b/i },
  { label: 'Messenger real brand (John)', regex: /\bjohn\b/i },
  { label: 'Messenger real brand (Join capitalized)', regex: /\bJoin\b/ },
  { label: 'claude-remote real name', regex: /claude-remote|amneziavpn/i },
  { label: 'Client real names', regex: /илья|даша|abdulwaheedaziz/i },
  { label: 'Real marketplace brands (WB/Ozon)', regex: /wildberries|\bozon\b|\bwb\b/i },
  { label: 'Password manager real brand (VaultPass)', regex: /vault[\s_-]?pass|\.vpass/i },
];

function collectFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...collectFiles(full));
    } else if (/\.(ts|tsx|css|html|md)$/.test(entry)) {
      results.push(full);
    }
  }
  return results;
}

describe('Strict anonymization check', () => {
  const root = join(import.meta.dir, '..');
  const targets = [
    ...collectFiles(join(root, 'src')),
    join(root, 'index.html'),
    join(root, 'docs', 'ОБЪЯВЛЕНИЯ.md'),
  ];

  test('no original project names, domains, or client names leak into public files', () => {
    const violations: string[] = [];
    for (const file of targets) {
      const content = readFileSync(file, 'utf8');
      for (const rule of FORBIDDEN_PATTERNS) {
        if (rule.regex.test(content)) {
          violations.push(`${file}: matched "${rule.label}"`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});
