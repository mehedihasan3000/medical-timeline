"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  Pill,
  HeartPulse,
  ArrowLeft,
  ShieldCheck,
  Clock,
  Bell,
  ArrowRight,
} from "@gravity-ui/icons";

export default function MedicationsPage() {
  const { data: session } = useSession();

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white overflow-hidden flex flex-col">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/8 blur-[120px] pointer-events-none" />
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

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 z-10 w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Pill className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Medications & Prescriptions</h1>
            <p className="text-zinc-400 text-sm mt-1">Manage your medications with confidence</p>
          </div>
        </div>

        <div className="flex flex-col gap-6 mb-12">
          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Pill className="w-5 h-5 text-emerald-400" /> Why Track Medications?
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Whether you manage a single prescription or a complex regimen, keeping a detailed log of your 
              medications is essential for your health and safety. Medical Timeline helps you track what 
              you take, when you take it, and how it affects you over time.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> What You Can Record
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: <Pill className="w-4 h-4" />, label: "Medication Name", desc: "Brand and generic names" },
                { icon: <Clock className="w-4 h-4" />, label: "Dosage & Frequency", desc: "Strength, dose, and schedule" },
                { icon: <Bell className="w-4 h-4" />, label: "Status Tracking", desc: "Ongoing, completed, or paused" },
                { icon: <HeartPulse className="w-4 h-4" />, label: "Side Effects", desc: "Log reactions and symptoms" },
                { icon: <ShieldCheck className="w-4 h-4" />, label: "Prescriber Info", desc: "Track which doctor prescribed it" },
                { icon: <ArrowRight className="w-4 h-4" />, label: "Duration", desc: "Start and end dates for each course" },
              ].map(({ icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/20 border border-zinc-900/60">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0">
                    {icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="text-xs text-zinc-500">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-400" /> Ongoing & History
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Mark medications as <span className="text-blue-400 font-semibold">ongoing</span> for current 
              prescriptions or <span className="text-emerald-400 font-semibold">completed</span> for finished 
              courses. Instantly see how many active medications you're managing from your dashboard.
            </p>
          </div>
        </div>

        <div className="text-center">
          {session ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-base hover:opacity-90 shadow-lg shadow-teal-500/20 transition-opacity"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-base hover:opacity-90 shadow-lg shadow-teal-500/20 transition-opacity"
            >
              Start Tracking Medications <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
