import { describe, expect, test } from 'bun:test';
import {
  calculateBonusEarned,
  calculateSmetaTotals,
  compareSemver,
  computeAvailableSlots,
  computeFailureWave,
  computeForecast,
  deterministicHexHash,
  evaluatePasswordStrength,
  formatSafetyCode60,
  generateCertificateCode,
  generateSecurePassphrase,
  generateSecurePassword,
  simulateCipherPayload,
  simulateVaultEnvelope,
  type PipelineNode,
  type SalonAppointment,
  type SmetaItem,
} from '../src/lib/demoLogic';

describe('SmetaPro calculations', () => {
  const items: SmetaItem[] = [
    { id: '1', category: 'rough', name: 'Штукатурка', unit: 'м²', price: 700, qty: 10 },
    { id: '2', category: 'finish', name: 'Покраска', unit: 'м²', price: 400, qty: 5 },
    { id: '3', category: 'electric', name: 'Розетки', unit: 'шт', price: 500, qty: 0 },
  ];

  test('computes subtotal, discount, materials, and grand total accurately', () => {
    const res = calculateSmetaTotals(items, 10, true);
    expect(res.workSubtotal).toBe(9000);
    expect(res.discountAmount).toBe(900);
    expect(res.materialsEstimate).toBe(3150);
    expect(res.grandTotal).toBe(11250);
    expect(res.activePositions).toBe(2);
  });

  test('clamps extreme discount values safely', () => {
    const res = calculateSmetaTotals(items, 95, false);
    expect(res.discountAmount).toBe(4500);
    expect(res.grandTotal).toBe(4500);
  });
});

describe('Verbena Salon slot booking and bonuses', () => {
  const existing: SalonAppointment[] = [
    {
      id: '1',
      date: '2026-12-22',
      time: '11:00',
      durationMin: 60,
      masterId: 'm1',
      serviceName: 'Стрижка',
      price: 2600,
      clientName: 'Марина',
      clientPhone: '+7000',
      status: 'confirmed',
    },
    {
      id: '2',
      date: '2026-12-22',
      time: '13:00',
      durationMin: 60,
      masterId: 'm1',
      serviceName: 'Стрижка',
      price: 2600,
      clientName: 'Отмена',
      clientPhone: '+7000',
      status: 'cancelled',
    },
  ];

  test('blocks overlapping slots and ignores cancelled appointments', () => {
    const slots = computeAvailableSlots({
      date: '2026-12-22',
      masterId: 'm1',
      durationMin: 60,
      workStartMin: 10 * 60,
      workEndMin: 15 * 60,
      stepMin: 30,
      appointments: existing,
    });
    expect(slots).toContain('10:00');
    expect(slots).not.toContain('10:30');
    expect(slots).not.toContain('11:00');
    expect(slots).not.toContain('11:30');
    expect(slots).toContain('12:00');
    expect(slots).toContain('13:00');
  });

  test('returns empty slots on day off and calculates 5% bonus', () => {
    const off = computeAvailableSlots({
      date: '2026-12-24',
      masterId: 'm2',
      durationMin: 60,
      appointments: [],
      isDayOff: true,
    });
    expect(off).toEqual([]);
    expect(calculateBonusEarned(2600, 5)).toBe(130);
  });
});

describe('MarketPulse forecast', () => {
  test('computes linear month forecast and plan percentage', () => {
    const f = computeForecast({ fact: 300000, plan: 500000, daysElapsed: 15, daysInMonth: 30 });
    expect(f.forecast).toBe(600000);
    expect(f.planSharePercent).toBe(120);
    expect(f.gap).toBe(100000);
  });
});

describe('Conveyor360 failure wave propagation', () => {
  const nodes: PipelineNode[] = [
    { id: 'a', label: 'A', layer: 'source', owner: 'o', upstream: [], restartCmd: '', errorLog: '', exitCode: 1 },
    { id: 'b', label: 'B', layer: 'collector', owner: 'o', upstream: ['a'], restartCmd: '', errorLog: '', exitCode: 1 },
    { id: 'c', label: 'C', layer: 'storage', owner: 'o', upstream: ['b'], restartCmd: '', errorLog: '', exitCode: 1 },
    { id: 'd', label: 'D', layer: 'source', owner: 'o', upstream: [], restartCmd: '', errorLog: '', exitCode: 1 },
  ];

  test('marks root cause and propagates wave strictly downstream', () => {
    const wave = computeFailureWave(nodes, 'a');
    expect(wave.a).toBe('root');
    expect(wave.b).toBe('impacted');
    expect(wave.c).toBe('impacted');
    expect(wave.d).toBe('ok');
  });
});

describe('AppHub & ShifrChat helpers', () => {
  test('compares semver versions accurately', () => {
    expect(compareSemver('2.5.0', '2.4.9')).toBe(1);
    expect(compareSemver('1.0.0', '1.0.0')).toBe(0);
    expect(compareSemver('1.2.0', '1.10.0')).toBe(-1);
  });

  test('produces deterministic hashes, ciphertext without plaintext, and 60-digit safety code', () => {
    const h1 = deterministicHexHash('test', 64);
    const h2 = deterministicHexHash('test', 64);
    expect(h1).toBe(h2);
    expect(h1.length).toBe(64);

    const cipher = simulateCipherPayload('Секретное сообщение', 3);
    expect(cipher).not.toContain('Секретное');
    expect(cipher).toContain('DRv1::k3::');

    const code = formatSafetyCode60('seed-123');
    expect(code.replace(/\s/g, '').length).toBe(60);

    const certCode = generateCertificateCode('Анна Петрова');
    expect(certCode).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  });
});

describe('KlyuchSeif password generator, strength, and AEAD envelope', () => {
  test('generates character passwords of requested length without ambiguous chars', () => {
    const pwd = generateSecurePassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      digits: true,
      symbols: true,
      excludeAmbiguous: true,
    });
    expect(pwd.length).toBe(20);
    expect(pwd).not.toMatch(/[0O1lI]/);
    const strength = evaluatePasswordStrength(pwd);
    expect(strength.entropyBits).toBeGreaterThanOrEqual(95);
    expect(strength.level).toBe('veryStrong');
  });

  test('generates passphrases and zero-knowledge AEAD envelope without leaking secret', () => {
    const phrase = generateSecurePassphrase({
      wordCount: 5,
      separator: '-',
      capitalize: true,
      includeNumber: true,
    });
    expect(phrase.split('-').length).toBe(5);
    expect(phrase).toMatch(/\d{2}/);

    const envelope = simulateVaultEnvelope('8a4f-10c2', 'VPS', 'MyTopSecretPass99!');
    expect(envelope).toContain('AEAD::XChaCha20-Poly1305');
    expect(envelope).toContain('aad:   uuid:8a4f-10c2');
    expect(envelope).not.toContain('MyTopSecretPass99!');
  });
});
