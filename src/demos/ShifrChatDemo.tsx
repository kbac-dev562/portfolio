import { EyeOff, Key, Lock, Send, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatSafetyCode60, simulateCipherPayload } from '../lib/demoLogic';

interface ChatMessage {
  id: string;
  from: 'alice' | 'boris';
  plaintext: string;
  ciphertext: string;
  ratchetStep: number;
  time: string;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'c1',
    from: 'alice',
    plaintext: 'Привет! Договорённость в силе на 19:00?',
    ciphertext: simulateCipherPayload('Привет! Договорённость в силе на 19:00?', 1),
    ratchetStep: 1,
    time: '18:10',
  },
  {
    id: 'c2',
    from: 'boris',
    plaintext: 'Да, буду вовремя. Код безопасности уже сверил.',
    ciphertext: simulateCipherPayload('Да, буду вовремя. Код безопасности уже сверил.', 2),
    ratchetStep: 2,
    time: '18:11',
  },
];

export function ShifrChatDemo({ resetToken }: { resetToken: number }) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [aliceInput, setAliceInput] = useState('');
  const [borisInput, setBorisInput] = useState('');
  const [verified, setVerified] = useState(true);
  const [showSafety, setShowSafety] = useState(false);

  useEffect(() => {
    if (resetToken > 0) {
      setMessages(INITIAL_MESSAGES);
      setAliceInput('');
      setBorisInput('');
      setVerified(true);
      setShowSafety(false);
    }
  }, [resetToken]);

  const sendMessage = (from: 'alice' | 'boris', text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const step = messages.length + 1;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setMessages((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        from,
        plaintext: clean,
        ciphertext: simulateCipherPayload(clean, step),
        ratchetStep: step,
        time: hhmm,
      },
    ]);
    if (from === 'alice') setAliceInput('');
    else setBorisInput('');
  };

  const safetyCode = formatSafetyCode60('V4NP-8K2R::Q9LM-3T7X');

  return (
    <div className="space-y-5">
      {/* Info bar */}
      <div className="card-surface rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-[var(--accent-text)]" />
          <div>
            <div className="text-sm font-bold">
              Протокол сквозного шифрования (X3DH + Double Ratchet)
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Напишите сообщение с любого телефона — по центру видно, что сервер получает только шифротекст с новым ключом на каждое сообщение.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowSafety((v) => !v)}
          className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
        >
          <ShieldCheck className="h-4 w-4 text-[var(--success)]" />
          Код безопасности (60 цифр)
        </button>
      </div>

      {showSafety && (
        <div className="card-surface rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold">Сверка ключей: V4NP 8K2R ↔ Q9LM 3T7X</div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={verified}
                onChange={(e) => setVerified(e.target.checked)}
                className="accent-[var(--success)]"
              />
              Отметка «Контакт проверен»
            </label>
          </div>
          <div className="rounded-xl bg-[var(--surface-subtle)] p-3.5 font-mono-code text-xs sm:text-sm tracking-wider text-center">
            {safetyCode}
          </div>
        </div>
      )}

      {/* 3 columns: Alice Phone | Server | Boris Phone */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Alice */}
        <div className="card-surface rounded-2xl p-4 flex flex-col h-[460px]">
          <div className="border-b border-[var(--border)] pb-2.5 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold">Телефон 1 · Алиса</div>
              <div className="font-mono-code text-[11px] text-[var(--text-soft)]">ID: V4NP 8K2R</div>
            </div>
            {verified && (
              <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--success)]">
                Проверен
              </span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                  m.from === 'alice'
                    ? 'ml-auto bg-[var(--accent)] text-white'
                    : 'bg-[var(--surface-subtle)] text-[var(--text)]'
                }`}
              >
                <div>{m.plaintext}</div>
                <div className="mt-1 text-[10px] opacity-75 text-right">{m.time}</div>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage('alice', aliceInput);
            }}
            className="flex gap-1.5 pt-2 border-t border-[var(--border)]"
          >
            <input
              type="text"
              value={aliceInput}
              onChange={(e) => setAliceInput(e.target.value)}
              placeholder="Написать от Алисы..."
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs focus:border-[var(--accent)] focus:outline-none"
            />
            <button type="submit" className="btn-primary p-2 cursor-pointer" aria-label="Отправить">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Middle: Server Relay */}
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-4 flex flex-col h-[460px]">
          <div className="border-b border-[var(--border)] pb-2.5 flex items-center gap-2">
            <EyeOff className="h-4 w-4 text-[var(--warning)]" />
            <div>
              <div className="text-sm font-bold">Сервер-ретранслятор</div>
              <div className="text-[11px] text-[var(--text-soft)]">
                Не знает имён и не видит текста · удаляет после доставки
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2.5 font-mono-code text-[10px]">
            {messages.map((m) => (
              <div key={m.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 space-y-1">
                <div className="flex items-center justify-between text-[var(--text-soft)]">
                  <span>{m.from === 'alice' ? 'V4NP → Q9LM' : 'Q9LM → V4NP'}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--accent-text)] font-bold">
                    <Key className="h-3 w-3" /> key #{m.ratchetStep}
                  </span>
                </div>
                <div className="break-all text-[var(--text-muted)]">{m.ciphertext}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Boris */}
        <div className="card-surface rounded-2xl p-4 flex flex-col h-[460px]">
          <div className="border-b border-[var(--border)] pb-2.5 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold">Телефон 2 · Борис</div>
              <div className="font-mono-code text-[11px] text-[var(--text-soft)]">ID: Q9LM 3T7X</div>
            </div>
            {verified && (
              <span className="rounded-full bg-[var(--success-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--success)]">
                Проверен
              </span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto py-3 space-y-2">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                  m.from === 'boris'
                    ? 'ml-auto bg-[var(--accent)] text-white'
                    : 'bg-[var(--surface-subtle)] text-[var(--text)]'
                }`}
              >
                <div>{m.plaintext}</div>
                <div className="mt-1 text-[10px] opacity-75 text-right">{m.time}</div>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage('boris', borisInput);
            }}
            className="flex gap-1.5 pt-2 border-t border-[var(--border)]"
          >
            <input
              type="text"
              value={borisInput}
              onChange={(e) => setBorisInput(e.target.value)}
              placeholder="Ответить от Бориса..."
              className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs focus:border-[var(--accent)] focus:outline-none"
            />
            <button type="submit" className="btn-primary p-2 cursor-pointer" aria-label="Отправить">
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
