import {
  CheckCircle2,
  FolderCode,
  Laptop,
  Lock,
  Send,
  Shield,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface RemoteLog {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const DEMO_PROJECTS = [
  { id: 'warehouse', name: 'Склад-Веб', files: 42 },
  { id: 'shop', name: 'Интернет-магазин', files: 68 },
  { id: 'parser', name: 'Парсер-Прайсов', files: 19 },
];

const QUICK_PROMPTS = [
  'Проверь структуру базы и найди, где рассчитывается остаток',
  'Покажи, какие файлы менялись последними',
  'Найди, где настроен экспорт в Excel',
];

export function PultAgentDemo({ resetToken }: { resetToken: number }) {
  const [paired, setPaired] = useState(true);
  const [pairCodeInput, setPairCodeInput] = useState('482915');
  const [project, setProject] = useState(DEMO_PROJECTS[0].id);
  const [readOnly, setReadOnly] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [logs, setLogs] = useState<RemoteLog[]>([
    {
      id: 'l1',
      role: 'user',
      text: 'Проверь структуру базы и найди, где рассчитывается остаток',
    },
    {
      id: 'l2',
      role: 'assistant',
      text: '[Режим только чтения · Склад-Веб]\nНайдено в src/services/stock.ts:44 — остаток считается транзакционно из таблицы stock_movements, отрицательные списания заблокированы тестом stock.test.ts (пройдено 14/14).',
    },
  ]);

  useEffect(() => {
    if (resetToken > 0) {
      setPaired(true);
      setPairCodeInput('482915');
      setProject(DEMO_PROJECTS[0].id);
      setReadOnly(true);
      setInput('');
      setSending(false);
      setLogs([
        {
          id: 'l1',
          role: 'user',
          text: 'Проверь структуру базы и найди, где рассчитывается остаток',
        },
        {
          id: 'l2',
          role: 'assistant',
          text: '[Режим только чтения · Склад-Веб]\nНайдено в src/services/stock.ts:44 — остаток считается транзакционно из таблицы stock_movements, отрицательные списания заблокированы тестом stock.test.ts (пройдено 14/14).',
        },
      ]);
    }
  }, [resetToken]);

  const activeProject = DEMO_PROJECTS.find((p) => p.id === project)!;

  const handleSend = (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || !paired) return;
    setSending(true);
    setLogs((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: clean }]);
    setInput('');
    window.setTimeout(() => {
      const modeTag = readOnly ? 'Режим только чтения (Read/Glob/Grep)' : 'С подтверждением правок';
      setLogs((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: `[${modeTag} · ${activeProject.name}]\nПроиндексировано ${activeProject.files} файлов по запросу «${clean}». Ошибок сборки не обнаружено, секреты .env исключены из области видимости.`,
        },
      ]);
      setSending(false);
    }, 450);
  };

  return (
    <div className="space-y-5">
      {/* Tunnel visualizer */}
      <div className="card-surface rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--success)]" />
            Схема защищённого подключения (0 открытых публичных портов)
          </div>
          <button
            type="button"
            onClick={() => setPaired((v) => !v)}
            className="btn-secondary px-3 py-1 text-xs cursor-pointer"
          >
            {paired ? 'Отозвать токен телефона' : 'Привязать телефон'}
          </button>
        </div>

        <div className="grid gap-2 sm:grid-cols-4 text-xs">
          {[
            { icon: Smartphone, title: 'Android-клиент', desc: 'Токен в Keystore + TLS pinning' },
            { icon: Lock, title: 'Закрытый VPN', desc: 'Relay виден только внутри VPN' },
            { icon: Terminal, title: 'Обратный SSH', desc: 'Туннель держит сам домашний ПК' },
            { icon: Laptop, title: 'Домашний ПК', desc: '127.0.0.1 · ограничение папкой проекта' },
          ].map((node) => {
            const Icon = node.icon;
            return (
              <div
                key={node.title}
                className={`rounded-xl border p-3 transition-colors ${
                  sending
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : paired
                      ? 'border-[var(--success)]/40 bg-[var(--bg)]'
                      : 'border-[var(--border)] bg-[var(--surface-subtle)] opacity-60'
                }`}
              >
                <div className="flex items-center gap-1.5 font-bold">
                  <Icon className="h-4 w-4 text-[var(--accent-text)]" />
                  {node.title}
                </div>
                <div className="mt-1 text-[11px] text-[var(--text-muted)]">{node.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main area */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Controls */}
        <div className="card-surface rounded-2xl p-5 space-y-4">
          <div>
            <div className="text-xs font-semibold uppercase text-[var(--text-soft)] mb-2">
              Выбранный проект на ПК
            </div>
            <div className="space-y-1.5">
              {DEMO_PROJECTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProject(p.id)}
                  className={`w-full flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                    project === p.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                      : 'border-[var(--border)] bg-[var(--bg)]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <FolderCode className="h-4 w-4" />
                    {p.name}
                  </span>
                  <span className="text-[var(--text-soft)]">{p.files} файлов</span>
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={readOnly}
              onChange={(e) => setReadOnly(e.target.checked)}
              className="mt-0.5 accent-[var(--accent)]"
            />
            <div className="text-xs">
              <div className="font-bold">Безопасный режим «Только чтение»</div>
              <div className="text-[var(--text-muted)] mt-0.5">
                Ассистент может читать и искать код внутри выбранной папки, но не запускает команды и не правит файлы.
              </div>
            </div>
          </label>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--text-muted)]">Быстрые команды:</div>
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={!paired}
                onClick={() => handleSend(qp)}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-left text-xs text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer disabled:opacity-45"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        {/* Phone screen */}
        <div className="lg:col-span-2 card-surface rounded-2xl p-5 flex flex-col min-h-[420px]">
          {!paired ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4">
              <Lock className="h-10 w-10 text-[var(--warning)]" />
              <div className="text-base font-bold">Устройство не привязано</div>
              <p className="text-xs text-[var(--text-muted)]">
                Введите одноразовый 6-значный код с домашнего ПК (действует 10 минут, блокировка после 5 ошибок):
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={pairCodeInput}
                  onChange={(e) => setPairCodeInput(e.target.value)}
                  className="w-32 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-center font-mono-code text-base tracking-widest"
                />
                <button
                  type="button"
                  onClick={() => setPaired(true)}
                  className="btn-primary px-4 py-2 text-xs cursor-pointer"
                >
                  Привязать
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div className="text-sm font-bold">
                  Экран смартфона · {activeProject.name}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--success)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Туннель активен
                </span>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {logs.map((l) => (
                  <div
                    key={l.id}
                    className={`rounded-xl p-3 text-xs leading-relaxed whitespace-pre-line ${
                      l.role === 'user'
                        ? 'ml-auto max-w-[80%] bg-[var(--accent)] text-white'
                        : 'max-w-[90%] border border-[var(--border)] bg-[var(--bg)] font-mono-code text-[11px]'
                    }`}
                  >
                    {l.text}
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(input);
                }}
                className="flex gap-2 border-t border-[var(--border)] pt-3"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Задайте вопрос по проекту с телефона..."
                  className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2 text-xs focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer disabled:opacity-45"
                >
                  <Send className="h-3.5 w-3.5" />
                  Отправить
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
