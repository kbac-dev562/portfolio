import {
  Archive,
  Building2,
  CheckCircle2,
  Download,
  History,
  Layers,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
  UserCog,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  calculateSmetaTotals,
  downloadCsv,
  formatRub,
  type SmetaItem,
} from '../lib/demoLogic';

const STORAGE_KEY = 'demo_smetapro_v1';

type Role = 'estimator' | 'foreman' | 'admin';

interface ArchivedEstimate {
  id: string;
  objectName: string;
  createdAt: string;
  total: number;
  positions: number;
  deleted?: boolean;
}

const INITIAL_ITEMS: SmetaItem[] = [
  { id: 'r1', category: 'rough', name: 'Штукатурка стен по маякам', unit: 'м²', price: 700, qty: 62 },
  { id: 'r2', category: 'rough', name: 'Полусухая стяжка пола', unit: 'м²', price: 680, qty: 54 },
  { id: 'r3', category: 'rough', name: 'Грунтовка поверхностей в 2 слоя', unit: 'м²', price: 140, qty: 116 },
  { id: 'f1', category: 'finish', name: 'Шпаклёвка стен под покраску', unit: 'м²', price: 540, qty: 62 },
  { id: 'f2', category: 'finish', name: 'Укладка кварцвинила / ламината', unit: 'м²', price: 620, qty: 46 },
  { id: 'f3', category: 'finish', name: 'Окраска стен в 2 слоя', unit: 'м²', price: 420, qty: 62 },
  { id: 'e1', category: 'electric', name: 'Штробление и прокладка кабеля', unit: 'м.п.', price: 320, qty: 85 },
  { id: 'e2', category: 'electric', name: 'Монтаж розетки / выключателя', unit: 'шт', price: 550, qty: 24 },
  { id: 'e3', category: 'electric', name: 'Сборка электрощита (24 модуля)', unit: 'шт', price: 9500, qty: 1 },
  { id: 'p1', category: 'plumbing', name: 'Разводка труб ХВС / ГВС (коллектор)', unit: 'точка', price: 3400, qty: 6 },
  { id: 'p2', category: 'plumbing', name: 'Установка инсталляции и унитаза', unit: 'компл.', price: 7800, qty: 1 },
  { id: 'p3', category: 'plumbing', name: 'Монтаж ванны и сифона', unit: 'шт', price: 5200, qty: 1 },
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

export function SmetaProDemo({ resetToken }: { resetToken: number }) {
  const [role, setRole] = useState<Role>('estimator');
  const [objectName, setObjectName] = useState('Квартира на Лесной · 54 м²');
  const [category, setCategory] = useState<(typeof CATEGORY_TABS)[number]['id']>('all');
  const [items, setItems] = useState<SmetaItem[]>(INITIAL_ITEMS);
  const [discount, setDiscount] = useState(5);
  const [includeMaterials, setIncludeMaterials] = useState(true);
  const [archive, setArchive] = useState<ArchivedEstimate[]>(INITIAL_ARCHIVE);
  const [priceHistory, setPriceHistory] = useState<string[]>([
    '01.12.2026 · Прайс-лист Q4 утверждён (базовые расценки)',
  ]);
  const [showPrint, setShowPrint] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (resetToken > 0) {
      localStorage.removeItem(STORAGE_KEY);
      setRole('estimator');
      setObjectName('Квартира на Лесной · 54 м²');
      setCategory('all');
      setItems(INITIAL_ITEMS);
      setDiscount(5);
      setIncludeMaterials(true);
      setArchive(INITIAL_ARCHIVE);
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

  const totals = calculateSmetaTotals(items, discount, includeMaterials);
  const filteredItems =
    category === 'all' ? items : items.filter((item) => item.category === category);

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
      ['Работа', 'Ед.', 'Цена, ₽', 'Объём', 'Сумма, ₽'],
      items
        .filter((i) => i.qty > 0)
        .map((i) => [i.name, i.unit, i.price, i.qty, Math.round(i.price * i.qty)]),
    );
    notify('Смета выгружена в Excel (CSV)');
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
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                  Прайс Q4 · автосохранение
                </span>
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

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:gap-6">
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
        {role !== 'foreman' && (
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
                {filteredItems.map((item) => {
                  const catInfo = CAT_COLORS[item.category];
                  return (
                    <tr
                      key={item.id}
                      className={`transition-colors ${
                        item.qty === 0
                          ? 'opacity-50'
                          : 'hover:bg-amber-500/[0.04]'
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
                          {catInfo.label} · ед. изм.: {item.unit}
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
                })}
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
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Стоимость работ</span>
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
