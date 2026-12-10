import { create } from 'zustand';
import { fetchCrmInitialData, TEAM_MEMBERS } from '../data/mockData';
import {
  Client,
  Deal,
  DealStage,
  MonthlyRevenue,
  NavTab,
  NotificationItem,
  Task,
  ToastItem,
} from '../types/crm';

const STORAGE_KEY = 'kinetix_studio_crm_v1';

interface PersistedSlice {
  clients: Client[];
  deals: Deal[];
  tasks: Task[];
  revenueHistory: MonthlyRevenue[];
  notifications: NotificationItem[];
}

type NewDealInput = Omit<
  Deal,
  'id' | 'createdAt' | 'updatedAt' | 'comments' | 'progress' | 'deadline' | 'assignee'
> &
  Partial<Pick<Deal, 'progress' | 'deadline' | 'assignee'>>;

interface CrmState {
  isLoading: boolean;
  isDark: boolean;
  activeTab: NavTab;
  mobileMenuOpen: boolean;
  globalSearch: string;
  quickDealModalOpen: boolean;

  clients: Client[];
  deals: Deal[];
  tasks: Task[];
  revenueHistory: MonthlyRevenue[];
  notifications: NotificationItem[];
  toasts: ToastItem[];

  initData: () => Promise<void>;
  toggleTheme: () => void;
  setActiveTab: (tab: NavTab) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setGlobalSearch: (query: string) => void;
  setQuickDealModalOpen: (open: boolean) => void;

  moveDealStage: (dealId: string, newStage: DealStage) => void;
  addDeal: (deal: NewDealInput) => void;
  updateDeal: (dealId: string, patch: Partial<Deal>) => void;
  addDealComment: (dealId: string, text: string) => void;

  addClient: (
    client: Omit<Client, 'id' | 'createdAt' | 'ltv' | 'dealsCount' | 'lastContact'>
  ) => void;

  toggleTask: (taskId: string) => void;
  addTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  deleteTask: (taskId: string) => void;

  markAllNotificationsRead: () => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

function saveToStorage(slice: PersistedSlice) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
  } catch {
    // Игнорируем ошибку квоты в приватном режиме браузера
  }
}

function loadFromStorage(): PersistedSlice | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSlice;
    const validDeals =
      Array.isArray(parsed.deals) &&
      parsed.deals.every(
        (d) =>
          typeof d.id === 'string' &&
          typeof d.progress === 'number' &&
          typeof d.deadline === 'string' &&
          Boolean(d.assignee?.initials)
      );
    const validHistory =
      Array.isArray(parsed.revenueHistory) &&
      parsed.revenueHistory.every((m) => typeof m.profit === 'number');

    if (validDeals && validHistory && Array.isArray(parsed.clients)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

const STAGE_DEFAULT_PROGRESS: Record<DealStage, number> = {
  lead: 15,
  negotiation: 40,
  proposal: 70,
  closed: 100,
};

export const useCrmStore = create<CrmState>((set, get) => ({
  isLoading: true,
  isDark: true,
  activeTab: 'dashboard',
  mobileMenuOpen: false,
  globalSearch: '',
  quickDealModalOpen: false,

  clients: [],
  deals: [],
  tasks: [],
  revenueHistory: [],
  notifications: [],
  toasts: [],

  initData: async () => {
    const cached = loadFromStorage();
    if (cached) {
      set({
        clients: cached.clients,
        deals: cached.deals,
        tasks: cached.tasks,
        revenueHistory: cached.revenueHistory,
        notifications: cached.notifications,
        isLoading: false,
      });
      return;
    }

    set({ isLoading: true });
    const snapshot = await fetchCrmInitialData();
    set({
      clients: snapshot.clients,
      deals: snapshot.deals,
      tasks: snapshot.tasks,
      revenueHistory: snapshot.revenueHistory,
      notifications: snapshot.notifications,
      isLoading: false,
    });
    saveToStorage(snapshot);
  },

  toggleTheme: () =>
    set((state) => {
      const next = !state.isDark;
      document.documentElement.classList.toggle('dark', next);
      return { isDark: next };
    }),

  setActiveTab: (tab) => set({ activeTab: tab, mobileMenuOpen: false }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setGlobalSearch: (query) => set({ globalSearch: query }),
  setQuickDealModalOpen: (open) => set({ quickDealModalOpen: open }),

  moveDealStage: (dealId, newStage) => {
    const deal = get().deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === newStage) return;

    const nextProgress =
      newStage === 'closed'
        ? 100
        : Math.max(deal.progress, STAGE_DEFAULT_PROGRESS[newStage]);

    set((state) => {
      const deals = state.deals.map((d) =>
        d.id === dealId
          ? {
              ...d,
              stage: newStage,
              progress: nextProgress,
              updatedAt: '2026-12-10',
            }
          : d
      );
      saveToStorage({
        clients: state.clients,
        deals,
        tasks: state.tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { deals };
    });

    get().pushToast({
      title: 'Этап проекта обновлён',
      description: `«${deal.title}» переведён на следующий этап`,
      variant: 'success',
    });
  },

  addDeal: (payload) => {
    const newDeal: Deal = {
      ...payload,
      id: `deal-${Date.now()}`,
      progress: payload.progress ?? STAGE_DEFAULT_PROGRESS[payload.stage],
      deadline: payload.deadline ?? '2026-12-28',
      assignee: payload.assignee ?? TEAM_MEMBERS.artem,
      createdAt: '2026-12-10',
      updatedAt: '2026-12-10',
      comments: [],
    };
    set((state) => {
      const deals = [newDeal, ...state.deals];
      saveToStorage({
        clients: state.clients,
        deals,
        tasks: state.tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { deals };
    });
    get().pushToast({
      title: 'Проект добавлен в воронку',
      description: newDeal.title,
      variant: 'success',
    });
  },

  updateDeal: (dealId, patch) => {
    set((state) => {
      const deals = state.deals.map((d) =>
        d.id === dealId ? { ...d, ...patch, updatedAt: '2026-12-10' } : d
      );
      saveToStorage({
        clients: state.clients,
        deals,
        tasks: state.tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { deals };
    });
    get().pushToast({ title: 'Изменения сохранены', variant: 'success' });
  },

  addDealComment: (dealId, text) => {
    if (!text.trim()) return;
    set((state) => {
      const deals = state.deals.map((d) =>
        d.id === dealId
          ? {
              ...d,
              comments: [
                ...d.comments,
                {
                  id: `com-${Date.now()}`,
                  author: 'Артём Волков',
                  text: text.trim(),
                  createdAt: 'Сегодня, сейчас',
                },
              ],
            }
          : d
      );
      saveToStorage({
        clients: state.clients,
        deals,
        tasks: state.tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { deals };
    });
  },

  addClient: (payload) => {
    const newClient: Client = {
      ...payload,
      id: `cli-${Date.now()}`,
      ltv: 0,
      dealsCount: 0,
      lastContact: '2026-12-10',
      createdAt: '2026-12-10',
    };
    set((state) => {
      const clients = [newClient, ...state.clients];
      saveToStorage({
        clients,
        deals: state.deals,
        tasks: state.tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { clients };
    });
    get().pushToast({
      title: 'Клиент добавлен',
      description: `${newClient.name} (${newClient.company})`,
      variant: 'success',
    });
  },

  toggleTask: (taskId) => {
    set((state) => {
      const tasks = state.tasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      saveToStorage({
        clients: state.clients,
        deals: state.deals,
        tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { tasks };
    });
  },

  addTask: (payload) => {
    const newTask: Task = {
      ...payload,
      id: `task-${Date.now()}`,
      completed: false,
    };
    set((state) => {
      const tasks = [newTask, ...state.tasks];
      saveToStorage({
        clients: state.clients,
        deals: state.deals,
        tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { tasks };
    });
    get().pushToast({
      title: 'Задача добавлена',
      description: newTask.title,
      variant: 'success',
    });
  },

  deleteTask: (taskId) => {
    set((state) => {
      const tasks = state.tasks.filter((t) => t.id !== taskId);
      saveToStorage({
        clients: state.clients,
        deals: state.deals,
        tasks,
        revenueHistory: state.revenueHistory,
        notifications: state.notifications,
      });
      return { tasks };
    });
    get().pushToast({
      title: 'Задача удалена',
      variant: 'default',
    });
  },

  markAllNotificationsRead: () =>
    set((state) => {
      const notifications = state.notifications.map((n) => ({ ...n, read: true }));
      saveToStorage({
        clients: state.clients,
        deals: state.deals,
        tasks: state.tasks,
        revenueHistory: state.revenueHistory,
        notifications,
      });
      return { notifications };
    }),

  pushToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 3500);
  },

  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));