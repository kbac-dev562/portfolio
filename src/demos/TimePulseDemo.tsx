import { Bell, Check, Clock, Plus, Repeat, Send, Trash2 } from 'lucide-react';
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
    <div className="grid gap-5 lg:grid-cols-5">
      {/* Left: PWA Planner */}
      <div className="lg:col-span-3 space-y-4">
        <form onSubmit={addTask} className="card-surface rounded-2xl p-5 space-y-3">
          <div className="text-sm font-bold">Новая задача в ТаймПульс (PWA)</div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Согласовать дизайн отчёта..."
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-sm focus:border-[var(--accent)] focus:outline-none"
            />
            <button
              type="submit"
              className="btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm cursor-pointer shrink-0"
            >
              <Plus className="h-4 w-4" />
              Добавить
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[var(--text-soft)]" />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 font-mono-code text-xs"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <Repeat className="h-3.5 w-3.5 text-[var(--text-soft)]" />
              <select
                value={repeat}
                onChange={(e) => setRepeat(e.target.value as PlannerTask['repeat'])}
                className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs"
              >
                <option value="once">Разово</option>
                <option value="daily">Ежедневно</option>
                <option value="weekdays">По будням</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={tgNotify}
                onChange={(e) => setTgNotify(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--accent)]"
              />
              <span>Напомнить в Telegram</span>
            </label>
          </div>
        </form>

        <div className="card-surface rounded-2xl p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">
              Задачи на сегодня ({tasks.filter((t) => !t.done).length} активных)
            </h3>
          </div>
          {tasks.map((t) => (
            <div
              key={t.id}
              className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${
                t.done
                  ? 'border-[var(--border)] bg-[var(--surface-subtle)]/40 opacity-70'
                  : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => toggleDone(t.id)}
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border cursor-pointer ${
                    t.done
                      ? 'border-[var(--success)] bg-[var(--success)] text-white'
                      : 'border-[var(--border-strong)] bg-[var(--surface)]'
                  }`}
                >
                  {t.done && <Check className="h-3.5 w-3.5" />}
                </button>
                <div className="min-w-0">
                  <div className={`text-sm font-semibold ${t.done ? 'line-through' : ''}`}>
                    {t.title}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-soft)]">
                    <span className="font-mono-code font-semibold text-[var(--accent-text)]">
                      {t.time}
                    </span>
                    <span>· {REPEAT_LABELS[t.repeat]}</span>
                    {t.tgNotify && <span className="text-[var(--success)]">· Telegram</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {!t.done && (
                  <button
                    type="button"
                    onClick={() => sendTestReminder(t)}
                    title="Отправить тестовое напоминание в Telegram"
                    className="btn-secondary p-1.5 rounded-lg cursor-pointer"
                  >
                    <Bell className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteTask(t.id)}
                  title="Удалить"
                  className="btn-secondary p-1.5 rounded-lg cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Interactive Telegram bot mirror */}
      <div className="lg:col-span-2 card-surface rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-white">
            <Send className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-bold">ТаймПульс Бот (Telegram)</div>
            <div className="text-[11px] text-[var(--success)]">
              нажмите кнопки в сообщении — задача обновится слева
            </div>
          </div>
        </div>

        <div className="space-y-3 flex-1">
          {tgLog.map((msg) => (
            <div
              key={msg.id}
              className="rounded-2xl rounded-tl-sm border border-[var(--border)] bg-[var(--bg)] p-3.5 space-y-2.5"
            >
              <div className="text-xs leading-relaxed text-[var(--text)]">{msg.text}</div>
              <div className="flex items-center justify-between text-[10px] text-[var(--text-soft)]">
                <span>Доставлено гарантированно</span>
                <span>{msg.time}</span>
              </div>
              {msg.acted ? (
                <div className="rounded-lg bg-[var(--success-soft)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--success)]">
                  ✓ {msg.acted}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleBotAction(msg.id, msg.taskId, 'done')}
                    className="btn-secondary py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    Готово
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBotAction(msg.id, msg.taskId, 'snooze')}
                    className="btn-secondary py-1.5 text-xs font-semibold cursor-pointer"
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
