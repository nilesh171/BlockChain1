import { PageType } from '../App';
import WalletConnect from '../components/WalletConnect';
import { useWallet } from '../hooks/useWallet';

interface HomeProps {
  onNavigate: (page: PageType) => void;
  wallet: ReturnType<typeof useWallet>;
}

const features = [
  {
    icon: '🔐',
    title: 'Tamper-Proof',
    desc: 'SHA-256 hashes stored on Polygon blockchain. Any document modification is instantly detectable.',
  },
  {
    icon: '📄',
    title: 'IPFS Storage',
    desc: 'Agreement PDFs stored on IPFS via Pinata — decentralized, permanent, and always accessible.',
  },
  {
    icon: '✍️',
    title: 'Digital Signatures',
    desc: 'Tenants sign agreements using their MetaMask wallet. Cryptographically proven.',
  },
  {
    icon: '🔍',
    title: 'Instant Verification',
    desc: 'Verify any document by uploading it and comparing its hash against the blockchain record.',
  },
];

const steps = [
  { num: '01', title: 'Connect Wallet',    desc: 'Landlord connects MetaMask to Polygon Amoy' },
  { num: '02', title: 'Upload Agreement',  desc: 'Upload PDF — SHA-256 hash generated locally' },
  { num: '03', title: 'Store on IPFS',     desc: 'Document pinned to IPFS via Pinata' },
  { num: '04', title: 'Record on Chain',   desc: 'Hash and CID stored permanently on blockchain' },
  { num: '05', title: 'Tenant Signs',      desc: 'Tenant connects wallet and countersigns' },
  { num: '06', title: 'Verify Anytime',    desc: 'Upload any document to verify its authenticity' },
];

export default function Home({ onNavigate, wallet }: HomeProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

      {/* Hero */}
      <div className="text-center mb-20">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-cyan-800/50 bg-cyan-500/5 text-cyan-400 text-xs font-mono mb-6 uppercase tracking-widest">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          Polygon Amoy Testnet · Solidity 0.8.19
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold mb-6 leading-tight">
          <span className="text-white">Blockchain</span>
          <br />
          <span
            className="text-transparent bg-clip-text"
            style={{ backgroundImage: 'linear-gradient(135deg, #06b6d4, #8b5cf6)' }}
          >
            Rental Agreements
          </span>
        </h1>

        <p className="text-gray-400 max-w-2xl mx-auto text-base leading-relaxed mb-10">
          Prevent rental fraud with cryptographic proof. Store agreement hashes on Polygon
          and documents on IPFS — creating an immutable, verifiable record.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {wallet.wallet.isConnected ? (
            <>
              <button
                onClick={() => onNavigate('upload')}
                className="px-8 py-3 rounded border border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 transition-all text-sm tracking-widest uppercase font-mono"
              >
                Upload Agreement
              </button>
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-8 py-3 rounded border border-gray-700 text-gray-400 hover:text-white hover:border-gray-500 transition-all text-sm tracking-widest uppercase font-mono"
              >
                View Dashboard
              </button>
            </>
          ) : (
            <WalletConnect wallet={wallet} size="lg" />
          )}
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-20">
        {features.map(f => (
          <div
            key={f.title}
            className="p-5 rounded-lg border border-gray-800 bg-gray-900/40 hover:border-gray-700 transition-colors"
          >
            <div className="text-2xl mb-3">{f.icon}</div>
            <h3 className="text-white font-semibold text-sm mb-2">{f.title}</h3>
            <p className="text-gray-500 text-xs leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* How It Works */}
      <div className="mb-16">
        <h2 className="text-lg font-bold text-white text-center mb-8 tracking-wide uppercase">
          How It Works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {steps.map(step => (
            <div key={step.num} className="flex gap-4 p-4 rounded-lg border border-gray-800/50 bg-gray-900/20">
              <div className="text-cyan-400 font-bold text-xl font-mono opacity-40 shrink-0">{step.num}</div>
              <div>
                <div className="text-white text-sm font-semibold mb-1">{step.title}</div>
                <div className="text-gray-500 text-xs">{step.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tech Stack */}
      <div className="text-center">
        <div className="text-xs text-gray-600 uppercase tracking-widest mb-4">Tech Stack</div>
        <div className="flex flex-wrap justify-center gap-3">
          {['Polygon Amoy', 'Solidity 0.8.19', 'React + TypeScript', 'Ethers.js v6', 'MetaMask', 'IPFS + Pinata', 'Tailwind CSS'].map(tech => (
            <span key={tech} className="px-3 py-1 text-xs font-mono border border-gray-800 text-gray-600 rounded">
              {tech}
            </span>
          ))}
        </div>
      </div>

    </div>
  );
}