// frontend/src/hooks/useAgreements.ts
// Reusable hook for fetching agreement data from the blockchain

import { useState, useCallback } from 'react';
import { getAgreement, getAllAgreements, getUserAgreements } from '../utils/contract';
import { Agreement } from '../types';

// ── Single agreement ─────────────────────────────────────────
export function useAgreement(id: number | null) {
  const [agreement, setAgreement] = useState<Agreement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async (agreementId: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAgreement(agreementId);
      setAgreement(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch agreement');
      setAgreement(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(() => {
    if (id !== null) fetch(id);
  }, [id, fetch]);

  return { agreement, loading, error, fetch, refetch };
}

// ── All agreements ─────────────────────────────────────────────
export function useAllAgreements() {
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllAgreements();
      setAgreements(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agreements');
    } finally {
      setLoading(false);
    }
  }, []);

  return { agreements, loading, error, fetchAll };
}

// ── User-scoped agreements ─────────────────────────────────────
export function useUserAgreements(address: string | null) {
  const [asLandlord, setAsLandlord] = useState<Agreement[]>([]);
  const [asTenant, setAsTenant] = useState<Agreement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!address) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getUserAgreements(address);
      setAsLandlord(data.asLandlord);
      setAsTenant(data.asTenant);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user agreements');
    } finally {
      setLoading(false);
    }
  }, [address]);

  return { asLandlord, asTenant, loading, error, fetch };
}
