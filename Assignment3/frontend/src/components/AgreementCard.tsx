// frontend/src/components/AgreementCard.tsx
import { Agreement } from '../types';
import { shortenAddress, timestampToDate } from '../utils/hashGenerator';
import { getIPFSUrl } from '../utils/ipfs';

interface AgreementCardProps {
  agreement: Agreement;
  currentAddress?: string;
  onSign?: (id: number) => void;
  isSigning?: boolean;
}

export default function AgreementCard({ agreement, currentAddress, onSign, isSigning }: AgreementCardProps) {
  const isLandlord = currentAddress?.toLowerCase() === agreement.landlord.toLowerCase();
  const isTenant = currentAddress?.toLowerCase() === agreement.tenant.toLowerCase();
  const canSign = isTenant && !agreement.isSigned && agreement.isActive;

  const statusColor = !agreement.isActive
    ? 'text-gray-500 border-gray-700'
    : agreement.isSigned
    ? 'text-emerald-400 border-emerald-500/30'
    : 'text-yellow-400 border-yellow-500/30';

  const statusText = !agreement.isActive ? 'Inactive' : agreement.isSigned ? 'Signed' : 'Pending Signature';
  const statusBg = !agreement.isActive
    ? 'bg-gray-900'
    : agreement.isSigned
    ? 'bg-emerald-500/5'
    : 'bg-yellow-500/5';

  return (
    <div className={`rounded-lg border border-gray-800 bg-gray-900/60 backdrop-blur p-5 hover:border-cyan-900/60 transition-all`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-xs text-gray-500 uppercase tracking-widest mb-1">Agreement #{agreement.id}</div>
          <div className="text-white font-semibold text-sm truncate max-w-48">{agreement.propertyAddress || 'No address provided'}</div>
        </div>
        <div className={`text-xs px-2 py-1 rounded border ${statusColor} ${statusBg} font-mono`}>
          {statusText}
        </div>
      </div>

      {/* Parties */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Landlord</span>
          <span className={`font-mono ${isLandlord ? 'text-cyan-400' : 'text-gray-300'}`}>
            {shortenAddress(agreement.landlord)} {isLandlord && '(You)'}
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Tenant</span>
          <span className={`font-mono ${isTenant ? 'text-cyan-400' : 'text-gray-300'}`}>
            {shortenAddress(agreement.tenant)} {isTenant && '(You)'}
          </span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Monthly Rent</span>
          <span className="text-emerald-400 font-mono">{agreement.monthlyRent} MATIC</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Created</span>
          <span className="text-gray-300">{timestampToDate(agreement.timestamp)}</span>
        </div>
        {agreement.isSigned && (
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Signed</span>
            <span className="text-emerald-400">{timestampToDate(agreement.signedAt)}</span>
          </div>
        )}
      </div>

      {/* Hash (truncated) */}
      <div className="bg-gray-950 rounded p-2 mb-4">
        <div className="text-xs text-gray-500 mb-1">Agreement Hash (SHA-256)</div>
        <div className="text-xs text-cyan-300 font-mono break-all truncate">
          {agreement.agreementHash.slice(0, 32)}...
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        {agreement.ipfsHash && (
          <a
            href={getIPFSUrl(agreement.ipfsHash)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 text-center text-xs py-2 rounded border border-gray-700 text-gray-400 hover:text-cyan-400 hover:border-cyan-700 transition-colors"
          >
            View on IPFS
          </a>
        )}
        {canSign && onSign && (
          <button
            onClick={() => onSign(agreement.id)}
            disabled={isSigning}
            className="flex-1 text-xs py-2 rounded border border-emerald-500 text-emerald-400 hover:bg-emerald-500/10 transition-colors disabled:opacity-50"
          >
            {isSigning ? 'Signing...' : 'Sign Agreement'}
          </button>
        )}
      </div>
    </div>
  );
}
