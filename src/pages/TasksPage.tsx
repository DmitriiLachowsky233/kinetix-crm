import { SyntheticEvent, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { useCrmStore } from '../store/useCrmStore';
import { TaskType } from '../types/crm';
import { formatDate } from '../utils/formatters';

const TASK_TYPE_META: Record<
  TaskType,
  { label: string; icon: typeof Phone; badgeClass: string }
> = {
  call: {
    label: 'Созвон',
    icon: Phone,
    badgeClass:
      'border border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
  },
  meeting: {
    label: 'Демо / Встреча',
    icon: Users,
    badgeClass:
      'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  email: {
    label: 'Материалы / Смета',
    icon: Mail,
    badgeClass:
      'border border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-700/80 dark:bg-zinc-800/70 dark:text-zinc-300',
  },
  follow_up: {
    label: 'Фоллоу-ап',
    icon: RefreshCw,
    badgeClass:
      'border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  },
};

export function TasksPage() {
  const isLoading = useCrmStore((s) => s.isLoading);
  const tasks = useCrmStore((s) => s.tasks);
  const clients = useCrmStore((s) => s.clients);
  const deals = useCrmStore((s) => s.deals);
  const globalSearch = useCrmStore((s) => s.globalSearch);
  const toggleTask = useCrmStore((s) => s.toggleTask);
  const addTask = useCrmStore((s) => s.addTask);
  const deleteTask = useCrmStore((s) => s.deleteTask);

  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'completed'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<TaskType>('meeting');
  const [dueDate, setDueDate] = useState('2026-12-12');
  const [dueTime, setDueTime] = useState('15:00');
  const [clientId, setClientId] = useState('');
  const [dealId, setDealId] = useState('');

  const filteredTasks = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'open' && !t.completed) ||
        (statusFilter === 'completed' && t.completed);
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        (t.clientName ?? '').toLowerCase().includes(q) ||
        (t.dealTitle ?? '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [tasks, statusFilter, globalSearch]);

  const handleCreateTask = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const selectedClient = clients.find((c) => c.id === clientId);
    const selectedDeal = deals.find((d) => d.id === dealId);

    addTask({
      title: title.trim(),
      type,
      dueDate,
      dueTime,
      clientId: selectedClient?.id,
      clientName: selectedClient?.company,
      dealId: selectedDeal?.id,
      dealTitle: selectedDeal?.title,
    });

    setTitle('');
    setType('meeting');
    setDueDate('2026-12-12');
    setDueTime('15:00');
    setClientId('');
    setDealId('');
    setIsModalOpen(false);
  };

  const fieldClass =
    'w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-zinc-500';

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-14 rounded-xl bg-zinc-100 dark:bg-[#111113]" />
        <Skeleton className="h-96 rounded-xl bg-zinc-100 dark:bg-[#111113]" />
      </div>
    );
  }

  const openCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Задачи и спринты
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Ревью макетов, звонки с заказчиками и контрольные точки по проектам
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <Plus className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
          <span>Новая задача</span>
        </button>
      </div>

      {/* Фильтры */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-[#27272A] dark:bg-[#111113]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Все (${tasks.length})` },
              { id: 'open', label: `В работе (${openCount})` },
              { id: 'completed', label: `Выполнено (${tasks.length - openCount})` },
            ] as const
          ).map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`tabular-nums rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-400 dark:hover:bg-[#18181B]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="tabular-nums font-mono text-[11px] text-zinc-500">
          Активных задач: {openCount}
        </div>
      </div>

      {/* Список задач */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 px-4 py-14 text-center dark:border-zinc-800 dark:bg-[#111113]/40">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            По выбранному фильтру задач нет
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Переключите фильтр или добавьте новую контрольную точку по проекту
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/70 dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
          {filteredTasks.map((task) => {
            const typeMeta = TASK_TYPE_META[task.type];
            const TypeIcon = typeMeta.icon;
            return (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className="flex cursor-pointer flex-col justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-zinc-100/80 dark:hover:bg-[#18181B]/80 sm:flex-row sm:items-center sm:px-5"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    className="mt-0.5 shrink-0 text-zinc-400 transition-colors hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200"
                    aria-label="Переключить статус задачи"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div
                      className={`text-[13px] font-medium ${
                        task.completed
                          ? 'line-through text-zinc-400 dark:text-zinc-500'
                          : 'text-zinc-900 dark:text-zinc-100'
                      }`}
                    >
                      {task.title}
                    </div>
                    {(task.clientName || task.dealTitle) && (
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500">
                        {task.clientName && <span>{task.clientName}</span>}
                        {task.clientName && task.dealTitle && <span>•</span>}
                        {task.dealTitle && (
                          <span className="truncate">{task.dealTitle}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-7 sm:pl-0">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-[11px] font-medium ${typeMeta.badgeClass}`}
                  >
                    <TypeIcon className="h-3 w-3" />
                    {typeMeta.label}
                  </span>

                  <span className="tabular-nums inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                    <Calendar className="h-3 w-3" />
                    {formatDate(task.dueDate)}
                    {task.dueTime && (
                      <>
                        <Clock className="ml-1 h-3 w-3" />
                        {task.dueTime}
                      </>
                    )}
                  </span>

                    <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTask(task.id);
                    }}
                    className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
                    title="Удалить задачу"
                    aria-label="Удалить задачу"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>

                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Новая задача"
        description="Задача появится в общем списке и в счётчике бокового меню."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Суть задачи *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Провести ревью дизайн-системы с клиентом"
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Тип
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as TaskType)}
                className={fieldClass}
              >
                <option value="meeting">Демо / Встреча</option>
                <option value="call">Созвон</option>
                <option value="email">Материалы / Смета</option>
                <option value="follow_up">Фоллоу-ап</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Дата
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`tabular-nums font-mono ${fieldClass}`}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Время
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className={`tabular-nums font-mono ${fieldClass}`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Клиент
              </label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className={fieldClass}
              >
                <option value="">Без привязки</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Проект
              </label>
              <select
                value={dealId}
                onChange={(e) => setDealId(e.target.value)}
                className={fieldClass}
              >
                <option value="">Без привязки</option>
                {deals.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-[#27272A]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="rounded-lg border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-[#27272A] dark:bg-[#111113] dark:text-zinc-300 dark:hover:bg-[#18181B]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              Создать задачу
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}