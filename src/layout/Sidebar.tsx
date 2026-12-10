import {
  CheckSquare,
  FolderKanban,
  LayoutGrid,
  Moon,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useCrmStore } from '../store/useCrmStore';
import { NavTab } from '../types/crm';

interface NavGroup {
  title: string;
  items: { id: NavTab; label: string; icon: typeof LayoutGrid }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Рабочее пространство',
    items: [
      { id: 'dashboard', label: 'Обзор студии', icon: LayoutGrid },
      { id: 'deals', label: 'Воронка продаж', icon: FolderKanban },
    ],
  },
  {
    title: 'Продакшн и база',
    items: [
      { id: 'clients', label: 'Клиенты', icon: Users },
      { id: 'tasks', label: 'Задачи', icon: CheckSquare },
    ],
  },
];

export function Sidebar() {
  const activeTab = useCrmStore((s) => s.activeTab);
  const setActiveTab = useCrmStore((s) => s.setActiveTab);
  const isDark = useCrmStore((s) => s.isDark);
  const toggleTheme = useCrmStore((s) => s.toggleTheme);
  const mobileMenuOpen = useCrmStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useCrmStore((s) => s.setMobileMenuOpen);
  const tasksCount = useCrmStore((s) => s.tasks.filter((t) => !t.completed).length);

  const sidebarContent = (
    <div className="flex h-full w-56 flex-col justify-between border-r border-zinc-200 bg-white px-3 py-4 dark:border-[#27272A] dark:bg-[#09090B]">
      <div>
        {/* Бренд студии */}
        <div className="mb-6 flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 font-mono text-xs font-semibold text-zinc-900 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-100">
              KX
            </div>
            <div>
              <div className="text-sm font-semibold leading-none tracking-tight text-zinc-900 dark:text-zinc-100">
                Kinetix
              </div>
              <div className="mt-1 font-mono text-[10px] tracking-tight text-zinc-500">
                Design Studio CRM
              </div>
            </div>
          </div>

          <button
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-[#18181B] dark:hover:text-zinc-200 lg:hidden"
            aria-label="Закрыть меню"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Группировка разделов */}
        <nav className="space-y-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="mb-1.5 px-2.5 font-mono text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                {group.title}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'border border-zinc-200 bg-zinc-100 text-zinc-900 dark:border-[#27272A] dark:bg-[#18181B] dark:text-zinc-100'
                          : 'border border-transparent text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-[#111113] dark:hover:text-zinc-200'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${
                            isActive
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-zinc-400 dark:text-zinc-500'
                          }`}
                        />
                        {item.label}
                      </span>

                      {item.id === 'tasks' && tasksCount > 0 && (
                        <span className="tabular-nums rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-700 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-300">
                          {tasksCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Нижний блок: переключатель темы и профиль */}
      <div className="space-y-2.5 border-t border-zinc-200 pt-3 dark:border-[#27272A]">
        <button
          onClick={toggleTheme}
          className="flex w-full items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-300 dark:hover:bg-[#18181B]"
        >
          <span>{isDark ? 'Тёмная тема' : 'Светлая тема'}</span>
          {isDark ? (
            <Moon className="h-3.5 w-3.5 text-zinc-400" />
          ) : (
            <Sun className="h-3.5 w-3.5 text-zinc-600" />
          )}
        </button>

        <div className="flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 dark:border-[#27272A] dark:bg-[#111113]">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            АВ
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-200">
              Артём Волков
            </div>
            <div className="truncate text-[11px] text-zinc-500">
              Арт-директор
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-56 lg:flex-col">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}