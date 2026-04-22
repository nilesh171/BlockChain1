import { ethers } from 'ethers';

// ============================================================
//  NETWORK CONFIG — Polygon Amoy Testnet
// ============================================================
export const POLYGON_MUMBAI = {
  chainId: '0x13882',
  chainIdDecimal: 80002,
  chainName: 'Polygon Amoy Testnet',
  nativeCurrency: {
    name: 'POL',
    symbol: 'POL',
    decimals: 18,
  },
  rpcUrls: ['https://rpc-amoy.polygon.technology/'],
  blockExplorerUrls: ['https://amoy.polygonscan.com/'],
};

// ============================================================
//  CONTRACT CONFIG
// ============================================================
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';

export const CONTRACT_ABI = [
  'function createAgreement(address tenant, string memory agreementHash, string memory ipfsHash, string memory propertyAddress, uint256 monthlyRent, uint256 expiryDate) external returns (uint256)',
  'function signAgreement(uint256 agreementId) external',
  'function getAgreement(uint256 agreementId) external view returns (tuple(address landlord, address tenant, string agreementHash, string ipfsHash, uint256 timestamp, bool isSigned, uint256 signedAt, bool isActive, uint256 expiryDate, string propertyAddress, uint256 monthlyRent))',
  'function verifyAgreement(uint256 agreementId, string memory hash) external view returns (bool)',
  'function getLandlordAgreements(address landlord) external view returns (uint256[])',
  'function getTenantAgreements(address tenant) external view returns (uint256[])',
  'function getAgreementCount() external view returns (uint256)',
  'function deactivateAgreement(uint256 agreementId) external',
  'function checkHashExists(string memory hash) external view returns (bool)',
  'function owner() external view returns (address)',
  'event AgreementCreated(uint256 indexed agreementId, address indexed landlord, address indexed tenant, string agreementHash)',
  'event AgreementSigned(uint256 indexed agreementId, address indexed tenant)',
  'event AgreementDeactivated(uint256 indexed agreementId)',
];

// ============================================================
//  PROVIDER & SIGNER
// ============================================================
export function getReadProvider() {
  return new ethers.JsonRpcProvider(POLYGON_MUMBAI.rpcUrls[0]);
}

export async function getSigner(): Promise<ethers.JsonRpcSigner> {
  if (!window.ethereum) throw new Error('MetaMask is not installed.');
  const provider = new ethers.BrowserProvider(window.ethereum);
  return await provider.getSigner();
}

export function getReadContract() {
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, getReadProvider());
}

export async function getWriteContract() {
  const signer = await getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

// ============================================================
//  WALLET
// ============================================================
export async function connectWallet(): Promise<string> {
  if (!window.ethereum) throw new Error('MetaMask is not installed.');
  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  await switchToPolygonAmoy();
  return accounts[0];
}

export async function getConnectedAddress(): Promise<string | null> {
  if (!window.ethereum) return null;
  try {
    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
    return accounts.length > 0 ? accounts[0] : null;
  } catch {
    return null;
  }
}

export async function getBalance(address: string): Promise<string> {
  if (!window.ethereum) return '0';
  const provider = new ethers.BrowserProvider(window.ethereum);
  const balance = await provider.getBalance(address);
  return ethers.formatEther(balance);
}

// ============================================================
//  NETWORK SWITCHING
// ============================================================
export async function switchToPolygonAmoy(): Promise<void> {
  if (!window.ethereum) return;
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: POLYGON_MUMBAI.chainId }],
    });
  } catch (switchError: unknown) {
    const error = switchError as { code?: number };
    if (error?.code === 4902) {
      await window.ethereum.request({
        method: 'wallet_addEthereumChain',
        params: [POLYGON_MUMBAI],
      });
    } else {
      throw switchError;
    }
  }
}

export const switchToPolygonMumbai = switchToPolygonAmoy;

// ============================================================
//  AGREEMENT FUNCTIONS
// ============================================================
export async function createAgreement(
  tenant: string,
  agreementHash: string,
  ipfsHash: string,
  propertyAddress: string,
  monthlyRent: string,
  expiryDate: number
): Promise<{ agreementId: number; txHash: string }> {
  const contract = await getWriteContract();
  const rentInWei = ethers.parseEther(monthlyRent);
  const tx = await contract.createAgreement(tenant, agreementHash, ipfsHash, propertyAddress, rentInWei, expiryDate);
  const receipt = await tx.wait();
  let agreementId = 0;
  if (receipt && receipt.logs) {
    for (const log of receipt.logs) {
      try {
        const parsed = contract.interface.parseLog(log);
        if (parsed && parsed.name === 'AgreementCreated') {
          agreementId = Number(parsed.args[0]);
          break;
        }
      } catch { /* skip */ }
    }
  }
  return { agreementId, txHash: receipt.hash };
}

export async function signAgreement(agreementId: number): Promise<string> {
  const contract = await getWriteContract();
  const tx = await contract.signAgreement(agreementId);
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function getAgreement(agreementId: number) {
  const contract = getReadContract();
  const result = await contract.getAgreement(agreementId);
  return {
    landlord: result[0],
    tenant: result[1],
    agreementHash: result[2],
    ipfsHash: result[3],
    timestamp: Number(result[4]),
    isSigned: result[5],
    signedAt: Number(result[6]),
    isActive: result[7],
    expiryDate: Number(result[8]),
    propertyAddress: result[9],
    monthlyRent: ethers.formatEther(result[10]),
  };
}

export async function verifyAgreement(agreementId: number, hash: string): Promise<boolean> {
  const contract = getReadContract();
  return await contract.verifyAgreement(agreementId, hash);
}

export async function getUserAgreements(address: string) {
  const contract = getReadContract();
  const [landlordIds, tenantIds] = await Promise.all([
    contract.getLandlordAgreements(address),
    contract.getTenantAgreements(address),
  ]);
  const landlordAgreements = await Promise.all(
    landlordIds.map(async (id: bigint) => {
      const ag = await getAgreement(Number(id));
      return { ...ag, id: Number(id), role: 'landlord' };
    })
  );
  const tenantAgreements = await Promise.all(
    tenantIds.map(async (id: bigint) => {
      const ag = await getAgreement(Number(id));
      return { ...ag, id: Number(id), role: 'tenant' };
    })
  );
  return { landlordAgreements, tenantAgreements };
}

export async function getAllAgreements() {
  const contract = getReadContract();
  const count = await contract.getAgreementCount();
  const total = Number(count);
  const agreements = [];
  for (let i = 0; i < total; i++) {
    try {
      const ag = await getAgreement(i);
      agreements.push({ ...ag, id: i });
    } catch { /* skip */ }
  }
  return agreements;
}

export async function deactivateAgreement(agreementId: number): Promise<string> {
  const contract = await getWriteContract();
  const tx = await contract.deactivateAgreement(agreementId);
  const receipt = await tx.wait();
  return receipt.hash;
}

export async function getContractOwner(): Promise<string> {
  const contract = getReadContract();
  return await contract.owner();
}