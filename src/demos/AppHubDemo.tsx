import {
  Check,
  Copy,
  Download,
  KeyRound,
  Monitor,
  PackagePlus,
  RefreshCw,
  Smartphone,
  Globe,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { compareSemver, deterministicHexHash, formatRub } from '../lib/demoLogic';

type Platform = 'all' | 'android' | 'windows' | 'web';
type Tab = 'catalog' | 'account' | 'admin';

interface StoreApp {
  slug: string;
  name: string;
  summary: string;
  version: string;
  platforms: ('android' | 'windows' | 'web')[];
  pricing: 'free' | 'one_time';
  price: number;
  sizeMb: string;
  changelog: string;
}

const INITIAL_APPS: StoreApp[] = [
  {
    slug: 'smetapro-mobile',
    name: 'СметаПро Mobile',
    summary: 'Офлайн-калькулятор смет для прорабов с синхронизацией прайсов.',
    version: '2.4.1',
    platforms: ['android', 'web'],
    pricing: 'one_time',
    price: 1990,
    sizeMb: '18.4 МБ',
    changelog: 'Добавлена печать в PDF и оффлайн-режим на объекте.',
  },
  {
    slug: 'timepulse-desktop',
    name: 'ТаймПульс Desktop',
    summary: 'Настольный клиент планнера с автозапуском и Telegram-синхронизацией.',
    version: '1.8.0',
    platforms: ['windows', 'web'],
    pricing: 'free',
    price: 0,
    sizeMb: '12.1 МБ',
    changelog: 'Поддержка Tauri Updater и мгновенного поиска Ctrl+K.',
  },
  {
    slug: 'shifrchat-client',
    name: 'ШифрЧат',
    summary: 'Приватный мессенджер со сквозным шифрованием и проверкой ключей.',
    version: '1.3.2',
    platforms: ['android', 'windows'],
    pricing: 'free',
    price: 0,
    sizeMb: '24.6 МБ',
    changelog: 'Зашифрованный бэкап аккаунта на 24-значном коде.',
  },
];

export function AppHubDemo({ resetToken }: { resetToken: number }) {
  const [tab, setTab] = useState<Tab>('catalog');
  const [platform, setPlatform] = useState<Platform>('all');
  const [apps, setApps] = useState<StoreApp[]>(INITIAL_APPS);
  const [selectedSlug, setSelectedSlug] = useState(INITIAL_APPS[0].slug);
  const [clientVersionCheck, setClientVersionCheck] = useState('2.3.0');
  const [copiedSha, setCopiedSha] = useState(false);
  const [newRelSlug, setNewRelSlug] = useState(INITIAL_APPS[0].slug);
  const [newRelVersion, setNewRelVersion] = useState('2.5.0');
  const [newRelNotes, setNewRelNotes] = useState('Ускорена синхронизация и исправлен экспорт.');
  const [publishedBanner, setPublishedBanner] = useState<string | null>(null);

  useEffect(() => {
    if (resetToken > 0) {
      setTab('catalog');
      setPlatform('all');
      setApps(INITIAL_APPS);
      setSelectedSlug(INITIAL_APPS[0].slug);
      setClientVersionCheck('2.3.0');
      setPublishedBanner(null);
    }
  }, [resetToken]);

  const visibleApps =
    platform === 'all' ? apps : apps.filter((a) => a.platforms.includes(platform));

  const selected = apps.find((a) => a.slug === selectedSlug) ?? apps[0];
  const sha256 = deterministicHexHash(`${selected.slug}@${selected.version}`, 64);
  const hasUpdate = compareSemver(selected.version, clientVersionCheck) > 0;

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRelVersion.trim()) return;
    setApps((prev) =>
      prev.map((a) =>
        a.slug === newRelSlug
          ? { ...a, version: newRelVersion.trim(), changelog: newRelNotes.trim() || a.changelog }
          : a,
      ),
    );
    setSelectedSlug(newRelSlug);
    setPublishedBanner(
      `Релиз ${newRelVersion.trim()} опубликован! Новый SHA-256 рассчитан автоматически и доступен через Update API.`,
    );
  };

  return (
    <div className="space-y-5">
      {/* Top tab bar */}
      <div className="card-surface rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['catalog', 'Витрина и API обновлений'],
              ['account', 'Личный кабинет и лицензии'],
              ['admin', 'Панель разработчика (выпуск релиза)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer ${
                tab === id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--text-soft)] px-2">
          Android .apk · Windows .exe · Web/PWA · ЮKassa API
        </span>
      </div>

      {tab === 'catalog' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Все платформы'],
                  ['android', 'Android (.apk)'],
                  ['windows', 'Windows (.exe)'],
                  ['web', 'Web / PWA'],
                ] as const
              ).map(([p, label]) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    platform === p
                      ? 'bg-[var(--accent)] text-white'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid gap-3">
              {visibleApps.map((app) => (
                <div
                  key={app.slug}
                  onClick={() => setSelectedSlug(app.slug)}
                  className={`card-surface rounded-2xl p-5 cursor-pointer transition-all ${
                    selected.slug === app.slug ? 'ring-2 ring-[var(--accent)]' : 'hover:shadow-md'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold">{app.name}</h3>
                        <span className="font-mono-code rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-text)]">
                          v{app.version}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">{app.summary}</p>
                    </div>
                    <span className="text-sm font-bold tabular-nums">
                      {app.pricing === 'free' ? 'Бесплатно' : formatRub(app.price)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-soft)]">
                    <div className="flex items-center gap-2">
                      {app.platforms.includes('android') && (
                        <span className="inline-flex items-center gap-1 rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--text-muted)]">
                          <Smartphone className="h-3 w-3" /> Android
                        </span>
                      )}
                      {app.platforms.includes('windows') && (
                        <span className="inline-flex items-center gap-1 rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--text-muted)]">
                          <Monitor className="h-3 w-3" /> Windows
                        </span>
                      )}
                      {app.platforms.includes('web') && (
                        <span className="inline-flex items-center gap-1 rounded bg-[var(--surface-subtle)] px-2 py-0.5 text-[var(--text-muted)]">
                          <Globe className="h-3 w-3" /> Web
                        </span>
                      )}
                    </div>
                    <span>Размер: {app.sizeMb}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right detail + Auto-updater API tester */}
          <div className="card-surface rounded-2xl p-5 space-y-4 h-fit">
            <div>
              <div className="text-xs font-semibold uppercase text-[var(--text-soft)]">
                Детали релиза
              </div>
              <h3 className="mt-1 text-lg font-bold">
                {selected.name} · v{selected.version}
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{selected.changelog}</p>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-soft)]">
                <span>X-Checksum-SHA256</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(sha256);
                    setCopiedSha(true);
                    window.setTimeout(() => setCopiedSha(false), 1600);
                  }}
                  className="inline-flex items-center gap-1 text-[var(--accent-text)] cursor-pointer"
                >
                  {copiedSha ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedSha ? 'Скопировано' : 'Копировать'}
                </button>
              </div>
              <div className="font-mono-code text-[10px] break-all text-[var(--text-muted)]">
                {sha256}
              </div>
            </div>

            {/* Interactive Update API check */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <RefreshCw className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                Симулятор API автообновлений
              </div>
              <div className="flex items-center gap-2 text-xs">
                <label className="text-[var(--text-muted)] shrink-0">Версия у клиента:</label>
                <input
                  type="text"
                  value={clientVersionCheck}
                  onChange={(e) => setClientVersionCheck(e.target.value)}
                  className="w-24 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono-code text-xs"
                />
              </div>
              <pre className="rounded-lg bg-[var(--surface)] p-2.5 font-mono-code text-[10px] overflow-x-auto text-[var(--text)]">
{`GET /api/updates/${selected.slug}?currentVersion=${clientVersionCheck}
→ {
  "updateAvailable": ${hasUpdate},
  "latestVersion": "${selected.version}",
  "checksumVerified": true
}`}
              </pre>
            </div>

            <button
              type="button"
              onClick={() => setTab('account')}
              className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Перейти к лицензиям и загрузкам
            </button>
          </div>
        </div>
      )}

      {tab === 'account' && (
        <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-bold">
            <KeyRound className="h-5 w-5 text-[var(--accent-text)]" />
            Мои приложения и лицензионные ключи
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {apps.map((a) => (
              <div key={a.slug} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{a.name}</span>
                  <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--success)]">
                    Лицензия активна
                  </span>
                </div>
                <div className="font-mono-code text-xs text-[var(--text-muted)]">
                  KEY-{deterministicHexHash(a.slug, 12).toUpperCase().match(/.{1,4}/g)?.join('-')}
                </div>
                <div className="text-[11px] text-[var(--text-soft)]">
                  Актуальная сборка: v{a.version} · Bearer-токен для нативного лаунчера готов
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'admin' && (
        <form onSubmit={handlePublish} className="card-surface rounded-2xl p-5 sm:p-6 space-y-4 max-w-2xl">
          <div className="flex items-center gap-2 text-base font-bold">
            <PackagePlus className="h-5 w-5 text-[var(--accent-text)]" />
            Панель разработчика — выпуск новой версии
          </div>
          {publishedBanner && (
            <div className="rounded-xl bg-[var(--success-soft)] p-3 text-xs font-medium text-[var(--success)]">
              {publishedBanner}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Приложение
              </label>
              <select
                value={newRelSlug}
                onChange={(e) => setNewRelSlug(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
              >
                {apps.map((a) => (
                  <option key={a.slug} value={a.slug}>
                    {a.name} (сейчас v{a.version})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Новая версия (SemVer)
              </label>
              <input
                type="text"
                value={newRelVersion}
                onChange={(e) => setNewRelVersion(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono-code text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
              Список изменений
            </label>
            <textarea
              rows={2}
              value={newRelNotes}
              onChange={(e) => setNewRelNotes(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="btn-primary px-5 py-2.5 text-sm cursor-pointer">
            Опубликовать релиз и пересчитать SHA-256
          </button>
        </form>
      )}
    </div>
  );
}
