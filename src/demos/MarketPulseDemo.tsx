import { AlertCircle, Download, Search, TrendingDown, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeForecast, downloadCsv, formatRub } from '../lib/demoLogic';

type CabinetId = 'wb' | 'ozon';
type SignalGroup = 'ending' | 'no_orders' | 'low_buyout' | 'watch';

interface DemoSku {
  sku: string;
  title: string;
  cabinet: CabinetId;
  group: SignalGroup;
  revenue: number;
  stock: number;
  inTransit: number;
  daysLeft: number;
  buyoutPct: number;
}

const CABINETS: Record<
  CabinetId,
  {
    name: string;
    freshness: string;
    daysElapsed: number;
    daysInMonth: number;
    revenue: { fact: number; plan: number };
    margin: { fact: number; plan: number };
    orders: { fact: number; plan: number };
    ads: { fact: number; plan: number };
    paceYesterday: { metric: string; plan: number; fact: number }[];
  }
> = {
  wb: {
    name: 'Аврора Хоум · Wildberries',
    freshness: 'данные на 18.12 · финотчёт по 15.12',
    daysElapsed: 18,
    daysInMonth: 30,
    revenue: { fact: 4280000, plan: 8400000 },
    margin: { fact: 998000, plan: 2100000 },
    orders: { fact: 5190000, plan: 9800000 },
    ads: { fact: 412000, plan: 680000 },
    paceYesterday: [
      { metric: 'Заказы, ₽', plan: 326000, fact: 284000 },
      { metric: 'Выручка до СПП', plan: 280000, fact: 219000 },
      { metric: 'Валовая маржа', plan: 70000, fact: 49500 },
      { metric: 'Реклама', plan: 22600, fact: 21200 },
    ],
  },
  ozon: {
    name: 'Аврора Хоум · Ozon',
    freshness: 'данные на 18.12 · API онлайн',
    daysElapsed: 18,
    daysInMonth: 30,
    revenue: { fact: 2640000, plan: 4100000 },
    margin: { fact: 660000, plan: 980000 },
    orders: { fact: 2980000, plan: 4550000 },
    ads: { fact: 185000, plan: 310000 },
    paceYesterday: [
      { metric: 'Заказы, ₽', plan: 151000, fact: 168000 },
      { metric: 'Выручка', plan: 136000, fact: 149000 },
      { metric: 'Валовая маржа', plan: 32600, fact: 37400 },
      { metric: 'Реклама', plan: 10300, fact: 9400 },
    ],
  },
};

const SKUS: DemoSku[] = [
  { sku: 'AH-104', title: 'Термос «Норд» 0.7 л (графит)', cabinet: 'wb', group: 'ending', revenue: 842000, stock: 18, inTransit: 90, daysLeft: 2.1, buyoutPct: 91 },
  { sku: 'AH-218', title: 'Набор стеклянных контейнеров 5 шт', cabinet: 'wb', group: 'ending', revenue: 615000, stock: 9, inTransit: 40, daysLeft: 1.4, buyoutPct: 88 },
  { sku: 'AH-309', title: 'Лампа настольная LED «Луч»', cabinet: 'wb', group: 'ending', revenue: 492000, stock: 4, inTransit: 30, daysLeft: 0.8, buyoutPct: 84 },
  { sku: 'AH-412', title: 'Органайзер для специй бамбуковый', cabinet: 'wb', group: 'no_orders', revenue: 12000, stock: 145, inTransit: 0, daysLeft: 99, buyoutPct: 79 },
  { sku: 'AH-515', title: 'Плед хлопковый «Сканди» 150×200', cabinet: 'wb', group: 'low_buyout', revenue: 288000, stock: 64, inTransit: 20, daysLeft: 18, buyoutPct: 46 },
  { sku: 'AH-601', title: 'Коврик для ванной антискользящий', cabinet: 'wb', group: 'watch', revenue: 194000, stock: 42, inTransit: 10, daysLeft: 11, buyoutPct: 74 },
  { sku: 'OZ-112', title: 'Чайник заварочный «Кристалл» 1 л', cabinet: 'ozon', group: 'ending', revenue: 510000, stock: 14, inTransit: 60, daysLeft: 2.5, buyoutPct: 93 },
  { sku: 'OZ-204', title: 'Набор полотенец махровых 3 шт', cabinet: 'ozon', group: 'low_buyout', revenue: 186000, stock: 55, inTransit: 0, daysLeft: 16, buyoutPct: 52 },
  { sku: 'OZ-308', title: 'Подставка под ноутбук складная', cabinet: 'ozon', group: 'no_orders', revenue: 0, stock: 72, inTransit: 0, daysLeft: 99, buyoutPct: 81 },
];

const GROUP_LABELS: Record<SignalGroup, string> = {
  ending: 'Кончается',
  no_orders: 'Нет заказов',
  low_buyout: 'Низкий выкуп',
  watch: 'Присмотреть',
};

export function MarketPulseDemo({ resetToken }: { resetToken: number }) {
  const [cabinet, setCabinet] = useState<CabinetId>('wb');
  const [group, setGroup] = useState<SignalGroup>('ending');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (resetToken > 0) {
      setCabinet('wb');
      setGroup('ending');
      setSearch('');
    }
  }, [resetToken]);

  const data = CABINETS[cabinet];
  const revF = computeForecast({ ...data.revenue, daysElapsed: data.daysElapsed, daysInMonth: data.daysInMonth });
  const marF = computeForecast({ ...data.margin, daysElapsed: data.daysElapsed, daysInMonth: data.daysInMonth });
  const ordF = computeForecast({ ...data.orders, daysElapsed: data.daysElapsed, daysInMonth: data.daysInMonth });
  const adsF = computeForecast({ ...data.ads, daysElapsed: data.daysElapsed, daysInMonth: data.daysInMonth });

  const drr = ((data.ads.fact / data.orders.fact) * 100).toFixed(1);
  const marginPct = ((data.margin.fact / data.revenue.fact) * 100).toFixed(1);

  const cabSkus = SKUS.filter((s) => s.cabinet === cabinet);
  const visibleSkus = cabSkus.filter(
    (s) =>
      s.group === group &&
      (s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.sku.toLowerCase().includes(search.toLowerCase())),
  );

  const isOnTrack = revF.planSharePercent >= 95;

  return (
    <div className="space-y-5">
      {/* Cabinet switcher */}
      <div className="card-surface rounded-2xl p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-base font-bold">{data.name}</div>
          <div className="text-xs text-[var(--text-soft)]">
            {data.freshness} · все товары и суммы демонстрационные
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(['wb', 'ozon'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setCabinet(id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                cabinet === id
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {id === 'wb' ? 'WB · Аврора Хоум' : 'Ozon · Аврора Хоум'}
            </button>
          ))}
        </div>
      </div>

      {/* Verdict */}
      <div
        className={`rounded-2xl border p-4 flex items-start gap-3 ${
          isOnTrack
            ? 'border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]'
            : 'border-[var(--warning)]/40 bg-[var(--warning-soft)] text-[var(--warning)]'
        }`}
      >
        {isOnTrack ? (
          <TrendingUp className="h-5 w-5 shrink-0 mt-0.5" />
        ) : (
          <TrendingDown className="h-5 w-5 shrink-0 mt-0.5" />
        )}
        <div className="text-sm font-medium">
          <strong>Вердикт месяца:</strong> кабинет идёт на{' '}
          <span className="font-bold tabular-nums">{revF.planSharePercent}%</span> плана по выручке.{' '}
          {revF.gap >= 0
            ? `При текущем темпе перевыполнение составит +${formatRub(revF.gap)}.`
            : `По текущему темпу до плана не хватит ${formatRub(Math.abs(revF.gap))}.`}
        </div>
      </div>

      {/* 4 KPI tiles */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Выручка',
            fact: data.revenue.fact,
            plan: data.revenue.plan,
            forecast: revF.forecast,
            pct: revF.planSharePercent,
            extra: `План ${formatRub(data.revenue.plan)}`,
          },
          {
            label: 'Валовая маржа',
            fact: data.margin.fact,
            plan: data.margin.plan,
            forecast: marF.forecast,
            pct: marF.planSharePercent,
            extra: `Маржинальность ${marginPct}%`,
          },
          {
            label: 'Заказы, ₽',
            fact: data.orders.fact,
            plan: data.orders.plan,
            forecast: ordF.forecast,
            pct: ordF.planSharePercent,
            extra: `Прогноз ${formatRub(ordF.forecast)}`,
          },
          {
            label: 'Реклама',
            fact: data.ads.fact,
            plan: data.ads.plan,
            forecast: adsF.forecast,
            pct: adsF.planSharePercent,
            extra: `ДРР от заказов ${drr}%`,
          },
        ].map((k) => (
          <div key={k.label} className="card-surface rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)] font-medium">{k.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                  k.pct >= 95
                    ? 'bg-[var(--success-soft)] text-[var(--success)]'
                    : 'bg-[var(--warning-soft)] text-[var(--warning)]'
                }`}
              >
                {k.pct}% плана
              </span>
            </div>
            <div className="text-xl font-bold tabular-nums">{formatRub(k.fact)}</div>
            <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: `${Math.min(k.pct, 100)}%` }}
              />
            </div>
            <div className="text-[11px] text-[var(--text-soft)] tabular-nums">{k.extra}</div>
          </div>
        ))}
      </div>

      {/* Pace + Signals */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Pace table */}
        <div className="card-surface rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold">Темп вчера против плана</h3>
          <div className="space-y-2.5">
            {data.paceYesterday.map((row) => {
              const diffPct = Math.round(((row.fact - row.plan) / row.plan) * 100);
              return (
                <div key={row.metric} className="border-b border-[var(--border)]/60 pb-2 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold">{row.metric}</span>
                    <span
                      className={`font-bold tabular-nums ${
                        diffPct >= 0 ? 'text-[var(--success)]' : 'text-[var(--danger)]'
                      }`}
                    >
                      {diffPct >= 0 ? `+${diffPct}%` : `${diffPct}%`}
                    </span>
                  </div>
                  <div className="mt-0.5 flex justify-between text-[var(--text-soft)] tabular-nums">
                    <span>План: {formatRub(row.plan)}</span>
                    <span>Факт: {formatRub(row.fact)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* What's burning */}
        <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <AlertCircle className="h-4 w-4 text-[var(--danger)]" />
              Блок «Что горит» — сигналы по SKU
            </div>
            <button
              type="button"
              onClick={() =>
                downloadCsv(
                  `marketpulse-${cabinet}.csv`,
                  ['Артикул', 'Товар', 'Выручка', 'Остаток', 'В пути', 'Хватит дней', 'Выкуп %'],
                  visibleSkus.map((s) => [s.sku, s.title, s.revenue, s.stock, s.inTransit, s.daysLeft, s.buyoutPct]),
                )
              }
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              В Excel (CSV)
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(GROUP_LABELS) as SignalGroup[]).map((g) => {
                const count = cabSkus.filter((s) => s.group === g).length;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGroup(g)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                      group === g
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    {GROUP_LABELS[g]} ({count})
                  </button>
                );
              })}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-soft)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск SKU..."
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-8 pr-3 py-1 text-xs focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--surface-subtle)] text-[var(--text-muted)]">
                <tr>
                  <th className="px-3 py-2 font-semibold">Товар</th>
                  <th className="px-3 py-2 font-semibold text-right">Выручка</th>
                  <th className="px-3 py-2 font-semibold text-right">Остаток / путь</th>
                  <th className="px-3 py-2 font-semibold text-right">Запас / Выкуп</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {visibleSkus.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-[var(--text-soft)]">
                      В этой группе нет товаров по заданному фильтру.
                    </td>
                  </tr>
                ) : (
                  visibleSkus.map((s) => (
                    <tr key={s.sku}>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-[var(--text)]">{s.title}</div>
                        <div className="font-mono-code text-[11px] text-[var(--text-soft)]">{s.sku}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular-nums">
                        {formatRub(s.revenue)}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        {s.stock} шт / +{s.inTransit}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">
                        <span
                          className={`font-semibold ${
                            s.daysLeft < 3 ? 'text-[var(--danger)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {s.daysLeft > 60 ? '∞ дн' : `${s.daysLeft} дн`}
                        </span>{' '}
                        · {s.buyoutPct}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
