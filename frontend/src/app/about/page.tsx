"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  Globe,
  HeartPulse,
  ArrowLeft,
  ArrowRight,
  Calendar,
  ShieldCheck,
  Pill,
} from "@gravity-ui/icons";

export default function AboutPage() {
  const { data: session } = useSession();

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white overflow-hidden flex flex-col">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/8 blur-[120px] pointer-events-none" />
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
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">About Medical Timeline</h1>
            <p className="text-zinc-400 text-sm mt-1">Your complete health history, beautifully organized</p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-3">Our Mission</h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Medical Timeline was built to give everyone a simple, private, and beautiful way to 
              track their health journey. We believe your medical history should be accessible, 
              organized, and under your control — not scattered across paper forms and disconnected portals.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50">
            <h2 className="text-xl font-bold mb-4">What We Offer</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: <Calendar className="w-4 h-4" />, label: "Appointments", desc: "Log and manage doctor visits" },
                { icon: <Pill className="w-4 h-4" />, label: "Medications", desc: "Track prescriptions and regimens" },
                { icon: <ShieldCheck className="w-4 h-4" />, label: "Vaccinations", desc: "Maintain immunization records" },
                { icon: <HeartPulse className="w-4 h-4" />, label: "Health Metrics", desc: "Monitor vitals and symptoms" },
              ].map(({ icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900/20 border border-zinc-900/60">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center flex-shrink-0">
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
            <h2 className="text-xl font-bold mb-3">Built With Care</h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Medical Timeline is built with modern web technologies — Next.js, Express, and MongoDB — 
              to deliver a fast, secure, and reliable experience. We are committed to continuously 
              improving the platform based on user feedback.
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
