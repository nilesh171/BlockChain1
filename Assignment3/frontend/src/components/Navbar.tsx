import { PageType } from '../App';
import WalletConnect from './WalletConnect';
import { useWallet } from '../hooks/useWallet';

interface NavbarProps {
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  wallet: ReturnType<typeof useWallet>;
}

const navLinks: { label: string; page: PageType }[] = [
  { label: 'Home',      page: 'home' },
  { label: 'Upload',    page: 'upload' },
  { label: 'Sign',      page: 'sign' },
  { label: 'Verify',    page: 'verify' },
  { label: 'Dashboard', page: 'dashboard' },
  { label: 'Admin',     page: 'admin' },
];

export default function Navbar({ currentPage, onNavigate, wallet }: NavbarProps) {
  return (
    <nav className="border-b border-gray-800 bg-gray-950/90 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <button onClick={() => onNavigate('home')} className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded border border-cyan-500 flex items-center justify-center bg-cyan-500/10 group-hover:bg-cyan-500/20 transition-colors">
              <span className="text-cyan-400 text-xs font-bold">⛓</span>
            </div>
            <div>
              <span className="text-white font-bold text-sm tracking-wider">RENTAL</span>
              <span className="text-cyan-400 font-bold text-sm tracking-wider">CHAIN</span>
            </div>
          </button>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ label, page }) => (
              <button
                key={page}
                onClick={() => onNavigate(page)}
                className={`px-3 py-1.5 text-xs tracking-widest uppercase transition-all rounded ${
                  currentPage === page
                    ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
                    : 'text-gray-400 hover:text-cyan-300 hover:bg-gray-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Wallet + Switch */}
          <div className="flex items-center gap-3">
            {wallet.wallet.isConnected && (
              <span className="hidden sm:block text-xs text-gray-600 font-mono">
                Amoy Testnet
              </span>
            )}
            <WalletConnect wallet={wallet} />
          </div>

        </div>
      </div>

      {/* Mobile nav */}
      <div className="md:hidden border-t border-gray-800 px-4 py-2 flex gap-1 overflow-x-auto">
        {navLinks.map(({ label, page }) => (
          <button
            key={page}
            onClick={() => onNavigate(page)}
            className={`px-3 py-1.5 text-xs tracking-widest uppercase whitespace-nowrap rounded transition-all ${
              currentPage === page
                ? 'text-cyan-400 bg-cyan-500/10 border border-cyan-500/30'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
}