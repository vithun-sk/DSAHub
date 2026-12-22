import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  loadCoreDataset,
  loadCompanyMappings,
  loadQuestionCompanies,
} from '../services/datasetService.js';

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [companyMappings, setCompanyMappings] = useState(null);
  const [questionCompanies, setQuestionCompanies] = useState(null);

  useEffect(() => {
    let active = true;
    loadCoreDataset()
      .then((core) => {
        if (!active) return;
        setData(core);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Unable to load dataset.');
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const ensureCompanyMappings = useCallback(async () => {
    if (companyMappings) return companyMappings;
    const loaded = await loadCompanyMappings();
    setCompanyMappings(loaded);
    return loaded;
  }, [companyMappings]);

  const ensureQuestionCompanies = useCallback(async () => {
    if (questionCompanies) return questionCompanies;
    const loaded = await loadQuestionCompanies();
    setQuestionCompanies(loaded);
    return loaded;
  }, [questionCompanies]);

  const retryLoad = useCallback(() => {
    setLoading(true);
    setError(null);
    loadCoreDataset()
      .then((core) => {
        setData(core);
        setLoading(false);
      })
      .catch((err) => {
        setError(err?.message || 'Unable to load dataset.');
        setLoading(false);
      });
  }, []);

  return (
    <DataContext.Provider
      value={{
        data,
        loading,
        error,
        retryLoad,
        companyMappings,
        questionCompanies,
        ensureCompanyMappings,
        ensureQuestionCompanies,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}
