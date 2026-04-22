// frontend/src/hooks/useWallet.ts
// Custom React hook for MetaMask wallet connection and state management

import { useState, useEffect, useCallback } from 'react';
import { connectWallet, getConnectedAddress, getBalance, switchToPolygonMumbai, POLYGON_MUMBAI } from '../utils/contract';
import { WalletState } from '../types';

export function useWallet() {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    isConnected: false,
    chainId: null,
    balance: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ============================================================
  //  CHECK IF ALREADY CONNECTED ON PAGE LOAD
  // ============================================================
  useEffect(() => {
    const checkConnection = async () => {
      const address = await getConnectedAddress();
      if (address) {
        const balance = await getBalance(address);
        const chainId = await getChainId();
        setWallet({ address, isConnected: true, chainId, balance });
      }
    };
    checkConnection();
  }, []);

  // ============================================================
  //  LISTEN FOR ACCOUNT CHANGES (user switches MetaMask account)
  // ============================================================
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts: unknown) => {
      const accountList = accounts as string[];
      if (accountList.length === 0) {
        // User disconnected
        setWallet({ address: null, isConnected: false, chainId: null, balance: null });
      } else {
        const address = accountList[0];
        const balance = await getBalance(address);
        setWallet(prev => ({ ...prev, address, isConnected: true, balance }));
      }
    };

    const handleChainChanged = (chainId: unknown) => {
      // Reload the page when the chain changes (recommended by MetaMask)
      setWallet(prev => ({ ...prev, chainId: parseInt(chainId as string, 16) }));
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum?.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  // ============================================================
  //  CONNECT WALLET
  // ============================================================
  const connect = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const address = await connectWallet();
      const balance = await getBalance(address);
      const chainId = await getChainId();
      setWallet({ address, isConnected: true, chainId, balance });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to connect wallet';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ============================================================
  //  DISCONNECT WALLET (local state only — MetaMask handles real disconnect)
  // ============================================================
  const disconnect = useCallback(() => {
    setWallet({ address: null, isConnected: false, chainId: null, balance: null });
  }, []);

  // ============================================================
  //  SWITCH NETWORK
  // ============================================================
  const switchNetwork = useCallback(async () => {
    try {
      await switchToPolygonMumbai();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to switch network';
      setError(message);
    }
  }, []);

  const isCorrectNetwork = wallet.chainId === POLYGON_MUMBAI.chainIdDecimal;

  return {
    wallet,
    isLoading,
    error,
    connect,
    disconnect,
    switchNetwork,
    isCorrectNetwork,
    hasMetaMask: typeof window !== 'undefined' && !!window.ethereum,
  };
}

async function getChainId(): Promise<number | null> {
  if (!window.ethereum) return null;
  const chainId = await window.ethereum.request({ method: 'eth_chainId' });
  return parseInt(chainId as string, 16);
}
