// frontend/src/components/VerificationStatus.tsx
// A standalone status badge for agreement verification results

import { Agreement } from '../types';
import { timestampToDate } from '../utils/hashGenerator';

interface VerificationStatusProps {
  isValid: boolean | null;   // null = not yet checked
  agreement?: Agreement;
  computedHash?: string;
  isLoading?: boolean;
}

export default function VerificationStatus({
  isValid,
  agreement,
  computedHash,
  isLoading,
}: VerificationStatusProps) {
  if (isLoading) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-lg border border-gray-800 bg-gray-900/40">
        <div className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <div className="text-sm text-gray-400">Verifying against blockchain...</div>
      </div>
    );
  }

  if (isValid === null) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-lg border border-gray-700 bg-gray-900/20">
        <span className="text-gray-500 text-lg">🔍</span>
        <div className="text-sm text-gray-500">Upload a document to verify its authenticity.</div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-lg border p-5 ${
        isValid
          ? 'border-emerald-500/30 bg-emerald-500/5'
          : 'border-red-500/30 bg-red-500/5'
      }`}
    >
      {/* Result Banner */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
            isValid ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
          }`}
        >
          {isValid ? '✓' : '✗'}
        </div>
        <div>
          <div className={`font-bold ${isValid ? 'text-emerald-400' : 'text-red-400'}`}>
            {isValid ? 'Document Verified — Authentic' : 'Verification Failed — Mismatch'}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">
            {isValid
              ? 'The document hash matches the blockchain record exactly.'
              : 'The hash does not match. Document may have been altered.'}
          </div>
        </div>
      </div>

      {/* Hashes comparison */}
      {agreement && computedHash && (
        <div className="space-y-2 mb-4">
          <div className="bg-gray-950/60 rounded p-3">
            <div className="text-xs text-gray-600 mb-1">Your document hash</div>
            <div className={`text-xs font-mono break-all ${isValid ? 'text-emerald-300' : 'text-red-300'}`}>
              {computedHash}
            </div>
          </div>
          <div className="bg-gray-950/60 rounded p-3">
            <div className="text-xs text-gray-600 mb-1">Blockchain hash (Agreement #{agreement.id})</div>
            <div className="text-xs font-mono text-gray-400 break-all">{agreement.agreementHash}</div>
          </div>
        </div>
      )}

      {/* Agreement metadata if valid */}
      {isValid && agreement && (
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs">
          <div>
            <span className="text-gray-500">Property: </span>
            <span className="text-gray-300">{agreement.propertyAddress}</span>
          </div>
          <div>
            <span className="text-gray-500">Signed: </span>
            <span className={agreement.isSigned ? 'text-emerald-400' : 'text-yellow-400'}>
              {agreement.isSigned ? timestampToDate(agreement.signedAt) : 'Not signed'}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Created: </span>
            <span className="text-gray-300">{timestampToDate(agreement.timestamp)}</span>
          </div>
          <div>
            <span className="text-gray-500">Status: </span>
            <span className={agreement.isActive ? 'text-emerald-400' : 'text-gray-500'}>
              {agreement.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
