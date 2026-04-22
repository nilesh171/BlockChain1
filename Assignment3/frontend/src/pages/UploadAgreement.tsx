// frontend/src/pages/UploadAgreement.tsx
import { useState, useRef } from 'react';
import { useWallet } from '../hooks/useWallet';
import { generateFileHash, formatFileSize, isValidEthAddress } from '../utils/hashGenerator';
import { uploadToIPFS } from '../utils/ipfs';
import { createAgreement } from '../utils/contract';
import WalletConnect from '../components/WalletConnect';

interface UploadAgreementProps {
  wallet: ReturnType<typeof useWallet>;
}

type UploadStep = 'idle' | 'hashing' | 'ipfs' | 'blockchain' | 'done' | 'error';

export default function UploadAgreement({ wallet }: UploadAgreementProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [tenantAddress, setTenantAddress] = useState('');
  const [propertyAddress, setPropertyAddress] = useState('');
  const [monthlyRent, setMonthlyRent] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [step, setStep] = useState<UploadStep>('idle');
  const [result, setResult] = useState<{ txHash: string; agreementId: number; ipfsHash: string; docHash: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (f: File) => {
    if (f.type !== 'application/pdf' && !f.name.endsWith('.pdf')) {
      setError('Please upload a PDF file only.');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB.');
      return;
    }
    setFile(f);
    setError(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file || !tenantAddress || !propertyAddress || !monthlyRent) {
      setError('Please fill in all required fields and upload a PDF.');
      return;
    }
    if (!isValidEthAddress(tenantAddress)) {
      setError('Invalid tenant wallet address.');
      return;
    }
    if (tenantAddress.toLowerCase() === wallet.wallet.address?.toLowerCase()) {
      setError('Landlord and tenant cannot be the same address.');
      return;
    }

    setError(null);
    setStep('hashing');

    try {
      // Step 1: Generate SHA-256 hash
      const docHash = await generateFileHash(file);

      // Step 2: Upload to IPFS
      setStep('ipfs');
      const { ipfsHash } = await uploadToIPFS(file);

      // Step 3: Store on blockchain
      setStep('blockchain');
      const expiry = expiryDate ? Math.floor(new Date(expiryDate).getTime() / 1000) : 0;
      const { txHash, agreementId } = await createAgreement(
        tenantAddress,
        docHash,
        ipfsHash,
        propertyAddress,
        monthlyRent,
        expiry
      );

      setResult({ txHash, agreementId, ipfsHash, docHash });
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred.');
      setStep('error');
    }
  };

  if (!wallet.wallet.isConnected) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="text-4xl mb-4">🔐</div>
        <h2 className="text-xl text-white font-bold mb-3">Connect Your Wallet</h2>
        <p className="text-gray-400 text-sm mb-8">You need to connect MetaMask as the landlord to upload agreements.</p>
        <WalletConnect wallet={wallet} size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-8">
        <div className="text-xs text-cyan-400 uppercase tracking-widest mb-2 font-mono">Landlord Action</div>
        <h1 className="text-2xl font-bold text-white">Upload Rental Agreement</h1>
        <p className="text-gray-400 text-sm mt-1">Upload a PDF agreement and register it permanently on the Polygon blockchain.</p>
      </div>

      {step === 'done' && result ? (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-6">
          <div className="text-emerald-400 text-lg mb-1">✓ Agreement Recorded on Blockchain</div>
          <p className="text-gray-400 text-sm mb-5">The agreement has been hashed, stored on IPFS, and recorded on-chain.</p>
          <div className="space-y-3 text-xs font-mono">
            <div>
              <span className="text-gray-500">Agreement ID: </span>
              <span className="text-cyan-400">#{result.agreementId}</span>
            </div>
            <div>
              <span className="text-gray-500">TX Hash: </span>
              <a
                href={`https://amoy.polygonscan.com/tx/${result.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline break-all"
              >
                {result.txHash}
              </a>
            </div>
            <div>
              <span className="text-gray-500">IPFS CID: </span>
              <a
                href={`https://gateway.pinata.cloud/ipfs/${result.ipfsHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline break-all"
              >
                {result.ipfsHash}
              </a>
            </div>
            <div>
              <span className="text-gray-500">Document Hash: </span>
              <span className="text-gray-300 break-all">{result.docHash}</span>
            </div>
          </div>
          <button
            onClick={() => { setStep('idle'); setFile(null); setResult(null); }}
            className="mt-6 px-4 py-2 text-xs uppercase tracking-widest border border-gray-700 text-gray-400 hover:text-white rounded transition-colors"
          >
            Upload Another
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* File Upload */}
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-widest block mb-2">Agreement PDF *</label>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                dragOver ? 'border-cyan-500 bg-cyan-500/5' : file ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-gray-700 hover:border-gray-600'
              }`}
              onDrop={handleDrop}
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
                  <div className="text-emerald-400 text-lg mb-1">📄 {file.name}</div>
                  <div className="text-gray-500 text-xs">{formatFileSize(file.size)}</div>
                </div>
              ) : (
                <div>
                  <div className="text-gray-500 text-sm mb-1">Drop PDF here or click to browse</div>
                  <div className="text-gray-700 text-xs">Max 10MB · PDF only</div>
                </div>
              )}
            </div>
          </div>

          {/* Form Fields */}
          <div>
            <label className="text-xs text-gray-400 uppercase tracking-widest block mb-2">Tenant Wallet Address *</label>
            <input
              type="text"
              value={tenantAddress}
              onChange={(e) => setTenantAddress(e.target.value)}
              placeholder="0x..."
              className="w-full bg-gray-900 border border-gray-700 rounded px-4 py-2.5 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 uppercase tracking-widest block mb-2">Property Address *</label>
            <input
              type="text"
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              placeholder="123 Main St, City, State"
              className="w-full bg-gray-900 border border-gray-700 rounded px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest block mb-2">Monthly Rent (MATIC) *</label>
              <input
                type="number"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value)}
                placeholder="0.5"
                min="0"
                step="0.001"
                className="w-full bg-gray-900 border border-gray-700 rounded px-4 py-2.5 text-sm font-mono text-white placeholder-gray-600 focus:outline-none focus:border-cyan-600"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-widest block mb-2">Expiry Date</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full bg-gray-900 border border-gray-700 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-600"
              />
            </div>
          </div>

          {/* Progress indicators */}
          {step !== 'idle' && step !== 'error' && (
            <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-4">
              {['hashing', 'ipfs', 'blockchain'].map((s, i) => {
                const steps = ['hashing', 'ipfs', 'blockchain'];
                const stepIdx = steps.indexOf(step);
                const isActive = s === step;
                const isDone = steps.indexOf(s) < stepIdx;
                return (
                  <div key={s} className={`flex items-center gap-3 text-xs mb-2 last:mb-0 ${isDone ? 'text-emerald-400' : isActive ? 'text-cyan-400' : 'text-gray-600'}`}>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center text-xs ${isDone ? 'border-emerald-500 bg-emerald-500/10' : isActive ? 'border-cyan-500 bg-cyan-500/10' : 'border-gray-700'}`}>
                      {isDone ? '✓' : i + 1}
                    </div>
                    {s === 'hashing' && 'Generating SHA-256 hash...'}
                    {s === 'ipfs' && 'Uploading to IPFS via Pinata...'}
                    {s === 'blockchain' && 'Recording on Polygon blockchain (confirm in MetaMask)...'}
                  </div>
                );
              })}
            </div>
          )}

          {error && (
            <div className="text-red-400 text-sm bg-red-500/5 border border-red-500/20 rounded p-3">
              ⚠ {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={step !== 'idle' && step !== 'error' || !file}
            className="w-full py-3 rounded border border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 transition-all text-sm uppercase tracking-widest font-mono disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {step === 'idle' || step === 'error' ? 'Create Agreement on Blockchain' : 'Processing...'}
          </button>
        </div>
      )}
    </div>
  );
}