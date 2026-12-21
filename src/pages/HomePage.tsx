import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Code2,
  Database,
  Layers,
  Mail,
  MessageSquare,
  Play,
  Send,
  Server,
  Shield,
  Smartphone,
  Table2,
} from 'lucide-react';
import { useState } from 'react';
import {
  CATEGORY_FILTERS,
  PROJECTS,
  SITE_CONFIG,
  type ProjectCategory,
} from '../config/site';
import { ProjectPreviewArt } from '../components/ProjectPreviewArt';
import { ThemeToggle } from '../components/ThemeToggle';

interface HomePageProps {
  onNavigate: (to: string) => void;
}

const BRIEF_TYPES = [
  'Перенос Excel / Google Таблицы в веб-сервис',
  'Внутренняя CRM / учёт / онлайн-запись',
  'Калькулятор, сметы или личный кабинет',
  'Дашборд, интеграция с API / Telegram-бот',
  'Мобильное или PWA-приложение',
];

const SERVICES = [
  {
    icon: Table2,
    title: 'Перенос таблиц в веб-сервисы',
    desc: 'Превращаю тяжёлые Excel и Google Таблицы в быстрые веб-приложения с базой данных, правами доступа, точными расчётами и экспортом обратно в Excel.',
  },
  {
    icon: Layers,
    title: 'CRM, ERP и системы онлайн-записи',
    desc: 'Индивидуальные рабочие кабинеты под ваши процессы: клиенты, заказы, графики, склад, расчёт зарплат и ролевая модель без чужих подписок.',
  },
  {
    icon: BarChart3,
    title: 'Дашборды, сметы и интеграции',
    desc: 'Управленческие экраны с план/фактом, калькуляторы с печатью, сбор данных по API маркетплейсов и уведомления в Telegram.',
  },
  {
    icon: Smartphone,
    title: 'Мобильные приложения и инфраструктура',
    desc: 'PWA для ПК и телефона, нативные и кроссплатформенные приложения, настройка VPS, HTTPS, защиты и автоматических бэкапов.',
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Разбор задачи и логики',
    desc: 'Изучаю ваши таблицы, расчёты и реальные сценарии работы — формулирую решение без технического жаргона.',
  },
  {
    num: '02',
    title: 'Понятное ТЗ и этапы',
    desc: 'Фиксируем состав первой версии, сроки и стоимость до начала разработки. Никаких скрытых доплат.',
  },
  {
    num: '03',
    title: 'Разработка и автотесты',
    desc: 'Собираю систему по этапам, сверяю формулы с вашими исходниками, показываю живой тестовый стенд.',
  },
  {
    num: '04',
    title: 'Запуск под ключ',
    desc: 'Настраиваю сервер, домен, HTTPS, защиту и ночные бэкапы. Код и база данных полностью принадлежат вам.',
  },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [category, setCategory] = useState<'all' | ProjectCategory>('all');
  const [briefType, setBriefType] = useState(BRIEF_TYPES[0]);
  const [briefBudget, setBriefBudget] = useState('Нужна оценка после разбора');
  const [briefDetails, setBriefDetails] = useState('');
  const [copied, setCopied] = useState(false);

  const visibleProjects =
    category === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === category);

  const generatedBrief = [
    `Здравствуйте, ${SITE_CONFIG.ownerName}!`,
    `Задача: ${briefType}`,
    `Бюджет / формат: ${briefBudget}`,
    briefDetails.trim()
      ? `Подробности: ${briefDetails.trim()}`
      : 'Подробности: готов(а) прислать таблицу или кратко описать процесс.',
  ].join('\n');

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(generatedBrief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const hasDirectContacts = Boolean(
    SITE_CONFIG.contacts.telegram ||
      SITE_CONFIG.contacts.whatsapp ||
      SITE_CONFIG.contacts.phone ||
      SITE_CONFIG.contacts.email,
  );

  const telegramHref = SITE_CONFIG.contacts.telegram
    ? `https://t.me/${SITE_CONFIG.contacts.telegram}?text=${encodeURIComponent(generatedBrief)}`
    : '';
  const mailtoHref = SITE_CONFIG.contacts.email
    ? `mailto:${SITE_CONFIG.contacts.email}?subject=${encodeURIComponent(`Заявка с vvkdev.ru: ${briefType}`)}&body=${encodeURIComponent(generatedBrief)}`
    : '';

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-sm sm:text-base font-bold tracking-tight text-[var(--text)]"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] text-white font-bold text-sm">
              В
            </span>
            <span>{SITE_CONFIG.ownerName}</span>
            <span className="hidden md:inline text-xs font-normal text-[var(--text-soft)]">
              · Веб-сервисы и автоматизация
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-muted)]">
            <a href="#services" className="hover:text-[var(--text)] transition-colors">
              Услуги
            </a>
            <a href="#portfolio" className="hover:text-[var(--text)] transition-colors">
              Живые демо
            </a>
            <a href="#process" className="hover:text-[var(--text)] transition-colors">
              Как работаю
            </a>
            <a href="#contact" className="hover:text-[var(--text)] transition-colors">
              Обсудить задачу
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <a href="#contact" className="btn-primary px-3.5 py-2 text-xs sm:text-sm">
              Обсудить проект
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section id="top" className="hero-surface border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-medium text-[var(--text-muted)] shadow-xs">
              <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
              Свободен для новых проектов · Ориентир {SITE_CONFIG.priceAnchor}
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[var(--text)] sm:text-5xl sm:leading-[1.12]">
              Переношу Excel и Google Таблицы в веб-сервисы. Создаю CRM и бизнес-приложения под ключ
            </h1>

            <p className="mt-5 text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Меня зовут <strong className="text-[var(--text)]">{SITE_CONFIG.ownerName}</strong>.
              Помогаю бизнесу заменить тормозящие таблицы и ручную рутину на надёжные веб-системы:
              с ролями доступа, точными расчётами, Telegram-уведомлениями и запуском на вашем сервере.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#portfolio"
                className="btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base"
              >
                <Play className="h-4 w-4 fill-current" />
                Попробовать 8 живых демо
              </a>
              <a
                href="#contact"
                className="btn-secondary inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base"
              >
                <MessageSquare className="h-4 w-4" />
                Бесплатный разбор задачи
              </a>
            </div>
          </div>

          {/* Trust bar */}
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {[
              { icon: Code2, value: '8 интерактивных демо', label: 'Можно покликать прямо сейчас' },
              { icon: Database, value: 'Точность расчётов', label: 'Сверка формул и автотесты' },
              { icon: Server, value: 'Запуск под ключ', label: 'Сервер, HTTPS и ночные бэкапы' },
              { icon: Shield, value: 'Код у вас', label: 'Без привязки к платным конструкторам' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.value} className="card-surface rounded-xl p-4">
                  <Icon className="h-4 w-4 text-[var(--accent-text)]" />
                  <div className="mt-2.5 text-sm font-bold text-[var(--text)]">{item.value}</div>
                  <div className="mt-0.5 text-xs text-[var(--text-muted)]">{item.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            С какими задачами ко мне приходят
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)]">
            Погружаюсь в бизнес-логику и доводжу продукт до работающей системы, которой удобно пользоваться каждый день.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <div key={svc.title} className="card-surface rounded-2xl p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[var(--text)]">{svc.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{svc.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Portfolio / Interactive Demos */}
      <section
        id="portfolio"
        className="border-y border-[var(--border)] bg-[var(--surface-subtle)]/50 py-14 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Портфолио с живыми демо-версиями
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)]">
                Все названия и данные обезличены ради конфиденциальности клиентов. Любой проект можно
                открыть и протестировать прямо в браузере без регистрации.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_FILTERS.map((f) => {
                const active = category === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCategory(f.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-white'
                        : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {visibleProjects.map((project) => (
              <article
                key={project.slug}
                className="card-surface flex flex-col overflow-hidden rounded-2xl transition-shadow hover:shadow-md"
              >
                {/* Live schematic preview */}
                <div
                  onClick={() => onNavigate(`/demo/${project.slug}`)}
                  className="h-44 cursor-pointer border-b border-[var(--border)] bg-[var(--surface-subtle)] transition-colors hover:bg-[var(--surface-hover)]/60"
                >
                  <ProjectPreviewArt slug={project.slug} />
                </div>

                {/* Project body */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                        {project.categoryLabel}
                      </span>
                      <h3 className="mt-0.5 text-xl font-bold text-[var(--text)]">
                        {project.name}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-1.5 text-sm font-medium text-[var(--text)]">{project.tagline}</p>

                  <div className="mt-4 space-y-2 text-xs sm:text-sm leading-relaxed text-[var(--text-muted)]">
                    <p>
                      <strong className="text-[var(--text)]">Задача:</strong> {project.problem}
                    </p>
                    <p>
                      <strong className="text-[var(--text)]">Решение:</strong> {project.solution}
                    </p>
                  </div>

                  <ul className="mt-4 space-y-1.5">
                    {project.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2 text-xs sm:text-sm text-[var(--text)]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-[var(--border)]">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/demo/${project.slug}`)}
                      className="btn-primary inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm cursor-pointer"
                    >
                      <span>Открыть живое демо</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Как проходит работа</h2>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-muted)]">
            Прозрачный процесс без сюрпризов: вы понимаете, что делается на каждом шаге и проверяете систему до запуска.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STEPS.map((step) => (
            <div key={step.num} className="card-surface rounded-2xl p-5">
              <div className="font-mono-code text-xs font-bold text-[var(--accent-text)]">
                ЭТАП {step.num}
              </div>
              <h3 className="mt-2 text-base font-bold text-[var(--text)]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact + Interactive Brief Constructor */}
      <section id="contact" className="border-t border-[var(--border)] bg-[var(--surface-subtle)]/60 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Обсудим вашу задачу
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--text-muted)]">
                Соберите короткое описание за 30 секунд и отправьте мне — разберу вашу таблицу или
                процесс, предложу архитектуру и назову точные сроки и бюджет.
              </p>

              <div className="mt-6 card-surface rounded-2xl p-5 space-y-3.5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-soft)]">
                  Ориентиры по стоимости и срокам
                </div>
                <div className="space-y-3">
                  {SITE_CONFIG.pricingTiers.map((tier) => (
                    <div
                      key={tier.title}
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/55 p-3.5"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--text)]">{tier.title}</span>
                        <span className="shrink-0 text-sm font-extrabold text-[var(--accent-text)] tabular-nums">
                          {tier.price}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                        <span>{tier.desc}</span>
                      </div>
                      <div className="mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">
                        Срок: {tier.timeline}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-[var(--text-muted)] pt-1">
                  {SITE_CONFIG.priceNote}. Возможна поэтапная оплата по результатам каждого стейджа.
                </p>
              </div>

              {hasDirectContacts && (
                <div className="mt-4 card-surface rounded-2xl p-5 space-y-2.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-soft)]">
                    Прямые контакты · {SITE_CONFIG.ownerName}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SITE_CONFIG.contacts.telegram && (
                      <a
                        href={telegramHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2481cc] hover:bg-[#1c6eb0] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Telegram (@{SITE_CONFIG.contacts.telegram})
                      </a>
                    )}
                    {SITE_CONFIG.contacts.email && (
                      <a
                        href={mailtoHref}
                        className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {SITE_CONFIG.contacts.email}
                      </a>
                    )}
                    {SITE_CONFIG.contacts.phone && (
                      <a
                        href={`tel:${SITE_CONFIG.contacts.phone.replace(/[^\d+]/g, '')}`}
                        className="btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                      >
                        {SITE_CONFIG.contacts.phone}
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Brief Builder */}
            <div className="lg:col-span-3 card-surface rounded-2xl p-5 sm:p-6">
              <div className="text-sm font-bold text-[var(--text)]">
                Быстрый конструктор описания задачи
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Отметьте нужные пункты — текст сформируется автоматически, останется скопировать и отправить в чат объявления или мессенджер.
              </p>

              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                    1. Что нужно сделать
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BRIEF_TYPES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setBriefType(t)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium text-left cursor-pointer transition-colors ${
                          briefType === t
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-muted)] mb-2">
                    2. Ориентир по бюджету
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Нужна оценка после разбора',
                      '20 000 – 60 000 ₽',
                      '60 000 – 120 000 ₽',
                      'От 120 000 ₽ (сложная система)',
                    ].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBriefBudget(b)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                          briefBudget === b
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                            : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="brief-details"
                    className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5"
                  >
                    3. Коротко о задаче (по желанию)
                  </label>
                  <textarea
                    id="brief-details"
                    rows={3}
                    value={briefDetails}
                    onChange={(e) => setBriefDetails(e.target.value)}
                    placeholder="Например: есть Google-таблица по учёту заказов на 12 листов, работают 4 менеджера, хотим перенести в веб-кабинет с ролями..."
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-soft)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </div>

                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-soft)]">
                      Готовое сообщение
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1 text-xs cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Скопировано
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="h-3.5 w-3.5" />
                          Скопировать
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[var(--text)]">
                    {generatedBrief}
                  </pre>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
                    {telegramHref && (
                      <a
                        href={telegramHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex flex-1 min-w-[170px] items-center justify-center gap-2 rounded-xl bg-[#2481cc] hover:bg-[#1c6eb0] px-4 py-2.5 text-xs font-bold text-white transition-colors"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Отправить в Telegram
                      </a>
                    )}
                    {mailtoHref && (
                      <a
                        href={mailtoHref}
                        className="btn-secondary inline-flex flex-1 min-w-[170px] items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Отправить на почту
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-[var(--text-soft)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            © {new Date().getFullYear()} {SITE_CONFIG.ownerName} · Веб-приложения, CRM и автоматизация бизнеса
          </div>
          <div>Все демо-проекты обезличены и работают локально в вашем браузере</div>
        </div>
      </footer>
    </div>
  );
}
