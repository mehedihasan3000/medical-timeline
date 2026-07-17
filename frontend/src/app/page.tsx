"use client";

import Link from "next/link";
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
  CardHeart,
  FileText,
  Eye,
  Lock,
  Bell,
  Clock,
  ListUl,
  Envelope,
  Globe,
} from "@gravity-ui/icons";

export default function Home() {
  const { data: session, isPending } = useSession();

  const eventTypes = [
    { icon: <Calendar className="w-4 h-4" />, label: "Appointments", color: "text-blue-400" },
    { icon: <Pill className="w-4 h-4" />, label: "Medications", color: "text-emerald-400" },
    { icon: <ShieldCheck className="w-4 h-4" />, label: "Vaccinations", color: "text-teal-400" },
    { icon: <Flask className="w-4 h-4" />, label: "Lab Results", color: "text-purple-400" },
    { icon: <CardHeart className="w-4 h-4" />, label: "Surgeries", color: "text-rose-400" },
    { icon: <HeartPulse className="w-4 h-4" />, label: "Symptoms", color: "text-amber-400" },
    { icon: <FileText className="w-4 h-4" />, label: "Other Notes", color: "text-zinc-400" },
  ];

  const steps = [
    {
      icon: <PersonPlus className="w-6 h-6" />,
      title: "Create Your Account",
      desc: "Sign up securely in seconds. Your medical data is encrypted and accessible only to you.",
    },
    {
      icon: <Pill className="w-6 h-6" />,
      title: "Log Medical Events",
      desc: "Add appointments, medications, lab results, surgeries, symptoms, and more with rich details.",
    },
    {
      icon: <Eye className="w-6 h-6" />,
      title: "Visualize Your Timeline",
      desc: "Browse a chronologically sorted, filterable timeline. Search, sort, and track patterns over time.",
    },
  ];

  const benefits = [
    {
      icon: <Lock className="w-6 h-6" />,
      title: "Private & Secure",
      desc: "Your health data belongs to you. Authentication and encrypted storage keep your information safe.",
    },
    {
      icon: <ListUl className="w-6 h-6" />,
      title: "7 Event Categories",
      desc: "From doctor visits to lab results — categorize every aspect of your medical history.",
    },
    {
      icon: <Bell className="w-6 h-6" />,
      title: "Status Tracking",
      desc: "Mark events as scheduled, ongoing, or completed. Track medication courses and follow-ups.",
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Vital Metrics",
      desc: "Record blood pressure, glucose, temperature, heart rate, and weight alongside any event.",
    },
    {
      icon: <HeartPulse className="w-6 h-6" />,
      title: "Severity Gauges",
      desc: "Tag symptoms and conditions with mild, moderate, or severe severity for trend analysis.",
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: "Lifetime History",
      desc: "Build a complete, searchable medical history accessible anytime, anywhere.",
    },
  ];

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white overflow-hidden flex flex-col justify-between">
      {/* Decorative Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-teal-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] rounded-full bg-blue-500/8 blur-[100px] pointer-events-none" />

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
      <main className="flex-1 flex flex-col items-center max-w-7xl w-full mx-auto px-6 py-12 z-10">
        <div className="text-center max-w-3xl mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-teal-500/20 bg-teal-950/20 text-teal-400 text-xs font-semibold mb-6">
            <ShieldCheck className="w-3.5 h-3.5" /> HIPAA-Inspired Privacy
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-zinc-100 to-zinc-500">
            Your Complete Medical History,{" "}
            <br />
            <span className="bg-gradient-to-r from-teal-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
              Beautifully Organized.
            </span>
          </h1>
          <p className="text-zinc-400 text-lg md:text-xl font-light leading-relaxed max-w-2xl mx-auto mb-10">
            A private, secure journal for your health journey. Log doctor visits, track medications,
            record vaccinations, monitor symptoms, and store lab results — all on an interactive timeline
            designed for clarity and peace of mind.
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

        {/* Event Types Strip */}
        <div className="w-full max-w-5xl mb-20">
          <p className="text-center text-zinc-500 text-xs font-semibold uppercase tracking-widest mb-5">
            Everything you can track
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {eventTypes.map(({ icon, label, color }) => (
              <span
                key={label}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/40 text-xs font-semibold ${color}`}
              >
                {icon} {label}
              </span>
            ))}
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mb-20">
          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50 hover:border-zinc-800/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Appointments & Visits</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Log doctor consultations, clinical dates, physician names, and summaries of recommendations.
              Track scheduled, completed, and canceled visits.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50 hover:border-zinc-800/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
              <Pill className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Medications & Prescriptions</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Track current and historic pharmacological treatments, dosage intervals, and statuses.
              Monitor ongoing courses and completed regimens.
            </p>
          </div>

          <div className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50 hover:border-zinc-800/50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center mb-4">
              <Flask className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Diagnostics & Symptoms</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Record lab reports and symptom trends with severity gauges and vital metrics.
              Store blood work, imaging results, and provider notes.
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="w-full max-w-5xl mb-20">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-center mb-4">
            How It Works
          </h2>
          <p className="text-zinc-400 text-center max-w-xl mx-auto mb-12 text-sm">
            Get started in minutes. No complex setup — just you and your health data.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, idx) => (
              <div key={step.title} className="glass rounded-2xl p-6 bg-zinc-900/30 border border-zinc-900/50 text-center">
                <div className="w-14 h-14 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center mx-auto mb-5 relative">
                  {step.icon}
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-teal-500 to-blue-600 text-white text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Why Choose */}
        <div className="w-full max-w-5xl mb-20">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-center mb-4">
            Why Medical Timeline?
          </h2>
          <p className="text-zinc-400 text-center max-w-xl mx-auto mb-12 text-sm">
            Purpose-built for anyone who wants to take control of their health records.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {benefits.map(({ icon, title, desc }) => (
              <div
                key={title}
                className="glass rounded-2xl p-5 bg-zinc-900/30 border border-zinc-900/50 hover:border-zinc-800/50 transition-colors"
              >
                <div className="w-11 h-11 rounded-lg bg-zinc-800/50 text-teal-400 flex items-center justify-center mb-3">
                  {icon}
                </div>
                <h3 className="text-base font-bold mb-1.5">{title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="w-full max-w-3xl mb-20 text-center">
          <div className="glass rounded-3xl p-10 bg-gradient-to-br from-teal-500/5 via-zinc-900/30 to-blue-500/5 border border-zinc-800/50">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">
              Start Building Your Health Timeline Today
            </h2>
            <p className="text-zinc-400 mb-8 max-w-lg mx-auto text-sm">
              Your medical history is too important to leave scattered across paper forms and forgotten portals. 
              Centralize it, search it, and own it.
            </p>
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
                Get Started Free <PersonPlus className="w-5 h-5" />
              </Link>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-zinc-900/60 bg-zinc-950/40 backdrop-blur-sm z-10">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow-md shadow-teal-500/20">
                <HeartPulse className="text-white w-5 h-5" />
              </div>
              <span className="text-base font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
                Medical Timeline
              </span>
            </div>
            <p className="text-zinc-500 text-xs leading-relaxed max-w-xs">
              A secure, private journal for your complete health history. Log appointments, medications,
              lab results, and more on an interactive timeline.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <Link href={session ? "/dashboard" : "/register"} className="text-xs text-zinc-500 hover:text-teal-400 transition-colors">
                  {session ? "Dashboard" : "Get Started"}
                </Link>
              </li>
              <li>
                <Link href="/login" className="text-xs text-zinc-500 hover:text-teal-400 transition-colors">Sign In</Link>
              </li>
              <li>
                <Link href="/register" className="text-xs text-zinc-500 hover:text-teal-400 transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Features</h4>
            <ul className="space-y-3">
              {[
                { name: "Appointments", href: "/appointments" },
                { name: "Medications", href: "/medications" },
                { name: "Vaccinations", href: "/vaccinations" },
              ].map(f => (
                <li key={f.name}>
                  <Link href={f.href} className="text-xs text-zinc-500 hover:text-teal-400 transition-colors">
                    {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Support</h4>
            <ul className="space-y-3">
              <li>
                <Link href="/contact" className="text-xs text-zinc-500 hover:text-teal-400 transition-colors inline-flex items-center gap-1.5">
                  <Envelope className="w-3 h-3" /> Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-xs text-zinc-500 hover:text-teal-400 transition-colors inline-flex items-center gap-1.5">
                  <Lock className="w-3 h-3" /> Privacy First
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-xs text-zinc-500 hover:text-teal-400 transition-colors inline-flex items-center gap-1.5">
                  <Globe className="w-3 h-3" /> About
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-zinc-900/60 px-6 py-5">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-zinc-600">
            <p>© 2026 Medical Timeline. All rights reserved.</p>
            <p className="flex items-center gap-1">
              Built with Next.js, Express & MongoDB
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
