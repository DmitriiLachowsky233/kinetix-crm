import { SyntheticEvent, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Download,
  Mail,
  Phone,
  Plus,
  Search,
  UserPlus,
  Users,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { useCrmStore } from '../store/useCrmStore';
import { ClientStatus } from '../types/crm';
import { exportClientsToCsv } from '../utils/exportCsv';
import { formatCurrency, formatDate } from '../utils/formatters';

const STATUS_META: Record<ClientStatus, { label: string; badgeClass: string }> = {
  active: {
    label: 'Активный',
    badgeClass:
      'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  },
  sleeping: {
    label: 'Спящий',
    badgeClass:
      'border border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400',
  },
  vip: {
    label: 'VIP',
    badgeClass:
      'border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  },
};

export function ClientsPage() {
  const isLoading = useCrmStore((s) => s.isLoading);
  const clients = useCrmStore((s) => s.clients);
  const globalSearch = useCrmStore((s) => s.globalSearch);
  const addClient = useCrmStore((s) => s.addClient);
  const pushToast = useCrmStore((s) => s.pushToast);

  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientStatus>('all');
  const [ltvSortOrder, setLtvSortOrder] = useState<'desc' | 'asc'>('desc');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<ClientStatus>('active');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const filteredClients = useMemo(() => {
    const query = (localSearch || globalSearch).trim().toLowerCase();

    return clients
      .filter((c) => {
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
        const matchesQuery =
          !query ||
          c.name.toLowerCase().includes(query) ||
          c.company.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => (ltvSortOrder === 'desc' ? b.ltv - a.ltv : a.ltv - b.ltv));
  }, [clients, localSearch, globalSearch, statusFilter, ltvSortOrder]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) {
      errors.name = 'Введите имя контакта (минимум 2 символа)';
    }
    if (!company.trim()) {
      errors.company = 'Укажите название компании или проекта';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Введите корректный email';
    }
    if (phone.trim().replace(/\D/g, '').length < 10) {
      errors.phone = 'Введите корректный номер телефона';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateClient = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    addClient({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      status,
    });

    setName('');
    setCompany('');
    setEmail('');
    setPhone('');
    setStatus('active');
    setFormErrors({});
    setIsModalOpen(false);
  };

  const handleExport = () => {
    if (filteredClients.length === 0) {
      pushToast({
        title: 'Нечего экспортировать',
        description: 'По текущему фильтру список клиентов пуст',
      });
      return;
    }
    exportClientsToCsv(filteredClients);
    pushToast({
      title: 'CSV-файл сформирован',
      description: `Выгружено записей: ${filteredClients.length}`,
      variant: 'success',
    });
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

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            База клиентов
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Управление контактами, сегментация по статусам и контроль LTV
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Экспорт CSV</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
            <span>Новый клиент</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3.5 dark:border-[#27272A] dark:bg-[#111113] md:flex-row md:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Фильтр по имени, компании или email..."
            className="w-full rounded-lg border border-zinc-200 bg-white py-1.5 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'Все' },
              { id: 'vip', label: 'VIP' },
              { id: 'active', label: 'Активные' },
              { id: 'sleeping', label: 'Спящие' },
            ] as const
          ).map((tab) => {
            const isActive = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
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
      </div>

      {filteredClients.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 px-4 py-16 text-center dark:border-zinc-800 dark:bg-[#111113]/40">
          <div className="mb-3 rounded-lg border border-zinc-200 bg-white p-3 text-zinc-400 dark:border-[#27272A] dark:bg-[#09090B]">
            <Users className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Клиенты не найдены
          </h3>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Попробуйте сбросить фильтр статуса, изменить поисковый запрос или добавьте нового клиента.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/70 dark:border-[#27272A] dark:bg-[#111113]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-100/70 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:border-[#27272A] dark:bg-[#09090B]/60">
                  <th className="px-5 py-3">Клиент / Компания</th>
                  <th className="px-4 py-3">Контакты</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3">
                    <button
                      onClick={() =>
                        setLtvSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))
                      }
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-zinc-900 dark:hover:text-zinc-200"
                    >
                      <span>LTV (Выручка)</span>
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Сделок</th>
                  <th className="px-5 py-3 text-right">Последний контакт</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 text-xs dark:divide-[#27272A]/70">
                {filteredClients.map((client) => {
                  const statusMeta = STATUS_META[client.status];
                  return (
                    <tr
                      key={client.id}
                      className="transition-colors hover:bg-zinc-100/80 dark:hover:bg-[#18181B]/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-zinc-900 dark:text-zinc-100">
                          {client.name}
                        </div>
                        <div className="mt-0.5 text-[11px] text-zinc-500">
                          {client.company}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 text-xs text-zinc-600 dark:text-zinc-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                            {client.email}
                          </span>
                          <span className="tabular-nums inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                            <Phone className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
                            {client.phone}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge className={statusMeta.badgeClass}>{statusMeta.label}</Badge>
                      </td>
                      <td className="tabular-nums px-4 py-3.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(client.ltv)}
                      </td>
                      <td className="tabular-nums px-4 py-3.5 font-mono text-zinc-600 dark:text-zinc-300">
                        {client.dealsCount}
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-right font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatDate(client.lastContact)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Добавить нового клиента"
        description="Карточка клиента появится в общей базе и станет доступна при создании сделок."
      >
        <form onSubmit={handleCreateClient} className="space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Имя и фамилия *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Даниил Кравцов"
                className={fieldClass}
              />
              {formErrors.name && (
                <p className="mt-1 text-xs text-rose-500">{formErrors.name}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Компания *
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="FinPulse"
                className={fieldClass}
              />
              {formErrors.company && (
                <p className="mt-1 text-xs text-rose-500">{formErrors.company}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@company.ru"
                className={fieldClass}
              />
              {formErrors.email && (
                <p className="mt-1 text-xs text-rose-500">{formErrors.email}</p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Телефон *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (999) 123-45-67"
                className={`tabular-nums font-mono ${fieldClass}`}
              />
              {formErrors.phone && (
                <p className="mt-1 text-xs text-rose-500">{formErrors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Сегмент / Статус
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ClientStatus)}
              className={fieldClass}
            >
              <option value="active">Активный</option>
              <option value="vip">VIP-клиент</option>
              <option value="sleeping">Спящий</option>
            </select>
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Создать клиента
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}