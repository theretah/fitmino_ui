import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

const PALETTE = {
  success: 'border-emerald-400/45 text-emerald-300',
  info: 'border-cyan-400/45 text-cyan-300',
  warning: 'border-amber-400/45 text-amber-300',
  error: 'border-rose-400/45 text-rose-300',
};

/** Provides showToast(msg, type) and askConfirm(title, message) -> Promise<boolean>. */
export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirm, setConfirm] = useState(null);
  const idRef = useRef(0);

  const showToast = useCallback((msg, type = 'success') => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400);
  }, []);

  const askConfirm = useCallback(
    (title, message) => new Promise((resolve) => setConfirm({ title, message, resolve })),
    []
  );

  const closeConfirm = (val) => {
    confirm?.resolve(val);
    setConfirm(null);
  };

  const value = useMemo(() => ({ showToast, askConfirm }), [showToast, askConfirm]);

  return (
    <UIContext.Provider value={value}>
      {children}

      {/* Toast stack */}
      <div className="fixed top-4 left-3 right-3 sm:left-6 sm:right-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto glass-card rounded-2xl px-4 py-3 border bg-obsidian-900/95 flex items-center gap-2.5 text-xs font-bold view-enter ${PALETTE[t.type] || PALETTE.success}`}
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ background: 'currentColor', boxShadow: '0 0 10px currentColor' }}
            />
            <span className="text-slate-100 leading-relaxed">{t.msg}</span>
          </div>
        ))}
      </div>

      {/* Confirm modal */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="glass-card rounded-3xl w-full max-w-sm p-6 border border-white/15 view-enter">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-white">{confirm.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{confirm.message}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 mt-6">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 transition"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className="px-5 py-2.5 rounded-2xl text-xs font-extrabold bg-rose-500 hover:bg-rose-400 text-white shadow-lg shadow-rose-500/30 transition"
              >
                تأیید و حذف
              </button>
            </div>
          </div>
        </div>
      )}
    </UIContext.Provider>
  );
}
