import React, { createContext, useContext, useMemo, useState } from 'react';

const AppStateContext = createContext(null);

export const AppStateProvider = ({ children }) => {
  const [selectedState, setSelectedState] = useState(null); // { code, name }

  const value = useMemo(() => ({ selectedState, setSelectedState }), [selectedState]);
  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
};
