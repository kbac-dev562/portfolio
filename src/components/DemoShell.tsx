import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { PROJECTS, type DemoSlug } from '../config/site';
import { ThemeToggle } from './ThemeToggle';

interface DemoShellProps {
  activeSlug: DemoSlug;
  onNavigate: (to: string) => void;
  onReset: () => void;
  children: ReactNode;
}

export function DemoShell({ activeSlug, onNavigate, onReset, children }: DemoShellProps) {
  const current = PROJECTS.find((p) => p.slug === activeSlug)!;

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

          {/* Quick switcher across all 7 demos */}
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
