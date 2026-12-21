import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  Maximize2,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { PROJECTS, type DemoSlug, type RealScreenshot } from '../config/site';
import { ThemeToggle } from './ThemeToggle';

interface DemoShellProps {
  activeSlug: DemoSlug;
  onNavigate: (to: string) => void;
  onReset: () => void;
  children: ReactNode;
}

export function DemoShell({ activeSlug, onNavigate, onReset, children }: DemoShellProps) {
  const current = PROJECTS.find((p) => p.slug === activeSlug)!;
  const [lightbox, setLightbox] = useState<RealScreenshot | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Top sticky control bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-sm cursor-pointer shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">К портфолио</span>
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-bold truncate">{current.name}</h1>
                  <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--success)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Обезличенное демо · работает в браузере
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] truncate hidden sm:block">
                  {current.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onReset}
                className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm cursor-pointer"
                title="Вернуть исходные демо-данные"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Сбросить демо</span>
              </button>
              <ThemeToggle />
            </div>
          </div>

          {/* Quick switcher across all 8 demos */}
          <nav
            aria-label="Переключение между демо"
            className="flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-0.5 no-scrollbar"
          >
            {PROJECTS.map((project) => {
              const isActive = project.slug === activeSlug;
              return (
                <button
                  key={project.slug}
                  type="button"
                  onClick={() => onNavigate(`/demo/${project.slug}`)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]'
                  }`}
                >
                  {project.name}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-6">
        {/* 3-Step Mini-Guide ("Что попробовать в этом демо") */}
        <section
          aria-label="Что попробовать в этом демо"
          className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5 shadow-xs"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--accent-text)] shrink-0">
              <Compass className="h-4 w-4" />
              Что попробовать:
            </div>
            <div className="grid flex-1 gap-2 sm:grid-cols-3">
              {current.demoGuide.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2 rounded-xl bg-[var(--surface-subtle)] px-3 py-2 text-xs leading-snug text-[var(--text)]"
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
                    style={{ backgroundColor: current.accentColor }}
                  >
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Demo App */}
        <div>{children}</div>

        {/* Real Production Screenshots Gallery (anonymized) */}
        {current.realScreenshots && current.realScreenshots.length > 0 && (
          <section
            aria-label="Скриншоты реальной боевой системы"
            className="card-surface rounded-3xl overflow-hidden"
          >
            <div className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/70 px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
                  <Camera className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
                    Скриншоты реального приложения
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Нажмите на любой снимок, чтобы открыть на весь экран · названия и клиентские данные обезличены
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--success)]">
                Реальный интерфейс · {current.realScreenshots.length} шт.
              </span>
            </div>

            <div
              className={`grid gap-4 p-6 ${
                current.realScreenshots.length === 1
                  ? 'grid-cols-1 max-w-4xl mx-auto'
                  : current.realScreenshots.length === 2
                    ? 'sm:grid-cols-2'
                    : 'sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {current.realScreenshots.map((shot) => (
                <button
                  key={shot.src}
                  type="button"
                  onClick={() => setLightbox(shot)}
                  className="group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] text-left cursor-pointer transition-all hover:border-[var(--accent)] hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[var(--surface-subtle)]">
                    <img
                      src={shot.src}
                      alt={shot.caption}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-950/75 px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">
                      <Maximize2 className="h-3 w-3" />
                      Увеличить
                    </span>
                  </div>
                  <div className="px-3.5 py-2.5 text-xs font-medium text-[var(--text-muted)] group-hover:text-[var(--text)]">
                    {shot.caption}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Lightbox modal */}
        {lightbox && (
          <div
            onClick={() => setLightbox(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-white">
                <span className="text-xs sm:text-sm font-semibold truncate">{lightbox.caption}</span>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                  aria-label="Закрыть"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="overflow-auto p-2">
                <img
                  src={lightbox.src}
                  alt={lightbox.caption}
                  className="max-h-[80vh] w-auto mx-auto rounded-lg"
                />
              </div>
            </div>
          </div>
        )}

        {/* Full Production Capabilities Card ("Что есть в полной боевой версии") */}
        <section
          aria-label="Полный функционал боевой версии"
          className="card-surface rounded-3xl overflow-hidden"
        >
          <div className="border-b border-[var(--border)] bg-[var(--surface-subtle)]/70 px-6 py-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-text)]">
                Паспорт проекта · {current.name}
              </div>
              <h2 className="mt-0.5 text-lg sm:text-xl font-bold text-[var(--text)]">
                Что есть в полной боевой версии (помимо быстрого демо выше)
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {current.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-3">
            {/* Column 1: All real modules */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-text)]">
                  <Layers className="h-4 w-4" />
                </span>
                Все модули боевой системы
              </div>
              <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-[var(--text-muted)]">
                {current.production.modules.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[var(--success)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Architecture & Reliability */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--warning-soft)] text-[var(--warning)]">
                  <Cpu className="h-4 w-4" />
                </span>
                Архитектура и надёжность
              </div>
              <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-[var(--text-muted)]">
                {current.production.architecture.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[var(--accent-text)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Business Value */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--success-soft)] text-[var(--success)]">
                  <TrendingUp className="h-4 w-4" />
                </span>
                Польза для бизнеса
              </div>
              <ul className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-muted)]">
                {current.production.businessValue.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)]/60 p-3 text-[var(--text)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom CTA strip */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="text-xs sm:text-sm text-[var(--text-muted)]">
            <strong className="text-[var(--text)]">Нужна похожая система под ваш бизнес?</strong>{' '}
            Спроектирую и запущу под ключ — с вашими расчётами, ролями и сервером.
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate('/');
              window.setTimeout(() => {
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }, 80);
            }}
            className="btn-primary px-4 py-2 text-xs sm:text-sm cursor-pointer shrink-0"
          >
            Обсудить похожий проект
          </button>
        </div>
      </footer>
    </div>
  );
}
