import { Activity, AlertOctagon, CheckCircle2, RefreshCw, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { computeFailureWave, type PipelineNode } from '../lib/demoLogic';

const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'api_wb',
    label: 'API WB',
    layer: 'source',
    owner: 'Интеграции',
    upstream: [],
    restartCmd: 'bun run collectors:check --source=wb',
    errorLog: 'HTTP 401 Unauthorized: API token expired at 03:12 MSK',
    exitCode: 401,
  },
  {
    id: 'api_ozon',
    label: 'API Ozon',
    layer: 'source',
    owner: 'Интеграции',
    upstream: [],
    restartCmd: 'bun run collectors:check --source=ozon',
    errorLog: 'HTTP 429 Too Many Requests: rate-limit window exceeded',
    exitCode: 429,
  },
  {
    id: 'col_sales',
    label: 'Сборщик продаж',
    layer: 'collector',
    owner: 'Бэкенд',
    upstream: ['api_wb', 'api_ozon'],
    restartCmd: 'systemctl restart collector-sales.service',
    errorLog: 'ETIMEDOUT while fetching batch #14, retried 3 times',
    exitCode: 124,
  },
  {
    id: 'col_stock',
    label: 'Сборщик остатков',
    layer: 'collector',
    owner: 'Бэкенд',
    upstream: ['api_wb'],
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

const LAYERS: { id: PipelineNode['layer']; title: string }[] = [
  { id: 'source', title: '1. Источники' },
  { id: 'collector', title: '2. Сборщики' },
  { id: 'storage', title: '3. База данных' },
  { id: 'service', title: '4. Витрины' },
  { id: 'consumer', title: '5. Пользователи' },
];

export function Conveyor360Demo({ resetToken }: { resetToken: number }) {
  const [failedNodeId, setFailedNodeId] = useState<string | null>('api_wb');
  const [healing, setHealing] = useState(false);

  useEffect(() => {
    if (resetToken > 0) {
      setFailedNodeId('api_wb');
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
      {/* Preset incident scenarios */}
      <div className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Симулятор аварий:</span>
          {[
            { id: null, label: 'Всё работает' },
            { id: 'api_wb', label: 'Токен API WB истёк' },
            { id: 'pg_db', label: 'Перегрузка PostgreSQL' },
            { id: 'sheets_sync', label: 'Лимит Google Таблиц' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setFailedNodeId(preset.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                failedNodeId === preset.id
                  ? preset.id === null
                    ? 'bg-[var(--success)] text-white'
                    : 'bg-[var(--danger)] text-white'
                  : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--text-soft)]">
          Кликните по любому узлу ниже, чтобы проверить волну последствий
        </span>
      </div>

      {/* Pipeline architecture columns */}
      <div className="card-surface rounded-2xl p-5 overflow-x-auto">
        <div className="grid min-w-[740px] grid-cols-5 gap-4">
          {LAYERS.map((layer) => (
            <div key={layer.id} className="space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-soft)] pb-1 border-b border-[var(--border)]">
                {layer.title}
              </div>
              {PIPELINE_NODES.filter((n) => n.layer === layer.id).map((node) => {
                const st = states[node.id];
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setFailedNodeId(failedNodeId === node.id ? null : node.id)}
                    className={`w-full rounded-xl border p-3 text-left cursor-pointer transition-all ${
                      st === 'root'
                        ? 'border-[var(--danger)] bg-[var(--danger-soft)] ring-2 ring-[var(--danger)]/30'
                        : st === 'impacted'
                          ? 'border-[var(--warning)] bg-[var(--warning-soft)]'
                          : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--text)]">{node.label}</span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                          st === 'root'
                            ? 'bg-[var(--danger)]'
                            : st === 'impacted'
                              ? 'bg-[var(--warning)]'
                              : 'bg-[var(--success)]'
                        }`}
                      />
                    </div>
                    <div className="mt-1 text-[10px] font-medium text-[var(--text-muted)]">
                      {st === 'root'
                        ? 'КОРЕНЬ СБОЯ'
                        : st === 'impacted'
                          ? 'Задет по цепочке'
                          : `Норма · ${node.owner}`}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Diagnostic panel */}
      {rootNode ? (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2 card-surface rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertOctagon className="h-5 w-5 text-[var(--danger)]" />
                <div>
                  <h3 className="text-base font-bold">Корень проблемы: {rootNode.label}</h3>
                  <div className="text-xs text-[var(--text-muted)]">
                    Ответственный: {rootNode.owner} · Код выхода:{' '}
                    <span className="font-mono-code font-semibold">{rootNode.exitCode}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleHeal}
                disabled={healing}
                className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${healing ? 'animate-spin' : ''}`} />
                {healing ? 'Восстанавливаем...' : 'Выполнить восстановление'}
              </button>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 font-mono-code text-xs space-y-2">
              <div className="flex items-center gap-1.5 text-[var(--danger)] font-semibold">
                <Terminal className="h-3.5 w-3.5" />
                Последняя запись в логе
              </div>
              <div className="text-[var(--text)]">{rootNode.errorLog}</div>
              <div className="pt-2 border-t border-[var(--border)] text-[var(--text-muted)]">
                Команда проверки / перезапуска:{' '}
                <span className="text-[var(--accent-text)] font-semibold">{rootNode.restartCmd}</span>
              </div>
            </div>
          </div>

          <div className="card-surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Activity className="h-4 w-4 text-[var(--warning)]" />
              Волна последствий ({impactedNodes.length})
            </div>
            {impactedNodes.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Это конечный узел цепочки — остальные сервисы работают штатно.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {impactedNodes.map((n) => (
                  <li
                    key={n.id}
                    className="flex items-center justify-between rounded-lg bg-[var(--warning-soft)] px-3 py-2 text-xs font-medium text-[var(--warning)]"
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
        <div className="rounded-2xl border border-[var(--success)]/40 bg-[var(--success-soft)] p-5 flex items-center gap-3 text-[var(--success)]">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <div>
            <div className="text-sm font-bold">Все 9 узлов конвейера работают штатно</div>
            <div className="text-xs opacity-90">
              Кликните на любой узел на схеме выше, чтобы увидеть автоматическую трассировку последствий.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
