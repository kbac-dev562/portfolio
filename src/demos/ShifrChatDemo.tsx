import { EyeOff, Key, Lock, Send, ShieldCheck, Wifi } from 'lucide-react';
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
    <div className="space-y-6">
      {/* Privacy Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-[#0f172a] p-6 text-white shadow-xl border border-indigo-500/25">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-400/30">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-indigo-300">
                <span>ШифрЧат · X3DH + Double Ratchet</span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-emerald-300">
                  E2E Active
                </span>
              </div>
              <h2 className="mt-1 text-xl sm:text-2xl font-extrabold">
                Напишите с любого телефона — по центру видно, что видит сервер
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                Регистрация без номера телефона и почты · новый криптографический ключ на каждое сообщение
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSafety((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-4 py-2 text-xs font-bold text-emerald-200 cursor-pointer transition-colors shrink-0"
          >
            <ShieldCheck className="h-4 w-4" />
            Код безопасности (60 цифр)
          </button>
        </div>

        {showSafety && (
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-200">
                Сверка ключей: V4NP 8K2R ↔ Q9LM 3T7X
              </span>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verified}
                  onChange={(e) => setVerified(e.target.checked)}
                  className="accent-emerald-500"
                />
                Контакт проверен лично
              </label>
            </div>
            <div className="rounded-xl bg-slate-950/80 p-3.5 font-mono-code text-xs sm:text-sm tracking-widest text-center text-emerald-300 border border-emerald-500/20">
              {safetyCode}
            </div>
          </div>
        )}
      </div>

      {/* 3 columns: Realistic Smartphone 1 | Crypto Server Monitor | Realistic Smartphone 2 */}
      <div className="grid gap-5 lg:grid-cols-3 items-stretch">
        {/* Phone 1: Alice */}
        <div className="rounded-[2.25rem] border-[6px] border-slate-800 bg-[var(--surface)] shadow-2xl flex flex-col h-[500px] overflow-hidden">
          <div className="bg-slate-900 px-5 pt-3 pb-3.5 text-white">
            <div className="mx-auto mb-2.5 h-1.5 w-16 rounded-full bg-slate-700" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold">
                  А
                </div>
                <div>
                  <div className="text-xs font-bold">Алиса</div>
                  <div className="font-mono-code text-[10px] text-slate-400">ID: V4NP 8K2R</div>
                </div>
              </div>
              {verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  <ShieldCheck className="h-3 w-3" /> E2E
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[var(--bg)]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[84%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${
                  m.from === 'alice'
                    ? 'ml-auto rounded-br-xs bg-indigo-600 text-white'
                    : 'rounded-bl-xs border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                }`}
              >
                <div className="leading-relaxed">{m.plaintext}</div>
                <div className="mt-1 text-[9px] opacity-70 text-right">{m.time}</div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage('alice', aliceInput);
            }}
            className="flex gap-1.5 p-3 border-t border-[var(--border)] bg-[var(--surface)]"
          >
            <input
              type="text"
              value={aliceInput}
              onChange={(e) => setAliceInput(e.target.value)}
              placeholder="Написать Борису..."
              className="flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
              aria-label="Отправить"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Middle: Dark Crypto Relay Monitor */}
        <div className="rounded-3xl border border-indigo-500/30 bg-[#090d16] text-slate-200 p-4 flex flex-col h-[500px] shadow-xl">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <EyeOff className="h-4 w-4 text-amber-400" />
              <div>
                <div className="text-xs font-bold text-white">Сервер-ретранслятор</div>
                <div className="text-[10px] text-slate-400">
                  Хранит только шифротекст · удаляет после доставки
                </div>
              </div>
            </div>
            <Wifi className="h-4 w-4 text-emerald-400" />
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-2.5 font-mono-code text-[10px]">
            {messages.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-800 bg-slate-900/90 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-slate-400">
                  <span className="font-bold text-indigo-300">
                    {m.from === 'alice' ? 'V4NP ⟶ Q9LM' : 'Q9LM ⟶ V4NP'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300 font-bold">
                    <Key className="h-2.5 w-2.5" /> ratchet #{m.ratchetStep}
                  </span>
                </div>
                <div className="break-all text-slate-300 leading-relaxed">{m.ciphertext}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Phone 2: Boris */}
        <div className="rounded-[2.25rem] border-[6px] border-slate-800 bg-[var(--surface)] shadow-2xl flex flex-col h-[500px] overflow-hidden">
          <div className="bg-slate-900 px-5 pt-3 pb-3.5 text-white">
            <div className="mx-auto mb-2.5 h-1.5 w-16 rounded-full bg-slate-700" />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold">
                  Б
                </div>
                <div>
                  <div className="text-xs font-bold">Борис</div>
                  <div className="font-mono-code text-[10px] text-slate-400">ID: Q9LM 3T7X</div>
                </div>
              </div>
              {verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  <ShieldCheck className="h-3 w-3" /> E2E
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-[var(--bg)]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[84%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${
                  m.from === 'boris'
                    ? 'ml-auto rounded-br-xs bg-emerald-600 text-white'
                    : 'rounded-bl-xs border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]'
                }`}
              >
                <div className="leading-relaxed">{m.plaintext}</div>
                <div className="mt-1 text-[9px] opacity-70 text-right">{m.time}</div>
              </div>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage('boris', borisInput);
            }}
            className="flex gap-1.5 p-3 border-t border-[var(--border)] bg-[var(--surface)]"
          >
            <input
              type="text"
              value={borisInput}
              onChange={(e) => setBorisInput(e.target.value)}
              placeholder="Ответить Алисе..."
              className="flex-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              aria-label="Отправить"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
