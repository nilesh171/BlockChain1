// frontend/src/utils/hashGenerator.ts
// Generates cryptographic SHA-256 hashes for agreement documents

/**
 * Generates a SHA-256 hash of a File object using the Web Crypto API.
 * This hash is what gets stored on the blockchain for tamper detection.
 *
 * @param file - The File object to hash (e.g., a PDF)
 * @returns Hex string of the SHA-256 hash (64 characters)
 *
 * @example
 * const file = event.target.files[0];
 * const hash = await generateFileHash(file);
 * // hash = "a3b4c5d6e7f8..."  (64 hex chars)
 */
export async function generateFileHash(file: File): Promise<string> {
  // Step 1: Read the file as an ArrayBuffer
  const arrayBuffer = await file.arrayBuffer();

  // Step 2: Use the Web Crypto API to compute SHA-256
  // This runs natively in the browser — no library needed
  const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);

  // Step 3: Convert the ArrayBuffer to a hex string
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');

  return hashHex;
}

/**
 * Generates a SHA-256 hash from a plain text string.
 * Useful for testing or hashing agreement metadata.
 *
 * @param text - The string to hash
 * @returns Hex string of the SHA-256 hash
 */
export async function generateTextHash(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Formats a file size in bytes to a human-readable string.
 * @param bytes - File size in bytes
 * @returns Formatted string like "1.2 MB"
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Shortens an Ethereum address for display purposes.
 * @param address - Full Ethereum address (0x...)
 * @returns Shortened address like "0x1234...5678"
 */
export function shortenAddress(address: string): string {
  if (!address || address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Validates an Ethereum address format.
 * @param address - Address to validate
 * @returns True if valid Ethereum address
 */
export function isValidEthAddress(address: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(address);
}

/**
 * Converts a Unix timestamp to a readable date string.
 * @param timestamp - Unix timestamp in seconds
 * @returns Formatted date string
 */
export function timestampToDate(timestamp: number): string {
  if (timestamp === 0) return 'N/A';
  return new Date(timestamp * 1000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
