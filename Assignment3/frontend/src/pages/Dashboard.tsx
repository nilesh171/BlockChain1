import { useState, useEffect } from 'react';
import { useWallet } from '../hooks/useWallet';
import { getUserAgreements, signAgreement } from '../utils/contract';
import { Agreement } from '../types';
import AgreementList from '../components/AgreementList';
import WalletConnect from '../components/WalletConnect';

interface DashboardProps {
  wallet: ReturnType<typeof useWallet>;
}

type TabType = 'landlord' | 'tenant';

export default function Dashboard({ wallet }: DashboardProps) {
  const [tab, setTab] = useState<TabType>('landlord');
  const [landlordAgreements, setLandlordAgreements] = useState<Agreement[]>([]);
  const [tenantAgreements, setTenantAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(false);
  const [signingId, setSigningId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAgreements = async () => {
    if (!wallet.wallet.address) return;
    setLoading(true);
    setError(null);
    try {
      const result = await getUserAgreements(wallet.wallet.address);
      // handle both {asLandlord, asTenant} and {landlordAgreements, tenantAgreements}
      const landlord = (result as any).landlordAgreements ?? (result as any).asLandlord ?? [];
      const tenant   = (result as any).tenantAgreements  ?? (result as any).asTenant   ?? [];
      setLandlordAgreements(landlord);
      setTenantAgreements(tenant);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agreements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (wallet.wallet.isConnected) loadAgreements();
    else { setLandlordAgreements([]); setTenantAgreements([]); }
  }, [wallet.wallet.address]);

  const handleSign = async (id: number) => {
    setSigningId(id);
    setError(null);
    try {
      await signAgreement(id);
      await loadAgreements();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign');
    } finally {
      setSigningId(null);
    }
  };

  if (!wallet.wallet.isConnected) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="text-4xl mb-4">📊</div>
        <h2 className="text-xl text-white font-bold mb-3">Connect Your Wallet</h2>
        <p className="text-gray-400 text-sm mb-8">Connect MetaMask to view your rental agreements.</p>
        <WalletConnect wallet={wallet} size="lg" />
      </div>
    );
  }

  const total   = landlordAgreements.length + tenantAgreements.length;
  const signed  = [...landlordAgreements, ...tenantAgreements].filter(a => a.isSigned).length;
  const pending = total - signed;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="text-xs text-cyan-400 uppercase tracking-widest mb-1 font-mono">My Agreements</div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-xs text-gray-600 font-mono mt-1">{wallet.wallet.address}</p>
        </div>
        <button
          onClick={loadAgreements}
          disabled={loading}
          className="px-4 py-2 text-xs uppercase tracking-widest border border-gray-700 text-gray-400 hover:text-white rounded transition-colors disabled:opacity-50"
        >
          {loading ? '...' : 'Refresh'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Total',   value: total,   color: 'text-white' },
          { label: 'Signed',  value: signed,  color: 'text-emerald-400' },
          { label: 'Pending', value: pending, color: 'text-yellow-400' },
        ].map(stat => (
          <div key={stat.label} className="rounded-lg border border-gray-800 bg-gray-900/40 p-4">
            <div className={`text-2xl font-bold font-mono ${stat.color}`}>{stat.value}</div>
            <div className="text-gray-500 text-xs mt-1 uppercase tracking-widest">{stat.label}</div>
          </div>
        ))}
      </div>

      {error && (
        <div className="text-red-400 text-sm bg-red-500/5 border border-red-500/20 rounded p-3 mb-6">
          ⚠ {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {(['landlord', 'tenant'] as TabType[]).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-xs rounded uppercase tracking-widest transition-all ${
              tab === t
                ? 'border border-cyan-500/50 text-cyan-400 bg-cyan-500/5'
                : 'border border-gray-800 text-gray-500 hover:text-gray-300'
            }`}
          >
            As {t} ({t === 'landlord' ? landlordAgreements.length : tenantAgreements.length})
          </button>
        ))}
      </div>

      <AgreementList
        agreements={tab === 'landlord' ? landlordAgreements : tenantAgreements}
        currentAddress={wallet.wallet.address || undefined}
        onSign={handleSign}
        signingId={signingId}
        isLoading={loading}
        emptyMessage={`No agreements found where you are the ${tab}.`}
      />
    </div>
  );
}