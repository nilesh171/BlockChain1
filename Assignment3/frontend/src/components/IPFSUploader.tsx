// frontend/src/components/IPFSUploader.tsx
// Standalone IPFS upload component with progress steps and result display

import { useRef, useState } from 'react';
import { useIPFS } from '../hooks/useIPFS';
import { getIPFSUrl } from '../utils/ipfs';
import { formatFileSize } from '../utils/hashGenerator';

interface IPFSUploaderProps {
  onUploadComplete?: (ipfsHash: string, documentHash: string) => void;
  accept?: string;
}

export default function IPFSUploader({
  onUploadComplete,
  accept = '.pdf',
}: IPFSUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { state, uploadFile, reset } = useIPFS();
  const [dragOver, setDragOver] = useState(false);

  const handleFile = async (file: File) => {
    const result = await uploadFile(file);
    if (result.phase === 'done' && result.ipfsHash && result.documentHash) {
      onUploadComplete?.(result.ipfsHash, result.documentHash);
    }
  };

  const phaseMessages: Record<string, string> = {
    idle:      '',
    hashing:   'Generating SHA-256 hash locally...',
    uploading: 'Pinning file to IPFS via Pinata...',
    done:      'Upload complete!',
    error:     state.error ?? 'Upload failed.',
  };

  const phaseColors: Record<string, string> = {
    idle:      '',
    hashing:   'text-cyan-400',
    uploading: 'text-yellow-400',
    done:      'text-emerald-400',
    error:     'text-red-400',
  };

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900/40 p-5">
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-3">IPFS Upload</div>

      {state.phase === 'idle' || state.phase === 'error' ? (
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
            dragOver ? 'border-cyan-500 bg-cyan-500/5' : 'border-gray-700 hover:border-gray-600'
          }`}
          onClick={() => inputRef.current?.click()}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files[0];
            if (f) handleFile(f);
          }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <div className="text-gray-500 text-sm">Drop file here or click to select</div>
          <div className="text-gray-700 text-xs mt-1">{accept} files only</div>
          {state.error && (
            <div className="text-red-400 text-xs mt-2">⚠ {state.error}</div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {/* File info */}
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>📄</span>
            <span>{state.fileName}</span>
            {state.fileSize && <span className="text-gray-600">({formatFileSize(state.fileSize)})</span>}
          </div>

          {/* Phase indicator */}
          <div className={`text-xs ${phaseColors[state.phase]} flex items-center gap-2`}>
            {(state.phase === 'hashing' || state.phase === 'uploading') && (
              <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
            )}
            {phaseMessages[state.phase]}
          </div>

          {/* Results */}
          {state.phase === 'done' && (
            <div className="space-y-2 text-xs">
              <div className="bg-gray-950 rounded p-2">
                <div className="text-gray-600 mb-1">Document Hash (SHA-256)</div>
                <div className="text-cyan-300 font-mono break-all">{state.documentHash}</div>
              </div>
              <div className="bg-gray-950 rounded p-2">
                <div className="text-gray-600 mb-1">IPFS CID</div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-300 font-mono break-all flex-1">{state.ipfsHash}</span>
                  <a
                    href={getIPFSUrl(state.ipfsHash!)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-500 hover:text-cyan-300 shrink-0"
                  >
                    ↗
                  </a>
                </div>
              </div>
              <button
                onClick={reset}
                className="text-gray-500 text-xs hover:text-gray-300 transition-colors"
              >
                Upload another →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
