export type NavTab = 'dashboard' | 'deals' | 'clients' | 'tasks';

export type DealStage = 'lead' | 'negotiation' | 'proposal' | 'closed';

export type DealPriority = 'low' | 'medium' | 'high';

export interface ProjectAssignee {
  name: string;
  role: string;
  initials: string;
  avatarClass: string;
}

export interface DealComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Deal {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  amount: number;
  stage: DealStage;
  priority: DealPriority;
  progress: number;
  deadline: string;
  assignee: ProjectAssignee;
  createdAt: string;
  updatedAt: string;
  description?: string;
  comments: DealComment[];
}

export type ClientStatus = 'active' | 'sleeping' | 'vip';

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: ClientStatus;
  ltv: number;
  dealsCount: number;
  lastContact: string;
  createdAt: string;
}

export type TaskType = 'call' | 'meeting' | 'email' | 'follow_up';

export interface Task {
  id: string;
  title: string;
  dueDate: string; // Формат YYYY-MM-DD
  dueTime?: string; // Формат HH:mm
  completed: boolean;
  type: TaskType;
  clientId?: string;
  clientName?: string;
  dealId?: string;
  dealTitle?: string;
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  profit: number;
  forecast: number;
  dealsClosed: number;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'destructive';
}

export interface NotificationItem {
  id: string;
  title: string;
  time: string;
  read: boolean;
}

export interface CrmSnapshot {
  clients: Client[];
  deals: Deal[];
  tasks: Task[];
  revenueHistory: MonthlyRevenue[];
  notifications: NotificationItem[];
}