import { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Plus, Search } from 'lucide-react';
import { useCrmStore } from '../store/useCrmStore';

export function Header() {
  const globalSearch = useCrmStore((s) => s.globalSearch);
  const setGlobalSearch = useCrmStore((s) => s.setGlobalSearch);
  const setMobileMenuOpen = useCrmStore((s) => s.setMobileMenuOpen);
  const setQuickDealModalOpen = useCrmStore((s) => s.setQuickDealModalOpen);
  const notifications = useCrmStore((s) => s.notifications);
  const markAllNotificationsRead = useCrmStore((s) => s.markAllNotificationsRead);

  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        notifContainerRef.current &&
        !notifContainerRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur-md dark:border-[#27272A] dark:bg-[#09090B]/90 sm:px-6">
      <div className="flex max-w-md flex-1 items-center gap-3">
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="rounded-lg border border-zinc-200 bg-zinc-50 p-1.5 text-zinc-600 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-400 dark:hover:text-zinc-100 lg:hidden"
          aria-label="Открыть меню"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            ref={searchInputRef}
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Поиск по проектам, клиентам и задачам..."
            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-1.5 pl-8 pr-14 text-[13px] text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
          />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-[#27272A] dark:bg-[#09090B] sm:inline-block">
            ⌘K
          </kbd>
        </div>
      </div>

      <div className="ml-4 flex items-center gap-2.5">
        <div ref={notifContainerRef} className="relative">
          <button
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-lg border border-zinc-200 bg-zinc-50 p-2 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-100"
            aria-label="Уведомления"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="tabular-nums absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 font-mono text-[10px] font-semibold text-zinc-950">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 z-40 mt-2 w-80 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xl dark:border-[#27272A] dark:bg-[#111113] dark:shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5 dark:border-[#27272A]">
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  Уведомления
                </span>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-[11px] text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  Прочитать все
                </button>
              </div>
              <div className="mt-1 divide-y divide-zinc-100 dark:divide-[#27272A]/70">
                {notifications.map((n) => (
                  <div key={n.id} className="py-2.5 text-xs">
                    <div className="flex items-start gap-2">
                      {!n.read && (
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                      )}
                      <div>
                        <div
                          className={
                            n.read
                              ? 'text-zinc-400 dark:text-zinc-500'
                              : 'font-medium text-zinc-800 dark:text-zinc-200'
                          }
                        >
                          {n.title}
                        </div>
                        <div className="tabular-nums mt-0.5 font-mono text-[11px] text-zinc-500">
                          {n.time}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setQuickDealModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Новая сделка</span>
        </button>
      </div>
    </header>
  );
}