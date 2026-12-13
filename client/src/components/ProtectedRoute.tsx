import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAuthLoading } = useAuth();
  const location = useLocation();

  if (isAuthLoading) {
    return (
      <main
        data-theme="noir"
        className="flex min-h-screen w-full items-center justify-center bg-[#0B0B0B] px-6 text-[#F5F4EF]"
      >
        <div className="border border-white/20 bg-[#121212] px-6 py-5 text-center font-mono">
          <p className="text-[10px] tracking-[0.26em] text-white/50 uppercase">
            CLEARANCE CHECK // ARCHIVESTORE
          </p>
          <p className="mt-2 text-xs tracking-[0.2em] uppercase">
            VERIFYING BROADCAST CREDENTIALS...
          </p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    const redirectTarget = `${location.pathname}${location.search}`;
    return <Navigate to={`/auth?redirect=${encodeURIComponent(redirectTarget)}`} replace />;
  }

  return <>{children}</>;
}
