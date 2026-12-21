import { Bell, Check, CheckCheck, Clock, Plus, Repeat, Send, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PlannerTask {
  id: string;
  title: string;
  time: string;
  repeat: 'once' | 'daily' | 'weekdays';
  tgNotify: boolean;
  done: boolean;
}

interface TgMessage {
  id: string;
  taskId: string;
  text: string;
  time: string;
  acted?: string;
}

const INITIAL_TASKS: PlannerTask[] = [
  { id: 't1', title: 'Проверить утреннюю сводку продаж', time: '09:30', repeat: 'weekdays', tgNotify: true, done: true },
  { id: 't2', title: 'Созвон с клиентом по ТЗ на перенос таблицы', time: '14:00', repeat: 'once', tgNotify: true, done: false },
  { id: 't3', title: 'Проверить ночной бэкап PostgreSQL', time: '18:30', repeat: 'daily', tgNotify: true, done: false },
];

const REPEAT_LABELS: Record<PlannerTask['repeat'], string> = {
  once: 'Разово',
  daily: 'Ежедневно',
  weekdays: 'По будням',
};

export function TimePulseDemo({ resetToken }: { resetToken: number }) {
  const [tasks, setTasks] = useState<PlannerTask[]>(INITIAL_TASKS);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('16:00');
  const [repeat, setRepeat] = useState<PlannerTask['repeat']>('once');
  const [tgNotify, setTgNotify] = useState(true);
  const [tgLog, setTgLog] = useState<TgMessage[]>([
    {
      id: 'm1',
      taskId: 't2',
      text: 'Напоминание на 14:00: Созвон с клиентом по ТЗ на перенос таблицы',
      time: '13:45',
    },
  ]);

  useEffect(() => {
    if (resetToken > 0) {
      setTasks(INITIAL_TASKS);
      setTitle('');
      setTime('16:00');
      setRepeat('once');
      setTgNotify(true);
      setTgLog([
        {
          id: 'm1',
          taskId: 't2',
          text: 'Напоминание на 14:00: Созвон с клиентом по ТЗ на перенос таблицы',
          time: '13:45',
        },
      ]);
    }
  }, [resetToken]);

  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;
  const ringCircumference = 2 * Math.PI * 22;
  const ringOffset = ringCircumference * (1 - pct / 100);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const next: PlannerTask = {
      id: `t-${Date.now()}`,
      title: title.trim(),
      time,
      repeat,
      tgNotify,
      done: false,
    };
    setTasks((prev) => [next, ...prev]);
    if (tgNotify) {
      setTgLog((prev) => [
        {
          id: `m-${Date.now()}`,
          taskId: next.id,
          text: `Запланировано на ${next.time} (${REPEAT_LABELS[next.repeat]}): ${next.title}`,
          time: 'Только что',
        },
        ...prev,
      ]);
    }
    setTitle('');
  };

  const toggleDone = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const sendTestReminder = (task: PlannerTask) => {
    setTgLog((prev) => [
      {
        id: `m-${Date.now()}`,
        taskId: task.id,
        text: `Напоминание (${task.time}): ${task.title}`,
        time: 'Сейчас',
      },
      ...prev,
    ]);
  };

  const handleBotAction = (msgId: string, taskId: string, action: 'done' | 'snooze') => {
    if (action === 'done') {
      setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, done: true } : t)));
    } else {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== taskId) return t;
          const [h, m] = t.time.split(':').map(Number);
          const total = h * 60 + m + 15;
          const nh = Math.floor(total / 60) % 24;
          const nm = total % 60;
          return { ...t, time: `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}` };
        }),
      );
    }
    setTgLog((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? { ...m, acted: action === 'done' ? 'Отмечено выполненным' : 'Отложено на +15 мин' }
          : m,
      ),
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5 items-start">
      {/* Left: Calm Teal PWA Window */}
      <div className="lg:col-span-3 card-surface rounded-3xl overflow-hidden shadow-lg">
        {/* PWA Brand Header with Circular Progress Ring */}
        <div className="bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 p-6 text-white flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-teal-100">
              ТаймПульс · Личный PWA-планнер
            </div>
            <h2 className="mt-1 text-2xl font-extrabold">План на сегодня</h2>
            <p className="mt-0.5 text-xs text-teal-100/85">
              Выполнено {doneCount} из {tasks.length} задач · синхронизация с Telegram включена
            </p>
          </div>
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
            <svg viewBox="0 0 56 56" className="h-16 w-16 -rotate-90">
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="5"
              />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="transition-all duration-500"
              />
            </svg>
            <span className="absolute text-xs font-extrabold tabular-nums">{pct}%</span>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <form onSubmit={addTask} className="rounded-2xl border border-[var(--border)] bg-[var(--surface-subtle)]/60 p-4 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Добавить дело (например: Согласовать дизайн отчёта)..."
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2.5 text-sm font-bold text-white cursor-pointer shrink-0 transition-colors"
              >
                <Plus className="h-4 w-4" />
                Добавить
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono-code text-xs"
                />
              </label>
              <label className="inline-flex items-center gap-1.5">
                <Repeat className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <select
                  value={repeat}
                  onChange={(e) => setRepeat(e.target.value as PlannerTask['repeat'])}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-xs"
                >
                  <option value="once">Разово</option>
                  <option value="daily">Ежедневно</option>
                  <option value="weekdays">По будням</option>
                </select>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={tgNotify}
                  onChange={(e) => setTgNotify(e.target.checked)}
                  className="h-3.5 w-3.5 accent-teal-600"
                />
                <span>Прислать в Telegram</span>
              </label>
            </div>
          </form>

          <div className="space-y-2.5">
            {tasks.map((t) => (
              <div
                key={t.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-all ${
                  t.done
                    ? 'border-[var(--border)] bg-[var(--surface-subtle)]/40 opacity-65'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:border-teal-600/40'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleDone(t.id)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border cursor-pointer transition-colors ${
                      t.done
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-[var(--border-strong)] bg-[var(--surface)]'
                    }`}
                  >
                    {t.done && <Check className="h-3 w-3" />}
                  </button>
                  <div className="min-w-0">
                    <div className={`text-sm font-semibold ${t.done ? 'line-through' : ''}`}>
                      {t.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-soft)]">
                      <span className="font-mono-code rounded bg-teal-500/15 px-1.5 py-0.5 font-bold text-teal-700 dark:text-teal-300">
                        {t.time}
                      </span>
                      <span>{REPEAT_LABELS[t.repeat]}</span>
                      {t.tgNotify && <span className="text-sky-600 dark:text-sky-400">· Telegram</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!t.done && (
                    <button
                      type="button"
                      onClick={() => sendTestReminder(t)}
                      title="Отправить тестовое напоминание в Telegram"
                      className="btn-secondary p-2 rounded-xl cursor-pointer"
                    >
                      <Bell className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteTask(t.id)}
                    title="Удалить"
                    className="btn-secondary p-2 rounded-xl cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Authentic Telegram Messenger Window */}
      <div className="lg:col-span-2 rounded-3xl overflow-hidden border border-sky-500/25 shadow-xl">
        {/* Authentic Telegram Header */}
        <div className="bg-[#2481cc] px-5 py-3.5 text-white flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
            <Send className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-bold">ТаймПульс Бот</div>
            <div className="text-[11px] text-sky-100">
              бот · кнопки меняют задачу в планнере слева
            </div>
          </div>
        </div>

        {/* Patterned Telegram Chat Area */}
        <div
          className="p-4 space-y-3.5 min-h-[420px] bg-[#dbe9f4] dark:bg-[#0f1b28]"
          style={{
            backgroundImage:
              'radial-gradient(rgba(36, 129, 204, 0.14) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        >
          {tgLog.map((msg) => (
            <div key={msg.id} className="max-w-[95%] space-y-1.5">
              <div className="rounded-2xl rounded-tl-xs bg-white dark:bg-[#182533] p-3.5 shadow-sm text-slate-800 dark:text-slate-100">
                <div className="text-xs leading-relaxed font-medium">{msg.text}</div>
                <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                  <span>{msg.time}</span>
                  <CheckCheck className="h-3.5 w-3.5 text-[#2481cc]" />
                </div>
              </div>

              {msg.acted ? (
                <div className="rounded-xl bg-emerald-600/90 px-3 py-1.5 text-center text-[11px] font-bold text-white shadow-xs">
                  ✓ {msg.acted}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleBotAction(msg.id, msg.taskId, 'done')}
                    className="rounded-xl bg-[#2481cc]/90 hover:bg-[#1c6eb0] py-2 text-xs font-bold text-white cursor-pointer transition-colors shadow-xs"
                  >
                    ✓ Готово
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBotAction(msg.id, msg.taskId, 'snooze')}
                    className="rounded-xl bg-[#2481cc]/90 hover:bg-[#1c6eb0] py-2 text-xs font-bold text-white cursor-pointer transition-colors shadow-xs"
                  >
                    +15 мин
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
