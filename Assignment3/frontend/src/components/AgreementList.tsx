// frontend/src/components/AgreementList.tsx
import { Agreement } from '../types';
import AgreementCard from './AgreementCard';

interface AgreementListProps {
  agreements: Agreement[];
  currentAddress?: string;
  onSign?: (id: number) => void;
  signingId?: number | null;
  isLoading?: boolean;
  emptyMessage?: string;
}

export default function AgreementList({
  agreements,
  currentAddress,
  onSign,
  signingId,
  isLoading,
  emptyMessage = 'No agreements found.',
}: AgreementListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="rounded-lg border border-gray-800 bg-gray-900/40 p-5 animate-pulse">
            <div className="h-4 bg-gray-800 rounded mb-3 w-1/3" />
            <div className="h-5 bg-gray-800 rounded mb-4 w-2/3" />
            <div className="space-y-2">
              {[1, 2, 3, 4].map(j => (
                <div key={j} className="h-3 bg-gray-800 rounded" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (agreements.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-3 opacity-30">📄</div>
        <p className="text-gray-500 text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {agreements.map(agreement => (
        <AgreementCard
          key={agreement.id}
          agreement={agreement}
          currentAddress={currentAddress}
          onSign={onSign}
          isSigning={signingId === agreement.id}
        />
      ))}
    </div>
  );
}
