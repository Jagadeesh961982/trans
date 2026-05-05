import type { DslColumn } from '../types';

export declare function getTransactions(opts?: {
  page?: number; limit?: number; search?: string; identifier?: string;
  workflowStatus?: string; assignedToUserId?: string;
  fields?: string[]; appRole?: string; filters?: any[];
}): Promise<{ data: any[]; total: number; page: number; totalPages: number }>;

export declare function getTransactionTypes(): Promise<{ identifier: string; label: string }[]>;

export declare function getColumnConfig(transactionType: string, appRole: string): Promise<DslColumn[]>;
