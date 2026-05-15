import React, { useEffect, useRef, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info' | 'progress';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  detail?: string;
  progress?: number; // 0-1 for progress bar
}

interface ToastContextProps {
  toasts: Toast[];
  showToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextProps | undefined>(undefined);

export const useToast = () => {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timeoutRefs = useRef<Record<string, number>>({});

  const showToast = (toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...toast, id }]);
    if (toast.type !== 'progress') {
      timeoutRefs.current[id] = setTimeout(() => removeToast(id), 4000);
    }
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timeoutRefs.current[id]) {
      clearTimeout(timeoutRefs.current[id]);
      delete timeoutRefs.current[id];
    }
  };

  useEffect(() => () => {
    Object.values(timeoutRefs.current).forEach(clearTimeout);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast }}>
      {children}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <div className="toast-message">{toast.message}</div>
            {toast.detail && <div className="toast-detail">{toast.detail}</div>}
            {toast.type === 'progress' && (
              <div className="toast-progress-bar">
                <div className="toast-progress" style={{ width: `${(toast.progress ?? 0) * 100}%` }} />
              </div>
            )}
            <button className="toast-close" onClick={() => removeToast(toast.id)}>&times;</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
