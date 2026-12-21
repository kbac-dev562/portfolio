import {
  Archive,
  Download,
  History,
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
  { id: 'all', label: 'Все разделы' },
  { id: 'rough', label: 'Черновые' },
  { id: 'finish', label: 'Чистовые' },
  { id: 'electric', label: 'Электрика' },
  { id: 'plumbing', label: 'Сантехника' },
] as const;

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
    notify('Смета выгружена в CSV (Excel)');
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-[var(--text)] px-4 py-2.5 text-sm font-medium text-[var(--bg)] shadow-lg">
          {toast}
        </div>
      )}

      {/* Top toolbar */}
      <div className="card-surface rounded-2xl p-4 sm:p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1 min-w-0">
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">
            Объект ремонта
          </label>
          <input
            type="text"
            value={objectName}
            onChange={(e) => setObjectName(e.target.value)}
            className="mt-1 w-full max-w-md rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm font-semibold text-[var(--text)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
            <UserCog className="ml-1.5 h-4 w-4 text-[var(--text-soft)]" />
            {(
              [
                ['estimator', 'Сметчик'],
                ['foreman', 'Прораб'],
                ['admin', 'Админ (прайс)'],
              ] as const
            ).map(([r, label]) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  role === r
                    ? 'bg-[var(--accent)] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main layout */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Table of works */}
        <div className="lg:col-span-2 card-surface rounded-2xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] p-4">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCategory(t.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    category === t.id
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {role === 'admin' && (
              <span className="rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--warning)]">
                Режим админа: можно менять цены прайса
              </span>
            )}
            {role === 'foreman' && (
              <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                Режим прораба: объёмы без финансовых скидок
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[var(--surface-subtle)] text-xs text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Наименование работ</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Цена</th>
                  <th className="px-3 py-2.5 font-semibold text-center">Объём</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Сумма</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[var(--surface-subtle)]/40">
                    <td className="px-4 py-3">
                      <div className="font-medium text-[var(--text)]">{item.name}</div>
                      <div className="text-xs text-[var(--text-soft)]">Ед. изм.: {item.unit}</div>
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums">
                      {role === 'admin' ? (
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={item.price}
                          onChange={(e) => updatePrice(item.id, Number(e.target.value))}
                          className="w-24 rounded-md border border-[var(--warning)] bg-[var(--bg)] px-2 py-1 text-right text-xs font-semibold tabular-nums"
                        />
                      ) : role === 'foreman' ? (
                        <span className="text-xs text-[var(--text-soft)]">скрыто</span>
                      ) : (
                        <span className="font-medium">{formatRub(item.price)}</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          className="btn-secondary flex h-7 w-7 items-center justify-center rounded-md cursor-pointer"
                          aria-label="Уменьшить"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={item.qty}
                          onChange={(e) => updateQty(item.id, Number(e.target.value))}
                          className="w-16 rounded-md border border-[var(--border)] bg-[var(--bg)] py-1 text-center text-xs font-semibold tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="btn-secondary flex h-7 w-7 items-center justify-center rounded-md cursor-pointer"
                          aria-label="Увеличить"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">
                      {role === 'foreman' ? (
                        <span className="text-xs text-[var(--text-soft)]">—</span>
                      ) : (
                        formatRub(item.price * item.qty)
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right summary & archive */}
        <div className="space-y-5">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold">Итог по смете</h2>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Активных позиций</span>
                <span className="font-semibold tabular-nums">{totals.activePositions}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Работы</span>
                <span className="font-semibold tabular-nums">
                  {role === 'foreman' ? 'скрыто ролью' : formatRub(totals.workSubtotal)}
                </span>
              </div>
              {role !== 'foreman' && (
                <>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <label className="text-[var(--text-muted)] text-xs">Скидка, %</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="w-20 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-right text-xs font-semibold tabular-nums"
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
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </label>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between text-[var(--success)]">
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
                  <div className="flex justify-between border-t border-[var(--border)] pt-3 text-lg font-bold">
                    <span>К оплате</span>
                    <span className="text-[var(--accent-text)] tabular-nums">
                      {formatRub(totals.grandTotal)}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={saveToArchive}
                className="btn-primary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                В архив
              </button>
              <button
                type="button"
                onClick={() => setShowPrint(true)}
                className="btn-secondary inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                Печатный вид
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="btn-secondary col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Скачать в Excel (CSV)
              </button>
            </div>
          </div>

          {/* Archive with trash restore */}
          <div className="card-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Archive className="h-4 w-4 text-[var(--accent-text)]" />
              Архив смет и корзина
            </div>
            <div className="space-y-2">
              {archive.map((a) => (
                <div
                  key={a.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-xs ${
                    a.deleted
                      ? 'border-dashed border-[var(--border)] opacity-60'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)]/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`font-semibold truncate ${a.deleted ? 'line-through' : ''}`}>
                      {a.objectName}
                    </div>
                    <div className="text-[var(--text-soft)] tabular-nums">
                      {a.createdAt} · {a.positions} поз. · {formatRub(a.total)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleDeleteArchive(a.id)}
                    className="btn-secondary p-1.5 rounded-lg cursor-pointer shrink-0"
                    title={a.deleted ? 'Восстановить из корзины' : 'Удалить в корзину'}
                  >
                    {a.deleted ? (
                      <RotateCcw className="h-3.5 w-3.5 text-[var(--success)]" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Price history */}
          <div className="card-surface rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <History className="h-4 w-4 text-[var(--accent-text)]" />
              История изменений прайса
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="card-surface max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-4">
              <div>
                <div className="text-xs font-semibold uppercase text-[var(--text-soft)]">
                  СметаПро · Предварительный расчёт
                </div>
                <h3 className="mt-1 text-lg font-bold">{objectName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrint(false)}
                className="btn-secondary px-3 py-1 text-xs cursor-pointer"
              >
                Закрыть
              </button>
            </div>
            <div className="mt-4 space-y-1.5 text-xs">
              {items
                .filter((i) => i.qty > 0)
                .map((i) => (
                  <div
                    key={i.id}
                    className="flex justify-between border-b border-[var(--border)]/60 py-1.5"
                  >
                    <span>
                      {i.name} ({i.qty} {i.unit} × {formatRub(i.price)})
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatRub(i.qty * i.price)}
                    </span>
                  </div>
                ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-base font-bold">
              <span>Итого к оплате</span>
              <span className="tabular-nums">{formatRub(totals.grandTotal)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
