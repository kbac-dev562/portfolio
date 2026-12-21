import {
  Check,
  Chrome,
  Cloud,
  Copy,
  Eye,
  EyeOff,
  FileSpreadsheet,
  GitMerge,
  History,
  KeyRound,
  Lock,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Timer,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  deterministicHexHash,
  evaluatePasswordStrength,
  generateSecurePassphrase,
  generateSecurePassword,
  simulateVaultEnvelope,
  type PassphraseGenOptions,
  type PasswordGenOptions,
} from '../lib/demoLogic';

type VaultTab = 'vault' | 'generator' | 'cloud' | 'browser';
type EntryCategory = 'work' | 'finance' | 'services' | 'mail';
type CloudProvider = 'yandex' | 'mailru' | 's3' | 'gdrive';

interface PasswordHistoryItem {
  value: string;
  changedAt: string;
  reason: string;
}

interface DemoVaultEntry {
  id: string;
  title: string;
  url: string;
  username: string;
  password: string;
  category: EntryCategory;
  favorite: boolean;
  notes: string;
  updatedAt: string;
  history: PasswordHistoryItem[];
}

const CATEGORY_LABELS: Record<'all' | 'favorites' | EntryCategory, string> = {
  all: 'Все записи',
  favorites: 'Избранное',
  work: 'Работа',
  finance: 'Финансы',
  services: 'Сервисы',
  mail: 'Почта',
};

const CLOUD_PROVIDERS: {
  id: CloudProvider;
  name: string;
  protocol: string;
  endpoint: string;
  badge: string;
  note: string;
}[] = [
  {
    id: 'yandex',
    name: 'Яндекс Диск',
    protocol: 'WebDAV · без VPN',
    endpoint: 'https://webdav.yandex.ru/KlyuchSeif/vault.ksafe',
    badge: 'РФ · Бесплатно',
    note: 'Пароль приложения «Файлы (WebDAV)», файл шифруется локально до отправки.',
  },
  {
    id: 'mailru',
    name: 'Облако Mail.ru',
    protocol: 'WebDAV · без VPN',
    endpoint: 'https://webdav.cloud.mail.ru/KlyuchSeif/vault.ksafe',
    badge: 'РФ · WebDAV',
    note: 'Работает через пароль для внешнего приложения на тарифах с WebDAV.',
  },
  {
    id: 's3',
    name: 'Российские S3-облака',
    protocol: 'AWS Signature v4',
    endpoint: 'https://storage.yandexcloud.net/team-vault/vault.ksafe',
    badge: 'Yandex / VK / Selectel / Timeweb',
    note: 'Поддерживаются пресеты Yandex Object Storage, VK Cloud, Selectel, Timeweb, Beget и свой MinIO.',
  },
  {
    id: 'gdrive',
    name: 'Google Диск',
    protocol: 'OAuth 2.0 + PKCE',
    endpoint: 'appDataFolder/vault.ksafe (скрытая приватная папка)',
    badge: 'OAuth PKCE',
    note: 'Автоматическое обновление токенов и хранение в изолированном appDataFolder.',
  },
];

const INITIAL_ENTRIES: DemoVaultEntry[] = [
  {
    id: '8a4f-10c2',
    title: 'Панель VPS-сервера',
    url: 'https://cp.vvk-demo.ru',
    username: 'admin@vvk-demo.ru',
    password: 'Tr9#kM2!vQ8@xL5pN4$w',
    category: 'work',
    favorite: true,
    notes: 'Основной продакшн-кластер · SSH-ключ лежит в отдельной заметке',
    updatedAt: 'Сегодня, 14:20',
    history: [
      {
        value: 'OldP@ss_2025!v9',
        changedAt: '12.11.2026',
        reason: 'Плановая ротация пароля',
      },
    ],
  },
  {
    id: '4c91-7e3a',
    title: 'МаркетАльфа · Кабинет',
    url: 'https://seller.alpha-market.example',
    username: 'ops@aurora-home.ru',
    password: 'Amber-Quartz47-Solar-Drift',
    category: 'work',
    favorite: true,
    notes: 'API-токен обновляется раз в 90 дней',
    updatedAt: 'Вчера, 18:05',
    history: [],
  },
  {
    id: 'b209-6f1d',
    title: 'Банк-клиент Бизнес',
    url: 'https://online.bank-example.ru',
    username: 'director_7721',
    password: 'Zp4$wN9#mK2&rT7!bV6x',
    category: 'finance',
    favorite: true,
    notes: 'Вход с подтверждением по токену',
    updatedAt: '18.12.2026',
    history: [],
  },
  {
    id: 'e512-9a44',
    title: 'Корпоративная почта',
    url: 'https://mail.vvk-demo.ru',
    username: 'info@vvk-demo.ru',
    password: 'Cedar-Orbit82-Frost-Maple',
    category: 'mail',
    favorite: false,
    notes: 'IMAP/SMTP включён для уведомлений',
    updatedAt: '15.12.2026',
    history: [],
  },
  {
    id: 'f731-2d8b',
    title: 'Облако S3 Бэкапы',
    url: 'https://console.cloud-demo.ru',
    username: 'backup-bot@vvk-demo.ru',
    password: 'Hq7!nC3@vB8$kW2#mP9y',
    category: 'services',
    favorite: false,
    notes: 'Бакет для ночных резервных копий PostgreSQL',
    updatedAt: '10.12.2026',
    history: [],
  },
];

function strengthTone(level: 'weak' | 'fair' | 'strong' | 'veryStrong') {
  switch (level) {
    case 'weak':
      return { bar: 'bg-rose-500', text: 'text-rose-500' };
    case 'fair':
      return { bar: 'bg-amber-500', text: 'text-amber-500' };
    case 'strong':
      return { bar: 'bg-sky-500', text: 'text-sky-500' };
    case 'veryStrong':
      return { bar: 'bg-emerald-500', text: 'text-emerald-500' };
  }
}

function DeterministicQrSvg({ seed }: { seed: string }) {
  const hash = deterministicHexHash(seed, 128);
  const size = 15;
  const cells: { x: number; y: number }[] = [];

  const isFinder = (x: number, y: number) =>
    (x < 5 && y < 5) || (x >= size - 5 && y < 5) || (x < 5 && y >= size - 5);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (isFinder(x, y)) continue;
      const idx = (y * size + x) % hash.length;
      const nibble = parseInt(hash[idx], 16);
      if ((nibble + x + y) % 2 === 0) {
        cells.push({ x, y });
      }
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size + 2} ${size + 2}`}
      className="h-36 w-36 rounded-xl bg-white p-2 shadow-sm border border-slate-200"
      aria-label="QR-код подключения второго устройства"
    >
      {/* 3 finder squares */}
      {[
        [1, 1],
        [size - 4, 1],
        [1, size - 4],
      ].map(([fx, fy]) => (
        <g key={`${fx}-${fy}`}>
          <rect x={fx} y={fy} width={5} height={5} rx={0.6} fill="#0f172a" />
          <rect x={fx + 1} y={fy + 1} width={3} height={3} rx={0.3} fill="#ffffff" />
          <rect x={fx + 1.8} y={fy + 1.8} width={1.4} height={1.4} rx={0.2} fill="#2563eb" />
        </g>
      ))}
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x + 1}
          y={c.y + 1}
          width={0.92}
          height={0.92}
          rx={0.18}
          fill="#0f172a"
        />
      ))}
    </svg>
  );
}

export function KlyuchSeifDemo({ resetToken }: { resetToken: number }) {
  const [tab, setTab] = useState<VaultTab>('vault');
  const [locked, setLocked] = useState(false);
  const [masterInput, setMasterInput] = useState('demo-master-2026');
  const [unlockError, setUnlockError] = useState('');

  const [entries, setEntries] = useState<DemoVaultEntry[]>(INITIAL_ENTRIES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ENTRIES[0].id);
  const [category, setCategory] = useState<'all' | 'favorites' | EntryCategory>('all');
  const [search, setSearch] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCipher, setShowCipher] = useState(true);

  const [clipSeconds, setClipSeconds] = useState(0);
  const [clipLabel, setClipLabel] = useState('');

  // Add entry inline form
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newUser, setNewUser] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newCategory, setNewCategory] = useState<EntryCategory>('work');

  // Generator state
  const [genMode, setGenMode] = useState<'chars' | 'phrase'>('chars');
  const [charOpts, setCharOpts] = useState<PasswordGenOptions>({
    length: 20,
    uppercase: true,
    lowercase: true,
    digits: true,
    symbols: true,
    excludeAmbiguous: true,
  });
  const [phraseOpts, setPhraseOpts] = useState<PassphraseGenOptions>({
    wordCount: 5,
    separator: '-',
    capitalize: true,
    includeNumber: true,
  });
  const [generated, setGenerated] = useState(() =>
    generateSecurePassword({
      length: 20,
      uppercase: true,
      lowercase: true,
      digits: true,
      symbols: true,
      excludeAmbiguous: true,
    }),
  );
  const [genSaveTitle, setGenSaveTitle] = useState('Новый рабочий сервис');
  const [genSavedNotice, setGenSavedNotice] = useState('');

  // Cloud & QR state
  const [cloudProvider, setCloudProvider] = useState<CloudProvider>('yandex');
  const [includeDekInQr, setIncludeDekInQr] = useState(false);
  const [syncLog, setSyncLog] = useState<string[]>([
    '14:21 · Проверка подписи HMAC-SHA256 файла vault.ksafe — целостность подтверждена',
    '14:21 · Локальная база SQLite и облако полностью синхронизированы (5 записей)',
  ]);
  const [mergeSimulated, setMergeSimulated] = useState(false);

  // Browser extension & CSV state
  const [browserSite, setBrowserSite] = useState<'cp.vvk-demo.ru' | 'seller.alpha-market.example'>(
    'cp.vvk-demo.ru',
  );
  const [siteLoginInput, setSiteLoginInput] = useState('');
  const [sitePassInput, setSitePassInput] = useState('');
  const [bridgeFeedback, setBridgeFeedback] = useState('');
  const [csvImported, setCsvImported] = useState(false);

  useEffect(() => {
    if (resetToken > 0) {
      setTab('vault');
      setLocked(false);
      setMasterInput('demo-master-2026');
      setUnlockError('');
      setEntries(INITIAL_ENTRIES);
      setSelectedId(INITIAL_ENTRIES[0].id);
      setCategory('all');
      setSearch('');
      setShowPassword(false);
      setShowCipher(true);
      setClipSeconds(0);
      setClipLabel('');
      setAdding(false);
      setCloudProvider('yandex');
      setIncludeDekInQr(false);
      setMergeSimulated(false);
      setSyncLog([
        '14:21 · Проверка подписи HMAC-SHA256 файла vault.ksafe — целостность подтверждена',
        '14:21 · Локальная база SQLite и облако полностью синхронизированы (5 записей)',
      ]);
      setSiteLoginInput('');
      setSitePassInput('');
      setBridgeFeedback('');
      setCsvImported(false);
    }
  }, [resetToken]);

  useEffect(() => {
    if (clipSeconds <= 0) return;
    const id = window.setInterval(() => {
      setClipSeconds((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [clipSeconds]);

  const copyWithAutoClear = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; timer demo still works.
    }
    setClipLabel(label);
    setClipSeconds(20);
  };

  const clearClipboardNow = async () => {
    try {
      await navigator.clipboard.writeText('');
    } catch {
      // ignore
    }
    setClipSeconds(0);
    setClipLabel('');
  };

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      if (category === 'favorites' && !e.favorite) return false;
      if (category !== 'all' && category !== 'favorites' && e.category !== category) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.url.toLowerCase().includes(q) ||
        e.username.toLowerCase().includes(q)
      );
    });
  }, [entries, category, search]);

  const selectedEntry = entries.find((e) => e.id === selectedId) ?? filteredEntries[0] ?? entries[0];
  const selectedStrength = selectedEntry ? evaluatePasswordStrength(selectedEntry.password) : null;
  const generatedStrength = evaluatePasswordStrength(generated);

  const regenerate = (mode = genMode, cOpts = charOpts, pOpts = phraseOpts) => {
    setGenSavedNotice('');
    if (mode === 'chars') {
      setGenerated(generateSecurePassword(cOpts));
    } else {
      setGenerated(generateSecurePassphrase(pOpts));
    }
  };

  const handleAddEntry = () => {
    if (!newTitle.trim() || !newPass.trim()) return;
    const id = deterministicHexHash(`${newTitle}-${Date.now()}`, 8);
    const formattedId = `${id.slice(0, 4)}-${id.slice(4, 8)}`;
    const entry: DemoVaultEntry = {
      id: formattedId,
      title: newTitle.trim(),
      url: newUrl.trim() || 'https://service-demo.ru',
      username: newUser.trim() || 'user@vvk-demo.ru',
      password: newPass.trim(),
      category: newCategory,
      favorite: false,
      notes: 'Добавлено в интерактивном демо',
      updatedAt: 'Только что',
      history: [],
    };
    setEntries((prev) => [entry, ...prev]);
    setSelectedId(entry.id);
    setAdding(false);
    setNewTitle('');
    setNewUrl('');
    setNewUser('');
    setNewPass('');
  };

  const handleSaveGeneratedToVault = () => {
    const title = genSaveTitle.trim() || 'Сгенерированный пароль';
    const id = deterministicHexHash(`${title}-${Date.now()}`, 8);
    const formattedId = `${id.slice(0, 4)}-${id.slice(4, 8)}`;
    const entry: DemoVaultEntry = {
      id: formattedId,
      title,
      url: 'https://app.vvk-demo.ru',
      username: 'admin@vvk-demo.ru',
      password: generated,
      category: 'services',
      favorite: false,
      notes: `Создано в генераторе (${generatedStrength.entropyBits} бит энтропии)`,
      updatedAt: 'Только что',
      history: [],
    };
    setEntries((prev) => [entry, ...prev]);
    setSelectedId(entry.id);
    setGenSavedNotice(`Запись «${title}» сохранена и зашифрована (XChaCha20-Poly1305)`);
  };

  const handleSyncNow = () => {
    const provider = CLOUD_PROVIDERS.find((p) => p.id === cloudProvider)!;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const sig = deterministicHexHash(`${provider.id}-${entries.length}-${Date.now()}`, 12);
    setSyncLog((prev) => [
      `${hhmm} · ${provider.name}: загружен vault.ksafe (${entries.length} зап., HMAC ${sig}…)`,
      ...prev.slice(0, 5),
    ]);
  };

  const handleSimulateConflictMerge = () => {
    const targetId = '8a4f-10c2';
    const androidNewPass = 'Andr0id#Sync9!kP4@xW7';
    setEntries((prev) =>
      prev.map((e) => {
        if (e.id !== targetId) return e;
        if (e.password === androidNewPass) return e;
        return {
          ...e,
          password: androidNewPass,
          updatedAt: 'Слияние ПК ↔ Android',
          history: [
            {
              value: e.password,
              changedAt: 'Только что (конфликт ПК)',
              reason: 'Сохранено автоматически при Conflict-Free Merge',
            },
            ...e.history,
          ],
        };
      }),
    );
    setMergeSimulated(true);
    setSelectedId(targetId);
    setSyncLog((prev) => [
      'Conflict-Free Merge · Запись «Панель VPS-сервера» объединена по UUID: новый пароль с Android применён, старый пароль с ПК сохранён в passwordHistory без потерь',
      ...prev.slice(0, 5),
    ]);
  };

  const matchingBrowserEntries = entries.filter((e) =>
    e.url.toLowerCase().includes(browserSite.toLowerCase()),
  );

  const handleAutofill = () => {
    if (locked) {
      setBridgeFeedback('HTTP 423 Locked · Сначала разблокируйте хранилище «КлючСейф»');
      return;
    }
    const found = matchingBrowserEntries[0];
    if (!found) {
      setBridgeFeedback('Совпадений для этого домена не найдено');
      return;
    }
    setSiteLoginInput(found.username);
    setSitePassInput(found.password);
    setBridgeFeedback(
      `HTTP 200 OK · 127.0.0.1:47291 → подставлена запись «${found.title}» по токену X-KlyuchSeif-Token`,
    );
  };

  const handleSaveFromBrowser = () => {
    if (locked) {
      setBridgeFeedback('HTTP 423 Locked · Хранилище заблокировано');
      return;
    }
    if (!siteLoginInput.trim() || !sitePassInput.trim()) {
      setBridgeFeedback('Введите логин и пароль в форме сайта, чтобы сохранить через расширение');
      return;
    }
    const existing = matchingBrowserEntries.find((e) => e.username === siteLoginInput.trim());
    if (existing) {
      setEntries((prev) =>
        prev.map((e) =>
          e.id === existing.id
            ? {
                ...e,
                password: sitePassInput,
                updatedAt: 'Обновлено из браузера',
                history:
                  e.password !== sitePassInput
                    ? [
                        {
                          value: e.password,
                          changedAt: 'Только что',
                          reason: 'Обновлено расширением браузера',
                        },
                        ...e.history,
                      ]
                    : e.history,
              }
            : e,
        ),
      );
      setBridgeFeedback(`POST /v1/save · Пароль для «${existing.title}» обновлён (старый в истории)`);
      return;
    }
    const newEntry: DemoVaultEntry = {
      id: deterministicHexHash(`${browserSite}-${Date.now()}`, 8).replace(/^(.{4})(.{4})$/, '$1-$2'),
      title: `Сайт ${browserSite}`,
      url: `https://${browserSite}`,
      username: siteLoginInput.trim(),
      password: sitePassInput,
      category: 'services',
      favorite: false,
      notes: 'Автосохранение из расширения браузера (Manifest V3)',
      updatedAt: 'Из расширения',
      history: [],
    };
    setEntries((prev) => [newEntry, ...prev]);
    setSelectedId(newEntry.id);
    setBridgeFeedback(`POST /v1/save · Новая запись «${newEntry.title}» зашифрована и добавлена`);
  };

  const handleImportSampleCsv = () => {
    if (csvImported) return;
    const imported: DemoVaultEntry[] = [
      {
        id: 'c104-8b2e',
        title: 'Git-репозиторий команды',
        url: 'https://git.vvk-demo.ru',
        username: 'dev@vvk-demo.ru',
        password: 'Git#Deploy84!mQ2p',
        category: 'work',
        favorite: false,
        notes: 'Импортировано из CSV (Chrome / Яндекс Браузер)',
        updatedAt: 'Импорт CSV',
        history: [],
      },
      {
        id: 'd882-3f1c',
        title: 'Регистратор доменов',
        url: 'https://dns.panel-example.ru',
        username: 'owner@vvk-demo.ru',
        password: 'Dns@Zone71#rK9v',
        category: 'services',
        favorite: false,
        notes: 'Импортировано из CSV (Chrome / Яндекс Браузер)',
        updatedAt: 'Импорт CSV',
        history: [],
      },
    ];
    setEntries((prev) => [...imported, ...prev]);
    setCsvImported(true);
  };

  const activeProviderMeta = CLOUD_PROVIDERS.find((p) => p.id === cloudProvider)!;

  return (
    <div className="space-y-5">
      {/* Cobalt Zero-Knowledge App Shell */}
      <div className="overflow-hidden rounded-3xl border border-slate-800/80 bg-[#0b0f19] text-slate-100 shadow-xl">
        {/* Top App Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#101626] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#4f7cff]/20 text-[#7da2ff] ring-1 ring-[#4f7cff]/40">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-white">КлючСейф</span>
                <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 ring-1 ring-emerald-500/30">
                  Zero-Knowledge · Flutter
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Argon2id (19 MiB) · KEK → DEK · XChaCha20-Poly1305 · Windows &amp; Android
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {clipSeconds > 0 && (
              <button
                type="button"
                onClick={clearClipboardNow}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 cursor-pointer"
                title="Нажмите, чтобы очистить буфер обмена прямо сейчас"
              >
                <Timer className="h-3.5 w-3.5" />
                Буфер ({clipLabel}): {clipSeconds}с · Очистить
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setLocked((v) => !v);
                setUnlockError('');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                locked
                  ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                  : 'border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-700'
              }`}
            >
              {locked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              {locked ? 'Разблокировать' : 'Заблокировать'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0d1321] px-5 py-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'vault', label: `Хранилище (${entries.length})`, icon: KeyRound },
                { id: 'generator', label: 'Генератор', icon: Sparkles },
                { id: 'cloud', label: 'Облако и QR', icon: Cloud },
                { id: 'browser', label: 'Браузер и CSV', icon: Chrome },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#4f7cff] text-white shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>Мост 127.0.0.1:47291 · {locked ? '423 Locked' : 'Готов к автозаполнению'}</span>
          </div>
        </div>

        {/* Body */}
        {locked && tab !== 'browser' ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#4f7cff]/15 text-[#7da2ff] ring-1 ring-[#4f7cff]/35">
              <Lock className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-white">Хранилище заблокировано</h3>
            <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-400">
              Ключ данных DEK очищен из оперативной памяти. Для расшифровки записей вычисляется KEK через
              Argon2id (19 MiB) из вашего мастер-пароля.
            </p>
            <div className="mt-5 flex w-full max-w-sm flex-col gap-2.5 sm:flex-row">
              <input
                type="password"
                value={masterInput}
                onChange={(e) => {
                  setMasterInput(e.target.value);
                  setUnlockError('');
                }}
                placeholder="Мастер-пароль (демо: любой)"
                className="flex-1 rounded-xl border border-slate-700 bg-[#141a29] px-3.5 py-2.5 text-sm text-white focus:border-[#4f7cff] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!masterInput.trim()) {
                    setUnlockError('Введите мастер-пароль для расшифровки DEK');
                    return;
                  }
                  setLocked(false);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#4f7cff] hover:bg-[#3d6bf2] px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                <Unlock className="h-4 w-4" />
                Открыть сейф
              </button>
            </div>
            {unlockError && <div className="mt-2 text-xs text-rose-400">{unlockError}</div>}
            <div className="mt-4 text-[11px] text-slate-500">
              Подсказка: переключитесь на вкладку «Браузер и CSV» в заблокированном режиме — увидите защиту HTTP 423 Locked.
            </div>
          </div>
        ) : (
          <div className="p-5">
            {/* TAB 1: VAULT */}
            {tab === 'vault' && (
              <div className="grid gap-5 lg:grid-cols-12">
                {/* Left Sidebar + List */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(CATEGORY_LABELS) as ('all' | 'favorites' | EntryCategory)[]).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                            category === cat
                              ? 'bg-[#4f7cff]/20 text-[#93b4ff] ring-1 ring-[#4f7cff]/40'
                              : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {CATEGORY_LABELS[cat]}
                        </button>
                      ),
                    )}
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Поиск по названию, сайту, логину..."
                        className="w-full rounded-xl border border-slate-800 bg-[#141a29] py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-[#4f7cff] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAdding((v) => !v);
                        if (!newPass) {
                          setNewPass(
                            generateSecurePassword({
                              length: 18,
                              uppercase: true,
                              lowercase: true,
                              digits: true,
                              symbols: true,
                              excludeAmbiguous: true,
                            }),
                          );
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#4f7cff] hover:bg-[#3d6bf2] px-3 py-2 text-xs font-bold text-white cursor-pointer shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Новая
                    </button>
                  </div>

                  {adding && (
                    <div className="rounded-2xl border border-[#4f7cff]/40 bg-[#141a29] p-3.5 space-y-2.5">
                      <div className="text-xs font-bold text-[#93b4ff]">Новая зашифрованная запись</div>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Название (напр. Личный кабинет CRM)"
                        className="w-full rounded-lg border border-slate-700 bg-[#0b0f19] px-3 py-1.5 text-xs text-white focus:border-[#4f7cff] focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={newUrl}
                          onChange={(e) => setNewUrl(e.target.value)}
                          placeholder="https://site.ru"
                          className="rounded-lg border border-slate-700 bg-[#0b0f19] px-3 py-1.5 text-xs text-white focus:border-[#4f7cff] focus:outline-none"
                        />
                        <select
                          value={newCategory}
                          onChange={(e) => setNewCategory(e.target.value as EntryCategory)}
                          className="rounded-lg border border-slate-700 bg-[#0b0f19] px-2.5 py-1.5 text-xs text-white focus:border-[#4f7cff] focus:outline-none"
                        >
                          <option value="work">Работа</option>
                          <option value="finance">Финансы</option>
                          <option value="services">Сервисы</option>
                          <option value="mail">Почта</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={newUser}
                        onChange={(e) => setNewUser(e.target.value)}
                        placeholder="Логин или email"
                        className="w-full rounded-lg border border-slate-700 bg-[#0b0f19] px-3 py-1.5 text-xs text-white focus:border-[#4f7cff] focus:outline-none"
                      />
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={newPass}
                          onChange={(e) => setNewPass(e.target.value)}
                          placeholder="Пароль"
                          className="flex-1 rounded-lg border border-slate-700 bg-[#0b0f19] px-3 py-1.5 font-mono-code text-xs text-emerald-300 focus:border-[#4f7cff] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setNewPass(
                              generateSecurePassword({
                                length: 18,
                                uppercase: true,
                                lowercase: true,
                                digits: true,
                                symbols: true,
                                excludeAmbiguous: true,
                              }),
                            )
                          }
                          className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-slate-300 hover:text-white cursor-pointer"
                          title="Сгенерировать новый"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setAdding(false)}
                          className="rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                        >
                          Отмена
                        </button>
                        <button
                          type="button"
                          onClick={handleAddEntry}
                          className="rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 cursor-pointer"
                        >
                          Зашифровать и сохранить
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5 max-h-[390px] overflow-y-auto pr-1">
                    {filteredEntries.map((item) => {
                      const active = selectedEntry?.id === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedId(item.id);
                            setShowPassword(false);
                          }}
                          className={`w-full rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                            active
                              ? 'border-[#4f7cff] bg-[#162038]'
                              : 'border-slate-800/90 bg-[#121827] hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-bold text-white">{item.title}</span>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {item.favorite && (
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              )}
                              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                                {CATEGORY_LABELS[item.category]}
                              </span>
                            </div>
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                            <span className="truncate">{item.username}</span>
                            <span className="shrink-0 text-[10px] text-slate-500">{item.updatedAt}</span>
                          </div>
                        </button>
                      );
                    })}
                    {filteredEntries.length === 0 && (
                      <div className="rounded-2xl border border-slate-800 bg-[#121827] p-6 text-center text-xs text-slate-400">
                        Ничего не найдено по фильтру
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Detail Panel */}
                <div className="lg:col-span-7">
                  {selectedEntry && selectedStrength ? (
                    <div className="rounded-2xl border border-slate-800 bg-[#121827] p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-extrabold text-white">{selectedEntry.title}</h3>
                            <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono-code text-[10px] text-slate-400">
                              UUID: {selectedEntry.id}
                            </span>
                          </div>
                          <div className="mt-0.5 text-xs text-[#7da2ff]">{selectedEntry.url}</div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setEntries((prev) =>
                                prev.map((e) =>
                                  e.id === selectedEntry.id ? { ...e, favorite: !e.favorite } : e,
                                ),
                              )
                            }
                            className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:text-amber-300 cursor-pointer"
                            title="В избранное"
                          >
                            <Star
                              className={`h-4 w-4 ${selectedEntry.favorite ? 'fill-amber-400 text-amber-400' : ''}`}
                            />
                          </button>
                          {entries.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const next = entries.filter((e) => e.id !== selectedEntry.id);
                                setEntries(next);
                                setSelectedId(next[0].id);
                              }}
                              className="rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-400 hover:text-rose-400 cursor-pointer"
                              title="Удалить запись"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Login & Password fields */}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-800 bg-[#0b0f19] p-3">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                            Логин
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="truncate font-mono-code text-xs text-slate-200">
                              {selectedEntry.username}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyWithAutoClear(selectedEntry.username, 'логин')}
                              className="rounded-lg bg-slate-800 hover:bg-slate-700 p-1.5 text-slate-300 cursor-pointer"
                              title="Скопировать логин"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-[#0b0f19] p-3">
                          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
                            <span className="text-slate-500">Пароль</span>
                            <span className={strengthTone(selectedStrength.level).text}>
                              {selectedStrength.label} · {selectedStrength.entropyBits} бит
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-1.5">
                            <span className="truncate font-mono-code text-xs text-emerald-300">
                              {showPassword ? selectedEntry.password : '••••••••••••••••••••'}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="rounded-lg bg-slate-800 hover:bg-slate-700 p-1.5 text-slate-300 cursor-pointer"
                                title={showPassword ? 'Скрыть' : 'Показать'}
                              >
                                {showPassword ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => copyWithAutoClear(selectedEntry.password, 'пароль')}
                                className="rounded-lg bg-[#4f7cff] hover:bg-[#3d6bf2] p-1.5 text-white cursor-pointer"
                                title="Скопировать с автоочисткой буфера через 20 сек"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {selectedEntry.notes && (
                        <div className="rounded-xl border border-slate-800 bg-[#0b0f19]/70 px-3.5 py-2.5 text-xs text-slate-300">
                          <span className="font-semibold text-slate-400">Заметка: </span>
                          {selectedEntry.notes}
                        </div>
                      )}

                      {/* Zero-Knowledge Cloud Envelope Inspector */}
                      <div className="rounded-2xl border border-indigo-500/30 bg-slate-950/90 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                            <ShieldCheck className="h-4 w-4 text-emerald-400" />
                            Как эта запись лежит в SQLite и в облаке (.ksafe)
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowCipher((v) => !v)}
                            className="text-[11px] font-semibold text-slate-400 hover:text-white cursor-pointer"
                          >
                            {showCipher ? 'Свернуть' : 'Показать шифротекст'}
                          </button>
                        </div>
                        {showCipher && (
                          <pre className="mt-2.5 overflow-x-auto rounded-xl bg-black/50 p-3 font-mono-code text-[11px] leading-relaxed text-emerald-300">
                            {simulateVaultEnvelope(
                              selectedEntry.id,
                              selectedEntry.title,
                              selectedEntry.password,
                            )}
                          </pre>
                        )}
                      </div>

                      {/* Password History */}
                      <div className="rounded-2xl border border-slate-800 bg-[#0b0f19]/70 p-3.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                          <History className="h-4 w-4 text-[#7da2ff]" />
                          История паролей ({selectedEntry.history.length})
                        </div>
                        {selectedEntry.history.length > 0 ? (
                          <div className="mt-2 space-y-1.5">
                            {selectedEntry.history.map((h, i) => (
                              <div
                                key={`${h.value}-${i}`}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-[#121827] px-3 py-2 text-[11px]"
                              >
                                <span className="font-mono-code text-slate-300">{h.value}</span>
                                <span className="text-slate-400">
                                  {h.changedAt} · {h.reason}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1.5 text-[11px] text-slate-500">
                            При смене пароля или конфликте синхронизации старые пароли сохраняются здесь автоматически.
                          </p>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            )}

            {/* TAB 2: GENERATOR */}
            {tab === 'generator' && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setGenMode('chars');
                        regenerate('chars', charOpts, phraseOpts);
                      }}
                      className={`flex-1 rounded-xl border px-4 py-2.5 text-xs font-bold cursor-pointer ${
                        genMode === 'chars'
                          ? 'border-[#4f7cff] bg-[#4f7cff]/20 text-white'
                          : 'border-slate-800 bg-[#121827] text-slate-400 hover:text-white'
                      }`}
                    >
                      Символьный пароль (CSPRNG)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGenMode('phrase');
                        regenerate('phrase', charOpts, phraseOpts);
                      }}
                      className={`flex-1 rounded-xl border px-4 py-2.5 text-xs font-bold cursor-pointer ${
                        genMode === 'phrase'
                          ? 'border-[#4f7cff] bg-[#4f7cff]/20 text-white'
                          : 'border-slate-800 bg-[#121827] text-slate-400 hover:text-white'
                      }`}
                    >
                      Парольная фраза (Diceware)
                    </button>
                  </div>

                  {/* Generated Output Box */}
                  <div className="rounded-2xl border border-slate-700 bg-[#121827] p-4 space-y-3">
                    <div className="break-all rounded-xl bg-[#080c15] px-4 py-3.5 font-mono-code text-base sm:text-lg font-bold tracking-wide text-emerald-300">
                      {generated}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-bold ${strengthTone(generatedStrength.level).text}`}>
                          {generatedStrength.label}
                        </span>
                        <span className="font-mono-code text-slate-400">
                          Энтропия: {generatedStrength.entropyBits} бит
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${strengthTone(generatedStrength.level).bar}`}
                          style={{ width: `${Math.max(12, Math.round(generatedStrength.score * 100))}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => regenerate()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#4f7cff] hover:bg-[#3d6bf2] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Сгенерировать заново
                      </button>
                      <button
                        type="button"
                        onClick={() => copyWithAutoClear(generated, 'генератор')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        Скопировать (очистка 20с)
                      </button>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="rounded-2xl border border-slate-800 bg-[#121827] p-4 space-y-3">
                    {genMode === 'chars' ? (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-300">Длина пароля</span>
                          <span className="font-mono-code font-bold text-[#7da2ff]">
                            {charOpts.length} символов
                          </span>
                        </div>
                        <input
                          type="range"
                          min={8}
                          max={36}
                          value={charOpts.length}
                          onChange={(e) => {
                            const next = { ...charOpts, length: Number(e.target.value) };
                            setCharOpts(next);
                            regenerate('chars', next, phraseOpts);
                          }}
                          className="w-full accent-[#4f7cff]"
                        />
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {(
                            [
                              ['uppercase', 'Заглавные (A–Z)'],
                              ['lowercase', 'Строчные (a–z)'],
                              ['digits', 'Цифры (0–9)'],
                              ['symbols', 'Спецсимволы (!@#$…)'],
                              ['excludeAmbiguous', 'Без похожих (0/O/1/l/I)'],
                            ] as const
                          ).map(([key, label]) => (
                            <label
                              key={key}
                              className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0b0f19] px-3 py-2 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={charOpts[key]}
                                onChange={(e) => {
                                  const next = { ...charOpts, [key]: e.target.checked };
                                  setCharOpts(next);
                                  regenerate('chars', next, phraseOpts);
                                }}
                                className="accent-[#4f7cff]"
                              />
                              <span className="text-slate-300">{label}</span>
                            </label>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-300">Количество слов</span>
                          <span className="font-mono-code font-bold text-[#7da2ff]">
                            {phraseOpts.wordCount} слов
                          </span>
                        </div>
                        <input
                          type="range"
                          min={3}
                          max={8}
                          value={phraseOpts.wordCount}
                          onChange={(e) => {
                            const next = { ...phraseOpts, wordCount: Number(e.target.value) };
                            setPhraseOpts(next);
                            regenerate('phrase', charOpts, next);
                          }}
                          className="w-full accent-[#4f7cff]"
                        />
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0b0f19] px-3 py-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={phraseOpts.capitalize}
                              onChange={(e) => {
                                const next = { ...phraseOpts, capitalize: e.target.checked };
                                setPhraseOpts(next);
                                regenerate('phrase', charOpts, next);
                              }}
                              className="accent-[#4f7cff]"
                            />
                            <span className="text-slate-300">С заглавной буквы</span>
                          </label>
                          <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0b0f19] px-3 py-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={phraseOpts.includeNumber}
                              onChange={(e) => {
                                const next = { ...phraseOpts, includeNumber: e.target.checked };
                                setPhraseOpts(next);
                                regenerate('phrase', charOpts, next);
                              }}
                              className="accent-[#4f7cff]"
                            />
                            <span className="text-slate-300">Добавить число</span>
                          </label>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Quick Save to Vault */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-slate-800 bg-[#121827] p-5 space-y-3">
                    <div className="text-sm font-bold text-white">Сохранить пароль сразу в сейф</div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      Сгенерированный пароль можно в один клик добавить в зашифрованное хранилище —
                      он появится во вкладке «Хранилище» с уникальным nonce и AAD.
                    </p>
                    <input
                      type="text"
                      value={genSaveTitle}
                      onChange={(e) => setGenSaveTitle(e.target.value)}
                      placeholder="Название сервиса"
                      className="w-full rounded-xl border border-slate-700 bg-[#0b0f19] px-3.5 py-2.5 text-xs text-white focus:border-[#4f7cff] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveGeneratedToVault}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Сохранить в хранилище
                    </button>
                    {genSavedNotice && (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
                        <Check className="h-4 w-4 shrink-0" />
                        <span>{genSavedNotice}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CLOUD & QR */}
            {tab === 'cloud' && (
              <div className="grid gap-5 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {CLOUD_PROVIDERS.map((p) => {
                      const active = cloudProvider === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setCloudProvider(p.id)}
                          className={`rounded-2xl border p-3.5 text-left cursor-pointer transition-all ${
                            active
                              ? 'border-[#4f7cff] bg-[#162038]'
                              : 'border-slate-800 bg-[#121827] hover:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">{p.name}</span>
                            <span className="rounded bg-[#4f7cff]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#93b4ff]">
                              {p.badge}
                            </span>
                          </div>
                          <div className="mt-1 text-[11px] text-slate-400">{p.protocol}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-2xl border border-slate-800 bg-[#121827] p-4 space-y-3">
                    <div className="text-xs font-bold text-white">
                      Активный транспорт: {activeProviderMeta.name}
                    </div>
                    <div className="rounded-xl bg-[#080c15] px-3 py-2 font-mono-code text-[11px] text-sky-300 break-all">
                      {activeProviderMeta.endpoint}
                    </div>
                    <p className="text-xs text-slate-400">{activeProviderMeta.note}</p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleSyncNow}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#4f7cff] hover:bg-[#3d6bf2] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                      >
                        <Cloud className="h-3.5 w-3.5" />
                        Синхронизировать .ksafe
                      </button>
                      <button
                        type="button"
                        onClick={handleSimulateConflictMerge}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 px-4 py-2 text-xs font-bold text-amber-200 cursor-pointer"
                      >
                        <GitMerge className="h-3.5 w-3.5" />
                        Симулировать конфликт ПК ↔ Android
                      </button>
                    </div>

                    {mergeSimulated && (
                      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                        Конфликт разрешён автоматически! Откройте вкладку «Хранилище» → «Панель
                        VPS-сервера» — старый пароль с ПК аккуратно сохранён в «Истории паролей».
                      </div>
                    )}
                  </div>

                  {/* Sync Log */}
                  <div className="rounded-2xl border border-slate-800 bg-[#080c15] p-4">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Журнал бессерверной синхронизации
                    </div>
                    <ul className="mt-2 space-y-1.5 font-mono-code text-[11px] text-slate-300">
                      {syncLog.map((line, i) => (
                        <li key={i} className="leading-relaxed">
                          • {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* QR Transfer to Phone */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-slate-800 bg-[#121827] p-5 flex flex-col items-center text-center space-y-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93b4ff]">
                      <QrCode className="h-4 w-4" />
                      Подключение Android по QR-коду
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400">
                      Отсканируйте код с экрана ПК в мобильном приложении — параметры облака (
                      {activeProviderMeta.name}) перенесутся мгновенно без ручного ввода.
                    </p>
                    <DeterministicQrSvg
                      seed={`KLYUCHSEIF_SYNC_V1:${cloudProvider}:${includeDekInQr ? 'dek' : 'cfg'}`}
                    />
                    <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#0b0f19] px-3.5 py-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeDekInQr}
                        onChange={(e) => setIncludeDekInQr(e.target.checked)}
                        className="accent-[#4f7cff]"
                      />
                      <span>Включить ключ DEK (подключение в 1 шаг)</span>
                    </label>
                    <div className="w-full rounded-xl bg-[#080c15] p-2.5 font-mono-code text-[10px] text-slate-400 break-all">
                      KLYUCHSEIF_SYNC_V1:p={cloudProvider};dek={includeDekInQr ? 'embedded-256b' : 'none'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: BROWSER EXTENSION & CSV */}
            {tab === 'browser' && (
              <div className="grid gap-5 lg:grid-cols-12">
                {/* Browser Extension Simulator */}
                <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#121827] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Chrome className="h-4 w-4 text-[#7da2ff]" />
                      <h3 className="text-sm font-bold text-white">
                        Расширение браузера (Chrome / Яндекс / Edge · Manifest V3)
                      </h3>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        locked
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {locked ? 'HTTP 423 Locked' : '127.0.0.1:47291 · Online'}
                    </span>
                  </div>

                  {/* Mock browser address bar */}
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-[#080c15] p-2">
                    <span className="text-[11px] font-semibold text-slate-500 pl-2">Сайт:</span>
                    {(
                      [
                        ['cp.vvk-demo.ru', 'https://cp.vvk-demo.ru'],
                        ['seller.alpha-market.example', 'https://seller.alpha-market.example'],
                      ] as const
                    ).map(([host, url]) => (
                      <button
                        key={host}
                        type="button"
                        onClick={() => {
                          setBrowserSite(host);
                          setSiteLoginInput('');
                          setSitePassInput('');
                          setBridgeFeedback('');
                        }}
                        className={`rounded-lg px-2.5 py-1 font-mono-code text-[11px] cursor-pointer ${
                          browserSite === host
                            ? 'bg-[#4f7cff] text-white'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {url}
                      </button>
                    ))}
                  </div>

                  {/* Mock login form */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0b0f19] p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-200">
                        Форма входа на {browserSite}
                      </span>
                      <button
                        type="button"
                        onClick={handleAutofill}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#4f7cff] hover:bg-[#3d6bf2] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        Подставить из КлючСейф ({matchingBrowserEntries.length})
                      </button>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={siteLoginInput}
                        onChange={(e) => setSiteLoginInput(e.target.value)}
                        placeholder="Логин"
                        className="rounded-xl border border-slate-700 bg-[#121827] px-3 py-2 text-xs text-white focus:border-[#4f7cff] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={sitePassInput}
                        onChange={(e) => setSitePassInput(e.target.value)}
                        placeholder="Пароль"
                        className="rounded-xl border border-slate-700 bg-[#121827] px-3 py-2 font-mono-code text-xs text-emerald-300 focus:border-[#4f7cff] focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-500">
                        Введите любой новый логин/пароль и нажмите «Сохранить в КлючСейф»
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveFromBrowser}
                        className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 px-3.5 py-1.5 text-xs font-bold text-emerald-300 cursor-pointer"
                      >
                        Сохранить в КлючСейф
                      </button>
                    </div>
                  </div>

                  {bridgeFeedback && (
                    <div className="rounded-xl border border-slate-700 bg-[#080c15] px-3.5 py-2.5 font-mono-code text-[11px] text-sky-300">
                      {bridgeFeedback}
                    </div>
                  )}
                </div>

                {/* CSV Importer */}
                <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#121827] p-5 space-y-3.5">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                    <h3 className="text-sm font-bold text-white">Миграция из браузеров (CSV)</h3>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">
                    Встроенный RFC-4180 парсер автоматически распознаёт колонки и пропускает дубли при
                    переносе паролей из популярных браузеров и менеджеров.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Google Chrome',
                      'Яндекс Браузер',
                      'Microsoft Edge',
                      'Firefox',
                      'Brave / Opera',
                      'Bitwarden / KeePassXC',
                    ].map((b) => (
                      <span
                        key={b}
                        className="rounded-lg border border-slate-800 bg-[#0b0f19] px-2.5 py-1 text-[11px] text-slate-300"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleImportSampleCsv}
                    disabled={csvImported}
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer ${
                      csvImported
                        ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                        : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                    }`}
                  >
                    {csvImported ? (
                      <>
                        <Check className="h-4 w-4" />
                        Импортировано: +2 записи (1 дубль пропущен)
                      </>
                    ) : (
                      <>
                        <FileSpreadsheet className="h-4 w-4" />
                        Импортировать тестовый CSV (3 строки)
                      </>
                    )}
                  </button>
                  {csvImported && (
                    <div className="text-[11px] text-slate-400">
                      Записи «Git-репозиторий команды» и «Регистратор доменов» уже появились во вкладке
                      «Хранилище» и зашифрованы ключом DEK.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
