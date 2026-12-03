import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const SimulationBanner: React.FC = () => {
  return (
    <div
      role="note"
      className="flex items-center gap-2.5 rounded-control border border-warn-border bg-warn-bg px-3.5 py-2 text-sm font-medium text-warn"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 text-warn" />
      <span>MODE SIMULASI: data sensor buatan, bukan hasil pengukuran alat</span>
    </div>
  );
};
