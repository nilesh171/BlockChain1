// frontend/src/App.tsx
import { useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import UploadAgreement from './pages/UploadAgreement';
import SignAgreement from './pages/SignAgreement';
import VerifyAgreement from './pages/VerifyAgreement';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import { useWallet } from './hooks/useWallet';

export type PageType = 'home' | 'upload' | 'sign' | 'verify' | 'dashboard' | 'admin';

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const walletHook = useWallet();

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={setCurrentPage} wallet={walletHook} />;
      case 'upload':
        return <UploadAgreement wallet={walletHook} />;
      case 'sign':
        return <SignAgreement wallet={walletHook} />;
      case 'verify':
        return <VerifyAgreement />;
      case 'dashboard':
        return <Dashboard wallet={walletHook} />;
      case 'admin':
        return <AdminDashboard wallet={walletHook} />;
      default:
        return <Home onNavigate={setCurrentPage} wallet={walletHook} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-mono">
      {/* Animated grid background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(6, 182, 212, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(6, 182, 212, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10">
        <Navbar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          wallet={walletHook}
        />
        <main className="min-h-[calc(100vh-140px)]">
          {renderPage()}
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App;
