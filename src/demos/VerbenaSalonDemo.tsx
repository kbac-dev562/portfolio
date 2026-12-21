import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Download,
  Gift,
  Package,
  Scissors,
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
  { id: 's1', name: 'Стрижка и укладка', durationMin: 60, price: 2600 },
  { id: 's2', name: 'Сложное окрашивание Airtouch', durationMin: 150, price: 8900 },
  { id: 's3', name: 'Маникюр с покрытием гель-лак', durationMin: 90, price: 2400 },
  { id: 's4', name: 'СПА-уход для волос', durationMin: 60, price: 3200 },
];

const MASTERS = [
  { id: 'm1', name: 'Анна Соколова', role: 'Топ-стилист', percent: 45, salaryBase: 25000 },
  { id: 'm2', name: 'Елена Морозова', role: 'Колорист', percent: 40, salaryBase: 20000 },
  { id: 'm3', name: 'Ольга Белова', role: 'Мастер ногтевого сервиса', percent: 40, salaryBase: 18000 },
];

const DATES = [
  { id: '2026-12-22', label: 'Завтра · 22 дек' },
  { id: '2026-12-23', label: 'Ср · 23 дек' },
  { id: '2026-12-24', label: 'Чт · 24 дек (выходной у Елены)' },
];

const INITIAL_APPOINTMENTS: SalonAppointment[] = [
  {
    id: 'ap-1',
    date: '2026-12-22',
    time: '11:00',
    durationMin: 60,
    masterId: 'm1',
    serviceName: 'Стрижка и укладка',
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
      `Запись подтверждена: ${service.name} (${date}, ${selectedTime}). Переключитесь в «Админка владельца» или «Кабинет мастера», чтобы увидеть её в расписании!`,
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
    <div className="space-y-5">
      {/* Mode switcher */}
      <div className="card-surface rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['client', '1. Онлайн-запись (глазами клиента)', Calendar],
              ['admin', '2. Админка владельца (CRM + зарплата + склад)', Users],
              ['master', '3. Кабинет мастера (только свои записи)', Scissors],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
                mode === id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--text-soft)] px-2">
          Все 3 интерфейса синхронизированы в реальном времени
        </span>
      </div>

      {/* CLIENT BOOKING */}
      {mode === 'client' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <form onSubmit={handleBook} className="lg:col-span-2 card-surface rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold">Студия Вербена — Онлайн-запись</h2>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Сетка автоматически учитывает длительность услуги, занятые интервалы и выходные мастеров.
              </p>
            </div>

            {bookingDone && (
              <div className="rounded-xl border border-[var(--success)]/40 bg-[var(--success-soft)] p-3.5 text-xs sm:text-sm text-[var(--success)] flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{bookingDone}</span>
              </div>
            )}

            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Шаг 1 · Выберите услугу</div>
              <div className="grid gap-2 sm:grid-cols-2">
                {SERVICES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setServiceId(s.id);
                      setSelectedTime('');
                    }}
                    className={`rounded-xl border p-3 text-left cursor-pointer transition-colors ${
                      serviceId === s.id
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-subtle)]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[var(--text)]">{s.name}</div>
                    <div className="mt-1 flex justify-between text-xs text-[var(--text-muted)] tabular-nums">
                      <span>{s.durationMin} мин</span>
                      <span className="font-bold text-[var(--text)]">{formatRub(s.price)}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Шаг 2 · Мастер</div>
                <div className="space-y-1.5">
                  {MASTERS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setMasterId(m.id);
                        setSelectedTime('');
                      }}
                      className={`w-full rounded-xl border px-3 py-2 text-left cursor-pointer ${
                        masterId === m.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg)]'
                      }`}
                    >
                      <div className="text-sm font-semibold">{m.name}</div>
                      <div className="text-xs text-[var(--text-soft)]">{m.role}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">Шаг 3 · Дата</div>
                <div className="space-y-1.5">
                  {DATES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setDate(d.id);
                        setSelectedTime('');
                      }}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left text-xs font-semibold cursor-pointer ${
                        date === d.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                          : 'border-[var(--border)] bg-[var(--bg)] text-[var(--text)]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">
                Шаг 4 · Свободное время ({slots.length} слотов)
              </div>
              {slots.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--warning)] bg-[var(--warning-soft)] p-3.5 text-xs text-[var(--warning)]">
                  На выбранный день у мастера выходной или все слоты заняты — в реальной системе здесь
                  открывается форма «Лист ожидания» с уведомлением в Telegram при отмене.
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {slots.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTime(t)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums cursor-pointer ${
                        selectedTime === t
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                          : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Ваше имя (например, Анастасия)"
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="Телефон (необязательно в демо)"
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={!selectedTime || !clientName.trim()}
              className="btn-primary px-5 py-2.5 text-sm cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              Записаться на {selectedTime || 'выбранное время'} · {formatRub(service.price)}
            </button>
          </form>

          <div className="space-y-4">
            <div className="card-surface rounded-2xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Gift className="h-4 w-4 text-[var(--success)]" />
                Бонусы и сертификаты
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                За каждый завершённый визит клиенту автоматически начисляется 5% кешбэк (1 балл = 1 ₽).
                На сайте также встроена проверка подарочных сертификатов по коду и напоминания в Telegram за день до визита.
              </p>
            </div>
            <div className="card-surface rounded-2xl p-5 space-y-2">
              <div className="text-sm font-bold">Что проверить в демо:</div>
              <ol className="list-decimal pl-4 space-y-1.5 text-xs text-[var(--text-muted)]">
                <li>Выберите время и создайте запись.</li>
                <li>Откройте «Админка владельца» — запись появится в журнале со статусом «Новая».</li>
                <li>Нажмите «Пришёл» — выручка, зарплата мастера и бонусы клиента пересчитаются автоматически.</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* ADMIN CRM */}
      {mode === 'admin' && (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="card-surface rounded-2xl p-4">
              <div className="text-xs text-[var(--text-soft)]">Всего записей</div>
              <div className="mt-1 text-2xl font-bold tabular-nums">{appointments.length}</div>
            </div>
            <div className="card-surface rounded-2xl p-4">
              <div className="text-xs text-[var(--text-soft)]">Новые заявки</div>
              <div className="mt-1 text-2xl font-bold text-[var(--accent-text)] tabular-nums">
                {appointments.filter((a) => a.status === 'new').length}
              </div>
            </div>
            <div className="card-surface rounded-2xl p-4">
              <div className="text-xs text-[var(--text-soft)]">Выручка (пришли)</div>
              <div className="mt-1 text-2xl font-bold text-[var(--success)] tabular-nums">
                {formatRub(completedRevenue)}
              </div>
            </div>
            <div className="card-surface rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-[var(--text-soft)]">Отчёт в Excel</div>
                <div className="mt-1 text-xs font-semibold">Выгрузка записей</div>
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
                className="btn-secondary p-2.5 rounded-xl cursor-pointer"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-bold">Журнал записей</h3>
              <div className="space-y-2.5">
                {appointments.map((a) => {
                  const master = MASTERS.find((m) => m.id === a.masterId);
                  return (
                    <div
                      key={a.id}
                      className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-code text-xs font-bold text-[var(--accent-text)]">
                            {a.date} · {a.time}
                          </span>
                          <span className="text-sm font-bold">{a.clientName}</span>
                        </div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">
                          {a.serviceName} · {master?.name} · <strong className="tabular-nums">{formatRub(a.price)}</strong>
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
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                              a.status === st
                                ? st === 'completed'
                                  ? 'bg-[var(--success)] text-white'
                                  : st === 'cancelled'
                                    ? 'bg-[var(--danger)] text-white'
                                    : 'bg-[var(--accent)] text-white'
                                : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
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
                  <Wallet className="h-4 w-4 text-[var(--accent-text)]" />
                  Расчёт зарплаты мастеров
                </div>
                {MASTERS.map((m) => {
                  const rev = appointments
                    .filter((a) => a.masterId === m.id && a.status === 'completed')
                    .reduce((s, a) => s + a.price, 0);
                  const totalPay = m.salaryBase + Math.round((rev * m.percent) / 100);
                  return (
                    <div key={m.id} className="flex justify-between text-xs border-b border-[var(--border)]/60 pb-2">
                      <div>
                        <div className="font-semibold">{m.name}</div>
                        <div className="text-[var(--text-soft)]">
                          Оклад + {m.percent}% от {formatRub(rev)}
                        </div>
                      </div>
                      <div className="font-bold tabular-nums">{formatRub(totalPay)}</div>
                    </div>
                  );
                })}
              </div>

              {/* Warehouse alerts */}
              <div className="card-surface rounded-2xl p-5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Package className="h-4 w-4 text-[var(--warning)]" />
                  Склад расходников
                </div>
                {INITIAL_STOCK.map((st) => {
                  const low = st.qty < st.min;
                  return (
                    <div key={st.id} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5">
                        {low && <AlertTriangle className="h-3.5 w-3.5 text-[var(--danger)]" />}
                        {st.name}
                      </span>
                      <span
                        className={`font-semibold tabular-nums ${
                          low ? 'text-[var(--danger)]' : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {st.qty} {st.unit}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Client bonuses */}
              <div className="card-surface rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <UserCheck className="h-4 w-4 text-[var(--success)]" />
                  Бонусы клиентов (1 балл = 1 ₽)
                </div>
                {Object.entries(bonusLedger).map(([name, pts]) => (
                  <div key={name} className="flex justify-between text-xs">
                    <span>{name}</span>
                    <span className="font-semibold text-[var(--success)] tabular-nums">{pts} б.</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MASTER CABINET */}
      {mode === 'master' && (
        <div className="card-surface rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold">Личный кабинет мастера</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Мастер видит только свои записи и заметки о клиенте — чужие записи, выручка салона и база скрыты.
              </p>
            </div>
            <div className="flex gap-1.5">
              {MASTERS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMasterView(m.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    activeMasterView === m.id
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  {m.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            {appointments.filter((a) => a.masterId === activeMasterView).length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--text-soft)]">
                На ближайшие дни у мастера пока нет записей.
              </div>
            ) : (
              appointments
                .filter((a) => a.masterId === activeMasterView)
                .map((a) => (
                  <div
                    key={a.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="text-xs font-mono-code text-[var(--accent-text)] font-bold">
                        {a.date} · {a.time} ({a.durationMin} мин)
                      </div>
                      <div className="text-sm font-bold mt-0.5">
                        {a.clientName} — {a.serviceName}
                      </div>
                      {a.note && (
                        <div className="text-xs text-[var(--text-muted)] mt-1">
                          Заметка: {a.note}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateStatus(a.id, 'completed')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          a.status === 'completed'
                            ? 'bg-[var(--success)] text-white'
                            : 'btn-secondary'
                        }`}
                      >
                        Пришёл
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(a.id, 'cancelled')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          a.status === 'cancelled'
                            ? 'bg-[var(--danger)] text-white'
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
      )}
    </div>
  );
}
