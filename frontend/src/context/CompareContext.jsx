import { createContext, useContext, useState, useEffect } from 'react';

const CompareContext = createContext();

const MAX_COMPARE_ITEMS = 4;

export function CompareProvider({ children }) {
  const [compareList, setCompareList] = useState(() => {
    const saved = localStorage.getItem('compareList');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('compareList', JSON.stringify(compareList));
  }, [compareList]);

  const addToCompare = (bike) => {
    if (compareList.length >= MAX_COMPARE_ITEMS) {
      return { success: false, message: `Maximum ${MAX_COMPARE_ITEMS} bikes can be compared` };
    }
    if (compareList.find(b => b._id === bike._id)) {
      return { success: false, message: 'Bike already in comparison' };
    }
    setCompareList([...compareList, bike]);
    return { success: true };
  };

  const removeFromCompare = (bikeId) => {
    setCompareList(compareList.filter(b => b._id !== bikeId));
  };

  const clearCompare = () => {
    setCompareList([]);
  };

  const isInCompare = (bikeId) => {
    return compareList.some(b => b._id === bikeId);
  };

  return (
    <CompareContext.Provider value={{
      compareList,
      addToCompare,
      removeFromCompare,
      clearCompare,
      isInCompare,
      maxItems: MAX_COMPARE_ITEMS,
    }}>
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
}
