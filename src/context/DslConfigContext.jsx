import { createContext, useContext, useEffect, useState } from 'react';
import { getTransactionTypes, getColumnConfig } from '../services/api';
import { enrichColumns } from '../config/columnRenderers';
import { useAuth } from './AuthContext';

const DslConfigContext = createContext(null);

function buildTab(txType) {
  return {
    id:    txType.identifier,
    label: txType.label,
    type:  txType.identifier,
    title: txType.label,
  };
}

export function DslConfigProvider({ children }) {
  const { currentUser } = useAuth();

  const [tabs, setTabs]                   = useState([]);
  const [columnConfigs, setColumnConfigs] = useState({}); // { identifier: enrichedColumns[] }
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState('');

  useEffect(() => {
    if (!currentUser) {
      setTabs([]);
      setColumnConfigs({});
      return;
    }

    setLoading(true);
    setError('');

    getTransactionTypes()
      .then(types => {
        const builtTabs = types.map(buildTab);
        setTabs(builtTabs);
        // Fetch all column configs in parallel — one network round-trip per type
        return Promise.all(
          types.map(t =>
            getColumnConfig(t.identifier, currentUser.role)
              .then(cols => [t.identifier, enrichColumns(cols)])
          )
        );
      })
      .then(entries => setColumnConfigs(Object.fromEntries(entries)))
      .catch(e => setError(e.message || 'Failed to load DSL config'))
      .finally(() => setLoading(false));
  }, [currentUser?.id, currentUser?.role]); // re-runs only on login or role change

  return (
    <DslConfigContext.Provider value={{ tabs, columnConfigs, loading, error }}>
      {children}
    </DslConfigContext.Provider>
  );
}

export const useDslConfig = () => useContext(DslConfigContext);
