'use client';

import { useEffect } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import Link from 'next/link';

export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled Application UI Error:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f6fa] p-6">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#ebe8f1] shadow-[0_10px_30px_rgba(0,0,0,0.04)] text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-5">
          <AlertCircle className="w-7 h-7" strokeWidth={1.8} />
        </div>

        <h2 className="text-xl font-bold text-[#17141f] tracking-tight">Something went wrong</h2>
        <p className="text-xs text-[#827a8c] mt-2 leading-relaxed">
          An unexpected error occurred while rendering this page. You can try refreshing or returning home.
        </p>

        {error.digest && (
          <div className="mt-4 inline-block px-3 py-1 bg-gray-100 rounded-lg text-[10px] font-mono text-gray-600">
            Error Ref: {error.digest}
          </div>
        )}

        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#5420d8] hover:bg-[#4518b5] text-white rounded-xl text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try again
          </button>
          <Link
            href="/login"
            className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-[#2b2535] rounded-xl text-xs font-semibold transition"
          >
            <Home className="w-3.5 h-3.5" />
            Return to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
