import Navbar from './Navbar';
import Footer from './Footer';
import ToastContainer from '../ui/ToastContainer';
import ChatbotWidget from '../ChatbotWidget';

const AppLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-[#f7f7f7] dark:bg-neutral-950 transition-colors duration-300">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
    <ToastContainer />
    <ChatbotWidget />
  </div>
);

export const AuthLayout = ({ children }) => (
  <div className="min-h-screen bg-[#f7f7f7] dark:bg-neutral-950 flex items-center justify-center p-4">
    <ToastContainer />
    {children}
  </div>
);

export const AdminLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-[#f7f7f7] dark:bg-neutral-950 transition-colors duration-300">
    <Navbar />
    <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-10">{children}</main>
    <ToastContainer />
  </div>
);

export default AppLayout;
