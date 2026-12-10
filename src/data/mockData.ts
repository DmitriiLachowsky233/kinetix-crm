import {
  Client,
  CrmSnapshot,
  Deal,
  DealStage,
  MonthlyRevenue,
  NotificationItem,
  ProjectAssignee,
  Task,
} from '../types/crm';

export const TEAM_MEMBERS: Record<'artem' | 'kira' | 'maxim', ProjectAssignee> = {
  artem: {
    name: 'Артём Волков',
    role: 'Арт-директор',
    initials: 'АВ',
    avatarClass:
      'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  },
  kira: {
    name: 'Кира Лебедева',
    role: 'Lead Product Designer',
    initials: 'КЛ',
    avatarClass:
      'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400',
  },
  maxim: {
    name: 'Максим Орлов',
    role: 'Senior UX/UI Designer',
    initials: 'МО',
    avatarClass:
      'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  },
};

export const STAGE_CONFIG: Record<
  DealStage,
  {
    label: string;
    shortLabel: string;
    colorClass: string;
    badgeClass: string;
    barClass: string;
  }
> = {
  lead: {
    label: 'Новые заявки',
    shortLabel: 'Бриф',
    colorClass: 'border-t-zinc-400 dark:border-t-zinc-500',
    badgeClass:
      'border border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700/80 dark:bg-zinc-800/70 dark:text-zinc-300',
    barClass: 'bg-zinc-500 dark:bg-zinc-400',
  },
  negotiation: {
    label: 'Оценка и прототип',
    shortLabel: 'Прототип',
    colorClass: 'border-t-sky-500',
    badgeClass:
      'border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
    barClass: 'bg-sky-500 dark:bg-sky-400',
  },
  proposal: {
    label: 'Согласование сметы',
    shortLabel: 'Согласование',
    colorClass: 'border-t-amber-500',
    badgeClass:
      'border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    barClass: 'bg-amber-500 dark:bg-amber-400',
  },
  closed: {
    label: 'В продакшне / Закрыто',
    shortLabel: 'В работе',
    colorClass: 'border-t-emerald-500',
    badgeClass:
      'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
    barClass: 'bg-emerald-500 dark:bg-emerald-400',
  },
};

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    name: 'Даниил Кравцов',
    company: 'FinPulse',
    email: 'd.kravtsov@finpulse.io',
    phone: '+7 (916) 482-19-04',
    status: 'vip',
    ltv: 1680000,
    dealsCount: 4,
    lastContact: '2026-12-09',
    createdAt: '2026-03-14',
  },
  {
    id: 'cli-2',
    name: 'Екатерина Соколова',
    company: 'Nordic Roasters',
    email: 'katya@nordicroasters.ru',
    phone: '+7 (921) 309-44-12',
    status: 'active',
    ltv: 640000,
    dealsCount: 2,
    lastContact: '2026-12-10',
    createdAt: '2026-07-22',
  },
  {
    id: 'cli-3',
    name: 'Марина Белова',
    company: 'Архбюро «Модуль»',
    email: 'hello@modul-arch.ru',
    phone: '+7 (985) 612-00-78',
    status: 'vip',
    ltv: 1120000,
    dealsCount: 3,
    lastContact: '2026-12-08',
    createdAt: '2026-05-19',
  },
  {
    id: 'cli-4',
    name: 'Ольга Дроздова',
    company: 'Клиника «ОстеоМед»',
    email: 'o.drozdova@osteomed-clinic.ru',
    phone: '+7 (915) 228-67-45',
    status: 'active',
    ltv: 890000,
    dealsCount: 2,
    lastContact: '2026-12-07',
    createdAt: '2026-08-30',
  },
  {
    id: 'cli-5',
    name: 'Тимур Сафин',
    company: 'CargoGrid',
    email: 't.safin@cargogrid.ru',
    phone: '+7 (903) 771-85-30',
    status: 'active',
    ltv: 450000,
    dealsCount: 2,
    lastContact: '2026-12-06',
    createdAt: '2026-09-02',
  },
  {
    id: 'cli-6',
    name: 'Павел Громов',
    company: 'Kovcheg Cloud',
    email: 'p.gromov@kovcheg.cloud',
    phone: '+7 (926) 540-91-22',
    status: 'active',
    ltv: 290000,
    dealsCount: 1,
    lastContact: '2026-12-10',
    createdAt: '2026-10-11',
  },
  {
    id: 'cli-7',
    name: 'Алина Зайцева',
    company: 'Sreda Home',
    email: 'alina@sredahome.ru',
    phone: '+7 (910) 834-21-90',
    status: 'sleeping',
    ltv: 215000,
    dealsCount: 1,
    lastContact: '2026-09-18',
    createdAt: '2026-06-11',
  },
];

export const INITIAL_DEALS: Deal[] = [
  {
    id: 'deal-1',
    title: 'Согласование дизайн-системы для финтех-платформы',
    clientId: 'cli-1',
    clientName: 'FinPulse',
    amount: 450000,
    stage: 'proposal',
    priority: 'high',
    progress: 78,
    deadline: '2026-12-18',
    assignee: TEAM_MEMBERS.artem,
    createdAt: '2026-11-24',
    updatedAt: '2026-12-09',
    description: 'Токены, 42 компонента в Figma, документация в Storybook и тёмная тема.',
    comments: [
      {
        id: 'com-1',
        author: 'Артём Волков',
        text: 'Сдали библиотеку таблиц и графиков. Ждём финальный апрув от CPO.',
        createdAt: '2026-12-09 16:40',
      },
    ],
  },
  {
    id: 'deal-2',
    title: 'Личный кабинет пациента и расписание врачей',
    clientId: 'cli-4',
    clientName: 'Клиника «ОстеоМед»',
    amount: 540000,
    stage: 'proposal',
    priority: 'high',
    progress: 64,
    deadline: '2026-12-22',
    assignee: TEAM_MEMBERS.maxim,
    createdAt: '2026-11-28',
    updatedAt: '2026-12-08',
    description: 'UX-исследование, интерактивный прототип записи и адаптив под iOS/Android.',
    comments: [
      {
        id: 'com-2',
        author: 'Максим Орлов',
        text: 'Согласовали сценарий переноса приёма без звонка администратору.',
        createdAt: '2026-12-08 13:15',
      },
    ],
  },
  {
    id: 'deal-3',
    title: 'E-commerce витрина спешелти-кофе и подписка',
    clientId: 'cli-2',
    clientName: 'Nordic Roasters',
    amount: 320000,
    stage: 'negotiation',
    priority: 'high',
    progress: 42,
    deadline: '2026-12-25',
    assignee: TEAM_MEMBERS.kira,
    createdAt: '2026-12-02',
    updatedAt: '2026-12-10',
    description: 'Конструктор регулярной доставки зёрен, карточки лотов и мобильный чекаут.',
    comments: [
      {
        id: 'com-3',
        author: 'Кира Лебедева',
        text: 'Показали 2 концепции главной страницы, клиент выбрал минималистичный вариант.',
        createdAt: '2026-12-10 11:20',
      },
    ],
  },
  {
    id: 'deal-4',
    title: 'Редизайн B2B-кабинета логистики и трекинга грузов',
    clientId: 'cli-5',
    clientName: 'CargoGrid',
    amount: 450000,
    stage: 'closed',
    priority: 'high',
    progress: 100,
    deadline: '2026-12-06',
    assignee: TEAM_MEMBERS.kira,
    createdAt: '2026-11-04',
    updatedAt: '2026-12-06',
    description: 'Интерфейс диспетчера, карта маршрутов и конструктор накладных.',
    comments: [
      {
        id: 'com-4',
        author: 'Кира Лебедева',
        text: 'Макеты переданы в разработку, акт подписан.',
        createdAt: '2026-12-06 18:00',
      },
    ],
  },
  {
    id: 'deal-5',
    title: 'Айдентика, брендбук и интерактивное портфолио бюро',
    clientId: 'cli-3',
    clientName: 'Архбюро «Модуль»',
    amount: 390000,
    stage: 'closed',
    priority: 'medium',
    progress: 100,
    deadline: '2026-12-04',
    assignee: TEAM_MEMBERS.artem,
    createdAt: '2026-11-10',
    updatedAt: '2026-12-04',
    description: 'Типографика, сетка кейсов, презентационный буклет и веб-версия.',
    comments: [],
  },
  {
    id: 'deal-6',
    title: 'Промо-сайт облачной платформы и калькулятор тарифов',
    clientId: 'cli-6',
    clientName: 'Kovcheg Cloud',
    amount: 290000,
    stage: 'lead',
    priority: 'medium',
    progress: 18,
    deadline: '2026-12-28',
    assignee: TEAM_MEMBERS.maxim,
    createdAt: '2026-12-08',
    updatedAt: '2026-12-10',
    description: 'Лендинг запуска Kubernetes-кластеров с интерактивным расчётом нод.',
    comments: [],
  },
  {
    id: 'deal-7',
    title: 'UX-аудит мобильного каталога и корзины',
    clientId: 'cli-7',
    clientName: 'Sreda Home',
    amount: 165000,
    stage: 'lead',
    priority: 'low',
    progress: 10,
    deadline: '2026-12-29',
    assignee: TEAM_MEMBERS.kira,
    createdAt: '2026-12-09',
    updatedAt: '2026-12-09',
    description: 'Разбор воронки чекаута и проектирование фильтров по габаритам мебели.',
    comments: [],
  },
];

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Финальное ревью UI-токенов с CPO FinPulse',
    dueDate: '2026-12-10',
    dueTime: '16:30',
    completed: false,
    type: 'meeting',
    clientId: 'cli-1',
    clientName: 'FinPulse',
    dealId: 'deal-1',
    dealTitle: 'Согласование дизайн-системы для финтех-платформы',
  },
  {
    id: 'task-2',
    title: 'Собрать интерактивный прототип подписки в Figma',
    dueDate: '2026-12-11',
    dueTime: '14:00',
    completed: false,
    type: 'follow_up',
    clientId: 'cli-2',
    clientName: 'Nordic Roasters',
    dealId: 'deal-3',
    dealTitle: 'E-commerce витрина спешелти-кофе и подписка',
  },
  {
    id: 'task-3',
    title: 'Отправить смету и таймлайн по калькулятору тарифов',
    dueDate: '2026-12-11',
    dueTime: '18:00',
    completed: false,
    type: 'email',
    clientId: 'cli-6',
    clientName: 'Kovcheg Cloud',
    dealId: 'deal-6',
    dealTitle: 'Промо-сайт облачной платформы и калькулятор тарифов',
  },
  {
    id: 'task-4',
    title: 'Передать исходники брендбука в печать',
    dueDate: '2026-12-09',
    dueTime: '12:00',
    completed: true,
    type: 'email',
    clientId: 'cli-3',
    clientName: 'Архбюро «Модуль»',
    dealId: 'deal-5',
    dealTitle: 'Айдентика, брендбук и интерактивное портфолио бюро',
  },
  {
    id: 'task-5',
    title: 'Демонстрация мобильного расписания главврачу',
    dueDate: '2026-12-12',
    dueTime: '15:00',
    completed: false,
    type: 'call',
    clientId: 'cli-4',
    clientName: 'Клиника «ОстеоМед»',
    dealId: 'deal-2',
    dealTitle: 'Личный кабинет пациента и расписание врачей',
  },
];

// Математически связанные данные за 6 месяцев:
// revenue = закрытые контракты + дизайн-ретейнеры
// profit = чистая прибыль студии (~38-43% рентабельности)
// forecast = плановый показатель по воронке
export const REVENUE_HISTORY: MonthlyRevenue[] = [
  { month: 'Июль', revenue: 1140000, profit: 433200, forecast: 1100000, dealsClosed: 3 },
  { month: 'Авг', revenue: 1290000, profit: 503100, forecast: 1250000, dealsClosed: 4 },
  { month: 'Сент', revenue: 1210000, profit: 459800, forecast: 1300000, dealsClosed: 3 },
  { month: 'Окт', revenue: 1580000, profit: 647800, forecast: 1500000, dealsClosed: 5 },
  { month: 'Нояб', revenue: 1740000, profit: 730800, forecast: 1680000, dealsClosed: 5 },
  { month: 'Дек', revenue: 1960000, profit: 842800, forecast: 1900000, dealsClosed: 6 },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'FinPulse: согласовано 78% компонентов дизайн-системы',
    time: '24 мин назад',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Новая заявка: Kovcheg Cloud (290 000 ₽)',
    time: '2 часа назад',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'CargoGrid: закрыт акт на 450 000 ₽',
    time: 'Вчера',
    read: true,
  },
];

export function simulateApiDelay<T>(payload: T, delayMs = 320): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(structuredClone(payload));
    }, delayMs);
  });
}

export async function fetchCrmInitialData(): Promise<CrmSnapshot> {
  return simulateApiDelay(
    {
      clients: INITIAL_CLIENTS,
      deals: INITIAL_DEALS,
      tasks: INITIAL_TASKS,
      revenueHistory: REVENUE_HISTORY,
      notifications: INITIAL_NOTIFICATIONS,
    },
    320
  );
}