// frontend/src/components/advanced/TransactionHistory.tsx
// Fetches and displays past blockchain transactions for a given agreement
// by listening to AgreementCreated and AgreementSigned events

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { getReadContract, POLYGON_MUMBAI } from "../../utils/contract";
import { shortenAddress, timestampToDate } from "../../utils/hashGenerator";

interface TxEvent {
  type: "created" | "signed" | "deactivated";
  txHash: string;
  blockNumber: number;
  timestamp: number;
  actor: string;
}

interface TransactionHistoryProps {
  agreementId?: number; // undefined = show all events
  maxItems?: number;
}

export default function TransactionHistory({
  agreementId,
  maxItems = 20,
}: TransactionHistoryProps) {
  const [events, setEvents] = useState<TxEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
  }, [agreementId]);

  async function fetchEvents() {
    setLoading(true);
    setError(null);
    try {
      const contract = getReadContract();
      const provider = new ethers.JsonRpcProvider(POLYGON_MUMBAI.rpcUrls[0]);

      // Build filters — optionally scoped to one agreementId
      const idFilter = agreementId !== undefined
        ? [agreementId]
        : [null]; // null = any value

      const [createdLogs, signedLogs, deactivatedLogs] = await Promise.all([
        contract.queryFilter(contract.filters.AgreementCreated(...idFilter), -10000),
        contract.queryFilter(contract.filters.AgreementSigned(...idFilter), -10000),
        contract.queryFilter(contract.filters.AgreementDeactivated(...idFilter), -10000),
      ]);

      // Resolve block timestamps
      const blockCache: Record<number, number> = {};
      const getTs = async (bn: number) => {
        if (blockCache[bn]) return blockCache[bn];
        const b = await provider.getBlock(bn);
        blockCache[bn] = b?.timestamp ?? 0;
        return blockCache[bn];
      };

      const allEvents: TxEvent[] = [];

      for (const log of createdLogs) {
        allEvents.push({
          type: "created",
          txHash: log.transactionHash,
          blockNumber: log.blockNumber,
          timestamp: await getTs(log.blockNumber),
          actor: (log as ethers.EventLog).args?.landlord ?? "",
        });
      }
      for (const log of signedLogs) {
        allEvents.push({
          type: "signed",
          txHash: log.transactionHash,
          blockNumber: log.blockNumber,
          timestamp: await getTs(log.blockNumber),
          actor: (log as ethers.EventLog).args?.tenant ?? "",
        });
      }
      for (const log of deactivatedLogs) {
        allEvents.push({
          type: "deactivated",
          txHash: log.transactionHash,
          blockNumber: log.blockNumber,
          timestamp: await getTs(log.blockNumber),
          actor: (log as ethers.EventLog).args?.deactivatedBy ?? "",
        });
      }

      // Sort newest first, cap at maxItems
      allEvents.sort((a, b) => b.blockNumber - a.blockNumber);
      setEvents(allEvents.slice(0, maxItems));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load transaction history");
    } finally {
      setLoading(false);
    }
  }

  const typeLabel: Record<TxEvent["type"], { label: string; color: string; icon: string }> = {
    created:     { label: "Created",     color: "text-cyan-400",    icon: "📄" },
    signed:      { label: "Signed",      color: "text-emerald-400", icon: "✍️" },
    deactivated: { label: "Deactivated", color: "text-red-400",     icon: "🚫" },
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-12 bg-gray-800 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="text-red-400 text-xs p-3 bg-red-500/5 border border-red-500/20 rounded">{error}</div>;
  }

  if (events.length === 0) {
    return <div className="text-gray-500 text-xs text-center py-6">No transactions found.</div>;
  }

  return (
    <div className="space-y-2">
      {events.map((ev) => {
        const meta = typeLabel[ev.type];
        return (
          <div
            key={ev.txHash}
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-800 bg-gray-900/40 hover:border-gray-700 transition-colors"
          >
            <span className="text-base">{meta.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className={`text-xs font-mono ${meta.color}`}>{meta.label}</span>
                <span className="text-gray-600 text-xs">by {shortenAddress(ev.actor)}</span>
              </div>
              <div className="text-gray-600 text-xs">{timestampToDate(ev.timestamp)}</div>
            </div>
            <a
              href={`https://amoy.polygonscan.com/tx/${ev.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gray-600 hover:text-cyan-400 font-mono shrink-0 transition-colors"
              title={ev.txHash}
            >
              {ev.txHash.slice(0, 8)}...
            </a>
          </div>
        );
      })}
    </div>
  );
}
