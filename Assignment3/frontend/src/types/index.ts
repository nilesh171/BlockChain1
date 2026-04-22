// frontend/src/types/index.ts
// Central type definitions for the Rental Agreement DApp

export interface Agreement {
  id: number;
  landlord: string;
  tenant: string;
  agreementHash: string;
  ipfsHash: string;
  timestamp: number;
  isSigned: boolean;
  signedAt: number;
  isActive: boolean;
  expiryDate: number;
  propertyAddress: string;
  monthlyRent: string; // BigNumber as string
}

export interface AgreementFormData {
  tenantAddress: string;
  propertyAddress: string;
  monthlyRent: string;
  expiryDate: string;
  file: File | null;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  chainId: number | null;
  balance: string | null;
}

export interface UploadResult {
  ipfsHash: string;
  agreementHash: string;
  fileName: string;
  fileSize: number;
}

export interface VerificationResult {
  isValid: boolean;
  agreementId?: number;
  message: string;
  agreement?: Agreement;
}

export type UserRole = 'landlord' | 'tenant' | 'unknown';
