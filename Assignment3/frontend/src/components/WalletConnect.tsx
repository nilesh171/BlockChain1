import { useWallet } from '../hooks/useWallet';
import { shortenAddress } from '../utils/hashGenerator';

interface WalletConnectProps {
  wallet: ReturnType<typeof useWallet>;
  size?: 'sm' | 'lg';
}

export default function WalletConnect({ wallet, size = 'sm' }: WalletConnectProps) {
  const { wallet: state, isLoading, error, connect, disconnect, switchNetwork, isCorrectNetwork, hasMetaMask } = wallet;

  if (!hasMetaMask) {
    return (
      <a
        href="https://metamask.io/download/"
        target="_blank"
        rel="noopener noreferrer"
        className={`px-4 py-2 text-xs tracking-widest uppercase rounded border border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10 transition-colors ${size === 'lg' ? 'px-6 py-3 text-sm' : ''}`}
      >
        Install MetaMask
      </a>
    );
  }

  if (state.isConnected && !isCorrectNetwork) {
    return (
      <button
        onClick={switchNetwork}
        className={`px-4 py-2 text-xs tracking-widest uppercase rounded border border-orange-500/50 text-orange-400 hover:bg-orange-500/10 transition-colors ${size === 'lg' ? 'px-6 py-3 text-sm' : ''}`}
      >
        Switch to Amoy
      </button>
    );
  }

  if (state.isConnected && state.address) {
    return (
      <div className="flex items-center gap-2">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded border border-cyan-500/30 bg-cyan-500/5 ${size === 'lg' ? 'px-4 py-2' : ''}`}>
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-cyan-400 text-xs font-mono">
            {shortenAddress(state.address)}
          </span>
          {state.balance && (
            <span className="text-gray-500 text-xs">
              {parseFloat(state.balance).toFixed(3)} POL
            </span>
          )}
        </div>
        <button
          onClick={disconnect}
          title="Switch Account"
          className="px-2 py-1.5 text-xs rounded border border-gray-700 text-gray-500 hover:text-red-400 hover:border-red-800 transition-colors"
        >
          ⇄
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={connect}
        disabled={isLoading}
        className={`px-4 py-2 text-xs tracking-widest uppercase rounded border border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${size === 'lg' ? 'px-8 py-3 text-sm' : ''}`}
      >
        {isLoading ? 'Connecting...' : 'Connect Wallet'}
      </button>
      {error && <p className="text-red-400 text-xs mt-1 max-w-48">{error}</p>}
    </div>
  );
}