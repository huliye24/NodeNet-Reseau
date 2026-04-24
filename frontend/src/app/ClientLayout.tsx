'use client';

import { ReactFlowProvider } from '@xyflow/react';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ReactFlowProvider>
      <div className="min-h-screen bg-gray-50">
        {children}
      </div>
    </ReactFlowProvider>
  );
}
