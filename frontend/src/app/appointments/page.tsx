"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  Calendar,
  HeartPulse,
  ArrowLeft,
  ShieldCheck,
  Clock,
  Person,
  Bell,
  ArrowRight,
} from "@gravity-ui/icons";

export default function AppointmentsPage() {
  const { data: session } = useSession();

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white overflow-hidden flex flex-col">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/8 blur-[120px] pointer-events-none" />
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
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Appointments & Visits</h1>
            <p className="text-zinc-400 text-sm mt-1">Track every medical visit in one place</p>
          </div>
        </div>

        <div className="flex flex-col gap-6 mb-12">
          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-400" /> Why Track Appointments?
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Doctor visits are the cornerstone of your healthcare journey. From routine checkups to specialist 
              consultations, every appointment holds valuable information about your health. Medical Timeline 
              helps you log and organize these visits so you never miss a detail.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Person className="w-5 h-5 text-blue-400" /> What You Can Record
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: <Calendar className="w-4 h-4" />, label: "Visit Date", desc: "Record when the appointment took place" },
                { icon: <Person className="w-4 h-4" />, label: "Doctor Name", desc: "Save your physician's name and specialty" },
                { icon: <ShieldCheck className="w-4 h-4" />, label: "Location", desc: "Clinic, hospital, or telehealth platform" },
                { icon: <Clock className="w-4 h-4" />, label: "Status", desc: "Scheduled, ongoing, or completed" },
                { icon: <Bell className="w-4 h-4" />, label: "Notes", desc: "Doctor's recommendations and summaries" },
                { icon: <HeartPulse className="w-4 h-4" />, label: "Vitals", desc: "Record BP, heart rate, weight, and more" },
              ].map(({ icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/20 border border-zinc-900/60">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center flex-shrink-0">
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
              <Clock className="w-5 h-5 text-blue-400" /> Status Tracking
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Mark appointments as <span className="text-amber-400 font-semibold">scheduled</span>,{" "}
              <span className="text-blue-400 font-semibold">ongoing</span>, or{" "}
              <span className="text-emerald-400 font-semibold">completed</span>. 
              Easily distinguish upcoming visits from past consultations at a glance.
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
              Start Tracking Appointments <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
