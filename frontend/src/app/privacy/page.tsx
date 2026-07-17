"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  Lock,
  HeartPulse,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Eye,
} from "@gravity-ui/icons";

export default function PrivacyPage() {
  const { data: session } = useSession();

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white overflow-hidden flex flex-col">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/8 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/8 blur-[120px] pointer-events-none" />

      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2 text-zinc-500 hover:text-zinc-300 text-sm font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href={session ? "/dashboard" : "/login"}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-medium text-sm hover:opacity-90 transition-opacity"
          >
            {session ? "Dashboard" : "Sign In"}
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-6 py-12 z-10 w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Privacy First</h1>
            <p className="text-zinc-400 text-sm mt-1">Your health data belongs to you</p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Lock className="w-5 h-5 text-violet-400" /> Data Ownership
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Your medical data is yours and yours alone. We believe in complete data ownership — 
              you control what goes in, what stays, and what gets removed. We never share or sell 
              your personal health information.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-violet-400" /> Secure Authentication
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Access to your timeline is protected by industry-standard authentication. 
              Your session is encrypted and only you can access your data after signing in 
              with your credentials.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Eye className="w-5 h-5 text-violet-400" /> HIPAA-Inspired Practices
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              While Medical Timeline is not a HIPAA-covered entity, we follow privacy practices 
              inspired by healthcare regulations. Your data is encrypted in transit and at rest, 
              and we minimize data collection to only what's necessary for the service.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3">Data Retention</h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              You can delete your account and all associated data at any time. When you delete 
              your account, all your medical events, logs, and personal information are permanently 
              removed from our systems.
            </p>
          </div>
        </div>

        <div className="text-center mt-10">
          <Link
            href={session ? "/dashboard" : "/register"}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-base hover:opacity-90 shadow-lg shadow-teal-500/20 transition-opacity"
          >
            {session ? "Go to Dashboard" : "Get Started Free"} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
