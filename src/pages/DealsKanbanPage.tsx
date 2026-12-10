import { DragEvent, SyntheticEvent, useMemo, useState } from 'react';
import {
  Building2,
  GripVertical,
  MessageSquare,
  Plus,
  Send,
} from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Drawer } from '../components/ui/Drawer';
import { Skeleton } from '../components/ui/Skeleton';
import { STAGE_CONFIG } from '../data/mockData';
import { useCrmStore } from '../store/useCrmStore';
import { Deal, DealPriority, DealStage } from '../types/crm';
import { formatCurrency, formatDate } from '../utils/formatters';

const STAGES_ORDER: DealStage[] = ['lead', 'negotiation', 'proposal', 'closed'];

const PRIORITY_META: Record<DealPriority, { label: string; badgeClass: string }> = {
  low: {
    label: 'Низкий',
    badgeClass:
      'border border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400',
  },
  medium: {
    label: 'Средний',
    badgeClass:
      'border border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
  },
  high: {
    label: 'Высокий',
    badgeClass:
      'border border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
  },
};

export function DealsKanbanPage() {
  const isLoading = useCrmStore((s) => s.isLoading);
  const deals = useCrmStore((s) => s.deals);
  const globalSearch = useCrmStore((s) => s.globalSearch);
  const moveDealStage = useCrmStore((s) => s.moveDealStage);
  const updateDeal = useCrmStore((s) => s.updateDeal);
  const addDealComment = useCrmStore((s) => s.addDealComment);
  const setQuickDealModalOpen = useCrmStore((s) => s.setQuickDealModalOpen);

  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<DealStage | null>(null);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editStage, setEditStage] = useState<DealStage>('lead');
  const [editPriority, setEditPriority] = useState<DealPriority>('medium');
  const [editProgress, setEditProgress] = useState('0');
  const [editDescription, setEditDescription] = useState('');
  const [commentText, setCommentText] = useState('');

  const filteredDeals = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return deals;
    return deals.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.clientName.toLowerCase().includes(q) ||
        d.assignee.name.toLowerCase().includes(q)
    );
  }, [deals, globalSearch]);

  const selectedDeal = useMemo(
    () => deals.find((d) => d.id === selectedDealId) ?? null,
    [deals, selectedDealId]
  );

  const openDealDrawer = (deal: Deal) => {
    setSelectedDealId(deal.id);
    setEditTitle(deal.title);
    setEditAmount(String(deal.amount));
    setEditStage(deal.stage);
    setEditPriority(deal.priority);
    setEditProgress(String(deal.progress));
    setEditDescription(deal.description ?? '');
    setCommentText('');
  };

  const handleSaveDeal = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!selectedDeal || !editTitle.trim()) return;
    const numericAmount = Math.max(0, Number(editAmount) || 0);
    const numericProgress = Math.min(100, Math.max(0, Number(editProgress) || 0));

    updateDeal(selectedDeal.id, {
      title: editTitle.trim(),
      amount: numericAmount,
      stage: editStage,
      priority: editPriority,
      progress: editStage === 'closed' ? 100 : numericProgress,
      description: editDescription.trim(),
    });
    setSelectedDealId(null);
  };

  const handleAddComment = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!selectedDeal || !commentText.trim()) return;
    addDealComment(selectedDeal.id, commentText);
    setCommentText('');
  };

  const handleDragStart = (e: DragEvent<HTMLDivElement>, dealId: string) => {
    setDraggedDealId(dealId);
    e.dataTransfer.setData('text/plain', dealId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, stage: DealStage) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stage) setDragOverStage(stage);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, targetStage: DealStage) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedDealId;
    if (id) {
      moveDealStage(id, targetStage);
    }
    setDraggedDealId(null);
    setDragOverStage(null);
  };

  const handleDragEnd = () => {
    setDraggedDealId(null);
    setDragOverStage(null);
  };

  const fieldClass =
    'w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-zinc-500';

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((col) => (
          <Skeleton
            key={col}
            className="h-[520px] rounded-xl border border-zinc-200 bg-zinc-100 dark:border-[#27272A] dark:bg-[#111113]"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Воронка продаж
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Перетаскивайте карточки между этапами для обновления статуса и прогноза выручки
          </p>
        </div>

        <button
          onClick={() => setQuickDealModalOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Plus className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
          <span>Добавить сделку</span>
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES_ORDER.map((stage) => {
          const meta = STAGE_CONFIG[stage];
          const stageDeals = filteredDeals.filter((d) => d.stage === stage);
          const totalSum = stageDeals.reduce((sum, d) => sum + d.amount, 0);
          const isOver = dragOverStage === stage;

          return (
            <div
              key={stage}
              onDragOver={(e) => handleDragOver(e, stage)}
              onDragLeave={() => setDragOverStage(null)}
              onDrop={(e) => handleDrop(e, stage)}
              className={`flex min-h-[500px] flex-col rounded-xl border border-t-2 ${meta.colorClass} p-3 transition-colors ${
                isOver
                  ? 'border-zinc-400 bg-zinc-100 dark:border-zinc-600 dark:bg-zinc-900/90'
                  : 'border-zinc-200 bg-zinc-50/80 dark:border-[#27272A] dark:bg-[#111113]'
              }`}
            >
              <div className="mb-3 px-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {meta.label}
                  </span>
                  <span className="tabular-nums rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-zinc-600 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-400">
                    {stageDeals.length}
                  </span>
                </div>
                <div className="mt-1 font-mono text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
                  {formatCurrency(totalSum)}
                </div>
              </div>

              <div className="flex-1 space-y-2.5">
                {stageDeals.length === 0 ? (
                  <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white/60 px-4 text-center text-xs text-zinc-400 dark:border-zinc-800 dark:bg-[#09090B]/40 dark:text-zinc-500">
                    Перетащите проект сюда или создайте новый
                  </div>
                ) : (
                  stageDeals.map((deal) => {
                    const priorityMeta = PRIORITY_META[deal.priority];
                    const isDragging = draggedDealId === deal.id;

                    return (
                      <div
                        key={deal.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, deal.id)}
                        onDragEnd={handleDragEnd}
                        onClick={() => openDealDrawer(deal)}
                        className={`group cursor-pointer rounded-lg border border-zinc-200 bg-white p-3.5 transition-all hover:border-zinc-300 hover:bg-zinc-50/80 dark:border-[#27272A] dark:bg-[#09090B] dark:hover:border-zinc-700 dark:hover:bg-zinc-900/70 ${
                          isDragging ? 'scale-98 opacity-40' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Badge className={priorityMeta.badgeClass}>
                            {priorityMeta.label}
                          </Badge>
                          <GripVertical className="h-4 w-4 shrink-0 text-zinc-300 transition-colors group-hover:text-zinc-500 dark:text-zinc-700" />
                        </div>

                        <h3 className="mt-2.5 text-[13px] font-medium leading-snug text-zinc-900 transition-colors group-hover:text-black dark:text-zinc-100 dark:group-hover:text-white">
                          {deal.title}
                        </h3>

                        <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                          <Building2 className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-600" />
                          <span className="truncate">{deal.clientName}</span>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 dark:border-[#27272A]/80">
                          <div className="flex items-center gap-2">
                            <span className="tabular-nums font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                              {formatCurrency(deal.amount)}
                            </span>

                            {deal.comments.length > 0 && (
                              <span className="tabular-nums inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                                <MessageSquare className="h-3 w-3" />
                                {deal.comments.length}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <div
                              className="flex items-center gap-1.5"
                              title={`Готовность: ${deal.progress}%`}
                            >
                              <div className="h-1.5 w-11 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-900">
                                <div
                                  className={`h-full rounded-full transition-all ${
                                    deal.progress === 100
                                      ? 'bg-emerald-500 dark:bg-emerald-400'
                                      : 'bg-zinc-600 dark:bg-zinc-400'
                                  }`}
                                  style={{ width: `${deal.progress}%` }}
                                />
                              </div>
                              <span className="tabular-nums font-mono text-[10px] text-zinc-500">
                                {deal.progress}%
                              </span>
                            </div>

                            <span
                              title={`${deal.assignee.name} — ${deal.assignee.role}`}
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-semibold ${deal.assignee.avatarClass}`}
                            >
                              {deal.assignee.initials}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Drawer
        open={Boolean(selectedDeal)}
        onClose={() => setSelectedDealId(null)}
        title={selectedDeal?.title ?? 'Детали проекта'}
        subtitle={
          selectedDeal
            ? `Клиент: ${selectedDeal.clientName} • Создана ${formatDate(selectedDeal.createdAt)}`
            : undefined
        }
      >
        {selectedDeal && (
          <div className="space-y-6">
            <form onSubmit={handleSaveDeal} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Название проекта
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Бюджет (₽)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    required
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className={`tabular-nums font-mono ${fieldClass}`}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Готовность (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={5}
                    required
                    value={editProgress}
                    onChange={(e) => setEditProgress(e.target.value)}
                    className={`tabular-nums font-mono ${fieldClass}`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Этап воронки
                  </label>
                  <select
                    value={editStage}
                    onChange={(e) => setEditStage(e.target.value as DealStage)}
                    className={fieldClass}
                  >
                    {STAGES_ORDER.map((st) => (
                      <option key={st} value={st}>
                        {STAGE_CONFIG[st].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Приоритет
                  </label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as DealPriority)}
                    className={fieldClass}
                  >
                    <option value="low">Низкий</option>
                    <option value="medium">Средний</option>
                    <option value="high">Высокий</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Описание и договорённости
                </label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="Краткие детали проекта, состав спринта, дедлайн..."
                  className={fieldClass}
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                >
                  Сохранить изменения
                </button>
              </div>
            </form>

            <div className="border-t border-zinc-200 pt-5 dark:border-[#27272A]">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                История и комментарии ({selectedDeal.comments.length})
              </h3>

              <div className="mb-4 max-h-56 space-y-2.5 overflow-y-auto pr-1">
                {selectedDeal.comments.length === 0 ? (
                  <p className="text-xs text-zinc-500">
                    Комментариев пока нет. Оставьте первую заметку по проекту ниже.
                  </p>
                ) : (
                  selectedDeal.comments.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]"
                    >
                      <div className="mb-1 flex items-center justify-between text-zinc-500">
                        <span className="font-medium text-zinc-800 dark:text-zinc-300">
                          {c.author}
                        </span>
                        <span className="tabular-nums font-mono text-[11px]">
                          {c.createdAt}
                        </span>
                      </div>
                      <p className="leading-relaxed text-zinc-700 dark:text-zinc-200">
                        {c.text}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Написать комментарий..."
                  className={`flex-1 ${fieldClass}`}
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 px-3.5 py-2 text-zinc-700 transition-colors hover:bg-zinc-200 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-white"
                  aria-label="Отправить комментарий"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}