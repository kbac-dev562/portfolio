import {
  AlertCircle,
  BarChart3,
  Download,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeForecast, downloadCsv, formatRub } from '../lib/demoLogic';

type CabinetId = 'alpha' | 'sphere';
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
    badge: string;
    brandHex: string;
    headerGradient: string;
    freshness: string;
    daysElapsed: number;
    daysInMonth: number;
    revenue: { fact: number; plan: number; spark: number[] };
    margin: { fact: number; plan: number; spark: number[] };
    orders: { fact: number; plan: number; spark: number[] };
    ads: { fact: number; plan: number; spark: number[] };
    weeklyChart: { label: string; plan: number; fact: number }[];
    paceYesterday: { metric: string; plan: number; fact: number }[];
  }
> = {
  alpha: {
    name: 'Аврора Хоум · МаркетАльфа',
    badge: 'АЛЬФА API',
    brandHex: '#7c3aed',
    headerGradient: 'from-[#2e1065] via-[#4c1d95] to-[#5b21b6]',
    freshness: 'обновлено 18.12 · финотчёт по 15.12',
    daysElapsed: 18,
    daysInMonth: 30,
    revenue: { fact: 4280000, plan: 8400000, spark: [22, 26, 24, 29, 31, 25, 28] },
    margin: { fact: 998000, plan: 2100000, spark: [19, 22, 21, 24, 20, 18, 22] },
    orders: { fact: 5190000, plan: 9800000, spark: [28, 30, 29, 34, 33, 27, 31] },
    ads: { fact: 412000, plan: 680000, spark: [12, 14, 15, 13, 14, 15, 13] },
    weeklyChart: [
      { label: 'Нед 1', plan: 1960, fact: 1680 },
      { label: 'Нед 2', plan: 1960, fact: 1740 },
      { label: 'Нед 3*', plan: 1120, fact: 860 },
    ],
    paceYesterday: [
      { metric: 'Заказы, ₽', plan: 326000, fact: 284000 },
      { metric: 'Выручка до скидки', plan: 280000, fact: 219000 },
      { metric: 'Валовая маржа', plan: 70000, fact: 49500 },
      { metric: 'Реклама', plan: 22600, fact: 21200 },
    ],
  },
  sphere: {
    name: 'Аврора Хоум · СфераМаркет',
    badge: 'СФЕРА API',
    brandHex: '#005bff',
    headerGradient: 'from-[#0a1f5c] via-[#0d3599] to-[#005bff]',
    freshness: 'обновлено 18.12 · онлайн-сборщик',
    daysElapsed: 18,
    daysInMonth: 30,
    revenue: { fact: 2640000, plan: 4100000, spark: [15, 18, 20, 22, 25, 27, 29] },
    margin: { fact: 660000, plan: 980000, spark: [14, 16, 17, 19, 21, 22, 24] },
    orders: { fact: 2980000, plan: 4550000, spark: [17, 20, 22, 24, 26, 28, 31] },
    ads: { fact: 185000, plan: 310000, spark: [11, 10, 10, 9, 9, 8, 8] },
    weeklyChart: [
      { label: 'Нед 1', plan: 950, fact: 1020 },
      { label: 'Нед 2', plan: 950, fact: 1080 },
      { label: 'Нед 3*', plan: 540, fact: 540 },
    ],
    paceYesterday: [
      { metric: 'Заказы, ₽', plan: 151000, fact: 168000 },
      { metric: 'Выручка', plan: 136000, fact: 149000 },
      { metric: 'Валовая маржа', plan: 32600, fact: 37400 },
      { metric: 'Реклама', plan: 10300, fact: 9400 },
    ],
  },
};

const SKUS: DemoSku[] = [
  { sku: 'AH-104', title: 'Термос «Норд» 0.7 л (графит)', cabinet: 'alpha', group: 'ending', revenue: 842000, stock: 18, inTransit: 90, daysLeft: 2.1, buyoutPct: 91 },
  { sku: 'AH-218', title: 'Набор стеклянных контейнеров 5 шт', cabinet: 'alpha', group: 'ending', revenue: 615000, stock: 9, inTransit: 40, daysLeft: 1.4, buyoutPct: 88 },
  { sku: 'AH-309', title: 'Лампа настольная LED «Луч»', cabinet: 'alpha', group: 'ending', revenue: 492000, stock: 4, inTransit: 30, daysLeft: 0.8, buyoutPct: 84 },
  { sku: 'AH-412', title: 'Органайзер для специй бамбуковый', cabinet: 'alpha', group: 'no_orders', revenue: 12000, stock: 145, inTransit: 0, daysLeft: 99, buyoutPct: 79 },
  { sku: 'AH-515', title: 'Плед хлопковый «Сканди» 150×200', cabinet: 'alpha', group: 'low_buyout', revenue: 288000, stock: 64, inTransit: 20, daysLeft: 18, buyoutPct: 46 },
  { sku: 'AH-601', title: 'Коврик для ванной антискользящий', cabinet: 'alpha', group: 'watch', revenue: 194000, stock: 42, inTransit: 10, daysLeft: 11, buyoutPct: 74 },
  { sku: 'SF-112', title: 'Чайник заварочный «Кристалл» 1 л', cabinet: 'sphere', group: 'ending', revenue: 510000, stock: 14, inTransit: 60, daysLeft: 2.5, buyoutPct: 93 },
  { sku: 'SF-204', title: 'Набор полотенец махровых 3 шт', cabinet: 'sphere', group: 'low_buyout', revenue: 186000, stock: 55, inTransit: 0, daysLeft: 16, buyoutPct: 52 },
  { sku: 'SF-308', title: 'Подставка под ноутбук складная', cabinet: 'sphere', group: 'no_orders', revenue: 0, stock: 72, inTransit: 0, daysLeft: 99, buyoutPct: 81 },
];

const GROUP_LABELS: Record<SignalGroup, string> = {
  ending: 'Кончается',
  no_orders: 'Нет заказов',
  low_buyout: 'Низкий выкуп',
  watch: 'Присмотреть',
};

function Sparkline({ points, color }: { points: number[]; color: string }) {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = Math.max(max - min, 1);
  const coords = points
    .map((p, idx) => {
      const x = (idx / (points.length - 1)) * 100;
      const y = 26 - ((p - min) / span) * 20;
      return `${x},${y}`;
    })
    .join(' ');
  return (
    <svg viewBox="0 0 100 30" className="h-7 w-20 shrink-0 overflow-visible" fill="none">
      <polyline
        points={coords}
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MarketPulseDemo({ resetToken }: { resetToken: number }) {
  const [cabinet, setCabinet] = useState<CabinetId>('alpha');
  const [group, setGroup] = useState<SignalGroup>('ending');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (resetToken > 0) {
      setCabinet('alpha');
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
  const maxWeekly = Math.max(...data.weeklyChart.flatMap((w) => [w.plan, w.fact]), 1);

  return (
    <div className="space-y-5">
      {/* Branded Marketplace BI Header */}
      <div
        className={`rounded-3xl bg-gradient-to-r ${data.headerGradient} p-6 text-white shadow-xl transition-all duration-300`}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-white/80">
              <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono-code text-[11px] font-bold text-white">
                {data.badge}
              </span>
              <span>{data.freshness}</span>
            </div>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">{data.name}</h2>
            <p className="mt-1 text-xs text-white/75">
              Управленческий экран владельца · замена многостраничных Google Таблиц
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-2xl bg-black/25 p-1.5 backdrop-blur">
            {(['alpha', 'sphere'] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setCabinet(id)}
                className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer transition-all ${
                  cabinet === id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {id === 'alpha' ? 'МаркетАльфа' : 'СфераМаркет'}
              </button>
            ))}
          </div>
        </div>

        {/* Verdict strip inside BI hero */}
        <div
          className={`mt-5 rounded-2xl border p-3.5 flex items-center gap-3 text-sm ${
            isOnTrack
              ? 'border-emerald-300/35 bg-emerald-400/15 text-emerald-100'
              : 'border-amber-300/35 bg-amber-400/15 text-amber-100'
          }`}
        >
          {isOnTrack ? (
            <TrendingUp className="h-5 w-5 shrink-0 text-emerald-300" />
          ) : (
            <TrendingDown className="h-5 w-5 shrink-0 text-amber-300" />
          )}
          <div>
            <strong>Вердикт месяца:</strong> идём на{' '}
            <span className="font-extrabold tabular-nums">{revF.planSharePercent}%</span> плана по
            выручке.{' '}
            {revF.gap >= 0
              ? `Прогноз перевыполнения: +${formatRub(revF.gap)}.`
              : `По текущему темпу недобор составит ${formatRub(Math.abs(revF.gap))}.`}
          </div>
        </div>
      </div>

      {/* 4 KPI tiles with sparklines */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Выручка',
            fact: data.revenue.fact,
            pct: revF.planSharePercent,
            spark: data.revenue.spark,
            extra: `План ${formatRub(data.revenue.plan)}`,
          },
          {
            label: 'Валовая маржа',
            fact: data.margin.fact,
            pct: marF.planSharePercent,
            spark: data.margin.spark,
            extra: `Маржинальность ${marginPct}%`,
          },
          {
            label: 'Заказы, ₽',
            fact: data.orders.fact,
            pct: ordF.planSharePercent,
            spark: data.orders.spark,
            extra: `Прогноз ${formatRub(ordF.forecast)}`,
          },
          {
            label: 'Реклама',
            fact: data.ads.fact,
            pct: adsF.planSharePercent,
            spark: data.ads.spark,
            extra: `ДРР от заказов ${drr}%`,
          },
        ].map((k) => (
          <div key={k.label} className="card-surface rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)] font-semibold">{k.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                  k.pct >= 95
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {k.pct}%
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="text-xl font-extrabold tabular-nums">{formatRub(k.fact)}</div>
              <Sparkline points={k.spark} color={data.brandHex} />
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(k.pct, 100)}%`,
                  backgroundColor: data.brandHex,
                }}
              />
            </div>
            <div className="text-[11px] text-[var(--text-soft)] tabular-nums">{k.extra}</div>
          </div>
        ))}
      </div>

      {/* Charts + Signals */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Left: Weekly Plan vs Fact SVG chart + Pace */}
        <div className="space-y-5">
          <div className="card-surface rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <BarChart3 className="h-4 w-4" style={{ color: data.brandHex }} />
                План vs Факт (тыс. ₽)
              </div>
              <div className="flex items-center gap-2.5 text-[10px] text-[var(--text-soft)]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-xs bg-slate-300 dark:bg-slate-600" /> План
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-2 w-2 rounded-xs"
                    style={{ backgroundColor: data.brandHex }}
                  />{' '}
                  Факт
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 items-end h-36 pt-2">
              {data.weeklyChart.map((w) => (
                <div key={w.label} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="flex items-end gap-1.5 w-full justify-center flex-1">
                    <div
                      className="w-5 rounded-t-md bg-slate-300 dark:bg-slate-700 transition-all"
                      style={{ height: `${Math.round((w.plan / maxWeekly) * 100)}%` }}
                      title={`План: ${w.plan} тыс. ₽`}
                    />
                    <div
                      className="w-5 rounded-t-md transition-all"
                      style={{
                        height: `${Math.round((w.fact / maxWeekly) * 100)}%`,
                        backgroundColor: data.brandHex,
                      }}
                      title={`Факт: ${w.fact} тыс. ₽`}
                    />
                  </div>
                  <div className="text-[11px] font-semibold text-[var(--text-muted)]">{w.label}</div>
                </div>
              ))}
            </div>
          </div>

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
                          diffPct >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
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
        </div>

        {/* Right: What's burning SKU table */}
        <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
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
              Выгрузить в Excel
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
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      group === g
                        ? 'text-white shadow-xs'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                    }`}
                    style={group === g ? { backgroundColor: data.brandHex } : undefined}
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
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-8 pr-3 py-1.5 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[var(--surface-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-soft)]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Товар</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Выручка</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Остаток / путь</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Запас · Выкуп</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {visibleSkus.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-8 text-center text-[var(--text-soft)]">
                      В этой группе нет товаров по заданному фильтру.
                    </td>
                  </tr>
                ) : (
                  visibleSkus.map((s) => {
                    const critical = s.daysLeft < 3;
                    return (
                      <tr key={s.sku} className="hover:bg-[var(--surface-subtle)]/40">
                        <td className="px-3 py-3">
                          <div className="font-semibold text-[var(--text)]">{s.title}</div>
                          <div className="font-mono-code text-[11px] text-[var(--text-soft)]">
                            {s.sku}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-bold tabular-nums">
                          {formatRub(s.revenue)}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          <span className="font-semibold">{s.stock} шт</span>
                          {s.inTransit > 0 && (
                            <span className="ml-1 text-emerald-600 dark:text-emerald-400">
                              +{s.inTransit} в пути
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                              critical
                                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                                : 'bg-[var(--surface-subtle)] text-[var(--text-muted)]'
                            }`}
                          >
                            {s.daysLeft > 60 ? '∞ дн' : `${s.daysLeft} дн`}
                          </span>
                          <span className="ml-2 text-[var(--text-muted)]">{s.buyoutPct}%</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
