import { createContext, useContext, ReactNode } from 'react';
import { useQuery, useQueries } from '@tanstack/react-query';
import {
  getTransactionTypes as getTypesFromApi,
  getColumnConfig    as getColumnsFromApi,
} from '../services/api';
import {
  getTransactionTypes as getTypesMock,
  getColumnConfig    as getColumnsMock,
} from '../services/mockApi';
import { enrichColumns } from '../config/columnRenderers';
import { useAuth } from './AuthContext';
import type { Tab, DslColumn } from '../types';

interface DslConfigContextValue {
  tabs:          Tab[];
  columnConfigs: Record<string, DslColumn[]>;
  loading:       boolean;
  error:         string;
}

const DslConfigContext = createContext<DslConfigContextValue | null>(null);

function buildTab(txType: { identifier: string; label: string }): Tab {
  return { id: txType.identifier, label: txType.label, type: txType.identifier, title: txType.label };
}

async function fetchTypes() {
  try { return await getTypesFromApi(); }
  catch { return getTypesMock(); }
}

async function fetchColumns(identifier: string, role: string) {
  try { return await getColumnsFromApi(identifier, role); }
  catch { return getColumnsMock(identifier, role); }
}

export function DslConfigProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();

  const typesQuery = useQuery({
    queryKey: ['transaction-types'],
    queryFn:  fetchTypes,
    enabled:  !!currentUser,
    staleTime: Infinity,
  });

  const types: { identifier: string; label: string }[] = typesQuery.data ?? [];

  const columnQueries = useQueries({
    queries: types.map(t => ({
      queryKey:  ['column-config', t.identifier, currentUser?.role ?? ''],
      queryFn:   () => fetchColumns(t.identifier, currentUser?.role ?? 'admin'),
      enabled:   !!currentUser && types.length > 0,
      staleTime: 5 * 60 * 1000,
      select:    (cols: any) => enrichColumns(cols),
    })),
  });

  const tabs: Tab[]                             = types.map(buildTab);
  const columnConfigs: Record<string, DslColumn[]> = {};
  types.forEach((t, i) => {
    if (columnQueries[i]?.data) columnConfigs[t.identifier] = columnQueries[i].data as DslColumn[];
  });

  const loading = typesQuery.isLoading || columnQueries.some(q => q.isLoading);
  const error   = typesQuery.error ? String((typesQuery.error as Error).message) : '';

  return (
    <DslConfigContext.Provider value={{ tabs, columnConfigs, loading, error }}>
      {children}
    </DslConfigContext.Provider>
  );
}

export const useDslConfig = (): DslConfigContextValue => {
  const ctx = useContext(DslConfigContext);
  if (!ctx) throw new Error('useDslConfig must be used within DslConfigProvider');
  return ctx;
};
