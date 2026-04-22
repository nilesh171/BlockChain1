// frontend/src/hooks/useIPFS.ts
// Custom hook that wraps the IPFS upload flow with progress state

import { useState, useCallback } from 'react';
import { uploadToIPFS, PinataUploadResult, verifyPinataCredentials } from '../utils/ipfs';
import { generateFileHash } from '../utils/hashGenerator';

export type UploadPhase = 'idle' | 'hashing' | 'uploading' | 'done' | 'error';

export interface UploadState {
  phase: UploadPhase;
  ipfsHash: string | null;
  documentHash: string | null;
  fileName: string | null;
  fileSize: number | null;
  error: string | null;
}

export function useIPFS() {
  const [state, setState] = useState<UploadState>({
    phase: 'idle',
    ipfsHash: null,
    documentHash: null,
    fileName: null,
    fileSize: null,
    error: null,
  });

  const uploadFile = useCallback(async (file: File): Promise<UploadState> => {
    let newState: UploadState = {
      phase: 'hashing',
      ipfsHash: null,
      documentHash: null,
      fileName: file.name,
      fileSize: file.size,
      error: null,
    };
    setState(newState);

    try {
      // Step 1: Hash
      const documentHash = await generateFileHash(file);

      // Step 2: Upload to IPFS
      newState = { ...newState, phase: 'uploading', documentHash };
      setState(newState);

      const result: PinataUploadResult = await uploadToIPFS(file);

      // Step 3: Done
      newState = {
        ...newState,
        phase: 'done',
        ipfsHash: result.ipfsHash,
      };
      setState(newState);
      return newState;

    } catch (err) {
      const error = err instanceof Error ? err.message : 'Upload failed';
      newState = { ...newState, phase: 'error', error };
      setState(newState);
      return newState;
    }
  }, []);

  const reset = useCallback(() => {
    setState({
      phase: 'idle',
      ipfsHash: null,
      documentHash: null,
      fileName: null,
      fileSize: null,
      error: null,
    });
  }, []);

  const checkCredentials = useCallback(async (): Promise<boolean> => {
    return verifyPinataCredentials();
  }, []);

  return { state, uploadFile, reset, checkCredentials };
}
