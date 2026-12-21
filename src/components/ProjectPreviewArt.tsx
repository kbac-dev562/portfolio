import type { DemoSlug } from '../config/site';

/**
 * Bespoke branded mini-UI preview for each of the 8 showcase cards,
 * mirroring the individual visual identity of each interactive demo.
 */
export function ProjectPreviewArt({ slug }: { slug: DemoSlug }) {
  switch (slug) {
    case 'smetapro':
      return (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-slate-950 via-slate-900 to-stone-900 p-4 text-[11px] text-white">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-300">СметаПро · Квартира 54 м²</span>
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              Сметчик
            </span>
          </div>
          <div className="space-y-1.5">
            {[
              ['Штукатурка стен', '62 м²', '43 400 ₽'],
              ['Стяжка пола', '54 м²', '36 720 ₽'],
            ].map(([name, qty, sum]) => (
              <div
                key={name}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5"
              >
                <span className="truncate text-slate-200">{name}</span>
                <div className="flex items-center gap-2 shrink-0 tabular-nums">
                  <span className="text-slate-400">{qty}</span>
                  <span className="font-bold text-white">{sum}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-1.5">
            <span className="font-medium text-amber-200">Итого с материалами</span>
            <span className="font-extrabold text-amber-300 tabular-nums">348 000 ₽</span>
          </div>
        </div>
      );

    case 'verbena':
      return (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#1f3a30] via-[#27473b] to-[#345447] p-4 text-[11px] text-[#faf7f2]">
          <div className="flex items-center justify-between">
            <span className="font-serif-display text-lg font-semibold tracking-tight text-white">
              Студия Вербена
            </span>
            <span className="rounded-full bg-[#f4e9d8] px-2 py-0.5 text-[10px] font-bold text-[#1f3a30]">
              ★ 4.9 · CRM
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'].map((slot, idx) => (
              <div
                key={slot}
                className={`rounded-lg border px-2 py-1.5 text-center font-semibold tabular-nums ${
                  idx === 2
                    ? 'border-[#f4e9d8] bg-[#f4e9d8] text-[#1f3a30]'
                    : idx === 1
                      ? 'border-white/10 bg-black/20 text-emerald-200/40 line-through'
                      : 'border-white/15 bg-white/10 text-white'
                }`}
              >
                {slot}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-lg bg-black/25 px-2.5 py-1.5 text-[10px]">
            <span className="text-emerald-100/85">Анна Соколова · Стрижка 60 мин</span>
            <span className="font-bold text-amber-200 tabular-nums">2 600 ₽</span>
          </div>
        </div>
      );

    case 'marketpulse':
      return (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#2e1065] via-[#4c1d95] to-[#3b0764] p-4 text-[11px] text-white">
          <div className="flex items-center justify-between">
            <span className="font-bold">Аврора Хоум · МаркетАльфа</span>
            <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
              Прогноз 85% плана
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/10 bg-white/10 p-2.5">
              <div className="text-[10px] text-violet-200">Выручка факт</div>
              <div className="mt-0.5 text-sm font-extrabold tabular-nums">4.28 млн ₽</div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-violet-300" />
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/10 p-2.5">
              <div className="text-[10px] text-violet-200">Валовая маржа</div>
              <div className="mt-0.5 text-sm font-extrabold text-emerald-300 tabular-nums">23.3 %</div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div className="h-full w-3/4 rounded-full bg-emerald-400" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <span className="rounded bg-rose-500/25 px-2 py-0.5 font-semibold text-rose-200">
              Кончается: 3 SKU
            </span>
            <span className="rounded bg-amber-500/25 px-2 py-0.5 font-semibold text-amber-200">
              Низкий выкуп: 1 SKU
            </span>
          </div>
        </div>
      );

    case 'conveyor360':
      return (
        <div
          className="flex h-full flex-col justify-between bg-[#0b1120] p-4 text-[11px] text-slate-100"
          style={{
            backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.16) 1px, transparent 1px)',
            backgroundSize: '14px 14px',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-white">Конвейер 360 · NOC</span>
            <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
              Симулятор аварий
            </span>
          </div>
          <div className="flex items-center justify-between gap-1.5 py-2">
            {[
              { name: 'API Альфа', status: 'root' },
              { name: 'Сборщик', status: 'impact' },
              { name: 'PG 18', status: 'impact' },
              { name: 'Дашборд', status: 'impact' },
            ].map((node, i) => (
              <div key={node.name} className="flex items-center gap-1 flex-1">
                <div
                  className={`w-full rounded-lg border px-1.5 py-2 text-center text-[10px] font-bold ${
                    node.status === 'root'
                      ? 'border-rose-500 bg-rose-950 text-rose-300'
                      : 'border-amber-500/70 bg-amber-950/70 text-amber-300'
                  }`}
                >
                  {node.name}
                </div>
                {i < 3 && <span className="text-amber-400">→</span>}
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 font-mono-code text-[10px] text-sky-300 truncate">
            $ exit 401 · волна последствий: 5 узлов
          </div>
        </div>
      );

    case 'apphub':
      return (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-sky-950 via-blue-900 to-indigo-950 p-4 text-[11px] text-white">
          <div className="flex items-center justify-between">
            <span className="font-bold">АппХаб · Релизы</span>
            <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-bold text-sky-200">
              APK / EXE / Web
            </span>
          </div>
          <div className="space-y-1.5">
            {[
              { mono: 'СП', grad: 'from-amber-400 to-orange-600', app: 'СметаПро Mobile', ver: 'v2.4.1' },
              { mono: 'ТП', grad: 'from-teal-400 to-emerald-600', app: 'ТаймПульс Desktop', ver: 'v1.8.0' },
            ].map((item) => (
              <div
                key={item.app}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/10 px-2.5 py-1.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br ${item.grad} text-[9px] font-extrabold text-white`}
                  >
                    {item.mono}
                  </span>
                  <span className="font-semibold">{item.app}</span>
                </div>
                <span className="font-mono-code text-[10px] text-sky-200">{item.ver}</span>
              </div>
            ))}
          </div>
          <div className="font-mono-code text-[10px] text-sky-200/80 truncate">
            SHA-256 verified · Live Update API
          </div>
        </div>
      );

    case 'timepulse':
      return (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-600 p-4 text-[11px] text-white">
          <div className="flex items-center justify-between">
            <span className="font-bold">ТаймПульс · План дня</span>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
              Telegram Бот
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between rounded-lg bg-white/15 px-2.5 py-1.5">
              <span>Созвон с клиентом по ТЗ</span>
              <span className="font-mono-code text-[10px] font-bold">14:00</span>
            </div>
            <div className="rounded-xl bg-white p-2 text-slate-800 shadow-sm">
              <div className="text-[10px] font-bold text-[#2481cc]">ТаймПульс Бот · 13:45</div>
              <div className="mt-1 flex gap-1.5 text-[10px]">
                <span className="rounded-md bg-[#2481cc] px-2 py-0.5 font-semibold text-white">
                  ✓ Готово
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                  +15 мин
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'shifrchat':
      return (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#090d16] p-4 text-[11px] text-white">
          <div className="flex items-center justify-between">
            <span className="font-mono-code font-bold text-indigo-200">ID: V4NP 8K2R</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              E2E · Double Ratchet
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="ml-auto max-w-[82%] rounded-xl rounded-br-xs bg-indigo-600 px-2.5 py-1.5 text-white">
              Встречаемся в 19:00 у парка
            </div>
            <div className="rounded-lg border border-indigo-500/30 bg-slate-950/90 px-2.5 py-1.5 font-mono-code text-[10px] text-emerald-300 truncate">
              Сервер видит: DRv1::k4::a82f9c...
            </div>
          </div>
          <div className="text-[10px] text-emerald-300 font-semibold">
            60-значный код безопасности · без номера телефона
          </div>
        </div>
      );

    case 'klyuchseif':
      return (
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-[#0b0f19] via-[#132042] to-[#0d1426] p-4 text-[11px] text-white">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#93b4ff]">КлючСейф · Zero-Knowledge</span>
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              XChaCha20 · РФ Облако
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
              <span className="font-semibold text-slate-100">Панель VPS-сервера</span>
              <span className="font-mono-code text-[10px] text-emerald-300">125 бит · ••••••••</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[#4f7cff]/30 bg-[#4f7cff]/15 px-2.5 py-1.5 text-[10px]">
              <span className="text-[#c7d9ff]">Яндекс Диск / S3 / QR · Расширение</span>
              <span className="font-mono-code font-bold text-emerald-300">HMAC OK</span>
            </div>
          </div>
          <div className="font-mono-code text-[10px] text-slate-300 truncate">
            Argon2id (19 MiB) · Windows + Android + Chrome MV3
          </div>
        </div>
      );
  }
}
