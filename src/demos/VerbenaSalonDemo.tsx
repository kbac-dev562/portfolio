import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Gift,
  MapPin,
  Package,
  Scissors,
  Sparkles,
  Star,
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
  type SalonAppointment,
} from '../lib/demoLogic';

type Mode = 'client' | 'admin' | 'master';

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

export function VerbenaSalonDemo({ resetToken }: { resetToken: number }) {
  const [mode, setMode] = useState<Mode>('client');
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

  useEffect(() => {
    if (resetToken > 0) {
      setMode('client');
      setAppointments(INITIAL_APPOINTMENTS);
      setServiceId(SERVICES[0].id);
      setMasterId(MASTERS[0].id);
      setDate(DATES[0].id);
      setSelectedTime('');
      setClientName('');
      setClientPhone('');
      setBookingDone(null);
      setBonusLedger({ 'Марина К.': 420, 'Светлана Д.': 895, 'Ирина В.': 180 });
    }
  }, [resetToken]);

  const service = SERVICES.find((s) => s.id === serviceId)!;
  const currentMaster = MASTERS.find((m) => m.id === masterId)!;
  const isDayOff = date === '2026-12-24' && masterId === 'm2';

  const slots = computeAvailableSlots({
    date,
    masterId,
    durationMin: service.durationMin,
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
          const earned = calculateBonusEarned(a.price, 5);
          setBonusLedger((b) => ({ ...b, [a.clientName]: (b[a.clientName] ?? 0) + earned }));
        }
        return { ...a, status };
      }),
    );
  };

  const completedRevenue = appointments
    .filter((a) => a.status === 'completed')
    .reduce((sum, a) => sum + a.price, 0);

  return (
    <div className="space-y-6">
      {/* Luxury Botanical Salon Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-emerald-900/15 bg-gradient-to-br from-[#1f3a30] via-[#27473b] to-[#3c5649] p-6 sm:p-8 text-[#faf7f2] shadow-xl">
        {/* Decorative botanical SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 text-emerald-200/10"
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
            <div className="inline-flex flex-wrap items-center gap-3 text-xs text-emerald-100/85">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 font-semibold text-amber-200">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                4.9 · 148 отзывов
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-emerald-300" />
                ул. Цветочная, 14 · 10:00–20:00
              </span>
            </div>
            <h2 className="font-serif-display mt-3 text-4xl sm:text-5xl font-semibold tracking-tight text-[#fffdf8]">
              Студия Вербена
            </h2>
            <p className="mt-2 max-w-xl text-sm text-emerald-100/80">
              Авторские стрижки, бережное окрашивание и уход в спокойной атмосфере.
              Переключайте 3 режима ниже, чтобы увидеть всю систему целиком.
            </p>
          </div>

          {/* Role switcher inside salon banner */}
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
                    ? 'bg-[#f4e9d8] text-[#1f3a30] shadow-sm'
                    : 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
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
                <span className="text-xs text-[var(--text-soft)]">Кешбэк 5% бонусами</span>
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
              <h3 className="font-serif-display text-2xl font-semibold">3. Дата и свободное время</h3>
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
                      className={`rounded-2xl border p-3 text-center cursor-pointer transition-all ${
                        active
                          ? 'border-emerald-700 bg-[#1f3a30] text-white'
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
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold tabular-nums cursor-pointer transition-all ${
                        selectedTime === t
                          ? 'border-emerald-700 bg-[#1f3a30] text-white shadow-sm scale-105'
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
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1f3a30] dark:text-emerald-300">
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
                    Начислим <strong>+{calculateBonusEarned(service.price, 5)} бонусов</strong> после визита
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!selectedTime || !clientName.trim()}
                  onClick={(e) => handleBook(e)}
                  className="w-full rounded-xl bg-[#1f3a30] hover:bg-[#172d25] py-3 text-sm font-bold text-[#faf7f2] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Подтвердить запись
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN CRM */}
      {mode === 'admin' && (
        <div className="space-y-5">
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
                className="rounded-xl bg-[#1f3a30] hover:bg-[#172d25] p-3 text-white cursor-pointer"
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
                            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors ${
                              a.status === st
                                ? st === 'completed'
                                  ? 'bg-emerald-600 text-white'
                                  : st === 'cancelled'
                                    ? 'bg-rose-600 text-white'
                                    : 'bg-[#1f3a30] text-white'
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
              {/* Salary */}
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

              {/* Warehouse */}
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

              {/* Bonuses */}
              <div className="card-surface rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <UserCheck className="h-4 w-4 text-emerald-600" />
                  Бонусные счета клиентов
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

          {/* Mobile Phone Preview */}
          <div className="lg:col-span-3 flex justify-center">
            <div className="w-full max-w-sm rounded-[2.25rem] border-[6px] border-slate-800 bg-[var(--surface)] shadow-2xl overflow-hidden">
              <div className="bg-[#1f3a30] px-5 pt-4 pb-5 text-white">
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-white/25" />
                <div className="text-[11px] uppercase tracking-wider text-emerald-200/80">
                  Личный график мастера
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
