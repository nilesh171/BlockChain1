// frontend/src/pages/VerifyAgreement.tsx
import { useState, useRef } from 'react';
import { generateFileHash, formatFileSize } from '../utils/hashGenerator';
import { verifyAgreement, getAgreement } from '../utils/contract';
import { Agreement } from '../types';
import { timestampToDate, shortenAddress } from '../utils/hashGenerator';

export default function VerifyAgreement() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [agreementId, setAgreementId] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [result, setResult] = useState<{ isValid: boolean; agreement?: Agreement } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (f: File) => {
    setFile(f);
    setFileHash(null);
    setResult(null);
    setError(null);
  };

  const handleVerify = async () => {
    if (!file || !agreementId.trim()) {
      setError('Please upload a document and enter the agreement ID.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      // Step 1: Hash the uploaded file
      const hash = await generateFileHash(file);
      setFileHash(hash);

      // Step 2: Verify against blockchain
      const id = parseInt(agreementId);
      if (isNaN(id) || id < 0) throw new Error('Invalid agreement ID');

      const [isValid, agreementData] = await Promise.all([
        verifyAgreement(id, hash),
        getAgreement(id),
      ]);

      setResult({ isValid, agreement: agreementData });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <div className="text-xs text-cyan-400 uppercase tracking-widest mb-2 font-mono">Public Tool</div>
        <h1 className="text-2xl font-bold text-white">Verify Agreement</h1>
        <p className="text-gray-400 text-sm mt-1">
          Upload any rental agreement PDF and compare its SHA-256 hash against the immutable blockchain record.
          No wallet required.
        </p>
      </div>

      {/* How it works note */}
      <div className="bg-gray-900/40 border border-gray-800 rounded-lg p-4 mb-8 text-xs text-gray-500">
        <strong className="text-gray-400">How verification works: </strong>
        The uploaded file is hashed locally (SHA-256) and compared against the hash stored on the Polygon
        blockchain. If the hashes match, the document is authentic and unmodified. Even a 1-byte change would
        produce a completely different hash.
      </div>

      <div className="space-y-5">
        {/* File Upload */}
        <div>
          <label className="text-xs text-gray-400 uppercase tracking-widest block mb-2">Document to Verify</label>
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              dragOver ? 'border-cyan-500 bg-cyan-500/5' : file ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-gray-700 hover:border-gray-600'
            }`}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            {file ? (
              <div>
                <div className="text-emerald-400 text-sm mb-1">📄 {file.name}</div>
                <div className="text-gray-500 text-xs">{formatFileSize(file.size)}</div>
              </div>
            ) : (
              <div>
                <div className="text-gray-500 text-sm mb-1">Drop PDF here or click to browse</div>
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-400 uppercase tracking-widest block mb-2">Agreement ID</label>
          <input
            type="number"
            value={agreementId}
            onChange={(e) => setAgreementId(e.target.value)}
            placeholder="e.g. 0"
            min="0"
            className="w-full bg-gray-900 border border-gray-700 rounded px-4 py-2.5 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600"
          />
        </div>

        {error && (
          <div className="text-red-400 text-sm bg-red-500/5 border border-red-500/20 rounded p-3">
            ⚠ {error}
          </div>
        )}

        <button
          onClick={handleVerify}
          disabled={loading || !file || !agreementId}
          className="w-full py-3 rounded border border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 transition-all text-sm uppercase tracking-widest font-mono disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? 'Verifying...' : 'Verify Document Authenticity'}
        </button>
      </div>

      {/* Results */}
      {fileHash && (
        <div className="mt-8 bg-gray-900/40 border border-gray-800 rounded-lg p-4">
          <div className="text-xs text-gray-500 mb-1">Computed SHA-256 Hash</div>
          <div className="text-xs font-mono text-cyan-300 break-all">{fileHash}</div>
        </div>
      )}

      {result && (
        <div className={`mt-4 rounded-lg border p-6 ${result.isValid ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
          <div className={`text-xl font-bold mb-2 ${result.isValid ? 'text-emerald-400' : 'text-red-400'}`}>
            {result.isValid ? '✓ AUTHENTIC — Document Verified' : '✗ INVALID — Document Modified or Mismatch'}
          </div>
          <p className={`text-sm mb-5 ${result.isValid ? 'text-emerald-300/70' : 'text-red-300/70'}`}>
            {result.isValid
              ? 'The uploaded document matches the hash recorded on the Polygon blockchain. This document is authentic and unmodified.'
              : 'The hash of this document does NOT match the blockchain record. The document may have been modified, or you may have the wrong agreement ID.'}
          </p>

          {result.agreement && (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Agreement ID</span>
                <span className="text-gray-300">#{result.agreement.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Property</span>
                <span className="text-gray-300">{result.agreement.propertyAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Landlord</span>
                <span className="text-gray-300 font-mono">{shortenAddress(result.agreement.landlord)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tenant</span>
                <span className="text-gray-300 font-mono">{shortenAddress(result.agreement.tenant)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Signed</span>
                <span className={result.agreement.isSigned ? 'text-emerald-400' : 'text-yellow-400'}>
                  {result.agreement.isSigned ? `Yes — ${timestampToDate(result.agreement.signedAt)}` : 'Not yet signed'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Recorded On</span>
                <span className="text-gray-300">{timestampToDate(result.agreement.timestamp)}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
