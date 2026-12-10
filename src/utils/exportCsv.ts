import { Client, ClientStatus } from '../types/crm';

const STATUS_LABELS: Record<ClientStatus, string> = {
  active: 'Активный',
  sleeping: 'Спящий',
  vip: 'VIP',
};

export function exportClientsToCsv(clients: Client[], filename = 'studioflow-clients.csv'): void {
  const headers = [
    'ID',
    'Имя контакта',
    'Компания',
    'Email',
    'Телефон',
    'Статус',
    'LTV (₽)',
    'Кол-во сделок',
    'Последний контакт',
  ];

  const escapeCell = (val: string | number): string => {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = clients.map((c) =>
    [
      c.id,
      c.name,
      c.company,
      c.email,
      c.phone,
      STATUS_LABELS[c.status],
      c.ltv,
      c.dealsCount,
      c.lastContact,
    ]
      .map(escapeCell)
      .join(';')
  );

  const csvContent = '\uFEFF' + [headers.map(escapeCell).join(';'), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}