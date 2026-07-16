import { FiCpu, FiShield, FiTrendingUp } from 'react-icons/fi';
import AppLayout from '../components/layout/AppLayout';

const AboutPage = () => {
  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-4 py-16 text-left font-sans">
        
        {/* Page Title & Header */}
        <div className="glass-card p-8 mb-12 text-center">
          <span className="text-xs font-bold tracking-widest uppercase text-primary bg-neutral-100 dark:bg-neutral-850 px-3 py-1 rounded-sm">
            Our Story &amp; Tech Stack
          </span>
          <h1 className="text-3xl font-extrabold text-neutral-900 uppercase mt-4">
            About AuraMart
          </h1>
          <p className="text-xs text-neutral-500 mt-2 max-w-xl mx-auto leading-relaxed">
            AuraMart is an advanced, AI-powered e-commerce portal combining high-density shopping layouts with smart personal stylist recommendations, visual image search, and sales demand predictions.
          </p>
        </div>

        {/* Pillars of AuraMart */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="glass-card p-6">
            <FiCpu className="text-2xl text-primary mb-4" />
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide mb-2">Smart Personalization</h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Our embedded collaborative filtering AI engines analyze your interactions to suggest items custom tailored for you.
            </p>
          </div>
          <div className="glass-card p-6">
            <FiShield className="text-2xl text-primary mb-4" />
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide mb-2">Secure Transactions</h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Encrypted checkouts using JWT credentials alongside native AI fraud checks block anomaly transaction patterns.
            </p>
          </div>
          <div className="glass-card p-6">
            <FiTrendingUp className="text-2xl text-primary mb-4" />
            <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide mb-2">Advanced Analytics</h3>
            <p className="text-xs text-neutral-500 leading-relaxed">
              Machine learning forecasts optimize supply chains by predicting future item demands and sales trends.
            </p>
          </div>
        </div>

        {/* Tech Stack Details */}
        <div className="glass-card p-8">
          <h2 className="text-lg font-bold text-neutral-900 mb-6 uppercase tracking-wide text-center">THE ARCHITECTURAL CORE</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              'React 19', 'Django REST Framework', 'Redux Toolkit', 'Celery & Redis',
              'SQLite / PostgreSQL', 'Tailwind CSS v4', 'Framer Motion', 'Scikit-Learn'
            ].map((tech) => (
              <div key={tech} className="p-3 border border-neutral-200 bg-neutral-50 text-xs font-bold uppercase text-neutral-700">
                {tech}
              </div>
            ))}
          </div>
        </div>

      </div>
    </AppLayout>
  );
};

export default AboutPage;
