// ─── User & Auth ──────────────────────────────────────────────────────────────

export type AppRole = 'admin' | 'banking' | 'business' | 'supervisor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: AppRole;
  businessUnit: string | null;
  department: string;
  status: 'active' | 'inactive';
  createdAt: string;
  lastLogin: string | null;
  avatar: string;
}

// ─── DSL / Column Config ──────────────────────────────────────────────────────

export type FieldPermission = 'READ_ONLY' | 'READ_WRITE' | 'HIDDEN';
export type FieldSource = 'system' | 'tagging' | 'manual' | 'manual-banking' | 'manual-supervisor' | 'dropdown';
export type FieldType =
  | 'task-id' | 'badge-status' | 'badge-type' | 'badge-drcr'
  | 'ageing' | 'text' | 'text-sub' | 'date' | 'mono'
  | 'amount' | 'plain-amount' | 'unallocated' | 'variance' | 'alloc-amount'
  | 'currency-badge' | 'narrative' | 'truncated-text' | 'assignee'
  | 'match-id' | 'default';

export interface DslColumn {
  fieldId: string;
  key: string;
  dataKey: string;
  label: string;
  fieldType: FieldType | string;
  sortable: boolean;
  isHeader: boolean;
  permission: FieldPermission;
  writable: boolean;
  mandatory: boolean;
  description: string;
  source: FieldSource;
  subKey?: string;
  align?: 'left' | 'right';
  render?: (tx: Transaction) => React.ReactNode;
}

export interface Tab {
  id: string;
  label: string;
  type: string;
  title: string;
}

// ─── Transaction ──────────────────────────────────────────────────────────────

export interface Transaction {
  id: string;
  taskId: string;
  type: string;
  workflowStatus: string;
  statusFromSystem?: string;
  currency: string;
  drCr: string;
  entity?: string;
  accountCurrency?: string;
  assignedToUserId?: string;
  assignedToName?: string;
  assignedToBU?: string;
  narrative?: string;
  description?: string;
  totalAmount?: number;
  amount?: number;
  date?: string;
  businessUnit?: string;
  bankAccount?: string;
  ageingDays?: number;
  assignedTo?: string;
  responsibleTeam?: string;
  statusUserUpdated?: string;
  transactionId?: string;
  matchIdRef?: string;
  varianceAmount?: number;
  unallocatedValue?: number;
  isSplitParent?: boolean;
  comments?: Comment[];
  auditLog?: AuditEntry[];
  [key: string]: unknown;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  mentions: string[];
  timestamp: string;
}

export interface AuditEntry {
  id: string;
  action: string;
  userId: string;
  userName: string;
  details: string;
  timestamp: string;
}

// ─── Criteria / Filter ────────────────────────────────────────────────────────

export interface FilterCriterion {
  fieldId: string;
  fieldLabel: string;
  operator: string;
  operatorLabel: string;
  value: string | number | (string | number)[];
  displayValue: string;
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}
