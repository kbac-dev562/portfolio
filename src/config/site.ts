export type ProjectCategory = 'crm' | 'analytics' | 'platforms';

export type DemoSlug =
  | 'smetapro'
  | 'verbena'
  | 'marketpulse'
  | 'conveyor360'
  | 'apphub'
  | 'timepulse'
  | 'shifrchat'
  | 'pultagent';

export interface ProjectMeta {
  slug: DemoSlug;
  name: string;
  tagline: string;
  category: ProjectCategory;
  categoryLabel: string;
  problem: string;
  solution: string;
  highlights: string[];
  stack: string[];
  accentColor: string;
}

/**
 * Центральный файл настроек сайта-портфолио.
 * Перед публикацией достаточно заполнить контакты в блоке `contacts` ниже.
 * Чтобы добавить новый проект (например, менеджер паролей), добавьте запись в `PROJECTS`
 * и подключите компонент демо в `src/App.tsx`.
 */
export interface SiteContacts {
  telegram: string;
  phone: string;
  whatsapp: string;
  email: string;
}

export interface SiteConfig {
  ownerName: string;
  roleTitle: string;
  priceAnchor: string;
  priceNote: string;
  contacts: SiteContacts;
}

export const SITE_CONFIG: SiteConfig = {
  ownerName: 'Василий',
  roleTitle: 'Разработка веб-сервисов, CRM и перенос таблиц в веб под ключ',
  priceAnchor: 'от 15 000 ₽',
  priceNote: 'Точная оценка и план работ — бесплатно после короткого разбора задачи',
  contacts: {
    // Заполните перед выкладкой (если оставить пустым — на сайте покажется удобный конструктор брифа с копированием текста)
    telegram: '', // Например: 'vasily_dev' (без @)
    phone: '', // Например: '+7 (999) 000-00-00'
    whatsapp: '', // Например: '79990000000' (только цифры)
    email: '', // Например: 'hello@example.ru'
  },
};

export const CATEGORY_FILTERS: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'Все проекты (8)' },
  { id: 'crm', label: 'Бизнес, сметы и CRM' },
  { id: 'analytics', label: 'Таблицы, аналитика и мониторинг' },
  { id: 'platforms', label: 'Платформы и мобильные' },
];

export const PROJECTS: ProjectMeta[] = [
  {
    slug: 'smetapro',
    name: 'СметаПро',
    tagline: 'Веб-сервис составления и архивации смет ремонта на объекте',
    category: 'crm',
    categoryLabel: 'Бизнес и расчёты',
    problem:
      'Сметчики и прорабы тратили часы на ручные таблицы Excel, путались в старых ценах и не могли быстро посчитать объект с телефона.',
    solution:
      'Единый веб-сервис для телефона и ПК: прайс с историей цен, мгновенный пересчёт объёмов, роли доступа, печатная форма и архив с корзиной.',
    highlights: [
      'Роли: Админ / Сметчик / Прораб',
      'Редактирование прайса и история цен',
      'Печатная смета и архив с восстановлением',
    ],
    stack: ['React 19', 'TypeScript', 'Bun', 'SQLite', 'Docker'],
    accentColor: '#2563eb',
  },
  {
    slug: 'verbena',
    name: 'Студия Вербена',
    tagline: 'Платформа и CRM для салона красоты + личный кабинет мастера',
    category: 'crm',
    categoryLabel: 'CRM и онлайн-запись',
    problem:
      'Платные CRM обходились дорого, не позволяли гибко менять сайт и часто не давали изолированного кабинета мастеру без доступа к чужой выручке.',
    solution:
      'Собственная система: сайт с онлайн-записью, админка владельца (календарь, база клиентов, бонусы, склад, зарплаты, Excel) и кабинет мастера.',
    highlights: [
      'Умная сетка слотов + лист ожидания',
      'Админка: бонусы, склад, зарплаты, Excel',
      'Отдельный кабинет мастера без доступа к кассе',
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'SQLite', 'Telegram Bot'],
    accentColor: '#059669',
  },
  {
    slug: 'marketpulse',
    name: 'МаркетПульс',
    tagline: 'Перенос аналитики маркетплейсов из Google Таблиц в веб-дашборд',
    category: 'analytics',
    categoryLabel: 'Таблицы → Веб',
    problem:
      'Огромная Google-таблица по кабинетам WB и Ozon тормозила, формулы ломались, а владелец не видел с утра главный ответ: «идём ли мы в план и что горит».',
    solution:
      'Реляционная база + быстрый управленческий экран: прогноз выполнения плана, маржинальность, темп вчера/неделя и сигналы по проблемным товарам.',
    highlights: [
      'План / факт / прогноз месяца на 1 экране',
      'Сигналы: кончается, нет заказов, низкий выкуп',
      'Выгрузка любой выборки в Excel / CSV',
    ],
    stack: ['React 19', 'TypeScript', 'PostgreSQL 18', 'API WB/Ozon', 'Telegram'],
    accentColor: '#7c3aed',
  },
  {
    slug: 'conveyor360',
    name: 'Конвейер 360',
    tagline: 'Интерактивный пульт диагностики и мониторинга потоков данных',
    category: 'analytics',
    categoryLabel: 'Мониторинг и диагностика',
    problem:
      'Когда в цепочке «API → сборщик → база → отчёты → бот» падал один узел, поиск причины и затронутых отчётов занимал полдня.',
    solution:
      'Визуальная карта архитектуры: за секунду показывает корень сбоя, автоматическую «волну последствий» по цепочке, лог и команду восстановления.',
    highlights: [
      'Симуляция аварий на любом узле цепочки',
      'Автоподсветка «волны последствий»',
      'Логи, коды выхода и точечный перезапуск',
    ],
    stack: ['React 19', 'TypeScript', 'PostgreSQL', 'Read-only Telemetry'],
    accentColor: '#ea580c',
  },
  {
    slug: 'apphub',
    name: 'АппХаб',
    tagline: 'Собственный магазин приложений (Android / Windows / Web)',
    category: 'platforms',
    categoryLabel: 'Платформы и дистрибуция',
    problem:
      'Раздавать собственные программы и APK клиентам вручную через мессенджеры неудобно: нет контроля версий, автообновлений и лицензий.',
    solution:
      'Мультиплатформенный каталог с API автообновлений, контрольными суммами SHA-256, личным кабинетом лицензий и панелью разработчика.',
    highlights: [
      'Поддержка Android .apk, Windows .exe и Web',
      'API автообновлений + проверка SHA-256',
      'Лицензии, заказы и публикация релизов',
    ],
    stack: ['Next.js', 'TypeScript', 'SQLite', 'Kotlin Android', 'ЮKassa API'],
    accentColor: '#0284c7',
  },
  {
    slug: 'timepulse',
    name: 'ТаймПульс',
    tagline: 'PWA-планнер задач с гарантированными напоминаниями в Telegram',
    category: 'platforms',
    categoryLabel: 'PWA и Telegram-автоматизация',
    problem:
      'Обычные браузерные уведомления теряются, а сложные таск-трекеры перегружены для ежедневного планирования дел.',
    solution:
      'Быстрое PWA для Windows и Android с повторяющимися задачами и гарантированной доставкой интерактивных напоминаний прямо в Telegram.',
    highlights: [
      'Работает как приложение на ПК и Android',
      'Кнопки «Готово / +15 мин / На завтра» в Telegram',
      'Docker + автоматический HTTPS и бэкапы',
    ],
    stack: ['React 19', 'TanStack', 'Bun + Hono', 'Prisma', 'PostgreSQL 18'],
    accentColor: '#0d9488',
  },
  {
    slug: 'shifrchat',
    name: 'ШифрЧат',
    tagline: 'Защищённый мобильный мессенджер со сквозным шифрованием',
    category: 'platforms',
    categoryLabel: 'Мобильные и безопасность',
    problem:
      'Нужен приватный мессенджер для закрытого круга без привязки к телефону и почте, где сервер технически не способен прочитать переписку.',
    solution:
      'Кроссплатформенное приложение + WebSocket-сервер: вход по инвайтам, случайный ID, сквозное шифрование (X3DH + Double Ratchet) и код безопасности.',
    highlights: [
      'Анонимный ID без телефона и почты',
      'Сервер видит только шифротекст',
      'Сверка 60-значного кода безопасности',
    ],
    stack: ['React Native (Expo)', 'TypeScript', 'Bun', 'WebSocket', 'Signal Protocol'],
    accentColor: '#4f46e5',
  },
  {
    slug: 'pultagent',
    name: 'ПультАгент',
    tagline: 'Удалённое управление ИИ-ассистентом на рабочем ПК с телефона',
    category: 'platforms',
    categoryLabel: 'Инфраструктура и ИИ',
    problem:
      'Необходимо запускать проверки и задавать вопросы по проектам на домашнем компьютере со смартфона без открытия портов в интернет.',
    solution:
      'Android-клиент + закрытый relay внутри VPN и обратный SSH-туннель: привязка по одноразовому коду, хранение токена в Keystore и режим только чтения.',
    highlights: [
      'Ноль открытых публичных портов на сервере',
      'Одноразовая привязка по 6-значному коду',
      'Контроль прав доступа по выбранному проекту',
    ],
    stack: ['Android', 'Node.js', 'VPN + SSH Tunnel', 'TLS Pinning'],
    accentColor: '#db2777',
  },
];

export function getProjectBySlug(slug: string): ProjectMeta | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
