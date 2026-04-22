// frontend/src/pages/SignAgreement.tsx
import { useState } from 'react';
import { useWallet } from '../hooks/useWallet';
import { getAgreement, signAgreement } from '../utils/contract';
import { timestampToDate, shortenAddress } from '../utils/hashGenerator';
import { getIPFSUrl } from '../utils/ipfs';
import { Agreement } from '../types';
import WalletConnect from '../components/WalletConnect';

interface SignAgreementProps {
  wallet: ReturnType<typeof useWallet>;
}

export default function SignAgreement({ wallet }: SignAgreementProps) {
  const [agreementId, setAgreementId] = useState('');
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  const [loading, setLoading] = useState(false);
  const [signing, setSigning] = useState(false);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchAgreement = async () => {
    if (!agreementId.trim()) return;
    setLoading(true);
    setError(null);
    setAgreement(null);
    try {
      const id = parseInt(agreementId);
      if (isNaN(id) || id < 0) throw new Error('Invalid agreement ID');
      const data = await getAgreement(id);
      setAgreement(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch agreement');
    } finally {
      setLoading(false);
    }
  };

  const handleSign = async () => {
    if (!agreement) return;
    setSigning(true);
    setError(null);
    try {
      const hash = await signAgreement(agreement.id);
      setTxHash(hash);
      // Refresh agreement data
      const updated = await getAgreement(agreement.id);
      setAgreement(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign agreement');
    } finally {
      setSigning(false);
    }
  };

  if (!wallet.wallet.isConnected) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="text-4xl mb-4">✍️</div>
        <h2 className="text-xl text-white font-bold mb-3">Connect Your Wallet</h2>
        <p className="text-gray-400 text-sm mb-8">Connect MetaMask as the tenant to sign your rental agreement.</p>
        <WalletConnect wallet={wallet} size="lg" />
      </div>
    );
  }

  const isTenant = agreement && wallet.wallet.address?.toLowerCase() === agreement.tenant.toLowerCase();

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <div className="text-xs text-cyan-400 uppercase tracking-widest mb-2 font-mono">Tenant Action</div>
        <h1 className="text-2xl font-bold text-white">Sign Rental Agreement</h1>
        <p className="text-gray-400 text-sm mt-1">Enter your agreement ID and sign it with your MetaMask wallet.</p>
      </div>

      {/* Search Box */}
      <div className="flex gap-3 mb-8">
        <input
          type="number"
          value={agreementId}
          onChange={(e) => setAgreementId(e.target.value)}
          placeholder="Enter Agreement ID (e.g. 0)"
          min="0"
          className="flex-1 bg-gray-900 border border-gray-700 rounded px-4 py-2.5 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600"
          onKeyDown={(e) => e.key === 'Enter' && fetchAgreement()}
        />
        <button
          onClick={fetchAgreement}
          disabled={loading}
          className="px-5 py-2.5 rounded border border-gray-600 text-gray-300 hover:border-cyan-600 hover:text-cyan-400 transition-colors text-sm uppercase tracking-widest disabled:opacity-50"
        >
          {loading ? '...' : 'Fetch'}
        </button>
      </div>

      {error && (
        <div className="text-red-400 text-sm bg-red-500/5 border border-red-500/20 rounded p-3 mb-5">
          ⚠ {error}
        </div>
      )}

      {agreement && (
        <div className="rounded-lg border border-gray-800 bg-gray-900/60 p-6">
          {/* Status Banner */}
          <div className={`text-xs px-3 py-1.5 rounded border inline-flex items-center gap-2 mb-5 ${
            !agreement.isActive ? 'border-gray-700 text-gray-500' :
            agreement.isSigned ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' :
            'border-yellow-500/30 text-yellow-400 bg-yellow-500/5'
          }`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {!agreement.isActive ? 'Inactive' : agreement.isSigned ? 'Signed & Verified' : 'Awaiting Tenant Signature'}
          </div>

          {/* Property */}
          <h2 className="text-white font-semibold mb-4">{agreement.propertyAddress}</h2>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-3 text-xs mb-5">
            <div>
              <div className="text-gray-500 mb-1">Landlord</div>
              <div className="font-mono text-gray-300">{shortenAddress(agreement.landlord)}</div>
            </div>
            <div>
              <div className="text-gray-500 mb-1">Tenant</div>
              <div className={`font-mono ${isTenant ? 'text-cyan-400' : 'text-gray-300'}`}>
                {shortenAddress(agreement.tenant)} {isTenant && '(You)'}
              </div>
            </div>
            <div>
              <div className="text-gray-500 mb-1">Monthly Rent</div>
              <div className="text-emerald-400 font-mono">{agreement.monthlyRent} MATIC</div>
            </div>
            <div>
              <div className="text-gray-500 mb-1">Created</div>
              <div className="text-gray-300">{timestampToDate(agreement.timestamp)}</div>
            </div>
            {agreement.expiryDate > 0 && (
              <div>
                <div className="text-gray-500 mb-1">Expires</div>
                <div className="text-gray-300">{timestampToDate(agreement.expiryDate)}</div>
              </div>
            )}
            {agreement.isSigned && (
              <div>
                <div className="text-gray-500 mb-1">Signed At</div>
                <div className="text-emerald-400">{timestampToDate(agreement.signedAt)}</div>
              </div>
            )}
          </div>

          {/* Hash */}
          <div className="bg-gray-950 rounded p-3 mb-5">
            <div className="text-xs text-gray-500 mb-1">Document Hash (SHA-256)</div>
            <div className="text-xs font-mono text-cyan-300 break-all">{agreement.agreementHash}</div>
          </div>

          {/* IPFS Link */}
          {agreement.ipfsHash && (
            <a
              href={getIPFSUrl(agreement.ipfsHash)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-cyan-400 transition-colors mb-5"
            >
              📄 View Document on IPFS →
            </a>
          )}

          {/* TX Hash Success */}
          {txHash && (
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded p-3 mb-4 text-xs">
              <div className="text-emerald-400 mb-1">✓ Signed Successfully!</div>
              <a
                href={`https://amoy.polygonscan.com/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline font-mono break-all"
              >
                {txHash}
              </a>
            </div>
          )}

          {/* Sign Button */}
          {!isTenant && !agreement.isSigned && (
            <div className="text-yellow-500/70 text-xs bg-yellow-500/5 border border-yellow-500/20 rounded p-3">
              ⚠ Your connected address ({shortenAddress(wallet.wallet.address || '')}) is not the designated tenant for this agreement.
            </div>
          )}

          {isTenant && !agreement.isSigned && agreement.isActive && (
            <button
              onClick={handleSign}
              disabled={signing}
              className="w-full py-3 rounded border border-emerald-500 text-emerald-400 hover:bg-emerald-500/10 transition-all text-sm uppercase tracking-widest font-mono disabled:opacity-40"
            >
              {signing ? 'Confirm in MetaMask...' : 'Sign Agreement on Blockchain'}
            </button>
          )}

          {agreement.isSigned && (
            <div className="text-center text-emerald-400 text-sm py-3">
              ✓ This agreement is signed and verified on-chain.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
