// frontend/src/pages/AdminDashboard.tsx
// Admin-only dashboard: visible only to the contract owner.
// Shows global stats, all agreements, and allows deactivation of any agreement.

import { useState, useEffect } from "react";
import {
  getAllAgreements,
  getReadContract,
  POLYGON_MUMBAI,
} from "../utils/contract";
import { Agreement } from "../types";
import { ethers } from "ethers";
import { shortenAddress, timestampToDate } from "../utils/hashGenerator";
import { useWallet } from "../hooks/useWallet";
import WalletConnect from "../components/WalletConnect";

interface AdminDashboardProps {
  wallet: ReturnType<typeof useWallet>;
}

export default function AdminDashboard({ wallet }: AdminDashboardProps) {
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [contractOwner, setContractOwner] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "signed" | "unsigned" | "inactive">("all");

  const isOwner =
    wallet.wallet.address &&
    contractOwner &&
    wallet.wallet.address.toLowerCase() === contractOwner.toLowerCase();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const contract = getReadContract();
      const [owner, allAgreements] = await Promise.all([
        contract.owner(),
        getAllAgreements(),
      ]);
      setContractOwner(owner);
      setAgreements(allAgreements);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeactivate(id: number) {
    if (!confirm(`Deactivate agreement #${id}? This cannot be undone.`)) return;
    setDeactivatingId(id);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum!);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(
        (await import("../utils/contract")).CONTRACT_ADDRESS,
        (await import("../utils/contract")).CONTRACT_ABI,
        signer
      );
      const tx = await contract.deactivateAgreement(id);
      await tx.wait();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deactivation failed");
    } finally {
      setDeactivatingId(null);
    }
  }

  // Filter agreements
  const filtered = agreements.filter((ag) => {
    const matchSearch =
      !searchTerm ||
      ag.landlord.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ag.tenant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ag.propertyAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ag.id.toString() === searchTerm;

    const matchStatus =
      filterStatus === "all" ||
      (filterStatus === "signed" && ag.isSigned) ||
      (filterStatus === "unsigned" && !ag.isSigned && ag.isActive) ||
      (filterStatus === "inactive" && !ag.isActive);

    return matchSearch && matchStatus;
  });

  // Stats
  const stats = {
    total: agreements.length,
    signed: agreements.filter((a) => a.isSigned).length,
    unsigned: agreements.filter((a) => !a.isSigned && a.isActive).length,
    inactive: agreements.filter((a) => !a.isActive).length,
  };

  if (!wallet.wallet.isConnected) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <h2 className="text-xl text-white font-bold mb-3">Admin Access</h2>
        <p className="text-gray-400 text-sm mb-8">
          Connect the contract owner wallet to access the admin dashboard.
        </p>
        <WalletConnect wallet={wallet} size="lg" />
      </div>
    );
  }

  if (!isOwner && contractOwner) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="text-4xl mb-4">⛔</div>
        <h2 className="text-xl text-white font-bold mb-3">Access Denied</h2>
        <p className="text-gray-400 text-sm mb-4">
          This dashboard is only accessible to the contract owner.
        </p>
        <div className="text-xs font-mono text-gray-600">
          Contract owner: {shortenAddress(contractOwner)}
          <br />
          Your address: {shortenAddress(wallet.wallet.address!)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="text-xs text-red-400 uppercase tracking-widest mb-1 font-mono">
            ⚠ Admin Only
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <div className="text-xs text-gray-600 font-mono mt-1">
            Contract:{" "}
            <a
              href={`https://amoy.polygonscan.com/address/${contractOwner}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-700 hover:text-cyan-400"
            >
              {contractOwner}
            </a>
          </div>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="px-4 py-2 text-xs uppercase tracking-widest border border-gray-700 text-gray-400 hover:text-white rounded transition-colors disabled:opacity-50"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total", value: stats.total, color: "text-white" },
          { label: "Signed", value: stats.signed, color: "text-emerald-400" },
          { label: "Unsigned", value: stats.unsigned, color: "text-yellow-400" },
          { label: "Inactive", value: stats.inactive, color: "text-red-400" },
        ].map((s) => (
          <div
            key={s.label}
            className="p-4 rounded-lg border border-gray-800 bg-gray-900/40"
          >
            <div className={`text-3xl font-bold font-mono ${s.color}`}>{s.value}</div>
            <div className="text-gray-600 text-xs uppercase tracking-widest mt-1">
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="text-red-400 text-sm bg-red-500/5 border border-red-500/20 rounded p-3 mb-6">
          ⚠ {error}
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search by ID, address, or property..."
          className="flex-1 bg-gray-900 border border-gray-700 rounded px-4 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-700 font-mono"
        />
        <div className="flex gap-2">
          {(["all", "signed", "unsigned", "inactive"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-3 py-2 text-xs uppercase tracking-widest rounded border transition-colors ${
                filterStatus === f
                  ? "border-cyan-500/50 text-cyan-400 bg-cyan-500/5"
                  : "border-gray-800 text-gray-500 hover:text-gray-300"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-gray-900 rounded animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-gray-500 py-12">No agreements match your filters.</div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-800">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/80">
                {["ID", "Property", "Landlord", "Tenant", "Rent", "Status", "Created", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 uppercase tracking-widest font-mono">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((ag) => (
                <tr
                  key={ag.id}
                  className={`border-b border-gray-800/50 hover:bg-gray-900/40 transition-colors ${!ag.isActive ? "opacity-50" : ""}`}
                >
                  <td className="px-4 py-3 font-mono text-cyan-400">#{ag.id}</td>
                  <td className="px-4 py-3 text-gray-300 max-w-32 truncate">{ag.propertyAddress}</td>
                  <td className="px-4 py-3 font-mono text-gray-400">{shortenAddress(ag.landlord)}</td>
                  <td className="px-4 py-3 font-mono text-gray-400">{shortenAddress(ag.tenant)}</td>
                  <td className="px-4 py-3 font-mono text-emerald-400">{ag.monthlyRent}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs ${
                        !ag.isActive
                          ? "bg-gray-800 text-gray-500"
                          : ag.isSigned
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-yellow-500/10 text-yellow-400"
                      }`}
                    >
                      {!ag.isActive ? "Inactive" : ag.isSigned ? "Signed" : "Pending"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{timestampToDate(ag.timestamp)}</td>
                  <td className="px-4 py-3">
                    {ag.isActive && (
                      <button
                        onClick={() => handleDeactivate(ag.id)}
                        disabled={deactivatingId === ag.id}
                        className="px-2 py-1 text-xs border border-red-800 text-red-500 hover:bg-red-500/10 rounded transition-colors disabled:opacity-40"
                      >
                        {deactivatingId === ag.id ? "..." : "Deactivate"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
