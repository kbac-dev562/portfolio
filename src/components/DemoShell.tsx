import { ArrowLeft, RotateCcw, ShieldCheck } from 'lucide-react';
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

      {/* Demo body */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>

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
