// frontend/src/utils/ipfs.ts
// IPFS file upload integration using Pinata API
// Pinata is a service that pins files to IPFS for persistent availability

const PINATA_API_KEY = import.meta.env.VITE_PINATA_API_KEY || '';
const PINATA_SECRET_KEY = import.meta.env.VITE_PINATA_SECRET_KEY || '';
const PINATA_BASE_URL = 'https://api.pinata.cloud';

export interface PinataUploadResult {
  ipfsHash: string;       // The IPFS CID (Content Identifier)
  pinSize: number;        // File size in bytes
  timestamp: string;      // Upload timestamp
  fileName: string;       // Original file name
}

/**
 * Uploads a file to IPFS via Pinata API.
 *
 * HOW IPFS WORKS:
 * 1. You upload a file to IPFS
 * 2. IPFS generates a CID (Content Identifier) — a hash-based unique ID
 * 3. Anyone with the CID can retrieve the file from IPFS
 * 4. The CID is deterministic — same file = same CID always
 *
 * @param file - The File object to upload (e.g., PDF)
 * @returns PinataUploadResult with the IPFS hash (CID)
 */
export async function uploadToIPFS(file: File): Promise<PinataUploadResult> {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    throw new Error(
      'Pinata API keys not configured. Please set VITE_PINATA_API_KEY and VITE_PINATA_SECRET_KEY in your .env file.'
    );
  }

  // Create FormData with the file
  const formData = new FormData();
  formData.append('file', file);

  // Add metadata (optional but helpful for organization)
  const metadata = JSON.stringify({
    name: `rental-agreement-${Date.now()}-${file.name}`,
    keyvalues: {
      type: 'rental-agreement',
      uploadedAt: new Date().toISOString(),
    },
  });
  formData.append('pinataMetadata', metadata);

  // Pin options
  const options = JSON.stringify({
    cidVersion: 1, // Use CIDv1 (more modern format)
  });
  formData.append('pinataOptions', options);

  // Upload to Pinata
  const response = await fetch(`${PINATA_BASE_URL}/pinning/pinFileToIPFS`, {
    method: 'POST',
    headers: {
      pinata_api_key: PINATA_API_KEY,
      pinata_secret_api_key: PINATA_SECRET_KEY,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Pinata upload failed: ${response.status} - ${errorText}`);
  }

  const result = await response.json();

  return {
    ipfsHash: result.IpfsHash,      // This is the CID, e.g., "QmXxx..."
    pinSize: result.PinSize,
    timestamp: result.Timestamp,
    fileName: file.name,
  };
}

/**
 * Retrieves the IPFS gateway URL for a given CID.
 * Uses the Pinata gateway for fast retrieval.
 *
 * @param ipfsHash - The IPFS CID
 * @returns Public URL to access the file
 */
export function getIPFSUrl(ipfsHash: string): string {
  // Pinata's gateway (fast and reliable)
  return `https://gateway.pinata.cloud/ipfs/${ipfsHash}`;
  // Alternatively use the public IPFS gateway:
  // return `https://ipfs.io/ipfs/${ipfsHash}`;
}

/**
 * Verifies that Pinata API credentials are valid.
 * Call this on app startup to check configuration.
 *
 * @returns True if credentials are valid
 */
export async function verifyPinataCredentials(): Promise<boolean> {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) return false;

  try {
    const response = await fetch(`${PINATA_BASE_URL}/data/testAuthentication`, {
      headers: {
        pinata_api_key: PINATA_API_KEY,
        pinata_secret_api_key: PINATA_SECRET_KEY,
      },
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Fetches the list of files pinned to Pinata account.
 * Useful for the admin dashboard.
 */
export async function getPinnedFiles(): Promise<unknown[]> {
  const response = await fetch(`${PINATA_BASE_URL}/data/pinList?status=pinned`, {
    headers: {
      pinata_api_key: PINATA_API_KEY,
      pinata_secret_api_key: PINATA_SECRET_KEY,
    },
  });

  if (!response.ok) throw new Error('Failed to fetch pinned files');
  const data = await response.json();
  return data.rows;
}
