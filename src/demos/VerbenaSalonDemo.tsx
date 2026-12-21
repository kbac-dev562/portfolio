import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Gift,
  MapPin,
  MessageCircle,
  Package,
  Palette,
  PhoneCall,
  Scissors,
  Search,
  Settings,
  Sparkles,
  Star,
  Ticket,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  calculateBonusEarned,
  computeAvailableSlots,
  downloadCsv,
  formatRub,
  generateCertificateCode,
  type SalonAppointment,
} from '../lib/demoLogic';

type Mode = 'client' | 'admin' | 'master';
type AdminSubTab = 'journal' | 'certs' | 'calls' | 'settings';
type CallCategory = 'tomorrow' | 'birthday' | 'sleeping';

interface Certificate {
  code: string;
  recipient: string;
  amount: number;
  validUntil: string;
  used: boolean;
}

const PALETTES = [
  {
    id: 'sage',
    label: 'Шалфейный лес',
    heroBg: 'from-[#1f3a30] via-[#27473b] to-[#3c5649]',
    btnBg: '#1f3a30',
    swatch: '#27473b',
  },
  {
    id: 'noir',
    label: 'Графит и золото',
    heroBg: 'from-[#141417] via-[#232329] to-[#3a3326]',
    btnBg: '#232329',
    swatch: '#2a2620',
  },
  {
    id: 'terracotta',
    label: 'Тёплый терракот',
    heroBg: 'from-[#5c2c20] via-[#7c3b2b] to-[#9b503c]',
    btnBg: '#7c3b2b',
    swatch: '#8c4433',
  },
  {
    id: 'plum',
    label: 'Сливовый бархат',
    heroBg: 'from-[#361c3d] via-[#4c2656] to-[#63336e]',
    btnBg: '#4c2656',
    swatch: '#552b60',
  },
] as const;

const SERVICES = [
  {
    id: 's1',
    tag: 'Стрижки',
    name: 'Авторская стрижка и укладка',
    desc: 'Мытьё головы, массаж, стрижка по форме лица и салонная укладка',
    durationMin: 60,
    price: 2600,
  },
  {
    id: 's2',
    tag: 'Окрашивание',
    name: 'Сложное окрашивание Airtouch',
    desc: 'Плавная растяжка цвета, тонирование и защита структуры волос',
    durationMin: 150,
    price: 8900,
  },
  {
    id: 's3',
    tag: 'Ногтевой сервис',
    name: 'Маникюр с покрытием гель-лак',
    desc: 'Комбинированный маникюр, выравнивание и стойкое покрытие',
    durationMin: 90,
    price: 2400,
  },
  {
    id: 's4',
    tag: 'Уход',
    name: 'Ботанический СПА-уход для волос',
    desc: 'Глубокое питание маслами и восстановление блеска за 1 процедуру',
    durationMin: 60,
    price: 3200,
  },
];

const MASTERS = [
  {
    id: 'm1',
    name: 'Анна Соколова',
    initials: 'АС',
    gradient: 'from-emerald-700 to-teal-500',
    role: 'Топ-стилист · стаж 8 лет',
    rating: '5.0',
    percent: 45,
    salaryBase: 25000,
  },
  {
    id: 'm2',
    name: 'Елена Морозова',
    initials: 'ЕМ',
    gradient: 'from-rose-600 to-amber-500',
    role: 'Колорист-эксперт · стаж 6 лет',
    rating: '4.9',
    percent: 40,
    salaryBase: 20000,
  },
  {
    id: 'm3',
    name: 'Ольга Белова',
    initials: 'ОБ',
    gradient: 'from-amber-700 to-orange-400',
    role: 'Мастер ногтевого сервиса',
    rating: '5.0',
    percent: 40,
    salaryBase: 18000,
  },
];

const DATES = [
  { id: '2026-12-22', day: '22', month: 'дек', note: 'Завтра' },
  { id: '2026-12-23', day: '23', month: 'дек', note: 'Среда' },
  { id: '2026-12-24', day: '24', month: 'дек', note: 'Четверг' },
];

const INITIAL_APPOINTMENTS: SalonAppointment[] = [
  {
    id: 'ap-1',
    date: '2026-12-22',
    time: '11:00',
    durationMin: 60,
    masterId: 'm1',
    serviceName: 'Авторская стрижка и укладка',
    price: 2600,
    clientName: 'Марина К.',
    clientPhone: '+7 (900) 111-22-33',
    status: 'confirmed',
    note: 'Любит тёплый оттенок, кофе без сахара',
  },
  {
    id: 'ap-2',
    date: '2026-12-22',
    time: '13:30',
    durationMin: 150,
    masterId: 'm2',
    serviceName: 'Сложное окрашивание Airtouch',
    price: 8900,
    clientName: 'Светлана Д.',
    clientPhone: '+7 (900) 444-55-66',
    status: 'completed',
    note: 'Окрашивание корней формулой 8.1',
  },
  {
    id: 'ap-3',
    date: '2026-12-22',
    time: '15:00',
    durationMin: 90,
    masterId: 'm3',
    serviceName: 'Маникюр с покрытием гель-лак',
    price: 2400,
    clientName: 'Ирина В.',
    clientPhone: '+7 (900) 777-88-99',
    status: 'new',
  },
];

const INITIAL_STOCK = [
  { id: 'st1', name: 'Краситель 8.1 (тюбик)', qty: 3, min: 5, unit: 'шт' },
  { id: 'st2', name: 'Оксид 6% (1000 мл)', qty: 4, min: 2, unit: 'фл' },
  { id: 'st3', name: 'Нитриловые перчатки S', qty: 1, min: 3, unit: 'уп' },
  { id: 'st4', name: 'База каучуковая', qty: 7, min: 3, unit: 'фл' },
];

const INITIAL_CERTS: Certificate[] = [
  { code: 'K7M2-Q9XA', recipient: 'Екатерина Н.', amount: 5000, validUntil: '21.06.2027', used: false },
  { code: 'V4PL-8N3D', recipient: 'Татьяна С.', amount: 3000, validUntil: '01.03.2027', used: true },
];

const CALL_LIST: Record<CallCategory, { id: string; client: string; info: string; template: (salon: string) => string }[]> = {
  tomorrow: [
    {
      id: 'c1',
      client: 'Марина К.',
      info: 'Завтра в 11:00 · Авторская стрижка (Анна)',
      template: (salon) =>
        `Здравствуйте, Марина! Напоминаем, что ждём вас завтра в 11:00 в «${salon}» на стрижку к Анне Соколовой. Если планы изменятся — напишите нам.`,
    },
    {
      id: 'c2',
      client: 'Ирина В.',
      info: 'Завтра в 15:00 · Маникюр гель-лак (Ольга)',
      template: (salon) =>
        `Добрый день, Ирина! Подтверждаем вашу запись завтра в 15:00 в «${salon}» (мастер Ольга). До встречи!`,
    },
  ],
  birthday: [
    {
      id: 'c3',
      client: 'Наталья П.',
      info: 'День рождения через 3 дня · 6 визитов в этом году',
      template: (salon) =>
        `Наталья, команда «${salon}» поздравляет вас с наступающим днём рождения! Дарим 500 бонусных рублей на любой визит в течение 14 дней.`,
    },
  ],
  sleeping: [
    {
      id: 'c4',
      client: 'Виктория Л.',
      info: 'Не была 74 дня · последний визит: СПА-уход',
      template: (salon) =>
        `Здравствуйте, Виктория! Давно не виделись в «${salon}» — на вашем счету сохранилось 320 бонусов, их можно списать на следующую процедуру. Подобрать удобное окно?`,
    },
    {
      id: 'c5',
      client: 'Дарья М.',
      info: 'Была вчера · запрос отзыва на Картах',
      template: (salon) =>
        `Дарья, спасибо за визит в «${salon}»! Будем очень рады, если оставите пару слов о работе мастера на Яндекс Картах — это помогает нам расти.`,
    },
  ],
};

export function VerbenaSalonDemo({ resetToken }: { resetToken: number }) {
  const [mode, setMode] = useState<Mode>('client');
  const [adminTab, setAdminTab] = useState<AdminSubTab>('journal');

  // Live customizable salon settings (without programmer!)
  const [salonName, setSalonName] = useState('Студия Вербена');
  const [salonTagline, setSalonTagline] = useState(
    'Авторские стрижки, бережное окрашивание и уход в спокойной атмосфере.',
  );
  const [paletteId, setPaletteId] = useState<(typeof PALETTES)[number]['id']>('sage');
  const [slotStepMin, setSlotStepMin] = useState<15 | 30>(30);
  const [bonusPercent, setBonusPercent] = useState<3 | 5 | 10>(5);

  // Booking & CRM state
  const [appointments, setAppointments] = useState<SalonAppointment[]>(INITIAL_APPOINTMENTS);
  const [serviceId, setServiceId] = useState(SERVICES[0].id);
  const [masterId, setMasterId] = useState(MASTERS[0].id);
  const [date, setDate] = useState(DATES[0].id);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [bookingDone, setBookingDone] = useState<string | null>(null);
  const [bonusLedger, setBonusLedger] = useState<Record<string, number>>({
    'Марина К.': 420,
    'Светлана Д.': 895,
    'Ирина В.': 180,
  });
  const [activeMasterView, setActiveMasterView] = useState(MASTERS[0].id);

  // Certificates state
  const [certs, setCerts] = useState<Certificate[]>(INITIAL_CERTS);
  const [certRecipient, setCertRecipient] = useState('');
  const [certAmount, setCertAmount] = useState(5000);
  const [certSearch, setCertSearch] = useState('');

  // Call center state
  const [callCategory, setCallCategory] = useState<CallCategory>('tomorrow');
  const [copiedCallId, setCopiedCallId] = useState<string | null>(null);

  useEffect(() => {
    if (resetToken > 0) {
      setMode('client');
      setAdminTab('journal');
      setSalonName('Студия Вербена');
      setSalonTagline('Авторские стрижки, бережное окрашивание и уход в спокойной атмосфере.');
      setPaletteId('sage');
      setSlotStepMin(30);
      setBonusPercent(5);
      setAppointments(INITIAL_APPOINTMENTS);
      setServiceId(SERVICES[0].id);
      setMasterId(MASTERS[0].id);
      setDate(DATES[0].id);
      setSelectedTime('');
      setClientName('');
      setClientPhone('');
      setBookingDone(null);
      setBonusLedger({ 'Марина К.': 420, 'Светлана Д.': 895, 'Ирина В.': 180 });
      setCerts(INITIAL_CERTS);
      setCertRecipient('');
      setCertSearch('');
    }
  }, [resetToken]);

  const palette = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];
  const service = SERVICES.find((s) => s.id === serviceId)!;
  const currentMaster = MASTERS.find((m) => m.id === masterId)!;
  const isDayOff = date === '2026-12-24' && masterId === 'm2';

  const slots = computeAvailableSlots({
    date,
    masterId,
    durationMin: service.durationMin,
    stepMin: slotStepMin,
    appointments,
    isDayOff,
  });

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime || !clientName.trim()) return;
    const next: SalonAppointment = {
      id: `ap-${Date.now()}`,
      date,
      time: selectedTime,
      durationMin: service.durationMin,
      masterId,
      serviceName: service.name,
      price: service.price,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim() || '+7 (900) 000-00-00',
      status: 'new',
    };
    setAppointments((prev) => [next, ...prev]);
    setBookingDone(
      `Ждём вас ${date} в ${selectedTime} — ${service.name} у мастера ${currentMaster.name}. Запись уже появилась в «CRM владельца» и «Кабинете мастера».`,
    );
    setSelectedTime('');
    setClientName('');
    setClientPhone('');
  };

  const updateStatus = (id: string, status: SalonAppointment['status']) => {
    setAppointments((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        if (status === 'completed' && a.status !== 'completed') {
          const earned = calculateBonusEarned(a.price, bonusPercent);
          setBonusLedger((b) => ({ ...b, [a.clientName]: (b[a.clientName] ?? 0) + earned }));
        }
        return { ...a, status };
      }),
    );
  };

  const handleIssueCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certRecipient.trim()) return;
    const code = generateCertificateCode(`${certRecipient}-${Date.now()}-${certs.length}`);
    setCerts((prev) => [
      {
        code,
        recipient: certRecipient.trim(),
        amount: certAmount,
        validUntil: '21.06.2027',
        used: false,
      },
      ...prev,
    ]);
    setCertRecipient('');
  };

  const toggleCertUsed = (code: string) => {
    setCerts((prev) => prev.map((c) => (c.code === code ? { ...c, used: !c.used } : c)));
  };

  const completedRevenue = appointments
    .filter((a) => a.status === 'completed')
    .reduce((sum, a) => sum + a.price, 0);

  const filteredCerts = certs.filter(
    (c) =>
      c.code.toLowerCase().includes(certSearch.toLowerCase()) ||
      c.recipient.toLowerCase().includes(certSearch.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {/* Luxury Botanical Salon Hero Header (live themeable!) */}
      <div
        className={`relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${palette.heroBg} p-6 sm:p-8 text-[#faf7f2] shadow-xl transition-all duration-300`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 text-white/10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M210 20C140 50 95 110 60 220" />
          <path d="M165 55C140 45 115 55 105 80C135 80 155 72 165 55Z" />
          <path d="M132 95C105 85 78 98 70 125C100 125 122 115 132 95Z" />
          <path d="M105 142C80 135 55 150 48 176C78 175 96 162 105 142Z" />
          <path d="M150 112C175 108 195 122 198 148C172 145 156 132 150 112Z" />
        </svg>

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex flex-wrap items-center gap-3 text-xs text-white/85">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-amber-200">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                4.9 · 148 отзывов
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-amber-200/90" />
                ул. Цветочная, 14 · 10:00–20:00
              </span>
            </div>
            <h2 className="font-serif-display mt-3 text-4xl sm:text-5xl font-semibold tracking-tight text-[#fffdf8]">
              {salonName}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/80">{salonTagline}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-white/15 bg-black/20 p-1.5 backdrop-blur-sm">
            {(
              [
                ['client', 'Сайт и запись', Calendar],
                ['admin', 'CRM владельца', Users],
                ['master', 'Кабинет мастера', Scissors],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-all ${
                  mode === id
                    ? 'bg-[#f4e9d8] text-slate-900 shadow-sm'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CLIENT BOOKING */}
      {mode === 'client' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleBook} className="lg:col-span-2 space-y-6">
            {bookingDone && (
              <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-300 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>{bookingDone}</span>
              </div>
            )}

            {/* Step 1: Services */}
            <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-2xl font-semibold">1. Выберите услугу</h3>
                <span className="text-xs text-[var(--text-soft)]">Кешбэк {bonusPercent}% бонусами</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {SERVICES.map((s) => {
                  const active = serviceId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setServiceId(s.id);
                        setSelectedTime('');
                      }}
                      className={`group rounded-2xl border p-4 text-left cursor-pointer transition-all ${
                        active
                          ? 'border-emerald-700 bg-emerald-700/[0.07] dark:border-emerald-400 dark:bg-emerald-400/10 shadow-sm'
                          : 'border-[var(--border)] bg-[var(--bg)] hover:border-emerald-700/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-emerald-800/10 dark:bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                          {s.tag}
                        </span>
                        <span className="text-sm font-extrabold tabular-nums">
                          {formatRub(s.price)}
                        </span>
                      </div>
                      <div className="mt-2.5 text-sm font-bold text-[var(--text)]">{s.name}</div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                        {s.desc}
                      </p>
                      <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-soft)]">
                        <Clock className="h-3 w-3" />
                        {s.durationMin} минут
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Masters */}
            <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
              <h3 className="font-serif-display text-2xl font-semibold">2. Выберите мастера</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {MASTERS.map((m) => {
                  const active = masterId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMasterId(m.id);
                        setSelectedTime('');
                      }}
                      className={`rounded-2xl border p-4 text-left cursor-pointer transition-all ${
                        active
                          ? 'border-emerald-700 bg-emerald-700/[0.07] dark:border-emerald-400 dark:bg-emerald-400/10'
                          : 'border-[var(--border)] bg-[var(--bg)] hover:border-emerald-700/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${m.gradient} text-sm font-bold text-white shadow-sm`}
                        >
                          {m.initials}
                        </div>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400">
                          <Star className="h-3 w-3 fill-current" />
                          {m.rating}
                        </span>
                      </div>
                      <div className="mt-3 text-sm font-bold">{m.name}</div>
                      <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{m.role}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Date & Slots */}
            <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-2xl font-semibold">3. Дата и свободное время</h3>
                <span className="text-xs text-[var(--text-soft)]">Шаг сетки: {slotStepMin} мин</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {DATES.map((d) => {
                  const active = date === d.id;
                  const off = d.id === '2026-12-24' && masterId === 'm2';
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setDate(d.id);
                        setSelectedTime('');
                      }}
                      style={active ? { backgroundColor: palette.btnBg } : undefined}
                      className={`rounded-2xl border p-3 text-center cursor-pointer transition-all ${
                        active
                          ? 'border-transparent text-white'
                          : 'border-[var(--border)] bg-[var(--bg)] hover:border-emerald-700/40'
                      }`}
                    >
                      <div className="text-[11px] opacity-75">{d.note}</div>
                      <div className="mt-0.5 text-lg font-bold tabular-nums">
                        {d.day} {d.month}
                      </div>
                      {off && (
                        <div className="mt-0.5 text-[10px] text-amber-400 font-semibold">
                          выходной
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {slots.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-amber-500/60 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-300">
                  У мастера Елена Морозова в этот день выходной — клиенту автоматически предлагается
                  <strong> «Лист ожидания»</strong> с оповещением в Telegram при отмене.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {slots.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTime(t)}
                      style={selectedTime === t ? { backgroundColor: palette.btnBg } : undefined}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold tabular-nums cursor-pointer transition-all ${
                        selectedTime === t
                          ? 'border-transparent text-white shadow-sm scale-105'
                          : 'border-[var(--border)] bg-[var(--bg)] hover:border-emerald-700/50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid gap-3 pt-2 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ваше имя (например, Анастасия)"
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none"
                />
                <input
                  type="text"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="Телефон для напоминания"
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-none"
                />
              </div>
            </div>
          </form>

          {/* Sticky Booking Summary Receipt */}
          <div className="space-y-4">
            <div className="card-surface rounded-3xl overflow-hidden sticky top-28">
              <div className="bg-[#f4e9d8] dark:bg-emerald-950/60 px-6 py-4 border-b border-[var(--border)]">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-900 dark:text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Ваш визит
                </div>
              </div>
              <div className="p-6 space-y-4 text-sm">
                <div className="space-y-2.5">
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Услуга</span>
                    <span className="font-semibold text-right">{service.name}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Мастер</span>
                    <span className="font-semibold">{currentMaster.name}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Дата и время</span>
                    <span className="font-mono-code font-bold text-emerald-700 dark:text-emerald-400">
                      {date} · {selectedTime || 'не выбрано'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Длительность</span>
                    <span>{service.durationMin} мин</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-[var(--border-strong)] pt-4 flex items-center justify-between">
                  <span className="font-semibold">Стоимость</span>
                  <span className="text-2xl font-extrabold tabular-nums">
                    {formatRub(service.price)}
                  </span>
                </div>

                <div className="rounded-xl bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <Gift className="h-4 w-4 shrink-0" />
                  <span>
                    Начислим <strong>+{calculateBonusEarned(service.price, bonusPercent)} бонусов</strong> после визита
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!selectedTime || !clientName.trim()}
                  onClick={(e) => handleBook(e)}
                  style={{ backgroundColor: palette.btnBg }}
                  className="w-full rounded-xl py-3 text-sm font-bold text-[#faf7f2] cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Подтвердить запись
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN CRM WITH 4 SUB-TABS */}
      {mode === 'admin' && (
        <div className="space-y-5">
          {/* CRM sub-navigation */}
          <div className="card-surface rounded-2xl p-2.5 flex flex-wrap gap-1.5">
            {(
              [
                ['journal', 'Записи, зарплата и склад', Calendar],
                ['certs', 'Подарочные сертификаты', Ticket],
                ['calls', 'Обзвон и возврат (вместо SMS)', PhoneCall],
                ['settings', 'Настройки сайта (без программиста)', Settings],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setAdminTab(id)}
                style={adminTab === id ? { backgroundColor: palette.btnBg } : undefined}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer transition-all ${
                  adminTab === id
                    ? 'text-white shadow-xs'
                    : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>

          {/* SUBTAB 1: JOURNAL + PAYROLL + STOCK */}
          {adminTab === 'journal' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="card-surface rounded-2xl p-5">
                  <div className="text-xs font-medium text-[var(--text-soft)]">Записей в журнале</div>
                  <div className="mt-1.5 text-3xl font-extrabold tabular-nums">{appointments.length}</div>
                  <div className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    Синхронизировано с сайтом
                  </div>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <div className="text-xs font-medium text-[var(--text-soft)]">Ожидают подтверждения</div>
                  <div className="mt-1.5 text-3xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                    {appointments.filter((a) => a.status === 'new').length}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">Новые заявки с сайта</div>
                </div>
                <div className="card-surface rounded-2xl p-5">
                  <div className="text-xs font-medium text-[var(--text-soft)]">Выручка (пришли)</div>
                  <div className="mt-1.5 text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {formatRub(completedRevenue)}
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--text-muted)]">Авторасчёт зарплат и бонусов</div>
                </div>
                <div className="card-surface rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-medium text-[var(--text-soft)]">Выгрузка в Excel</div>
                    <div className="mt-1 text-sm font-bold">Журнал и выручка</div>
                    <div className="text-[11px] text-[var(--text-muted)]">Формат CSV (UTF-8)</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        'verbena-crm.csv',
                        ['Дата', 'Время', 'Клиент', 'Услуга', 'Цена', 'Статус'],
                        appointments.map((a) => [a.date, a.time, a.clientName, a.serviceName, a.price, a.status]),
                      )
                    }
                    style={{ backgroundColor: palette.btnBg }}
                    className="rounded-xl p-3 text-white cursor-pointer"
                    aria-label="Скачать CSV"
                  >
                    <Download className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-3">
                <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-3">
                  <h3 className="text-base font-bold">Журнал визитов</h3>
                  <div className="space-y-3">
                    {appointments.map((a) => {
                      const master = MASTERS.find((m) => m.id === a.masterId);
                      return (
                        <div
                          key={a.id}
                          className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${master?.gradient ?? 'from-slate-500 to-slate-700'} text-xs font-bold text-white`}
                            >
                              {master?.initials}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono-code rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                                  {a.date} · {a.time}
                                </span>
                                <span className="text-sm font-bold">{a.clientName}</span>
                              </div>
                              <div className="text-xs text-[var(--text-muted)] mt-1">
                                {a.serviceName} · {master?.name} ·{' '}
                                <strong className="text-[var(--text)] tabular-nums">
                                  {formatRub(a.price)}
                                </strong>
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {(
                              [
                                ['new', 'Новая'],
                                ['confirmed', 'Подтв.'],
                                ['completed', 'Пришёл'],
                                ['cancelled', 'Отмена'],
                              ] as const
                            ).map(([st, label]) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => updateStatus(a.id, st)}
                                style={
                                  a.status === st && st !== 'completed' && st !== 'cancelled'
                                    ? { backgroundColor: palette.btnBg }
                                    : undefined
                                }
                                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                                  a.status === st
                                    ? st === 'completed'
                                      ? 'bg-emerald-600 text-white'
                                      : st === 'cancelled'
                                        ? 'bg-rose-600 text-white'
                                        : 'text-white'
                                    : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="card-surface rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <Wallet className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                      Зарплата мастеров (оклад + %)
                    </div>
                    {MASTERS.map((m) => {
                      const rev = appointments
                        .filter((a) => a.masterId === m.id && a.status === 'completed')
                        .reduce((s, a) => s + a.price, 0);
                      const totalPay = m.salaryBase + Math.round((rev * m.percent) / 100);
                      return (
                        <div key={m.id} className="space-y-1.5 border-b border-[var(--border)]/60 pb-2.5 text-xs">
                          <div className="flex justify-between">
                            <span className="font-semibold">{m.name}</span>
                            <span className="font-bold tabular-nums">{formatRub(totalPay)}</span>
                          </div>
                          <div className="text-[11px] text-[var(--text-soft)]">
                            Оклад {formatRub(m.salaryBase)} + {m.percent}% от {formatRub(rev)}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="card-surface rounded-2xl p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <Package className="h-4 w-4 text-amber-600" />
                      Склад расходников
                    </div>
                    {INITIAL_STOCK.map((st) => {
                      const low = st.qty < st.min;
                      return (
                        <div
                          key={st.id}
                          className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs ${
                            low ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300' : 'bg-[var(--surface-subtle)]/50'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 font-medium">
                            {low && <AlertTriangle className="h-3.5 w-3.5" />}
                            {st.name}
                          </span>
                          <span className="font-bold tabular-nums">
                            {st.qty} {st.unit}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="card-surface rounded-2xl p-5 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold">
                      <UserCheck className="h-4 w-4 text-emerald-600" />
                      Бонусные счета ({bonusPercent}%)
                    </div>
                    {Object.entries(bonusLedger).map(([name, pts]) => (
                      <div key={name} className="flex justify-between text-xs py-1">
                        <span>{name}</span>
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                          {pts} ₽
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* SUBTAB 2: CERTIFICATES */}
          {adminTab === 'certs' && (
            <div className="grid gap-5 lg:grid-cols-3">
              <form onSubmit={handleIssueCert} className="card-surface rounded-2xl p-5 space-y-4 h-fit">
                <div className="flex items-center gap-2 text-base font-bold">
                  <Ticket className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                  Выпустить сертификат
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Имя получателя
                  </label>
                  <input
                    type="text"
                    required
                    value={certRecipient}
                    onChange={(e) => setCertRecipient(e.target.value)}
                    placeholder="Например: Анна Петрова"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    Номинал
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[3000, 5000, 10000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setCertAmount(val)}
                        style={certAmount === val ? { backgroundColor: palette.btnBg } : undefined}
                        className={`rounded-xl py-2 text-xs font-bold tabular-nums cursor-pointer ${
                          certAmount === val
                            ? 'text-white'
                            : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        {formatRub(val)}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: palette.btnBg }}
                  className="w-full rounded-xl py-2.5 text-xs font-bold text-white cursor-pointer"
                >
                  Сгенерировать уникальный код
                </button>
              </form>

              <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold">Реестр и проверка сертификатов</h3>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-soft)]" />
                    <input
                      type="text"
                      value={certSearch}
                      onChange={(e) => setCertSearch(e.target.value)}
                      placeholder="Поиск по коду K7M2..."
                      className="rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-8 pr-3 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredCerts.map((c) => (
                    <div
                      key={c.code}
                      className={`rounded-2xl overflow-hidden border transition-opacity ${
                        c.used ? 'opacity-60 border-dashed border-[var(--border)]' : 'border-[var(--border)]'
                      }`}
                    >
                      <div className={`bg-gradient-to-r ${palette.heroBg} p-4 text-white`}>
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest opacity-80">
                          <span>{salonName}</span>
                          <span>до {c.validUntil}</span>
                        </div>
                        <div className="mt-2 font-serif-display text-2xl font-semibold">
                          Подарочный сертификат
                        </div>
                        <div className="mt-2 flex items-end justify-between">
                          <span className="font-mono-code rounded bg-black/25 px-2.5 py-1 text-xs font-bold tracking-wider">
                            {c.code}
                          </span>
                          <span className="text-xl font-extrabold tabular-nums">
                            {formatRub(c.amount)}
                          </span>
                        </div>
                      </div>
                      <div className="bg-[var(--bg)] px-4 py-3 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold">{c.recipient}</div>
                          <div className={c.used ? 'text-[var(--text-soft)]' : 'text-emerald-600 font-semibold'}>
                            {c.used ? 'Использован' : 'Действует'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCertUsed(c.code)}
                          className="btn-secondary px-3 py-1.5 text-xs cursor-pointer"
                        >
                          {c.used ? 'Вернуть в активные' : 'Погасить'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUBTAB 3: CALL CENTER (FREE SMS REPLACEMENT) */}
          {adminTab === 'calls' && (
            <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold">Обзвон и возврат клиентов — бесплатная замена SMS</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Система сама подбирает, кому напомнить о визите, кого поздравить с днём рождения и кого вернуть.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['tomorrow', 'Завтра на запись (2)'],
                      ['birthday', 'Скоро день рождения (1)'],
                      ['sleeping', 'Возврат и отзывы (2)'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCallCategory(id)}
                      style={callCategory === id ? { backgroundColor: palette.btnBg } : undefined}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                        callCategory === id
                          ? 'text-white'
                          : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {CALL_LIST[callCategory].map((item) => {
                  const text = item.template(salonName);
                  const isCopied = copiedCallId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold">{item.client}</div>
                          <div className="text-xs text-[var(--text-soft)]">{item.info}</div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(text);
                              setCopiedCallId(item.id);
                              window.setTimeout(() => setCopiedCallId(null), 1800);
                            }}
                            className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
                          >
                            {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                            {isCopied ? 'Текст скопирован' : 'Скопировать для Telegram'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(text);
                              setCopiedCallId(item.id);
                              window.setTimeout(() => setCopiedCallId(null), 1800);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            В WhatsApp
                          </button>
                        </div>
                      </div>
                      <div className="rounded-xl bg-[var(--surface-subtle)] p-3 text-xs leading-relaxed text-[var(--text-muted)]">
                        «{text}»
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUBTAB 4: LIVE SITE DESIGN SETTINGS (WITHOUT PROGRAMMER!) */}
          {adminTab === 'settings' && (
            <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-5 max-w-3xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Palette className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                  <div>
                    <h3 className="text-base font-bold">Настройки сайта — меняются без программиста</h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Поменяйте название или палитру ниже — шапка и кнопки сайта перекрасятся мгновенно.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSalonName('Студия Вербена');
                    setSalonTagline('Авторские стрижки, бережное окрашивание и уход в спокойной атмосфере.');
                    setPaletteId('sage');
                    setSlotStepMin(30);
                    setBonusPercent(5);
                  }}
                  className="btn-secondary px-3 py-1.5 text-xs cursor-pointer"
                >
                  Сбросить стиль
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Название салона
                  </label>
                  <input
                    type="text"
                    value={salonName}
                    onChange={(e) => setSalonName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                    Слоган на главной
                  </label>
                  <input
                    type="text"
                    value={salonTagline}
                    onChange={(e) => setSalonTagline(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                  Фирменная палитра сайта
                </div>
                <div className="grid gap-2.5 sm:grid-cols-4">
                  {PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPaletteId(p.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-bold cursor-pointer ${
                        paletteId === p.id
                          ? 'border-emerald-600 ring-2 ring-emerald-500/25 bg-[var(--surface-subtle)]'
                          : 'border-[var(--border)] bg-[var(--bg)]'
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full shrink-0"
                        style={{ backgroundColor: p.swatch }}
                      />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-[var(--border)]">
                <div>
                  <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                    Шаг сетки онлайн-записи
                  </div>
                  <div className="flex gap-2">
                    {([15, 30] as const).map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => setSlotStepMin(step)}
                        style={slotStepMin === step ? { backgroundColor: palette.btnBg } : undefined}
                        className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                          slotStepMin === step
                            ? 'text-white'
                            : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        Каждые {step} мин
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                    Процент бонусов за визит
                  </div>
                  <div className="flex gap-2">
                    {([3, 5, 10] as const).map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setBonusPercent(pct)}
                        style={bonusPercent === pct ? { backgroundColor: palette.btnBg } : undefined}
                        className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                          bonusPercent === pct
                            ? 'text-white'
                            : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MASTER CABINET IN REALISTIC MOBILE VIEW */}
      {mode === 'master' && (
        <div className="grid gap-6 lg:grid-cols-5 items-start">
          <div className="lg:col-span-2 card-surface rounded-2xl p-6 space-y-4">
            <h3 className="font-serif-display text-2xl font-semibold">Изолированный кабинет мастера</h3>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">
              Каждый мастер заходит со своего телефона по логину и паролю. Он видит только своё
              расписание и заметки о предпочтениях клиента — выручка салона, чужие записи и телефоны
              базы полностью скрыты.
            </p>
            <div className="space-y-2 pt-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-soft)]">
                Посмотреть глазами мастера:
              </div>
              {MASTERS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMasterView(m.id)}
                  className={`w-full flex items-center gap-3 rounded-xl border p-3 text-left cursor-pointer transition-all ${
                    activeMasterView === m.id
                      ? 'border-emerald-700 bg-emerald-700/10'
                      : 'border-[var(--border)] bg-[var(--bg)]'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br ${m.gradient} text-xs font-bold text-white`}
                  >
                    {m.initials}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{m.name}</div>
                    <div className="text-xs text-[var(--text-soft)]">{m.role}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 flex justify-center">
            <div className="w-full max-w-sm rounded-[2.25rem] border-[6px] border-slate-800 bg-[var(--surface)] shadow-2xl overflow-hidden">
              <div className={`bg-gradient-to-r ${palette.heroBg} px-5 pt-4 pb-5 text-white`}>
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-white/25" />
                <div className="text-[11px] uppercase tracking-wider text-white/80">
                  Личный график · {salonName}
                </div>
                <div className="mt-0.5 text-lg font-bold">
                  {MASTERS.find((m) => m.id === activeMasterView)?.name}
                </div>
              </div>

              <div className="p-4 space-y-3 min-h-[340px]">
                {appointments.filter((a) => a.masterId === activeMasterView).length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-xs text-[var(--text-soft)]">
                    На ближайшие дни записей пока нет.
                  </div>
                ) : (
                  appointments
                    .filter((a) => a.masterId === activeMasterView)
                    .map((a) => (
                      <div
                        key={a.id}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono-code text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            {a.date} · {a.time}
                          </span>
                          <span className="text-[11px] text-[var(--text-soft)]">
                            {a.durationMin} мин
                          </span>
                        </div>
                        <div className="text-sm font-bold">{a.clientName}</div>
                        <div className="text-xs text-[var(--text-muted)]">{a.serviceName}</div>
                        {a.note && (
                          <div className="rounded-lg bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-800 dark:text-amber-300">
                            Заметка: {a.note}
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => updateStatus(a.id, 'completed')}
                            className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                              a.status === 'completed'
                                ? 'bg-emerald-600 text-white'
                                : 'btn-secondary'
                            }`}
                          >
                            Пришёл
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(a.id, 'cancelled')}
                            className={`rounded-xl py-2 text-xs font-bold cursor-pointer ${
                              a.status === 'cancelled'
                                ? 'bg-rose-600 text-white'
                                : 'btn-secondary'
                            }`}
                          >
                            Не пришёл
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
