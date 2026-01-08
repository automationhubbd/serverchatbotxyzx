
import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

type SnackbarType = 'success' | 'error' | 'warning' | 'info';

interface SnackbarContextType {
  showSnackbar: (message: string, type?: SnackbarType) => void;
}

const SnackbarContext = createContext<SnackbarContextType | undefined>(undefined);

export const useSnackbar = () => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return context;
};

export const SnackbarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [snackbars, setSnackbars] = useState<{ id: number; message: string; type: SnackbarType }[]>([]);

  const showSnackbar = useCallback((message: string, type: SnackbarType = 'info') => {
    const id = Date.now();
    setSnackbars((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setSnackbars((prev) => prev.filter((snack) => snack.id !== id));
    }, 5000);
  }, []);

  const removeSnackbar = (id: number) => {
    setSnackbars((prev) => prev.filter((snack) => snack.id !== id));
  };

  return (
    <SnackbarContext.Provider value={{ showSnackbar }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
        {snackbars.map((snack) => (
          <div
            key={snack.id}
            className={`
              pointer-events-auto
              flex items-center gap-3 min-w-[300px] max-w-md p-4 rounded-xl shadow-2xl border backdrop-blur-xl animate-in slide-in-from-right-full duration-300
              ${snack.type === 'success' ? 'bg-[#0f172a]/90 border-green-500/30 text-green-400' : ''}
              ${snack.type === 'error' ? 'bg-[#0f172a]/90 border-red-500/30 text-red-400' : ''}
              ${snack.type === 'warning' ? 'bg-[#0f172a]/90 border-orange-500/30 text-orange-400' : ''}
              ${snack.type === 'info' ? 'bg-[#0f172a]/90 border-blue-500/30 text-blue-400' : ''}
            `}
          >
            <div className={`
              p-2 rounded-full flex-shrink-0
              ${snack.type === 'success' ? 'bg-green-500/10' : ''}
              ${snack.type === 'error' ? 'bg-red-500/10' : ''}
              ${snack.type === 'warning' ? 'bg-orange-500/10' : ''}
              ${snack.type === 'info' ? 'bg-blue-500/10' : ''}
            `}>
              {snack.type === 'success' && <CheckCircle className="w-5 h-5" />}
              {snack.type === 'error' && <AlertCircle className="w-5 h-5" />}
              {snack.type === 'warning' && <AlertTriangle className="w-5 h-5" />}
              {snack.type === 'info' && <Info className="w-5 h-5" />}
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm">{snack.type.charAt(0).toUpperCase() + snack.type.slice(1)}</p>
              <p className="text-xs text-slate-300 mt-0.5">{snack.message}</p>
            </div>
            <button onClick={() => removeSnackbar(snack.id)} className="text-slate-500 hover:text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </SnackbarContext.Provider>
  );
};
