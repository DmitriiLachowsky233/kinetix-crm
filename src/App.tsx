import { SyntheticEvent, useEffect, useState } from 'react';
import { Modal } from './components/ui/Modal';
import { ToastContainer } from './components/ui/ToastContainer';
import { Header } from './layout/Header';
import { Sidebar } from './layout/Sidebar';
import { ClientsPage } from './pages/ClientsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DealsKanbanPage } from './pages/DealsKanbanPage';
import { TasksPage } from './pages/TasksPage';
import { useCrmStore } from './store/useCrmStore';
import { DealPriority, DealStage } from './types/crm';

export function App() {
  const activeTab = useCrmStore((s) => s.activeTab);
  const initData = useCrmStore((s) => s.initData);
  const isDark = useCrmStore((s) => s.isDark);
  const clients = useCrmStore((s) => s.clients);
  const addDeal = useCrmStore((s) => s.addDeal);
  const quickDealModalOpen = useCrmStore((s) => s.quickDealModalOpen);
  const setQuickDealModalOpen = useCrmStore((s) => s.setQuickDealModalOpen);

  const [dealTitle, setDealTitle] = useState('');
  const [dealClientId, setDealClientId] = useState('');
  const [dealAmount, setDealAmount] = useState('240000');
  const [dealStage, setDealStage] = useState<DealStage>('lead');
  const [dealPriority, setDealPriority] = useState<DealPriority>('medium');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    void initData();
  }, [initData]);

  const handleQuickCreateDeal = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!dealTitle.trim()) return;

    const chosenClient = clients.find((c) => c.id === dealClientId) ?? clients[0];

    addDeal({
      title: dealTitle.trim(),
      clientId: chosenClient?.id ?? 'cli-custom',
      clientName: chosenClient?.company ?? 'Новый заказчик',
      amount: Math.max(0, Number(dealAmount) || 0),
      stage: dealStage,
      priority: dealPriority,
    });

    setDealTitle('');
    setDealAmount('240000');
    setDealStage('lead');
    setDealPriority('medium');
    setQuickDealModalOpen(false);
  };

  const fieldClass =
    'w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-zinc-500';

  return (
    <div className="min-h-screen bg-white text-zinc-900 transition-colors dark:bg-[#09090B] dark:text-zinc-100">
      <Sidebar />

      <div className="flex min-h-screen flex-col lg:pl-56">
        <Header />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {activeTab === 'dashboard' && <DashboardPage />}
          {activeTab === 'deals' && <DealsKanbanPage />}
          {activeTab === 'clients' && <ClientsPage />}
          {activeTab === 'tasks' && <TasksPage />}
        </main>
      </div>

      <Modal
        open={quickDealModalOpen}
        onClose={() => setQuickDealModalOpen(false)}
        title="Новая сделка в воронке"
        description="Проект сразу появится в выбранном столбце канбан-доски."
      >
        <form onSubmit={handleQuickCreateDeal} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Название проекта *
            </label>
            <input
              type="text"
              required
              value={dealTitle}
              onChange={(e) => setDealTitle(e.target.value)}
              placeholder="Например: Дизайн-система и UI-кит для B2B-платформы"
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Клиент
              </label>
              <select
                value={dealClientId}
                onChange={(e) => setDealClientId(e.target.value)}
                className={fieldClass}
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Бюджет (₽)
              </label>
              <input
                type="number"
                min={0}
                step={5000}
                required
                value={dealAmount}
                onChange={(e) => setDealAmount(e.target.value)}
                className={`tabular-nums font-mono ${fieldClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Начальный этап
              </label>
              <select
                value={dealStage}
                onChange={(e) => setDealStage(e.target.value as DealStage)}
                className={fieldClass}
              >
                <option value="lead">Новые заявки</option>
                <option value="negotiation">Оценка и прототип</option>
                <option value="proposal">Согласование сметы</option>
                <option value="closed">В продакшне / Закрыто</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Приоритет
              </label>
              <select
                value={dealPriority}
                onChange={(e) => setDealPriority(e.target.value as DealPriority)}
                className={fieldClass}
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-[#27272A]">
            <button
              type="button"
              onClick={() => setQuickDealModalOpen(false)}
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-300 dark:hover:bg-[#18181B]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              Создать проект
            </button>
          </div>
        </form>
      </Modal>

      <ToastContainer />
    </div>
  );
}

export default App;