"use client";

import Link from "next/link";
import { ArrowLeft } from "@gravity-ui/icons";

export default function NotFound() {
  return (
    <div className="relative min-h-screen bg-[#09090b] text-white flex flex-col items-center justify-center p-6 overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md">
        <div className="w-32 h-32 rounded-full bg-zinc-900/50 border border-zinc-800 flex items-center justify-center mb-8">
          <span className="text-7xl font-extrabold bg-clip-text text-transparent bg-gradient-to-b from-zinc-400 to-zinc-700">
            404
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
          Page Not Found
        </h1>

        <p className="text-zinc-400 text-sm leading-relaxed mb-8">
          The page you are looking for doesn&apos;t exist or has been
          moved. Check the URL or head back home.
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm hover:opacity-90 shadow-lg shadow-teal-500/20 transition-opacity"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    </div>
  );
}
