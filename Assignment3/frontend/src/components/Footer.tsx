// frontend/src/components/Footer.tsx
export default function Footer() {
  return (
    <footer className="border-t border-gray-800/50 mt-20 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-600 text-xs font-mono">RENTAL</span>
            <span className="text-cyan-700 text-xs font-mono">CHAIN</span>
            <span className="text-gray-700 text-xs mx-2">·</span>
            <span className="text-gray-600 text-xs">Blockchain-Based Rental Agreement System</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-gray-700 font-mono">
            <span>Polygon Mumbai Testnet</span>
            <span>·</span>
            <span>Solidity ^0.8.19</span>
            <span>·</span>
            <span>IPFS + Pinata</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
