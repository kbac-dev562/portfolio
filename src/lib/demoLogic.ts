// Pure business logic shared across all 8 interactive demos and covered by unit tests.

export interface SmetaItem {
  id: string;
  category: 'rough' | 'finish' | 'electric' | 'plumbing';
  room?: 'kitchen' | 'living' | 'bedroom' | 'bath';
  name: string;
  unit: string;
  price: number;
  qty: number;
}

export function generateCertificateCode(seed: string): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const hex = deterministicHexHash(seed, 16);
  let code = '';
  for (let i = 0; i < 8; i++) {
    const byte = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    code += alphabet[byte % alphabet.length];
  }
  return `${code.slice(0, 4)}-${code.slice(4, 8)}`;
}

export function calculateSmetaTotals(
  items: SmetaItem[],
  discountPercent: number,
  includeMaterials: boolean,
) {
  const clampedDiscount = Math.min(Math.max(discountPercent, 0), 50);
  const workSubtotal = items.reduce((sum, item) => sum + Math.round(item.price * item.qty), 0);
  const materialsEstimate = includeMaterials ? Math.round(workSubtotal * 0.35) : 0;
  const discountAmount = Math.round((workSubtotal * clampedDiscount) / 100);
  const grandTotal = workSubtotal - discountAmount + materialsEstimate;

  return {
    workSubtotal,
    materialsEstimate,
    discountAmount,
    grandTotal,
    activePositions: items.filter((i) => i.qty > 0).length,
  };
}

export interface SalonAppointment {
  id: string;
  date: string;
  time: string;
  durationMin: number;
  masterId: string;
  serviceName: string;
  price: number;
  clientName: string;
  clientPhone: string;
  status: 'new' | 'confirmed' | 'completed' | 'cancelled';
  note?: string;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function computeAvailableSlots(params: {
  date: string;
  masterId: string;
  durationMin: number;
  workStartMin?: number;
  workEndMin?: number;
  stepMin?: number;
  appointments: SalonAppointment[];
  isDayOff?: boolean;
}): string[] {
  const {
    date,
    masterId,
    durationMin,
    workStartMin = 10 * 60,
    workEndMin = 20 * 60,
    stepMin = 30,
    appointments,
    isDayOff = false,
  } = params;

  if (isDayOff) return [];

  const busyIntervals = appointments
    .filter((a) => a.date === date && a.masterId === masterId && a.status !== 'cancelled')
    .map((a) => ({
      start: timeToMinutes(a.time),
      end: timeToMinutes(a.time) + a.durationMin,
    }));

  const slots: string[] = [];
  for (let start = workStartMin; start + durationMin <= workEndMin; start += stepMin) {
    const end = start + durationMin;
    const overlaps = busyIntervals.some((b) => start < b.end && end > b.start);
    if (!overlaps) {
      slots.push(minutesToTime(start));
    }
  }
  return slots;
}

export function calculateBonusEarned(price: number, bonusPercent = 5): number {
  return Math.round((price * bonusPercent) / 100);
}

export interface MarketMetric {
  fact: number;
  plan: number;
  daysElapsed: number;
  daysInMonth: number;
}

export function computeForecast(metric: MarketMetric) {
  const safeElapsed = Math.max(metric.daysElapsed, 1);
  const forecast = Math.round((metric.fact / safeElapsed) * metric.daysInMonth);
  const planSharePercent = metric.plan > 0 ? Math.round((forecast / metric.plan) * 100) : 0;
  const gap = forecast - metric.plan;
  return { forecast, planSharePercent, gap };
}

export interface PipelineNode {
  id: string;
  label: string;
  layer: 'source' | 'collector' | 'storage' | 'service' | 'consumer';
  owner: string;
  upstream: string[];
  restartCmd: string;
  errorLog: string;
  exitCode: number;
}

export function computeFailureWave(
  nodes: PipelineNode[],
  failedNodeId: string | null,
): Record<string, 'ok' | 'root' | 'impacted'> {
  const states: Record<string, 'ok' | 'root' | 'impacted'> = {};
  for (const n of nodes) {
    states[n.id] = 'ok';
  }
  if (!failedNodeId) return states;

  const exists = nodes.some((n) => n.id === failedNodeId);
  if (!exists) return states;

  states[failedNodeId] = 'root';
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes) {
      if (states[node.id] !== 'ok') continue;
      if (node.upstream.some((upId) => states[upId] === 'root' || states[upId] === 'impacted')) {
        states[node.id] = 'impacted';
        changed = true;
      }
    }
  }
  return states;
}

export function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) {
      return (pa[i] ?? 0) > (pb[i] ?? 0) ? 1 : -1;
    }
  }
  return 0;
}

export function deterministicHexHash(input: string, length = 64): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  let out = '';
  let round = 0;
  while (out.length < length) {
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i) + round * 17;
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    out += (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
    round++;
  }
  return out.slice(0, length);
}

export function simulateCipherPayload(plaintext: string, ratchetStep: number): string {
  const hash = deterministicHexHash(`${plaintext}#ratchet-${ratchetStep}`, 40);
  return `DRv1::k${ratchetStep}::${hash.slice(0, 12)}:${hash.slice(12, 24)}:${hash.slice(24, 36)}`;
}

export function formatSafetyCode60(seed: string): string {
  const hex = deterministicHexHash(seed, 64);
  let digits = '';
  for (let i = 0; i < hex.length && digits.length < 60; i++) {
    digits += String(parseInt(hex[i], 16) % 10);
  }
  return digits.match(/.{1,5}/g)?.join(' ') ?? digits;
}

export interface PasswordGenOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  digits: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

export interface PassphraseGenOptions {
  wordCount: number;
  separator: '-' | '_' | '.' | ' ';
  capitalize: boolean;
  includeNumber: boolean;
}

export interface PasswordStrengthResult {
  entropyBits: number;
  score: number;
  level: 'weak' | 'fair' | 'strong' | 'veryStrong';
  label: string;
}

const PASSPHRASE_WORDS = [
  'amber', 'cedar', 'coral', 'delta', 'ember', 'fjord', 'frost', 'grove',
  'haven', 'ivory', 'lunar', 'maple', 'north', 'olive', 'orbit', 'pearl',
  'prism', 'quartz', 'river', 'sable', 'solar', 'spark', 'stone', 'storm',
  'tempo', 'timber', 'vapor', 'velvet', 'verge', 'zenith', 'breeze', 'cobalt',
];

function secureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % maxExclusive;
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function generateSecurePassword(options: PasswordGenOptions): string {
  const upper = options.excludeAmbiguous
    ? 'ABCDEFGHJKLMNPQRSTUVWXYZ'
    : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lower = options.excludeAmbiguous
    ? 'abcdefghijkmnopqrstuvwxyz'
    : 'abcdefghijklmnopqrstuvwxyz';
  const digits = options.excludeAmbiguous ? '23456789' : '0123456789';
  const symbols = '!@#$%^&*()-_=+[]{}?';

  const groups: string[] = [];
  if (options.uppercase) groups.push(upper);
  if (options.lowercase) groups.push(lower);
  if (options.digits) groups.push(digits);
  if (options.symbols) groups.push(symbols);
  if (groups.length === 0) groups.push(lower);

  const len = Math.min(Math.max(Math.round(options.length), 8), 40);
  const allChars = groups.join('');
  const chars: string[] = [];

  for (const group of groups) {
    if (chars.length < len) {
      chars.push(group[secureRandomInt(group.length)]);
    }
  }
  while (chars.length < len) {
    chars.push(allChars[secureRandomInt(allChars.length)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function generateSecurePassphrase(options: PassphraseGenOptions): string {
  const count = Math.min(Math.max(Math.round(options.wordCount), 3), 8);
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw = PASSPHRASE_WORDS[secureRandomInt(PASSPHRASE_WORDS.length)];
    words.push(options.capitalize ? raw[0].toUpperCase() + raw.slice(1) : raw);
  }
  if (options.includeNumber) {
    const idx = secureRandomInt(words.length);
    words[idx] = `${words[idx]}${10 + secureRandomInt(90)}`;
  }
  return words.join(options.separator);
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { entropyBits: 0, score: 0, level: 'weak', label: 'Пустой пароль' };
  }
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(password)) pool += 32;
  if (pool === 0) pool = 26;

  const entropyBits = Math.round(password.length * Math.log2(pool));
  const score = Math.min(entropyBits / 110, 1);

  if (entropyBits < 45) {
    return { entropyBits, score, level: 'weak', label: 'Слабый' };
  }
  if (entropyBits < 68) {
    return { entropyBits, score, level: 'fair', label: 'Средний' };
  }
  if (entropyBits < 95) {
    return { entropyBits, score, level: 'strong', label: 'Надёжный' };
  }
  return { entropyBits, score, level: 'veryStrong', label: 'Очень надёжный' };
}

export function simulateVaultEnvelope(entryId: string, title: string, secret: string): string {
  const nonce = deterministicHexHash(`nonce:${entryId}:${secret}`, 24);
  const cipher = deterministicHexHash(`xchacha20:${entryId}:${title}:${secret}`, 48);
  const hmac = deterministicHexHash(`hmac-sha256:${nonce}:${cipher}`, 24);
  return `AEAD::XChaCha20-Poly1305\nnonce: ${nonce}\naad:   uuid:${entryId}\nct:    ${cipher.slice(0, 24)}:${cipher.slice(24)}\nhmac:  ${hmac}`;
}

export function formatRub(amount: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(Math.round(amount))} ₽`;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[";\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvBody = [headers, ...rows].map((row) => row.map(escapeCell).join(';')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
