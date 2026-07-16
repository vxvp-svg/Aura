import { Link } from 'react-router-dom';
import { FiAlertTriangle, FiArrowRight } from 'react-icons/fi';
import AppLayout from '../components/layout/AppLayout';

const NotFoundPage = () => {
  return (
    <AppLayout>
      <div className="max-w-md mx-auto px-4 py-24 text-center">
        <FiAlertTriangle className="text-7xl text-amber-500 mx-auto mb-6" />
        <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2">Page Not Found</h1>
        <p className="text-slate-500 dark:text-slate-400 mb-8">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition shadow-lg shadow-blue-600/20"
        >
          Return Home
          <FiArrowRight />
        </Link>
      </div>
    </AppLayout>
  );
};

export default NotFoundPage;
