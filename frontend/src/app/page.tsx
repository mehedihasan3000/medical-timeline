"use client";

import Link from "next/link";
import { Button } from "@heroui/react";
import { useSession } from "@/lib/auth-client";
import {
  Calendar,
  Pill,
  ShieldCheck,
  HeartPulse,
  Flask,
  ArrowRightToSquare,
  PersonPlus,
  ArrowRight,
} from "@gravity-ui/icons";

export default function Home() {
  const { data: session, isPending } = useSession();

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white overflow-hidden flex flex-col justify-between">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <HeartPulse className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            Medical Timeline
          </span>
        </div>
        <div className="flex items-center gap-4">
          {isPending ? (
            <div className="w-20 h-8 bg-zinc-800 animate-pulse rounded-lg" />
          ) : session ? (
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="text-zinc-400 hover:text-white text-sm font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-medium text-sm hover:opacity-90 shadow-md shadow-teal-500/10 transition-opacity"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center max-w-7xl w-full mx-auto px-6 py-12 z-10">
        <div className="text-center max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-teal-500/20 bg-teal-950/20 text-teal-400 text-xs font-semibold mb-6">
            <ShieldCheck className="w-3.5 h-3.5" /> Secure Health Recording
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-zinc-100 to-zinc-500">
            Your Health History,{" "}
            <br />
            <span className="bg-gradient-to-r from-teal-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
              Chronologically Arranged.
            </span>
          </h1>
          <p className="text-zinc-400 text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto mb-10">
            A premium personal medical journal. Log doctor visits, track medications, check vaccination history,
            and review symptoms on an interactive timeline.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {session ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-base hover:opacity-90 shadow-lg shadow-teal-500/20 transition-opacity"
              >
                Access Your Timeline <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-base hover:opacity-90 shadow-lg shadow-teal-500/20 transition-opacity"
                >
                  Create Free Account <PersonPlus className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl border border-zinc-800 text-zinc-300 font-semibold text-base hover:bg-zinc-900 hover:text-white transition-colors"
                >
                  Sign In <ArrowRightToSquare className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
          <div className="glass rounded-2xl p-6 bg-zinc-900/30">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Appointments & Visits</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Log doctor consultations, clinical dates, physician names, and summaries of recommendations.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
              <Pill className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Medications & Prescriptions</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Track current and historic pharmacological treatments, dosage intervals, and statuses.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center mb-4">
              <Flask className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Diagnostics & Symptoms</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Record lab reports and symptom trends with severity gauges and vital metrics.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-8 border-t border-zinc-900/60 flex flex-col sm:flex-row justify-between items-center gap-4 z-10 text-xs text-zinc-500">
        <p>© 2026 Medical Timeline. All rights secured.</p>
        <p>Built with Next.js, HeroUI & Better Auth</p>
      </footer>
    </div>
  );
}
