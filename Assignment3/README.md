# RentalChain DApp - Remix Edition

Polygon Amoy Testnet | Chain ID: 80002

## Project Structure

- contract/RentalAgreement.sol: Smart contract source for deployment in Remix.
- frontend/: React + Vite client for wallet connection, upload, signing, and verification.

## Quick Setup

### 1) Deploy Contract in Remix

1. Open https://remix.ethereum.org.
2. Create contracts/RentalAgreement.sol and paste code from contract/RentalAgreement.sol.
3. Compile using Solidity 0.8.19.
4. In Deploy & Run, choose Injected Provider - MetaMask.
5. Ensure MetaMask is on Polygon Amoy (Chain ID 80002).
6. Deploy and confirm the transaction in MetaMask.
7. Copy the deployed contract address.

### 2) Configure Frontend Environment

In frontend/.env, set:

- VITE_CONTRACT_ADDRESS=your_deployed_contract_address
- VITE_PINATA_API_KEY=your_pinata_api_key
- VITE_PINATA_SECRET_KEY=your_pinata_secret_key

### 3) Start Frontend

From the frontend directory:

```bash
npm install
npm run dev
```

Open the app at the local Vite URL shown in terminal (commonly http://localhost:3000).

## How Frontend Connects to Blockchain

The frontend uses ethers.js and connects in two ways depending on operation type.

### Read Path (No Wallet Signature Required)

- File: frontend/src/utils/contract.ts
- getReadProvider() creates an ethers JsonRpcProvider using Polygon Amoy RPC.
- getReadContract() creates a contract instance with:
  - Contract address from VITE_CONTRACT_ADDRESS
  - ABI defined in the same file
  - Read provider
- Read-only features use this path, for example:
  - Fetch agreement details
  - Verify agreement hash
  - Load agreement counts and lists

This allows public blockchain reads even before wallet connection.

### Write Path (Wallet Signature Required)

- File: frontend/src/utils/contract.ts
- getSigner() creates an ethers BrowserProvider from window.ethereum and gets the active signer.
- getWriteContract() creates the contract instance using the signer.
- State-changing methods use this path, for example:
  - createAgreement(...)
  - signAgreement(...)
  - deactivateAgreement(...)

Each write call returns a transaction, waits for confirmation, and then extracts receipt data (for example tx hash and created agreement id from logs).

## How MetaMask Is Used

MetaMask is used as the wallet provider, account manager, and transaction signer.

### Wallet Connection Flow

- connectWallet() calls eth_requestAccounts through window.ethereum.
- After account access, the app attempts switching to Polygon Amoy via wallet_switchEthereumChain.
- If Amoy is missing in MetaMask, the app calls wallet_addEthereumChain with network metadata.

### Session and State Management

- File: frontend/src/hooks/useWallet.ts
- On load, the hook checks existing session via eth_accounts.
- It reads chain id via eth_chainId and balance via provider.getBalance.
- It listens for:
  - accountsChanged: updates connected address and balance
  - chainChanged: updates chain id and reloads page

### Signing and Confirming Transactions

For write actions, MetaMask opens a confirmation prompt where the user approves:

- Account used for signing
- Estimated gas and fee details
- Transaction payload

After approval, the transaction is broadcast to Polygon Amoy and the frontend waits for receipt confirmation.

### Important Notes

- Disconnect in app is local UI state reset; MetaMask controls actual site permissions.
- If MetaMask is not installed, wallet-dependent actions fail with a clear error.
- Ensure wallet has Amoy test POL from faucet before attempting writes.

## Network Details

- Network: Polygon Amoy Testnet
- Chain ID: 80002
- RPC URL: https://rpc-amoy.polygon.technology/
- Explorer: https://amoy.polygonscan.com
- Faucet: https://faucet.polygon.technology
