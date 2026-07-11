"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { medicalEventsApi, MedicalEvent, CreateEventInput } from "@/lib/api";
import AddEventModal from "@/components/AddEventModal";
import EditEventModal from "@/components/EditEventModal";
import {
  Calendar,
  Pill,
  ShieldCheck,
  HeartPulse,
  Flask,
  TrashBin,
  PencilToSquare,
  Magnifier,
  Plus,
  ArrowRightFromSquare,
  Person,
  CardHeart,
  FileText,
} from "@gravity-ui/icons";

export default function Dashboard() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();

  const [events, setEvents] = useState<MedicalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedEditEvent, setSelectedEditEvent] = useState<MedicalEvent | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await medicalEventsApi.getEvents();
      setEvents(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionPending) {
      if (!session) router.push("/login");
      else loadEvents();
    }
  }, [session, sessionPending, router]);

  const handleAddEvent = async (eventInput: CreateEventInput) => {
    const newEvent = await medicalEventsApi.createEvent(eventInput);
    setEvents(prev => [newEvent, ...prev]);
  };

  const handleUpdateEvent = async (id: string, eventInput: CreateEventInput) => {
    const updated = await medicalEventsApi.updateEvent(id, eventInput);
    setEvents(prev => prev.map(e => e._id === id ? updated : e));
  };

  const handleDeleteEvent = async (id: string) => {
    if (!confirm("Delete this medical event?")) return;
    try {
      await medicalEventsApi.deleteEvent(id);
      setEvents(prev => prev.filter(e => e._id !== id));
    } catch (err: any) { alert(err?.message || "Failed to delete event"); }
  };

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  const getCategoryDetails = (type: string) => {
    const map: Record<string, { icon: React.ReactNode; color: string; dot: string; label: string }> = {
      appointment: { icon: <Calendar className="w-4 h-4" />, color: "bg-blue-500/10 text-blue-400 border-blue-500/20", dot: "bg-blue-500", label: "Appointment" },
      medication:  { icon: <Pill className="w-4 h-4" />,     color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", dot: "bg-emerald-500", label: "Medication" },
      vaccination: { icon: <ShieldCheck className="w-4 h-4" />, color: "bg-teal-500/10 text-teal-400 border-teal-500/20", dot: "bg-teal-500", label: "Vaccination" },
      lab_result:  { icon: <Flask className="w-4 h-4" />,    color: "bg-purple-500/10 text-purple-400 border-purple-500/20", dot: "bg-purple-500", label: "Lab Result" },
      surgery:     { icon: <CardHeart className="w-4 h-4" />, color: "bg-rose-500/10 text-rose-400 border-rose-500/20", dot: "bg-rose-500", label: "Surgery" },
      symptom:     { icon: <HeartPulse className="w-4 h-4" />, color: "bg-amber-500/10 text-amber-400 border-amber-500/20", dot: "bg-amber-500", label: "Symptom" },
      other:       { icon: <FileText className="w-4 h-4" />,  color: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20", dot: "bg-zinc-400", label: "Other" },
    };
    return map[type] || map.other;
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

  const filteredEvents = events
    .filter(e => {
      if (filterType !== "all" && e.type !== filterType) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return e.title.toLowerCase().includes(q) || e.notes?.toLowerCase().includes(q) ||
          e.doctor?.toLowerCase().includes(q) || e.location?.toLowerCase().includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
      return sortBy === "newest" ? -diff : diff;
    });

  const stats = {
    total: events.length,
    activeMeds: events.filter(e => e.type === "medication" && e.status === "ongoing").length,
    upcoming: events.filter(e => e.type === "appointment" && e.status === "scheduled").length,
    symptoms: events.filter(e => e.type === "symptom").length,
  };

  if (sessionPending) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col justify-center items-center gap-4">
        <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-500 text-sm">Loading Secure Environment...</p>
      </div>
    );
  }
  if (!session) return null;

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white flex flex-col">
      <div className="absolute top-0 left-0 w-[40%] h-[40%] rounded-full bg-teal-500/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[40%] h-[40%] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="border-b border-zinc-900 bg-zinc-950/40 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <HeartPulse className="text-white w-5 h-5" />
            </div>
            <Link href="/" className="text-lg font-bold tracking-tight">Medical Timeline</Link>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold">{session.user.name}</span>
              <span className="text-xs text-zinc-500">{session.user.email}</span>
            </div>
            {(session.user as any).role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-semibold hover:bg-teal-500/20 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Admin
              </Link>
            )}
            <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-teal-400">
              <Person className="w-5 h-5" />
            </div>
            <button onClick={handleLogout} title="Logout" className="text-zinc-400 hover:text-white transition-colors p-2">
              <ArrowRightFromSquare className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 z-10 flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Clinical Journal</h1>
            <p className="text-zinc-400 text-sm mt-1">Record and navigate your medical history</p>
          </div>
          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm hover:opacity-90 shadow-lg shadow-teal-500/10 transition-opacity"
          >
            <Plus className="w-4 h-4" /> Add Medical Log
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Records", value: stats.total, color: "text-white" },
            { label: "Active Medications", value: stats.activeMeds, color: "text-emerald-400" },
            { label: "Scheduled Visits", value: stats.upcoming, color: "text-blue-400" },
            { label: "Recorded Symptoms", value: stats.symptoms, color: "text-amber-400" },
          ].map(({ label, value, color }) => (
            <div key={label} className="glass rounded-2xl bg-zinc-950/20 p-5">
              <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">{label}</p>
              <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="glass border border-zinc-900 rounded-2xl bg-zinc-950/20 p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 relative">
              <Magnifier className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
              <input
                placeholder="Search logs by title, doctor, clinic, notes..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full h-10 pl-9 pr-4 bg-zinc-900/30 border border-zinc-800 hover:border-zinc-700 focus:border-teal-500 rounded-xl text-white text-sm outline-none transition-colors placeholder:text-zinc-600"
              />
            </div>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="h-10 px-3 bg-zinc-900/30 border border-zinc-800 hover:border-zinc-700 focus:border-teal-500 rounded-xl text-white text-sm outline-none transition-colors"
            >
              <option value="all">All Categories</option>
              <option value="appointment">Appointments</option>
              <option value="medication">Medications</option>
              <option value="vaccination">Vaccinations</option>
              <option value="lab_result">Lab Results</option>
              <option value="surgery">Surgeries</option>
              <option value="symptom">Symptoms</option>
              <option value="other">Other</option>
            </select>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="h-10 px-3 bg-zinc-900/30 border border-zinc-800 hover:border-zinc-700 focus:border-teal-500 rounded-xl text-white text-sm outline-none transition-colors"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Timeline */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-20 glass border border-zinc-900 rounded-3xl flex flex-col items-center justify-center p-6 bg-zinc-950/10">
            <Calendar className="w-12 h-12 text-zinc-600 mb-4" />
            <h3 className="text-lg font-bold mb-2">No Medical Logs Found</h3>
            <p className="text-zinc-500 text-sm max-w-sm">
              {search.trim() || filterType !== "all"
                ? "No logs match your filters. Try adjusting or clearing them."
                : "Your timeline is empty. Click 'Add Medical Log' to write your first entry!"}
            </p>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-10 border-l border-zinc-800/80 ml-4 sm:ml-6 flex flex-col gap-8 pb-12">
            {filteredEvents.map(event => {
              const cat = getCategoryDetails(event.type);
              return (
                <div key={event._id} className="relative group">
                  <div className={`absolute left-[-35px] sm:left-[-51px] top-3 w-5 h-5 rounded-full border-[3px] border-[#09090b] ${cat.dot} z-10 transition-transform group-hover:scale-110`} />
                  <div className="glass border border-zinc-900 bg-zinc-950/20 rounded-2xl hover:border-zinc-800 hover:bg-zinc-950/40 transition-all duration-300 p-5 sm:p-6 flex flex-col gap-4">
                    {/* Top row */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-400 bg-zinc-900/60 border border-zinc-800 px-3 py-1 rounded-full">{formatDate(event.date)}</span>
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full border inline-flex items-center gap-1.5 ${cat.color}`}>
                          {cat.icon} {cat.label}
                        </span>
                        {event.status && (
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${event.status === "completed" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : event.status === "ongoing" ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"}`}>{event.status}</span>
                        )}
                        {event.severity && (
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${event.severity === "severe" ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : event.severity === "moderate" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" : "bg-teal-500/10 text-teal-400 border-teal-500/20"}`}>{event.severity} severity</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity self-end sm:self-auto">
                        <button onClick={() => { setSelectedEditEvent(event); setIsEditOpen(true); }} className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-all" title="Edit">
                          <PencilToSquare className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteEvent(event._id)} className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-lg hover:bg-zinc-800 transition-all" title="Delete">
                          <TrashBin className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Content */}
                    <div>
                      <h2 className="text-xl font-bold leading-tight">{event.title}</h2>
                      {event.notes && (
                        <p className="text-zinc-400 text-sm leading-relaxed mt-2 bg-zinc-900/20 p-3 rounded-xl border border-zinc-900/60 whitespace-pre-line font-light">{event.notes}</p>
                      )}
                    </div>

                    {(event.doctor || event.location) && (
                      <div className="flex gap-4 text-xs text-zinc-500 flex-wrap pt-1 border-t border-zinc-900/50">
                        {event.doctor && <span>Attending: <strong className="text-zinc-400 font-medium">{event.doctor}</strong></span>}
                        {event.location && <span>Location: <strong className="text-zinc-400 font-medium">{event.location}</strong></span>}
                      </div>
                    )}

                    {event.metrics && Object.keys(event.metrics).length > 0 && (
                      <div className="bg-zinc-900/20 p-3.5 rounded-xl border border-zinc-900 flex flex-wrap gap-2 items-center">
                        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Vitals:</span>
                        {event.metrics.bloodPressure && <span className="text-xs bg-zinc-900 text-zinc-300 border border-zinc-800 px-2.5 py-1 rounded-md">BP: <strong className="text-white">{event.metrics.bloodPressure}</strong> mmHg</span>}
                        {event.metrics.bloodSugar !== undefined && <span className="text-xs bg-zinc-900 text-zinc-300 border border-zinc-800 px-2.5 py-1 rounded-md">Glucose: <strong className="text-white">{event.metrics.bloodSugar}</strong> mg/dL</span>}
                        {event.metrics.temperature !== undefined && <span className="text-xs bg-zinc-900 text-zinc-300 border border-zinc-800 px-2.5 py-1 rounded-md">Temp: <strong className="text-white">{event.metrics.temperature}</strong>°F</span>}
                        {event.metrics.weight !== undefined && <span className="text-xs bg-zinc-900 text-zinc-300 border border-zinc-800 px-2.5 py-1 rounded-md">Weight: <strong className="text-white">{event.metrics.weight}</strong> lbs</span>}
                        {event.metrics.heartRate !== undefined && <span className="text-xs bg-zinc-900 text-zinc-300 border border-zinc-800 px-2.5 py-1 rounded-md">HR: <strong className="text-white">{event.metrics.heartRate}</strong> bpm</span>}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <AddEventModal isOpen={isAddOpen} onOpenChange={setIsAddOpen} onAdd={handleAddEvent} />
      <EditEventModal isOpen={isEditOpen} onOpenChange={setIsEditOpen} event={selectedEditEvent} onUpdate={handleUpdateEvent} />
    </div>
  );
}
