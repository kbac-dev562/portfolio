import type { DemoSlug } from '../config/site';

/**
 * Compact schematic UI preview rendered inside each project card on the showcase page.
 * Purely structural HTML/CSS — crisp on any DPI and adapts smoothly to light/dark themes.
 */
export function ProjectPreviewArt({ slug }: { slug: DemoSlug }) {
  switch (slug) {
    case 'smetapro':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">Смета · Квартира 54 м²</span>
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
              Сметчик
            </span>
          </div>
          <div className="space-y-1.5">
            {[
              ['Штукатурка стен', '62 м²', '43 400 ₽'],
              ['Стяжка пола', '54 м²', '37 800 ₽'],
              ['Разводка электрики', '24 точ.', '28 800 ₽'],
            ].map(([name, qty, sum]) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"
              >
                <span className="truncate text-[var(--text)]">{name}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[var(--text-soft)] tabular-nums">{qty}</span>
                  <span className="font-semibold text-[var(--text)] tabular-nums">{sum}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-md bg-[var(--accent-soft)] px-2.5 py-1.5">
            <span className="font-medium text-[var(--accent-text)]">Итого с материалами</span>
            <span className="font-bold text-[var(--accent-text)] tabular-nums">148 500 ₽</span>
          </div>
        </div>
      );

    case 'verbena':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">Студия Вербена · Онлайн-запись</span>
            <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--success)]">
              CRM + Сайт
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'].map((slot, idx) => (
              <div
                key={slot}
                className={`rounded-md border px-2 py-1.5 text-center font-medium tabular-nums ${
                  idx === 2
                    ? 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]'
                    : idx === 1
                      ? 'border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-soft)] line-through'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                }`}
              >
                {slot}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5">
            <span className="text-[var(--text-muted)]">Мастер Анна · 90 мин</span>
            <span className="font-semibold text-[var(--text)] tabular-nums">3 400 ₽</span>
          </div>
        </div>
      );

    case 'marketpulse':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">Аврора Хоум · WB</span>
            <span className="rounded-full bg-[var(--warning-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--warning)]">
              Прогноз 84% плана
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-2">
              <div className="text-[10px] text-[var(--text-soft)]">Выручка факт</div>
              <div className="mt-0.5 text-sm font-bold text-[var(--text)] tabular-nums">4.28 млн ₽</div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-[var(--accent)]" />
              </div>
            </div>
            <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-2">
              <div className="text-[10px] text-[var(--text-soft)]">Валовая маржа</div>
              <div className="mt-0.5 text-sm font-bold text-[var(--success)] tabular-nums">23.4 %</div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                <div className="h-full w-3/4 rounded-full bg-[var(--success)]" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <span className="rounded bg-[var(--danger-soft)] px-1.5 py-0.5 font-medium text-[var(--danger)]">
              Кончается: 12 SKU
            </span>
            <span className="rounded bg-[var(--warning-soft)] px-1.5 py-0.5 font-medium text-[var(--warning)]">
              Нет заказов: 7 SKU
            </span>
          </div>
        </div>
      );

    case 'conveyor360':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">Карта конвейера</span>
            <span className="rounded-full bg-[var(--danger-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--danger)]">
              Симулятор сбоев
            </span>
          </div>
          <div className="flex items-center justify-between gap-1.5 py-2">
            {[
              { name: 'API', status: 'root' },
              { name: 'Сборщик', status: 'impact' },
              { name: 'Postgres', status: 'ok' },
              { name: 'Отчёт', status: 'impact' },
            ].map((node, i) => (
              <div key={node.name} className="flex items-center gap-1 flex-1">
                <div
                  className={`w-full rounded-md border px-1.5 py-2 text-center text-[10px] font-semibold ${
                    node.status === 'root'
                      ? 'border-[var(--danger)] bg-[var(--danger-soft)] text-[var(--danger)]'
                      : node.status === 'impact'
                        ? 'border-[var(--warning)] bg-[var(--warning-soft)] text-[var(--warning)]'
                        : 'border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]'
                  }`}
                >
                  {node.name}
                </div>
                {i < 3 && <span className="text-[var(--text-soft)]">→</span>}
              </div>
            ))}
          </div>
          <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono-code text-[10px] text-[var(--text-muted)] truncate">
            exit 401 · волна: 2 узла задеты
          </div>
        </div>
      );

    case 'apphub':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">АппХаб · Релизы</span>
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
              APK / EXE / Web
            </span>
          </div>
          <div className="space-y-1.5">
            {[
              ['СметаПро Mobile', 'v2.4.1', 'APK'],
              ['ТаймПульс Desktop', 'v1.8.0', 'EXE'],
            ].map(([app, ver, plat]) => (
              <div
                key={app}
                className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5"
              >
                <span className="font-medium text-[var(--text)]">{app}</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono-code text-[10px] text-[var(--text-soft)]">{ver}</span>
                  <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                    {plat}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <div className="font-mono-code text-[10px] text-[var(--text-soft)] truncate">
            SHA-256: 9f4e2a7c...d81b · Auto-Update API
          </div>
        </div>
      );

    case 'timepulse':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">Сегодня · 3 дела</span>
            <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--success)]">
              Telegram Sync
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5">
              <span className="text-[var(--text)]">Отправить КП клиенту</span>
              <span className="font-mono-code text-[10px] text-[var(--accent-text)]">14:00</span>
            </div>
            <div className="rounded-md border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-2.5 py-1.5">
              <div className="text-[10px] font-semibold text-[var(--accent-text)]">
                Telegram-бот · Напоминание
              </div>
              <div className="mt-1 flex gap-1.5 text-[10px]">
                <span className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[var(--text)]">
                  Готово
                </span>
                <span className="rounded bg-[var(--surface)] px-1.5 py-0.5 text-[var(--text)]">
                  +15 мин
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'shifrchat':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">ID: V4NP 8K2R</span>
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
              E2E · Double Ratchet
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="ml-auto max-w-[82%] rounded-lg bg-[var(--accent)] px-2.5 py-1.5 text-white">
              Встречаемся в 19:00 у парка
            </div>
            <div className="rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-2.5 py-1 font-mono-code text-[10px] text-[var(--text-soft)] truncate">
              Сервер видит: DRv1::k4::a82f9c...
            </div>
          </div>
          <div className="text-[10px] text-[var(--success)] font-medium">
            Код безопасности проверен · без номера телефона
          </div>
        </div>
      );

    case 'pultagent':
      return (
        <div className="flex h-full flex-col justify-between gap-2 p-3.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[var(--text)]">ПультАгент · ПК</span>
            <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--success)]">
              0 открытых портов
            </span>
          </div>
          <div className="flex items-center justify-between gap-1 text-[10px]">
            {['Телефон', 'VPN', 'SSH', 'ПК'].map((step, i) => (
              <div key={step} className="flex items-center gap-1 flex-1">
                <div className="w-full rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1 text-center font-medium text-[var(--text)]">
                  {step}
                </div>
                {i < 3 && <span className="text-[var(--success)]">→</span>}
              </div>
            ))}
          </div>
          <div className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono-code text-[10px] text-[var(--text-muted)] truncate">
            &gt; проверь статус тестов в Склад-Веб
          </div>
        </div>
      );
  }
}
