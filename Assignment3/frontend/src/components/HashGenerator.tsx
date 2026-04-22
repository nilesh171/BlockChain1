// frontend/src/components/HashGenerator.tsx
// A reusable component to display the SHA-256 hash of a file.
// Shows a copy button and status indicator.

import { useState, useRef } from 'react';
import { generateFileHash, formatFileSize } from '../utils/hashGenerator';

interface HashGeneratorProps {
  onHashGenerated?: (hash: string, file: File) => void;
  label?: string;
}

export default function HashGenerator({ onHashGenerated, label = 'Generate Hash' }: HashGeneratorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [hash, setHash] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFile = async (file: File) => {
    setLoading(true);
    setHash(null);
    setFileName(file.name);
    setFileSize(file.size);
    try {
      const h = await generateFileHash(file);
      setHash(h);
      onHashGenerated?.(h, file);
    } catch (err) {
      console.error('Hash generation failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!hash) return;
    navigator.clipboard.writeText(hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900/40 p-4">
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-3">{label}</div>

      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      <button
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        className="w-full py-2 text-xs border border-gray-700 text-gray-400 hover:border-cyan-700 hover:text-cyan-400 rounded transition-colors disabled:opacity-50"
      >
        {loading ? 'Hashing...' : '+ Choose File'}
      </button>

      {fileName && (
        <div className="mt-3 text-xs text-gray-500">
          {fileName} {fileSize && `(${formatFileSize(fileSize)})`}
        </div>
      )}

      {hash && (
        <div className="mt-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500">SHA-256 Hash</span>
            <button
              onClick={copyToClipboard}
              className="text-xs text-gray-600 hover:text-cyan-400 transition-colors"
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          <div className="bg-gray-950 rounded p-2 text-xs font-mono text-cyan-300 break-all">
            {hash}
          </div>
        </div>
      )}
    </div>
  );
}
