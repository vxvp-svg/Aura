import { useSelector, useDispatch } from 'react-redux';
import { AnimatePresence, motion } from 'framer-motion';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle, FiX } from 'react-icons/fi';
import { removeToast } from '../../redux/uiSlice';

const icons = {
  success: <FiCheckCircle className="text-emerald-400 text-xl" />,
  error: <FiAlertCircle className="text-rose-400 text-xl" />,
  info: <FiInfo className="text-blue-400 text-xl" />,
  warning: <FiAlertTriangle className="text-amber-400 text-xl" />,
};

const borders = {
  success: 'border-l-emerald-400',
  error: 'border-l-rose-400',
  info: 'border-l-blue-400',
  warning: 'border-l-amber-400',
};

const ToastContainer = () => {
  const toasts = useSelector((s) => s.ui.toasts);
  const dispatch = useDispatch();

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 80, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className={`pointer-events-auto flex items-start gap-3 min-w-72 max-w-sm px-4 py-3 rounded-xl
              glass-card border-l-4 ${borders[t.type]} shadow-2xl`}
          >
            <span className="mt-0.5 shrink-0">{icons[t.type]}</span>
            <p className="flex-1 text-sm font-medium text-slate-800 dark:text-slate-100 leading-snug">
              {t.message}
            </p>
            <button
              onClick={() => dispatch(removeToast(t.id))}
              className="shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <FiX />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
