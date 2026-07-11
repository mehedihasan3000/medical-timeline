"use client";

import Link from "next/link";
import { useEffect } from "react";
import { HeartPulse, ArrowLeft } from "@gravity-ui/icons";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center p-6 overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-rose-500/10 blur-[120px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-400 flex items-center justify-center mb-6">
          <HeartPulse className="w-8 h-8" />
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3 bg-clip-text text-transparent bg-gradient-to-r from-rose-400 to-orange-400">
          Something Went Wrong
        </h1>

        <p className="text-zinc-400 text-sm leading-relaxed mb-8">
          An unexpected error occurred. This has been logged and we
          recommend trying again.
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => unstable_retry()}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm hover:opacity-90 shadow-lg shadow-teal-500/20 transition-opacity"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl border border-zinc-800 text-zinc-300 font-semibold text-sm hover:bg-zinc-900 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Go Home
          </Link>
        </div>

        {error.digest && (
          <p className="mt-8 text-xs text-zinc-600 font-mono">
            Error ID: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
