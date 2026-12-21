import {
  Check,
  Copy,
  Download,
  Globe,
  KeyRound,
  Monitor,
  PackagePlus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { compareSemver, deterministicHexHash, formatRub } from '../lib/demoLogic';

type Platform = 'all' | 'android' | 'windows' | 'web';
type Tab = 'catalog' | 'account' | 'admin';

interface StoreApp {
  slug: string;
  name: string;
  monogram: string;
  iconGradient: string;
  summary: string;
  version: string;
  rating: string;
  downloads: string;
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
    monogram: 'СП',
    iconGradient: 'from-amber-400 to-orange-600',
    summary: 'Офлайн-калькулятор смет для прорабов с синхронизацией прайсов и печатью PDF.',
    version: '2.4.1',
    rating: '4.9',
    downloads: '1 420',
    platforms: ['android', 'web'],
    pricing: 'one_time',
    price: 1990,
    sizeMb: '18.4 МБ',
    changelog: 'Добавлена печать в PDF и оффлайн-режим работы прямо на объекте.',
  },
  {
    slug: 'timepulse-desktop',
    name: 'ТаймПульс Desktop',
    monogram: 'ТП',
    iconGradient: 'from-teal-400 to-emerald-600',
    summary: 'Настольный клиент планнера с автозапуском и мгновенной Telegram-синхронизацией.',
    version: '1.8.0',
    rating: '5.0',
    downloads: '980',
    platforms: ['windows', 'web'],
    pricing: 'free',
    price: 0,
    sizeMb: '12.1 МБ',
    changelog: 'Поддержка Tauri Updater и быстрого поиска задач по Ctrl+K.',
  },
  {
    slug: 'shifrchat-client',
    name: 'ШифрЧат',
    monogram: 'ШЧ',
    iconGradient: 'from-indigo-500 to-violet-700',
    summary: 'Приватный мессенджер со сквозным шифрованием и проверкой 60-значного ключа.',
    version: '1.3.2',
    rating: '4.9',
    downloads: '2 150',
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
    <div className="space-y-6">
      {/* Sleek Digital Store Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-sky-950 via-blue-900 to-indigo-950 p-6 sm:p-7 text-white shadow-xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-sky-400/15 px-3 py-1 text-[11px] font-bold text-sky-200 ring-1 ring-sky-400/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              АппХаб · Собственный магазин приложений
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Дистрибуция Android, Windows и Web под вашим брендом
            </h2>
            <p className="mt-1.5 max-w-xl text-xs sm:text-sm text-sky-100/80">
              Контроль версий, API автообновлений с подписью SHA-256, выдача лицензий и приём оплат без комиссий сторов.
            </p>
          </div>

          <div className="flex flex-nowrap gap-1.5 rounded-2xl border border-white/15 bg-black/25 p-1.5 backdrop-blur shrink-0">
            {(
              [
                ['catalog', 'Каталог и API'],
                ['account', 'Лицензии'],
                ['admin', 'Выпуск релиза'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition-all ${
                  tab === id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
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
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                    platform === p
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid gap-3.5">
              {visibleApps.map((app) => {
                const isSel = selected.slug === app.slug;
                return (
                  <div
                    key={app.slug}
                    onClick={() => setSelectedSlug(app.slug)}
                    className={`card-surface rounded-2xl p-5 cursor-pointer transition-all ${
                      isSel
                        ? 'ring-2 ring-sky-500 shadow-md'
                        : 'hover:border-sky-500/40 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Vibrant App Icon */}
                      <div
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${app.iconGradient} text-lg font-extrabold text-white shadow-md`}
                      >
                        {app.monogram}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold">{app.name}</h3>
                              <span className="font-mono-code rounded-md bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-700 dark:text-sky-300">
                                v{app.version}
                              </span>
                            </div>
                            <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">
                              {app.summary}
                            </p>
                          </div>
                          <span className="rounded-xl bg-[var(--surface-subtle)] px-3 py-1 text-xs font-extrabold tabular-nums">
                            {app.pricing === 'free' ? 'Бесплатно' : formatRub(app.price)}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-soft)]">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {app.platforms.includes('android') && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                                <Smartphone className="h-3 w-3" /> Android
                              </span>
                            )}
                            {app.platforms.includes('windows') && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                                <Monitor className="h-3 w-3" /> Windows
                              </span>
                            )}
                            {app.platforms.includes('web') && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                                <Globe className="h-3 w-3" /> Web
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 tabular-nums">
                            <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600 dark:text-amber-400">
                              <Star className="h-3 w-3 fill-current" />
                              {app.rating}
                            </span>
                            <span>{app.downloads} загр.</span>
                            <span>{app.sizeMb}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right detail + Auto-updater API tester */}
          <div className="card-surface rounded-2xl p-5 space-y-4 h-fit">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${selected.iconGradient} text-sm font-extrabold text-white`}
              >
                {selected.monogram}
              </div>
              <div>
                <h3 className="text-base font-bold">
                  {selected.name} · v{selected.version}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">{selected.changelog}</p>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-soft)]">
                <span>X-Checksum-SHA256</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(sha256);
                    setCopiedSha(true);
                    window.setTimeout(() => setCopiedSha(false), 1600);
                  }}
                  className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 cursor-pointer"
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
            <div className="rounded-xl bg-slate-950 p-4 text-slate-200 space-y-3 border border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Live Update API
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    hasUpdate ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {hasUpdate ? 'Доступно обновление' : 'Актуальная'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <label className="text-slate-400 shrink-0">Версия клиента:</label>
                <input
                  type="text"
                  value={clientVersionCheck}
                  onChange={(e) => setClientVersionCheck(e.target.value)}
                  className="w-24 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono-code text-xs text-white"
                />
              </div>
              <pre className="rounded-lg bg-slate-900 p-2.5 font-mono-code text-[10px] whitespace-pre-wrap break-all text-sky-200">
{`GET /api/updates/${selected.slug}
  ?currentVersion=${clientVersionCheck}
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
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-700 px-4 py-2.5 text-xs font-bold text-white cursor-pointer transition-colors"
            >
              <Download className="h-4 w-4" />
              Открыть лицензии и загрузки
            </button>
          </div>
        </div>
      )}

      {tab === 'account' && (
        <div className="grid gap-4 sm:grid-cols-3">
          {apps.map((a) => (
            <div
              key={a.slug}
              className="card-surface rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              <div className={`bg-gradient-to-r ${a.iconGradient} p-4 text-white flex items-center justify-between`}>
                <div className="flex items-center gap-2.5">
                  <KeyRound className="h-4 w-4" />
                  <span className="font-bold text-sm">{a.name}</span>
                </div>
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                  v{a.version}
                </span>
              </div>
              <div className="p-4 space-y-2.5">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-soft)] font-semibold">
                  Лицензионный ключ
                </div>
                <div className="rounded-lg bg-[var(--surface-subtle)] p-2.5 font-mono-code text-xs font-bold text-center">
                  KEY-{deterministicHexHash(a.slug, 12).toUpperCase().match(/.{1,4}/g)?.join('-')}
                </div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  ● Активна · Bearer-токен для автообновлений
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'admin' && (
        <form onSubmit={handlePublish} className="card-surface rounded-2xl p-6 space-y-4 max-w-2xl">
          <div className="flex items-center gap-2 text-base font-bold">
            <PackagePlus className="h-5 w-5 text-sky-600" />
            Панель разработчика — выпуск новой версии
          </div>
          {publishedBanner && (
            <div className="rounded-xl bg-emerald-500/15 p-3.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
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
          <button
            type="submit"
            className="rounded-xl bg-sky-600 hover:bg-sky-700 px-5 py-2.5 text-sm font-bold text-white cursor-pointer transition-colors"
          >
            Опубликовать релиз и пересчитать SHA-256
          </button>
        </form>
      )}
    </div>
  );
}
