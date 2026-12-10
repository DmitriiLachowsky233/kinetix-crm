import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Filter } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '../components/ui/Skeleton';
import { STAGE_CONFIG } from '../data/mockData';
import { useCrmStore } from '../store/useCrmStore';
import { DealStage } from '../types/crm';
import { formatCurrency, formatDate } from '../utils/formatters';

type ChartMetric = 'revenue' | 'profit' | 'forecast';

const METRIC_META: Record<
  ChartMetric,
  { label: string; stroke: string; fillId: string; description: string }
> = {
  revenue: {
    label: 'Выручка',
    stroke: '#10b981',
    fillId: 'chartGradRevenue',
    description: 'Закрытые этапы дизайн-проектов и регулярные ретейнеры',
  },
  profit: {
    label: 'Прибыль',
    stroke: '#0ea5e9',
    fillId: 'chartGradProfit',
    description: 'Чистая прибыль студии после ФОТ команды и подрядчиков',
  },
  forecast: {
    label: 'Прогноз',
    stroke: '#71717a',
    fillId: 'chartGradForecast',
    description: 'Плановый объём поступлений с учётом вероятности закрытия',
  },
};

const STAGES_ORDER: DealStage[] = ['lead', 'negotiation', 'proposal', 'closed'];

export function DashboardPage() {
  const isLoading = useCrmStore((s) => s.isLoading);
  const isDark = useCrmStore((s) => s.isDark);
  const deals = useCrmStore((s) => s.deals);
  const revenueHistory = useCrmStore((s) => s.revenueHistory);
  const globalSearch = useCrmStore((s) => s.globalSearch);
  const setActiveTab = useCrmStore((s) => s.setActiveTab);

  const [selectedMetric, setSelectedMetric] = useState<ChartMetric>('revenue');
  const [stageFilter, setStageFilter] = useState<'all' | DealStage>('all');

  const chartData = useMemo(() => {
    const closedSum = deals
      .filter((d) => d.stage === 'closed')
      .reduce((acc, d) => acc + d.amount, 0);
    const liveDecRevenue = 1120000 + closedSum;
    const liveDecProfit = Math.round(liveDecRevenue * 0.43);

    return revenueHistory.map((item, idx) =>
      idx === revenueHistory.length - 1
        ? { ...item, revenue: liveDecRevenue, profit: liveDecProfit }
        : item
    );
  }, [deals, revenueHistory]);

  const currentMonth = chartData[chartData.length - 1] ?? {
    month: 'Дек',
    revenue: 1960000,
    profit: 842800,
    forecast: 1900000,
    dealsClosed: 6,
  };
  const prevMonth = chartData[chartData.length - 2] ?? {
    month: 'Нояб',
    revenue: 1740000,
    profit: 730800,
    forecast: 1680000,
    dealsClosed: 5,
  };

  const currentMetricValue = currentMonth[selectedMetric];
  const prevMetricValue = prevMonth[selectedMetric];
  const rawDelta = prevMetricValue
    ? ((currentMetricValue - prevMetricValue) / prevMetricValue) * 100
    : 0;
  const isPositiveDelta = rawDelta >= 0;
  const formattedDelta = `${isPositiveDelta ? '+' : ''}${rawDelta.toFixed(1)}%`;

  const marginPct = currentMonth.revenue
    ? ((currentMonth.profit / currentMonth.revenue) * 100).toFixed(1)
    : '0.0';

  const funnelSummary = useMemo(() => {
    const totalPipelineAmount = deals.reduce((sum, d) => sum + d.amount, 0);
    return {
      totalPipelineAmount,
      stages: STAGES_ORDER.map((stage) => {
        const items = deals.filter((d) => d.stage === stage);
        const amount = items.reduce((sum, d) => sum + d.amount, 0);
        const share = totalPipelineAmount
          ? Math.round((amount / totalPipelineAmount) * 100)
          : 0;
        return {
          stage,
          meta: STAGE_CONFIG[stage],
          count: items.length,
          amount,
          share,
        };
      }),
    };
  }, [deals]);

  const filteredProjects = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return deals.filter((deal) => {
      const matchesStage = stageFilter === 'all' || deal.stage === stageFilter;
      const matchesSearch =
        !q ||
        deal.title.toLowerCase().includes(q) ||
        deal.clientName.toLowerCase().includes(q) ||
        deal.assignee.name.toLowerCase().includes(q);
      return matchesStage && matchesSearch;
    });
  }, [deals, stageFilter, globalSearch]);

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <Skeleton className="h-[370px] rounded-xl bg-zinc-100 dark:bg-[#111113] xl:col-span-8" />
          <Skeleton className="h-[370px] rounded-xl bg-zinc-100 dark:bg-[#111113] xl:col-span-4" />
        </div>
        <Skeleton className="h-80 rounded-xl bg-zinc-100 dark:bg-[#111113]" />
      </div>
    );
  }

  const activeMetricMeta = METRIC_META[selectedMetric];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            Обзор студии
          </h1>
          <p className="mt-0.5 text-xs text-zinc-500">
            Финансовая динамика за 6 месяцев, загрузка продакшна и активные проекты
          </p>
        </div>
        <div className="tabular-nums font-mono text-[11px] text-zinc-500">
          Отчётный период: Июль — Декабрь 2026
        </div>
      </div>

      {/* Верхний асимметричный ряд */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Левый крупный блок: Выручка и график */}
        <section className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-[#27272A] dark:bg-[#111113] xl:col-span-8">
          <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-4 dark:border-[#27272A] sm:flex-row sm:items-start">
            <div>
              <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{activeMetricMeta.label} за декабрь</span>
                <span
                  className={`tabular-nums inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-mono text-[11px] font-medium ${
                    isPositiveDelta
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {isPositiveDelta ? (
                    <ArrowUpRight className="h-3 w-3" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" />
                  )}
                  {formattedDelta}
                </span>
              </div>

              <div className="tabular-nums mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
                {formatCurrency(currentMetricValue)}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
                <span>
                  Рентабельность:{' '}
                  <strong className="tabular-nums font-mono font-medium text-zinc-700 dark:text-zinc-300">
                    {marginPct}%
                  </strong>
                </span>
                <span>•</span>
                <span>
                  План месяца:{' '}
                  <strong className="tabular-nums font-mono font-medium text-zinc-700 dark:text-zinc-300">
                    {formatCurrency(currentMonth.forecast)}
                  </strong>
                </span>
              </div>
            </div>

            {/* Переключатель Выручка / Прибыль / Прогноз */}
            <div className="inline-flex self-start rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-[#27272A] dark:bg-[#09090B]">
              {(Object.keys(METRIC_META) as ChartMetric[]).map((metricKey) => {
                const active = selectedMetric === metricKey;
                return (
                  <button
                    key={metricKey}
                    onClick={() => setSelectedMetric(metricKey)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-zinc-900 text-white dark:bg-[#18181B] dark:text-zinc-100'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
                    }`}
                  >
                    {METRIC_META[metricKey].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={activeMetricMeta.fillId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={activeMetricMeta.stroke}
                      stopOpacity={isDark ? 0.22 : 0.16}
                    />
                    <stop
                      offset="100%"
                      stopColor={activeMetricMeta.stroke}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke={isDark ? '#27272A' : '#E4E4E7'}
                  strokeDasharray="2 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  stroke="#71717A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val: number) => `${(val / 1000000).toFixed(1)}M`}
                />
                <Tooltip
                  cursor={{ stroke: isDark ? '#3F3F46' : '#D4D4D8', strokeWidth: 1 }}
                  contentStyle={{
                    backgroundColor: isDark ? '#09090B' : '#FFFFFF',
                    borderColor: isDark ? '#27272A' : '#E4E4E7',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: isDark ? '#F4F4F5' : '#18181B',
                  }}
                  formatter={(value) => [
                    formatCurrency(Number(value ?? 0)),
                    activeMetricMeta.label,
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey={selectedMetric}
                  stroke={activeMetricMeta.stroke}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill={`url(#${activeMetricMeta.fillId})`}
                  activeDot={{ r: 4, strokeWidth: 0, fill: activeMetricMeta.stroke }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 text-[11px] text-zinc-500 dark:border-[#27272A]/70">
            <span>{activeMetricMeta.description}</span>
            <span className="tabular-nums font-mono text-zinc-600 dark:text-zinc-400">
              6 мес:{' '}
              {formatCurrency(
                chartData.reduce((acc, item) => acc + item[selectedMetric], 0)
              )}
            </span>
          </div>
        </section>

        {/* Правый компактный блок: Сводка по воронке */}
        <section className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-[#27272A] dark:bg-[#111113] xl:col-span-4">
          <div>
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-[#27272A]">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Сводка по воронке
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Распределение бюджета по этапам
                </p>
              </div>
              <button
                onClick={() => setActiveTab('deals')}
                className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-900 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-300 dark:hover:border-zinc-600 dark:hover:text-white"
              >
                <span>Канбан</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-xs text-zinc-500">Общий объём пайплайна</span>
              <span className="tabular-nums font-mono text-base font-semibold text-zinc-900 dark:text-zinc-100">
                {formatCurrency(funnelSummary.totalPipelineAmount)}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {funnelSummary.stages.map(({ stage, meta, count, amount, share }) => (
                <div key={stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-zinc-800 dark:text-zinc-200">
                        {meta.label}
                      </span>
                      <span className="tabular-nums rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-400">
                        {count}
                      </span>
                    </div>
                    <div className="tabular-nums font-mono text-zinc-700 dark:text-zinc-300">
                      {formatCurrency(amount)}{' '}
                      <span className="text-zinc-400 dark:text-zinc-500">({share}%)</span>
                    </div>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-[#09090B]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
                      style={{ width: `${Math.max(share, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-zinc-200 bg-white p-3 text-xs dark:border-[#27272A] dark:bg-[#09090B]">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Конверсия в продакшн</span>
              <span className="tabular-nums font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                {deals.length
                  ? `${Math.round(
                      (deals.filter((d) => d.stage === 'closed').length / deals.length) *
                        100
                    )}%`
                  : '0%'}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Таблица активных проектов */}
      <section className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50/70 dark:border-[#27272A] dark:bg-[#111113]">
        <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 p-4 dark:border-[#27272A] sm:flex-row sm:items-center sm:px-5">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Активные проекты студии
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              Текущие спринты, согласования и оценка новых брифов
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="mr-1 hidden h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500 sm:inline" />
            {(
              [
                { id: 'all', label: 'Все' },
                { id: 'closed', label: 'В работе' },
                { id: 'proposal', label: 'Согласование' },
                { id: 'negotiation', label: 'Прототип' },
                { id: 'lead', label: 'Новые' },
              ] as const
            ).map((filterItem) => {
              const isActive = stageFilter === filterItem.id;
              return (
                <button
                  key={filterItem.id}
                  onClick={() => setStageFilter(filterItem.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-zinc-900 text-white dark:border dark:border-zinc-700 dark:bg-[#18181B] dark:text-zinc-100'
                      : 'border border-transparent text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-[#18181B]/60 dark:hover:text-zinc-300'
                  }`}
                >
                  {filterItem.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              По выбранному фильтру проектов не найдено
            </p>
            <button
              onClick={() => setStageFilter('all')}
              className="mt-2 text-xs text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Сбросить фильтр статусов
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-100/70 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:border-[#27272A] dark:bg-[#09090B]/60">
                  <th className="px-5 py-3">Проект и клиент</th>
                  <th className="px-4 py-3">Ответственный</th>
                  <th className="px-4 py-3">Статус</th>
                  <th className="px-4 py-3">Прогресс</th>
                  <th className="px-4 py-3 text-right">Бюджет</th>
                  <th className="px-5 py-3 text-right">Дедлайн</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 text-xs dark:divide-[#27272A]/70">
                {filteredProjects.map((project) => {
                  const stageMeta = STAGE_CONFIG[project.stage];
                  return (
                    <tr
                      key={project.id}
                      onClick={() => setActiveTab('deals')}
                      className="cursor-pointer transition-colors hover:bg-zinc-100/80 dark:hover:bg-[#18181B]/80"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-zinc-900 dark:text-zinc-100">
                          {project.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-zinc-500">
                          {project.clientName}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[10px] font-semibold ${project.assignee.avatarClass}`}
                          >
                            {project.assignee.initials}
                          </span>
                          <div>
                            <div className="font-medium text-zinc-800 dark:text-zinc-200">
                              {project.assignee.name}
                            </div>
                            <div className="text-[10px] text-zinc-500">
                              {project.assignee.role}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`tabular-nums inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[11px] font-medium ${stageMeta.badgeClass}`}
                        >
                          {stageMeta.shortLabel}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex w-32 items-center gap-2.5">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-[#09090B]">
                            <div
                              className={`h-full rounded-full ${
                                project.progress === 100
                                  ? 'bg-emerald-500 dark:bg-emerald-400'
                                  : 'bg-zinc-700 dark:bg-zinc-300'
                              }`}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <span className="tabular-nums w-8 text-right font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                            {project.progress}%
                          </span>
                        </div>
                      </td>

                      <td className="tabular-nums px-4 py-3.5 text-right font-mono font-medium text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(project.amount)}
                      </td>

                      <td className="tabular-nums px-5 py-3.5 text-right font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                        {formatDate(project.deadline)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}