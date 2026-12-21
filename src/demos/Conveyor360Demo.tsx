import { Activity, AlertOctagon, CheckCircle2, Cpu, RefreshCw, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeFailureWave, type PipelineNode } from '../lib/demoLogic';

const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'api_alpha',
    label: 'API МаркетАльфа',
    layer: 'source',
    owner: 'Интеграции',
    upstream: [],
    restartCmd: 'bun run collectors:check --source=alpha',
    errorLog: 'HTTP 401 Unauthorized: API token expired at 03:12 MSK',
    exitCode: 401,
  },
  {
    id: 'api_sphere',
    label: 'API СфераМаркет',
    layer: 'source',
    owner: 'Интеграции',
    upstream: [],
    restartCmd: 'bun run collectors:check --source=sphere',
    errorLog: 'HTTP 429 Too Many Requests: rate-limit window exceeded',
    exitCode: 429,
  },
  {
    id: 'col_sales',
    label: 'Сборщик продаж',
    layer: 'collector',
    owner: 'Бэкенд',
    upstream: ['api_alpha', 'api_sphere'],
    restartCmd: 'systemctl restart collector-sales.service',
    errorLog: 'ETIMEDOUT while fetching batch #14, retried 3 times',
    exitCode: 124,
  },
  {
    id: 'col_stock',
    label: 'Сборщик остатков',
    layer: 'collector',
    owner: 'Бэкенд',
    upstream: ['api_alpha'],
    restartCmd: 'systemctl restart collector-stock.service',
    errorLog: 'Schema mismatch: missing column warehouse_id in payload',
    exitCode: 2,
  },
  {
    id: 'pg_db',
    label: 'PostgreSQL 18',
    layer: 'storage',
    owner: 'Инфраструктура',
    upstream: ['col_sales', 'col_stock'],
    restartCmd: 'docker compose restart postgres && bun run db:health',
    errorLog: 'FATAL: remaining connection slots are reserved for superuser',
    exitCode: 1,
  },
  {
    id: 'web_dash',
    label: 'Веб-дашборд',
    layer: 'service',
    owner: 'Фронтенд',
    upstream: ['pg_db'],
    restartCmd: 'systemctl reload analytics-web.service',
    errorLog: 'Upstream stale data warning: last snapshot > 4h ago',
    exitCode: 503,
  },
  {
    id: 'sheets_sync',
    label: 'Google Таблицы',
    layer: 'service',
    owner: 'Автоматизация',
    upstream: ['pg_db'],
    restartCmd: 'bun run sync:sheets --retry',
    errorLog: 'Google Sheets API quota exceeded (60 writes/min)',
    exitCode: 429,
  },
  {
    id: 'tg_alerts',
    label: 'Telegram-бот',
    layer: 'consumer',
    owner: 'Автоматизация',
    upstream: ['web_dash', 'sheets_sync'],
    restartCmd: 'systemctl restart alerts-bot.service',
    errorLog: 'Morning digest delayed: waiting for fresh KPI view',
    exitCode: 1,
  },
  {
    id: 'owner_view',
    label: 'Кабинет владельца',
    layer: 'consumer',
    owner: 'Продукт',
    upstream: ['web_dash'],
    restartCmd: 'bun run health:ui',
    errorLog: 'Banner displayed: partial data for today',
    exitCode: 0,
  },
];

// Coordinates on a 1000x340 SVG canvas for crisp bezier connections
const NODE_POS: Record<string, { x: number; y: number }> = {
  api_alpha: { x: 95, y: 100 },
  api_sphere: { x: 95, y: 240 },
  col_sales: { x: 300, y: 240 },
  col_stock: { x: 300, y: 100 },
  pg_db: { x: 500, y: 170 },
  web_dash: { x: 700, y: 100 },
  sheets_sync: { x: 700, y: 240 },
  owner_view: { x: 905, y: 100 },
  tg_alerts: { x: 905, y: 240 },
};

const EDGES: [string, string][] = [
  ['api_alpha', 'col_stock'],
  ['api_alpha', 'col_sales'],
  ['api_sphere', 'col_sales'],
  ['col_stock', 'pg_db'],
  ['col_sales', 'pg_db'],
  ['pg_db', 'web_dash'],
  ['pg_db', 'sheets_sync'],
  ['web_dash', 'owner_view'],
  ['web_dash', 'tg_alerts'],
  ['sheets_sync', 'tg_alerts'],
];

const LAYER_LABELS = [
  { x: 95, title: '1. ИСТОЧНИКИ' },
  { x: 300, title: '2. СБОРЩИКИ' },
  { x: 500, title: '3. ХРАНИЛИЩЕ' },
  { x: 700, title: '4. ВИТРИНЫ' },
  { x: 905, title: '5. КЛИЕНТЫ' },
];

export function Conveyor360Demo({ resetToken }: { resetToken: number }) {
  const [failedNodeId, setFailedNodeId] = useState<string | null>('api_alpha');
  const [healing, setHealing] = useState(false);

  useEffect(() => {
    if (resetToken > 0) {
      setFailedNodeId('api_alpha');
      setHealing(false);
    }
  }, [resetToken]);

  const states = computeFailureWave(PIPELINE_NODES, failedNodeId);
  const rootNode = PIPELINE_NODES.find((n) => n.id === failedNodeId) ?? null;
  const impactedNodes = PIPELINE_NODES.filter((n) => states[n.id] === 'impacted');

  const handleHeal = () => {
    setHealing(true);
    window.setTimeout(() => {
      setFailedNodeId(null);
      setHealing(false);
    }, 550);
  };

  return (
    <div className="space-y-5">
      {/* Dark Mission-Control NOC Canvas */}
      <div className="rounded-3xl border border-slate-800 bg-[#0b1120] text-slate-100 shadow-2xl overflow-hidden">
        {/* Top NOC Bar */}
        <div className="border-b border-slate-800/90 bg-slate-950/70 px-5 py-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400 ring-1 ring-orange-500/30">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold tracking-tight text-white">
                  Конвейер 360 · Пульт диагностики
                </h2>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    rootNode
                      ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      rootNode ? 'bg-rose-400 animate-pulse' : 'bg-emerald-400'
                    }`}
                  />
                  {rootNode ? `Инцидент: ${impactedNodes.length + 1} узлов` : 'Все 9 узлов в норме'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Кликните по любому узлу на карте — система мгновенно покажет корень проблемы и волну последствий
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: null, label: 'Всё работает' },
              { id: 'api_alpha', label: 'Токен МаркетАльфа' },
              { id: 'pg_db', label: 'Сбой PostgreSQL' },
              { id: 'sheets_sync', label: 'Лимит Таблиц' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setFailedNodeId(preset.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                  failedNodeId === preset.id
                    ? preset.id === null
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-rose-500 text-white shadow-sm shadow-rose-500/30'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Graph Canvas with Real Bezier Connections */}
        <div
          className="relative overflow-x-auto p-5"
          style={{
            backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.14) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          <div className="relative mx-auto min-w-[860px] max-w-[1000px] h-[340px]">
            {/* SVG Connections */}
            <svg
              viewBox="0 0 1000 340"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              {LAYER_LABELS.map((l) => (
                <text
                  key={l.title}
                  x={l.x}
                  y={24}
                  textAnchor="middle"
                  className="fill-slate-500 text-[10px] font-bold tracking-widest"
                >
                  {l.title}
                </text>
              ))}

              {EDGES.map(([fromId, toId]) => {
                const a = NODE_POS[fromId];
                const b = NODE_POS[toId];
                const x1 = a.x + 76;
                const y1 = a.y;
                const x2 = b.x - 76;
                const y2 = b.y;
                const mx = (x1 + x2) / 2;
                const fromSt = states[fromId];
                const toSt = states[toId];
                const isAffectedEdge =
                  (fromSt === 'root' || fromSt === 'impacted') && toSt === 'impacted';

                return (
                  <path
                    key={`${fromId}-${toId}`}
                    d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                    stroke={
                      fromSt === 'root' && toSt === 'impacted'
                        ? '#f43f5e'
                        : isAffectedEdge
                          ? '#f59e0b'
                          : '#334155'
                    }
                    strokeWidth={isAffectedEdge ? 3 : 2}
                    strokeDasharray={isAffectedEdge ? '6 4' : undefined}
                    className="transition-all duration-300"
                  />
                );
              })}
            </svg>

            {/* Interactive Node Cards */}
            {PIPELINE_NODES.map((node) => {
              const pos = NODE_POS[node.id];
              const st = states[node.id];
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setFailedNodeId(failedNodeId === node.id ? null : node.id)}
                  style={{
                    left: `${(pos.x / 1000) * 100}%`,
                    top: `${(pos.y / 340) * 100}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-[166px] rounded-xl border px-2.5 py-2.5 text-left cursor-pointer transition-all ${
                    st === 'root'
                      ? 'border-rose-500 bg-rose-950/90 shadow-lg shadow-rose-500/25 ring-2 ring-rose-500/40'
                      : st === 'impacted'
                        ? 'border-amber-500/80 bg-amber-950/75 shadow-md shadow-amber-500/15'
                        : 'border-slate-700/80 bg-slate-900/90 hover:border-sky-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11px] font-bold text-white leading-tight">{node.label}</span>
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        st === 'root'
                          ? 'bg-rose-400 animate-ping'
                          : st === 'impacted'
                            ? 'bg-amber-400'
                            : 'bg-emerald-400'
                      }`}
                    />
                  </div>
                  <div
                    className={`mt-1 text-[10px] font-semibold ${
                      st === 'root'
                        ? 'text-rose-300'
                        : st === 'impacted'
                          ? 'text-amber-300'
                          : 'text-slate-400'
                    }`}
                  >
                    {st === 'root'
                      ? 'КОРЕНЬ СБОЯ'
                      : st === 'impacted'
                        ? 'Задет по цепочке'
                        : `OK · ${node.owner}`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Diagnostic Console Panel */}
      {rootNode ? (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                  <AlertOctagon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Корень проблемы: {rootNode.label}</h3>
                  <div className="text-xs text-[var(--text-muted)]">
                    Ответственный: {rootNode.owner} · Код выхода:{' '}
                    <span className="font-mono-code font-bold text-rose-600 dark:text-rose-400">
                      {rootNode.exitCode}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleHeal}
                disabled={healing}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white cursor-pointer transition-colors"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${healing ? 'animate-spin' : ''}`} />
                {healing ? 'Перезапускаем участок...' : 'Выполнить восстановление'}
              </button>
            </div>

            <div className="rounded-xl bg-slate-950 p-4 font-mono-code text-xs text-slate-200 space-y-2 border border-slate-800">
              <div className="flex items-center gap-1.5 text-rose-400 font-semibold">
                <Terminal className="h-3.5 w-3.5" />
                stderr · последний лог сбоя
              </div>
              <div className="text-slate-100">{rootNode.errorLog}</div>
              <div className="pt-2 border-t border-slate-800 text-slate-400">
                $ <span className="text-sky-300 font-semibold">{rootNode.restartCmd}</span>
              </div>
            </div>
          </div>

          <div className="card-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Activity className="h-4 w-4 text-amber-500" />
              Волна последствий ({impactedNodes.length})
            </div>
            {impactedNodes.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Конечный узел цепочки — остальные сервисы не пострадали.
              </p>
            ) : (
              <ul className="space-y-2">
                {impactedNodes.map((n) => (
                  <li
                    key={n.id}
                    className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300"
                  >
                    <span>{n.label}</span>
                    <span className="text-[10px] opacity-80">{n.owner}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 flex items-center gap-3 text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <div>
            <div className="text-sm font-bold">Все 9 узлов конвейера работают штатно</div>
            <div className="text-xs opacity-90">
              Кликните по любому узлу на тёмной схеме выше, чтобы проверить трассировку сбоев.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
