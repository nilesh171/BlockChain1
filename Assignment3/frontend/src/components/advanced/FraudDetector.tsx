// frontend/src/components/advanced/FraudDetector.tsx
// Performs a series of checks on an agreement and flags potential fraud indicators.
// This is a heuristic off-chain analysis — it does NOT replace legal advice.

import { useMemo } from "react";
import { Agreement } from "../../types";
import { shortenAddress } from "../../utils/hashGenerator";

interface FlagResult {
  severity: "ok" | "warn" | "danger";
  label: string;
  detail: string;
}

interface FraudDetectorProps {
  agreement: Agreement;
  currentUserAddress?: string;
}

export default function FraudDetector({ agreement, currentUserAddress }: FraudDetectorProps) {
  const flags = useMemo<FlagResult[]>(() => {
    const results: FlagResult[] = [];
    const now = Math.floor(Date.now() / 1000);

    // 1. Agreement is inactive
    if (!agreement.isActive) {
      results.push({
        severity: "danger",
        label: "Agreement Inactive",
        detail: "This agreement has been deactivated by the landlord or admin. Do not proceed.",
      });
    }

    // 2. Unsigned agreement
    if (!agreement.isSigned) {
      results.push({
        severity: "warn",
        label: "Not Yet Signed",
        detail: "The tenant has not signed this agreement on-chain. It is not legally executed.",
      });
    }

    // 3. Expired agreement
    if (agreement.expiryDate > 0 && now > agreement.expiryDate) {
      results.push({
        severity: "danger",
        label: "Agreement Expired",
        detail: `This agreement expired on ${new Date(agreement.expiryDate * 1000).toLocaleDateString()}.`,
      });
    }

    // 4. Suspiciously low rent (less than 0.001 MATIC — likely a test/scam)
    const rent = parseFloat(agreement.monthlyRent);
    if (rent > 0 && rent < 0.001) {
      results.push({
        severity: "warn",
        label: "Unusually Low Rent",
        detail: `Monthly rent of ${agreement.monthlyRent} MATIC is very low. Verify this is correct.`,
      });
    }

    // 5. Zero rent (could be intentional for free agreements, flag as info)
    if (rent === 0) {
      results.push({
        severity: "warn",
        label: "Zero Rent",
        detail: "Monthly rent is 0. This may be intentional, but verify with your landlord.",
      });
    }

    // 6. No property address recorded
    if (!agreement.propertyAddress || agreement.propertyAddress.trim().length < 5) {
      results.push({
        severity: "warn",
        label: "Missing Property Address",
        detail: "No physical property address is stored in this agreement.",
      });
    }

    // 7. No IPFS document
    if (!agreement.ipfsHash || agreement.ipfsHash.length < 10) {
      results.push({
        severity: "danger",
        label: "No Document on IPFS",
        detail: "There is no document CID stored. This agreement has no verifiable document.",
      });
    }

    // 8. Very recently created (< 5 minutes) and already requesting signature — rush tactic
    const age = now - agreement.timestamp;
    if (age < 300 && !agreement.isSigned) {
      results.push({
        severity: "warn",
        label: "Very Recently Created",
        detail: "This agreement was created less than 5 minutes ago. Take time to review before signing.",
      });
    }

    // 9. Viewer is neither landlord nor tenant — unusual
    if (currentUserAddress) {
      const addr = currentUserAddress.toLowerCase();
      const isParty =
        addr === agreement.landlord.toLowerCase() ||
        addr === agreement.tenant.toLowerCase();
      if (!isParty) {
        results.push({
          severity: "warn",
          label: "You Are Not a Party",
          detail: `Your address (${shortenAddress(currentUserAddress)}) is not listed as landlord or tenant.`,
        });
      }
    }

    // All clear
    if (results.length === 0) {
      results.push({
        severity: "ok",
        label: "No Issues Detected",
        detail: "This agreement passed all automated checks.",
      });
    }

    return results;
  }, [agreement, currentUserAddress]);

  const colorMap = {
    ok:     { bg: "bg-emerald-500/5", border: "border-emerald-500/20", text: "text-emerald-400", icon: "✓" },
    warn:   { bg: "bg-yellow-500/5",  border: "border-yellow-500/20",  text: "text-yellow-400",  icon: "⚠" },
    danger: { bg: "bg-red-500/5",     border: "border-red-500/20",     text: "text-red-400",     icon: "✗" },
  };

  return (
    <div>
      <div className="text-xs text-gray-500 uppercase tracking-widest mb-3">Fraud Detection Analysis</div>
      <div className="space-y-2">
        {flags.map((f, i) => {
          const c = colorMap[f.severity];
          return (
            <div key={i} className={`flex gap-3 p-3 rounded border ${c.bg} ${c.border}`}>
              <span className={`${c.text} font-bold text-sm shrink-0`}>{c.icon}</span>
              <div>
                <div className={`text-xs font-semibold ${c.text}`}>{f.label}</div>
                <div className="text-gray-500 text-xs mt-0.5">{f.detail}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-gray-700 text-xs mt-3">
        * Automated heuristics only. Always verify with a legal professional.
      </div>
    </div>
  );
}
