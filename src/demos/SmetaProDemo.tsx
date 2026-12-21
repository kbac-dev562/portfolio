import {
  Archive,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  History,
  Home,
  Layers,
  Link2,
  Minus,
  Plus,
  PlusCircle,
  Printer,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
  UserCog,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  calculateSmetaTotals,
  downloadCsv,
  formatRub,
  type SmetaItem,
} from '../lib/demoLogic';

const STORAGE_KEY = 'demo_smetapro_v2';

type Role = 'estimator' | 'foreman' | 'admin';
type ViewTab = 'estimate' | 'users';
type RoomFilter = 'all' | 'living' | 'kitchen' | 'bedroom' | 'bath';

interface ArchivedEstimate {
  id: string;
  objectName: string;
  createdAt: string;
  total: number;
  positions: number;
  deleted?: boolean;
}

interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'ESTIMATOR' | 'FOREMAN' | 'USER';
  accessUntil: string; // 'Бессрочно' | date string
  active: boolean;
}

const ROOMS: { id: RoomFilter; label: string }[] = [
  { id: 'all', label: 'Вся квартира (54 м²)' },
  { id: 'living', label: 'Гостиная · 20 м²' },
  { id: 'kitchen', label: 'Кухня · 12 м²' },
  { id: 'bedroom', label: 'Спальня · 14 м²' },
  { id: 'bath', label: 'Санузел · 6 м²' },
];

const INITIAL_ITEMS: SmetaItem[] = [
  { id: 'r1', category: 'rough', room: 'living', name: 'Штукатурка стен по маякам', unit: 'м²', price: 700, qty: 38 },
  { id: 'r2', category: 'rough', room: 'living', name: 'Полусухая стяжка пола', unit: 'м²', price: 680, qty: 20 },
  { id: 'r3', category: 'rough', room: 'kitchen', name: 'Штукатурка стен и выравнивание фартука', unit: 'м²', price: 740, qty: 26 },
  { id: 'f1', category: 'finish', room: 'living', name: 'Шпаклёвка и окраска стен в 2 слоя', unit: 'м²', price: 960, qty: 38 },
  { id: 'f2', category: 'finish', room: 'bedroom', name: 'Укладка кварцвинила / ламината', unit: 'м²', price: 620, qty: 14 },
  { id: 'f3', category: 'finish', room: 'bedroom', name: 'Поклейка обоев под покраску', unit: 'м²', price: 480, qty: 32 },
  { id: 'e1', category: 'electric', room: 'kitchen', name: 'Штробление и прокладка силового кабеля', unit: 'м.п.', price: 320, qty: 48 },
  { id: 'e2', category: 'electric', room: 'living', name: 'Монтаж розетки / выключателя', unit: 'шт', price: 550, qty: 18 },
  { id: 'e3', category: 'electric', room: 'kitchen', name: 'Сборка электрощита (24 модуля)', unit: 'шт', price: 9500, qty: 1 },
  { id: 'p1', category: 'plumbing', room: 'bath', name: 'Разводка труб ХВС / ГВС (коллектор)', unit: 'точка', price: 3400, qty: 6 },
  { id: 'p2', category: 'plumbing', room: 'bath', name: 'Установка инсталляции и унитаза', unit: 'компл.', price: 7800, qty: 1 },
  { id: 'p3', category: 'plumbing', room: 'bath', name: 'Монтаж ванны и сифона', unit: 'шт', price: 5200, qty: 1 },
];

const INITIAL_ARCHIVE: ArchivedEstimate[] = [
  {
    id: 'est-101',
    objectName: 'ЖК «Светлый» · 2-комн., 64 м²',
    createdAt: '14.12.2026',
    total: 318400,
    positions: 11,
  },
  {
    id: 'est-102',
    objectName: 'Студия на Парковой · 32 м²',
    createdAt: '09.12.2026',
    total: 164900,
    positions: 8,
  },
];

const INITIAL_USERS: DemoUser[] = [
  { id: 'u1', name: 'Алексей (Владелец)', email: 'owner@remont-demo.ru', role: 'ADMIN', accessUntil: 'Бессрочно', active: true },
  { id: 'u2', name: 'Дмитрий К.', email: 'smeta@remont-demo.ru', role: 'ESTIMATOR', accessUntil: '2027-03-01', active: true },
  { id: 'u3', name: 'Сергей (Объект №4)', email: 'prorab@remont-demo.ru', role: 'FOREMAN', accessUntil: '2027-01-15', active: true },
  { id: 'u4', name: 'Гость по рефералу', email: 'trial@remont-demo.ru', role: 'USER', accessUntil: 'Триал 7 дней', active: true },
];

const CATEGORY_TABS = [
  { id: 'all', label: 'Все разделы', color: '#d97706' },
  { id: 'rough', label: 'Черновые', color: '#f59e0b' },
  { id: 'finish', label: 'Чистовые', color: '#0ea5e9' },
  { id: 'electric', label: 'Электрика', color: '#8b5cf6' },
  { id: 'plumbing', label: 'Сантехника', color: '#10b981' },
] as const;

const CAT_COLORS: Record<SmetaItem['category'], { label: string; color: string }> = {
  rough: { label: 'Черновые', color: '#f59e0b' },
  finish: { label: 'Чистовые', color: '#0ea5e9' },
  electric: { label: 'Электрика', color: '#8b5cf6' },
  plumbing: { label: 'Сантехника', color: '#10b981' },
};

const ROLE_LABELS: Record<DemoUser['role'], string> = {
  ADMIN: 'Админ',
  ESTIMATOR: 'Сметчик',
  FOREMAN: 'Прораб',
  USER: 'Пользователь',
};

export function SmetaProDemo({ resetToken }: { resetToken: number }) {
  const [viewTab, setViewTab] = useState<ViewTab>('estimate');
  const [role, setRole] = useState<Role>('estimator');
  const [roomFilter, setRoomFilter] = useState<RoomFilter>('all');
  const [objectName, setObjectName] = useState('Квартира на Лесной · 54 м²');
  const [category, setCategory] = useState<(typeof CATEGORY_TABS)[number]['id']>('all');
  const [items, setItems] = useState<SmetaItem[]>(INITIAL_ITEMS);
  const [discount, setDiscount] = useState(5);
  const [includeMaterials, setIncludeMaterials] = useState(true);
  const [archive, setArchive] = useState<ArchivedEstimate[]>(INITIAL_ARCHIVE);
  const [priceHistory, setPriceHistory] = useState<string[]>([
    '01.12.2026 · Прайс-лист Q4 утверждён (базовые расценки)',
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<SmetaItem['category']>('finish');
  const [newRoom, setNewRoom] = useState<NonNullable<SmetaItem['room']>>('living');
  const [newUnit, setNewUnit] = useState('м²');
  const [newPrice, setNewPrice] = useState(850);
  const [newQty, setNewQty] = useState(10);

  const [users, setUsers] = useState<DemoUser[]>(INITIAL_USERS);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [copiedRef, setCopiedRef] = useState(false);

  const [showPrint, setShowPrint] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (resetToken > 0) {
      localStorage.removeItem(STORAGE_KEY);
      setViewTab('estimate');
      setRole('estimator');
      setRoomFilter('all');
      setObjectName('Квартира на Лесной · 54 м²');
      setCategory('all');
      setItems(INITIAL_ITEMS);
      setDiscount(5);
      setIncludeMaterials(true);
      setArchive(INITIAL_ARCHIVE);
      setUsers(INITIAL_USERS);
      setRegistrationOpen(true);
      setShowAddForm(false);
      setPriceHistory(['01.12.2026 · Прайс-лист Q4 утверждён (базовые расценки)']);
      return;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) setItems(parsed.items);
        if (typeof parsed.objectName === 'string') setObjectName(parsed.objectName);
        if (Array.isArray(parsed.archive)) setArchive(parsed.archive);
      }
    } catch {
      // Ignore storage errors
    }
  }, [resetToken]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, objectName, archive }));
    } catch {
      // Ignore storage errors
    }
  }, [items, objectName, archive]);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const roomScopedItems =
    roomFilter === 'all' ? items : items.filter((i) => i.room === roomFilter);
  const filteredItems =
    category === 'all'
      ? roomScopedItems
      : roomScopedItems.filter((item) => item.category === category);

  const totals = calculateSmetaTotals(items, discount, includeMaterials);
  const roomSubtotal = roomScopedItems.reduce((sum, i) => sum + Math.round(i.price * i.qty), 0);

  const categoryShares = (['rough', 'finish', 'electric', 'plumbing'] as const).map((cat) => {
    const sum = items
      .filter((i) => i.category === cat)
      .reduce((acc, i) => acc + Math.round(i.price * i.qty), 0);
    const pct = totals.workSubtotal > 0 ? Math.round((sum / totals.workSubtotal) * 100) : 0;
    return { cat, sum, pct, ...CAT_COLORS[cat] };
  });

  const updateQty = (id: string, nextQty: number) => {
    const safe = Math.max(0, Math.round(nextQty * 10) / 10);
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, qty: safe } : it)));
  };

  const updatePrice = (id: string, nextPrice: number) => {
    const safe = Math.max(0, Math.round(nextPrice));
    const target = items.find((i) => i.id === id);
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, price: safe } : it)));
    if (target && target.price !== safe) {
      setPriceHistory((prev) => [
        `Только что · «${target.name}»: ${formatRub(target.price)} → ${formatRub(safe)}`,
        ...prev.slice(0, 5),
      ]);
    }
  };

  const handleAddPosition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item: SmetaItem = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      room: newRoom,
      name: newName.trim(),
      unit: newUnit.trim() || 'шт',
      price: Math.max(0, Math.round(newPrice)),
      qty: Math.max(0, newQty),
    };
    setItems((prev) => [item, ...prev]);
    setPriceHistory((prev) => [
      `Только что · Добавлена работа «${item.name}» (${formatRub(item.price)} / ${item.unit})`,
      ...prev.slice(0, 5),
    ]);
    setNewName('');
    setShowAddForm(false);
    notify('Новая позиция добавлена в смету и прайс');
  };

  const saveToArchive = () => {
    const entry: ArchivedEstimate = {
      id: `est-${Date.now()}`,
      objectName: objectName.trim() || 'Новый объект',
      createdAt: 'Сегодня',
      total: totals.grandTotal,
      positions: totals.activePositions,
    };
    setArchive((prev) => [entry, ...prev]);
    notify('Смета сохранена в архив');
  };

  const toggleDeleteArchive = (id: string) => {
    setArchive((prev) =>
      prev.map((a) => (a.id === id ? { ...a, deleted: !a.deleted } : a)),
    );
  };

  const handleExportCsv = () => {
    downloadCsv(
      'smetapro-demo.csv',
      ['Комната', 'Работа', 'Ед.', 'Цена, ₽', 'Объём', 'Сумма, ₽'],
      items
        .filter((i) => i.qty > 0)
        .map((i) => [
          ROOMS.find((r) => r.id === i.room)?.label ?? 'Общее',
          i.name,
          i.unit,
          i.price,
          i.qty,
          Math.round(i.price * i.qty),
        ]),
    );
    notify('Смета выгружена в Excel (CSV)');
  };

  const extendUserAccess = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, accessUntil: 'Продлено +30 дн.', active: true } : u,
      ),
    );
    notify('Доступ продлён на 30 дней');
  };

  const toggleUserActive = (id: string) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, active: !u.active } : u)));
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-amber-300 shadow-xl ring-1 ring-amber-500/30">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Branded Architectural Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-stone-900 p-6 text-white shadow-xl border border-amber-500/20">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #f59e0b 1px, transparent 1px), linear-gradient(to bottom, #f59e0b 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/20">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  СметаПро · Расчёт объектов
                </span>
                <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setViewTab('estimate')}
                    className={`rounded-md px-2.5 py-0.5 font-semibold cursor-pointer ${
                      viewTab === 'estimate' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Смета и прайс
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewTab('users')}
                    className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 font-semibold cursor-pointer ${
                      viewTab === 'users' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Users className="h-3 w-3" />
                    Пользователи и подписки
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={objectName}
                onChange={(e) => setObjectName(e.target.value)}
                aria-label="Название объекта"
                className="mt-1.5 w-full max-w-md rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-base sm:text-lg font-bold text-white placeholder:text-slate-400 focus:border-amber-400 focus:bg-white/10 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:gap-5">
            {/* Role switcher */}
            <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1 backdrop-blur">
              <UserCog className="ml-2 mr-1 h-4 w-4 text-amber-400" />
              {(
                [
                  ['estimator', 'Сметчик'],
                  ['foreman', 'Прораб'],
                  ['admin', 'Админ'],
                ] as const
              ).map(([r, label]) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                    role === r
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Live total readout */}
            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-right">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/90">
                Итого по объекту
              </div>
              <div className="text-xl sm:text-2xl font-extrabold text-amber-300 tabular-nums">
                {role === 'foreman' ? `${totals.activePositions} позиций` : formatRub(totals.grandTotal)}
              </div>
            </div>
          </div>
        </div>

        {/* Budget structure bar */}
        {role !== 'foreman' && viewTab === 'estimate' && (
          <div className="relative mt-5 pt-4 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 mb-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                <Layers className="h-3.5 w-3.5 text-amber-400" />
                Структура бюджета работ
              </span>
              <div className="flex flex-wrap gap-3">
                {categoryShares.map((s) => (
                  <span key={s.cat} className="inline-flex items-center gap-1.5 tabular-nums">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                    {s.label}: <strong className="text-white">{s.pct}%</strong>
                  </span>
                ))}
              </div>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
              {categoryShares.map((s) => (
                <div
                  key={s.cat}
                  style={{ width: `${s.pct}%`, backgroundColor: s.color }}
                  className="transition-all duration-300"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* VIEW 1: ESTIMATE & ROOMS */}
      {viewTab === 'estimate' && (
        <>
          {/* Room breakdown switcher */}
          <div className="card-surface rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-2 text-xs font-semibold text-[var(--text-muted)]">
                <Home className="h-3.5 w-3.5 text-amber-600" />
                Помещения:
              </span>
              {ROOMS.map((rm) => {
                const active = roomFilter === rm.id;
                const rmSum = (rm.id === 'all' ? items : items.filter((i) => i.room === rm.id))
                  .reduce((s, i) => s + Math.round(i.price * i.qty), 0);
                return (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => setRoomFilter(rm.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                      active
                        ? 'bg-slate-900 text-amber-300 dark:bg-amber-500 dark:text-slate-950'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {rm.label}
                    {role !== 'foreman' && rm.id !== 'all' && (
                      <span className="ml-1.5 opacity-75 tabular-nums">
                        ({Math.round(rmSum / 1000)}к ₽)
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer transition-colors"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Добавить свою работу
            </button>
          </div>

          {/* Add Custom Position Form */}
          {showAddForm && (
            <form
              onSubmit={handleAddPosition}
              className="card-surface rounded-2xl border-amber-500/40 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Новая позиция в смету и прайс</span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-[var(--text-soft)] hover:text-[var(--text)] cursor-pointer"
                >
                  Отмена
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-6">
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Название работы (напр. Укладка керамогранита)"
                  className="sm:col-span-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs focus:border-amber-500 focus:outline-none"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as SmetaItem['category'])}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs"
                >
                  <option value="rough">Черновые</option>
                  <option value="finish">Чистовые</option>
                  <option value="electric">Электрика</option>
                  <option value="plumbing">Сантехника</option>
                </select>
                <select
                  value={newRoom}
                  onChange={(e) => setNewRoom(e.target.value as NonNullable<SmetaItem['room']>)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs"
                >
                  <option value="living">Гостиная</option>
                  <option value="kitchen">Кухня</option>
                  <option value="bedroom">Спальня</option>
                  <option value="bath">Санузел</option>
                </select>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={0}
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    placeholder="Цена"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-xs tabular-nums"
                  />
                  <input
                    type="text"
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    placeholder="м²"
                    className="w-14 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-xs text-center"
                  />
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    min={0}
                    value={newQty}
                    onChange={(e) => setNewQty(Number(e.target.value))}
                    placeholder="Объём"
                    className="w-16 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2 py-2 text-xs text-center tabular-nums"
                  />
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-amber-600 hover:bg-amber-700 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Добавить
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Main layout */}
          <div className="grid gap-5 lg:grid-cols-3">
            {/* Table of works */}
            <div className="lg:col-span-2 card-surface rounded-2xl overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-subtle)]/70 p-4">
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORY_TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setCategory(t.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                        category === t.id
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                {role === 'admin' && (
                  <span className="rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                    Режим админа: редактирование прайса открыто
                  </span>
                )}
                {role === 'foreman' && (
                  <span className="rounded-full bg-sky-500/15 px-3 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                    Режим прораба: финансовые суммы скрыты
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[var(--surface-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-soft)]">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Вид работ</th>
                      <th className="px-3 py-3 font-semibold text-right">Расценка</th>
                      <th className="px-3 py-3 font-semibold text-center">Объём</th>
                      <th className="px-4 py-3 font-semibold text-right">Сумма</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {filteredItems.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-xs text-[var(--text-soft)]">
                          В выбранной комнате и разделе пока нет работ — нажмите «Добавить свою работу».
                        </td>
                      </tr>
                    ) : (
                      filteredItems.map((item) => {
                        const catInfo = CAT_COLORS[item.category];
                        const roomLabel =
                          ROOMS.find((r) => r.id === item.room)?.label.split(' · ')[0] ?? 'Общее';
                        return (
                          <tr
                            key={item.id}
                            className={`transition-colors ${
                              item.qty === 0 ? 'opacity-50' : 'hover:bg-amber-500/[0.04]'
                            }`}
                          >
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2">
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: catInfo.color }}
                                />
                                <span className="font-semibold text-[var(--text)]">{item.name}</span>
                              </div>
                              <div className="mt-0.5 pl-4 text-xs text-[var(--text-soft)]">
                                {roomLabel} · {catInfo.label} · ед. изм.: {item.unit}
                              </div>
                            </td>
                            <td className="px-3 py-3.5 text-right tabular-nums">
                              {role === 'admin' ? (
                                <input
                                  type="number"
                                  min={0}
                                  step={50}
                                  value={item.price}
                                  onChange={(e) => updatePrice(item.id, Number(e.target.value))}
                                  className="w-24 rounded-lg border-2 border-amber-500/60 bg-[var(--bg)] px-2.5 py-1 text-right text-xs font-bold tabular-nums focus:border-amber-500 focus:outline-none"
                                />
                              ) : role === 'foreman' ? (
                                <span className="text-xs text-[var(--text-soft)]">скрыто</span>
                              ) : (
                                <span className="font-medium text-[var(--text-muted)]">
                                  {formatRub(item.price)}
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-3.5">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, item.qty - 1)}
                                  className="btn-secondary flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer"
                                  aria-label="Уменьшить"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <input
                                  type="number"
                                  min={0}
                                  value={item.qty}
                                  onChange={(e) => updateQty(item.id, Number(e.target.value))}
                                  className="w-16 rounded-lg border border-[var(--border)] bg-[var(--bg)] py-1 text-center text-xs font-bold tabular-nums focus:border-amber-500 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => updateQty(item.id, item.qty + 1)}
                                  className="btn-secondary flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer"
                                  aria-label="Увеличить"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right font-bold tabular-nums">
                              {role === 'foreman' ? (
                                <span className="text-xs text-[var(--text-soft)]">—</span>
                              ) : (
                                formatRub(item.price * item.qty)
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right summary & archive */}
            <div className="space-y-5">
              <div className="card-surface rounded-2xl overflow-hidden">
                <div className="border-b border-[var(--border)] bg-amber-500/10 px-5 py-3.5 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-amber-900 dark:text-amber-300">
                    Финансовая сводка
                  </h2>
                  <span className="font-mono-code text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {totals.activePositions} поз.
                  </span>
                </div>

                <div className="p-5 space-y-3 text-sm">
                  {roomFilter !== 'all' && role !== 'foreman' && (
                    <div className="flex justify-between rounded-lg bg-[var(--surface-subtle)] px-3 py-2 text-xs">
                      <span className="text-[var(--text-muted)]">
                        По комнате ({ROOMS.find((r) => r.id === roomFilter)?.label.split(' · ')[0]})
                      </span>
                      <span className="font-bold tabular-nums">{formatRub(roomSubtotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Все работы по объекту</span>
                    <span className="font-semibold tabular-nums">
                      {role === 'foreman' ? 'скрыто ролью' : formatRub(totals.workSubtotal)}
                    </span>
                  </div>
                  {role !== 'foreman' && (
                    <>
                      <div className="flex items-center justify-between gap-3 pt-1">
                        <label className="text-[var(--text-muted)] text-xs">Скидка клиента, %</label>
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={discount}
                          onChange={(e) => setDiscount(Number(e.target.value))}
                          className="w-20 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-right text-xs font-bold tabular-nums"
                        />
                      </div>
                      <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer">
                        <span className="text-xs text-[var(--text-muted)]">
                          Черновые материалы (+35%)
                        </span>
                        <input
                          type="checkbox"
                          checked={includeMaterials}
                          onChange={(e) => setIncludeMaterials(e.target.checked)}
                          className="h-4 w-4 accent-amber-600"
                        />
                      </label>
                      {totals.discountAmount > 0 && (
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                          <span>Скидка ({discount}%)</span>
                          <span className="font-semibold tabular-nums">
                            −{formatRub(totals.discountAmount)}
                          </span>
                        </div>
                      )}
                      {includeMaterials && (
                        <div className="flex justify-between">
                          <span className="text-[var(--text-muted)]">Оценка материалов</span>
                          <span className="font-semibold tabular-nums">
                            {formatRub(totals.materialsEstimate)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between border-t border-[var(--border)] pt-3 text-lg font-extrabold">
                        <span>К оплате</span>
                        <span className="text-amber-600 dark:text-amber-400 tabular-nums">
                          {formatRub(totals.grandTotal)}
                        </span>
                      </div>
                    </>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-3">
                    <button
                      type="button"
                      onClick={saveToArchive}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-3 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors"
                    >
                      <Save className="h-3.5 w-3.5" />
                      В архив
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPrint(true)}
                      className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Печатный бланк
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="btn-secondary col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Выгрузить в Excel (CSV)
                    </button>
                  </div>
                </div>
              </div>

              {/* Archive with trash restore */}
              <div className="card-surface rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Archive className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Архив смет и корзина
                </div>
                <div className="space-y-2">
                  {archive.map((a) => (
                    <div
                      key={a.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                        a.deleted
                          ? 'border-dashed border-[var(--border)] opacity-55'
                          : 'border-[var(--border)] bg-[var(--surface-subtle)]/60'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`font-semibold truncate ${a.deleted ? 'line-through' : ''}`}>
                          {a.objectName}
                        </div>
                        <div className="mt-0.5 text-[var(--text-soft)] tabular-nums">
                          {a.createdAt} · {a.positions} поз. ·{' '}
                          <strong className="text-[var(--text)]">{formatRub(a.total)}</strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleDeleteArchive(a.id)}
                        className="btn-secondary p-1.5 rounded-lg cursor-pointer shrink-0"
                        title={a.deleted ? 'Восстановить из корзины' : 'Удалить в корзину'}
                      >
                        {a.deleted ? (
                          <RotateCcw className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price history */}
              <div className="card-surface rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <History className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Журнал изменений прайса
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
                  {priceHistory.map((h, i) => (
                    <li key={i} className="leading-relaxed">
                      • {h}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {/* VIEW 2: USERS, ROLES & SUBSCRIPTIONS */}
      {viewTab === 'users' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold">Сотрудники, роли и сроки подписки</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Управление доступом к прайсам и сметам без обращения к программисту.
                </p>
              </div>
              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                {users.filter((u) => u.active).length} из {users.length} активны
              </span>
            </div>

            <div className="space-y-2.5">
              {users.map((u) => (
                <div
                  key={u.id}
                  className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    u.active
                      ? 'border-[var(--border)] bg-[var(--bg)]'
                      : 'border-dashed border-[var(--border)] opacity-60'
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold">{u.name}</span>
                      <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                        {ROLE_LABELS[u.role]}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[var(--text-muted)]">
                      {u.email} · Доступ: <strong className="text-[var(--text)]">{u.accessUntil}</strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {u.role !== 'ADMIN' && (
                      <>
                        <button
                          type="button"
                          onClick={() => extendUserAccess(u.id)}
                          className="btn-secondary px-3 py-1.5 text-xs cursor-pointer"
                        >
                          +30 дней
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleUserActive(u.id)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                            u.active
                              ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {u.active ? 'Закрыть доступ' : 'Открыть доступ'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {/* Referral invite */}
            <div className="card-surface rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Link2 className="h-4 w-4 text-amber-600" />
                Реферальное приглашение (7 дней триала)
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Новые пользователи по пригласительной ссылке автоматически получают роль «Пользователь» и 7 дней пробного доступа.
              </p>
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-2.5">
                <span className="font-mono-code text-xs truncate flex-1">
                  https://smetapro.demo/?ref=VVK-7D24
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText('https://smetapro.demo/?ref=VVK-7D24');
                    setCopiedRef(true);
                    window.setTimeout(() => setCopiedRef(false), 1800);
                  }}
                  className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 text-xs cursor-pointer"
                >
                  {copiedRef ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedRef ? 'Скопировано' : 'Копировать'}
                </button>
              </div>
            </div>

            {/* Emergency registration kill-switch */}
            <div className="card-surface rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                Контроль регистрации
              </div>
              <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 cursor-pointer">
                <div className="text-xs">
                  <div className="font-bold">
                    {registrationOpen ? 'Регистрация по ссылкам открыта' : 'Регистрация аварийно закрыта'}
                  </div>
                  <div className="text-[var(--text-soft)] mt-0.5">
                    Переключается без пересборки кода
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={registrationOpen}
                  onChange={(e) => setRegistrationOpen(e.target.checked)}
                  className="h-4 w-4 accent-amber-600"
                />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Print modal */}
      {showPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white text-slate-900 p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900 pb-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-amber-700">
                  СметаПро · Коммерческая смета
                </div>
                <h3 className="mt-1 text-xl font-extrabold">{objectName}</h3>
                <div className="mt-0.5 text-xs text-slate-500">
                  Сформировано автоматически · действительно 14 календарных дней
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPrint(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Закрыть
              </button>
            </div>
            <div className="mt-4 space-y-1.5 text-xs">
              {items
                .filter((i) => i.qty > 0)
                .map((i, idx) => (
                  <div
                    key={i.id}
                    className="flex justify-between border-b border-slate-200 py-2"
                  >
                    <span>
                      <span className="text-slate-400 mr-2">{idx + 1}.</span>
                      <strong>{i.name}</strong> ({i.qty} {i.unit} × {formatRub(i.price)})
                    </span>
                    <span className="font-bold tabular-nums">
                      {formatRub(i.qty * i.price)}
                    </span>
                  </div>
                ))}
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200 p-4 text-base font-extrabold">
              <span>Итого к оплате (с учётом скидки и материалов)</span>
              <span className="text-amber-800 tabular-nums">{formatRub(totals.grandTotal)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
