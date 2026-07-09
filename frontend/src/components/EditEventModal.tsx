"use client";

import { useState, useEffect } from "react";
import { Button } from "@heroui/react";
import { CreateEventInput, MedicalEvent } from "@/lib/api";
import { Xmark } from "@gravity-ui/icons";

interface EditEventModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  event: MedicalEvent | null;
  onUpdate: (id: string, event: CreateEventInput) => Promise<void>;
}

const EVENT_TYPES = [
  { key: "appointment", label: "Appointment / Visit" },
  { key: "medication", label: "Medication / Prescription" },
  { key: "vaccination", label: "Vaccination" },
  { key: "lab_result", label: "Lab Result / Diagnostics" },
  { key: "surgery", label: "Surgery / Procedure" },
  { key: "symptom", label: "Symptom Log" },
  { key: "other", label: "Other health event" },
];
const STATUS_OPTIONS = [
  { key: "scheduled", label: "Scheduled / Planned" },
  { key: "ongoing", label: "Ongoing / Active" },
  { key: "completed", label: "Completed / Finished" },
];
const SEVERITY_OPTIONS = [
  { key: "mild", label: "Mild" },
  { key: "moderate", label: "Moderate" },
  { key: "severe", label: "Severe" },
];

const inputCls = "w-full h-10 px-3 bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 focus:border-teal-500 rounded-xl text-white text-sm outline-none transition-colors placeholder:text-zinc-600";
const labelCls = "text-xs text-zinc-400 font-medium mb-1 block";

export default function EditEventModal({ isOpen, onOpenChange, event, onUpdate }: EditEventModalProps) {
  const [title, setTitle] = useState("");
  const [type, setType] = useState("appointment");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [doctor, setDoctor] = useState("");
  const [location, setLocation] = useState("");
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");
  const [bloodPressure, setBloodPressure] = useState("");
  const [bloodSugar, setBloodSugar] = useState("");
  const [temperature, setTemperature] = useState("");
  const [weight, setWeight] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && event) {
      setTitle(event.title || "");
      setType(event.type || "appointment");
      setDate(event.date ? new Date(event.date).toISOString().split("T")[0] : "");
      setNotes(event.notes || "");
      setDoctor(event.doctor || "");
      setLocation(event.location || "");
      setSeverity(event.severity || "");
      setStatus(event.status || "");
      setBloodPressure(event.metrics?.bloodPressure || "");
      setBloodSugar(event.metrics?.bloodSugar?.toString() || "");
      setTemperature(event.metrics?.temperature?.toString() || "");
      setWeight(event.metrics?.weight?.toString() || "");
      setHeartRate(event.metrics?.heartRate?.toString() || "");
      setError("");
    }
  }, [isOpen, event]);

  const handleSubmit = async () => {
    if (!event) return;
    if (!title || !type || !date) { setError("Title, type, and date are required."); return; }
    setLoading(true); setError("");
    const metrics: any = {};
    if (bloodPressure) metrics.bloodPressure = bloodPressure;
    if (bloodSugar) metrics.bloodSugar = parseFloat(bloodSugar);
    if (temperature) metrics.temperature = parseFloat(temperature);
    if (weight) metrics.weight = parseFloat(weight);
    if (heartRate) metrics.heartRate = parseInt(heartRate);

    try {
      await onUpdate(event._id, {
        title, type: type as any, date,
        notes: notes || undefined, doctor: doctor || undefined, location: location || undefined,
        severity: type === "symptom" && severity ? severity : undefined,
        status: (type === "medication" || type === "appointment") && status ? status : undefined,
        metrics: Object.keys(metrics).length > 0 ? metrics : undefined,
      });
      onOpenChange(false);
    } catch (err: any) {
      setError(err?.message || "Failed to update event.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !event) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative z-10 w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-900">
          <h2 className="text-lg font-bold text-white">Edit Medical Event</h2>
          <button onClick={() => onOpenChange(false)} className="text-zinc-500 hover:text-white transition-colors">
            <Xmark className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh] flex flex-col gap-4">
          {error && <div className="p-3 bg-red-950/30 border border-red-500/30 text-red-400 text-sm rounded-xl text-center">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Event Title <span className="text-red-500">*</span></label>
              <input className={inputCls} placeholder="e.g. Yearly Physical" value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Event Type <span className="text-red-500">*</span></label>
              <select value={type} onChange={e => setType(e.target.value)} className={inputCls}>
                {EVENT_TYPES.map(t => <option key={t.key} value={t.key} className="bg-zinc-950">{t.label}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Date of Event <span className="text-red-500">*</span></label>
              <input type="date" className={inputCls} value={date} onChange={e => setDate(e.target.value)} />
            </div>
            {(type === "medication" || type === "appointment") && (
              <div>
                <label className={labelCls}>Status</label>
                <select value={status} onChange={e => setStatus(e.target.value)} className={inputCls}>
                  <option value="" className="bg-zinc-950 text-zinc-500">Select status</option>
                  {STATUS_OPTIONS.map(s => <option key={s.key} value={s.key} className="bg-zinc-950">{s.label}</option>)}
                </select>
              </div>
            )}
            {type === "symptom" && (
              <div>
                <label className={labelCls}>Severity</label>
                <select value={severity} onChange={e => setSeverity(e.target.value)} className={inputCls}>
                  <option value="" className="bg-zinc-950 text-zinc-500">Select severity</option>
                  {SEVERITY_OPTIONS.map(s => <option key={s.key} value={s.key} className="bg-zinc-950">{s.label}</option>)}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Doctor / Practitioner</label>
              <input className={inputCls} placeholder="Dr. Emily Smith (Optional)" value={doctor} onChange={e => setDoctor(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Clinic / Location</label>
              <input className={inputCls} placeholder="Mercy General Hospital (Optional)" value={location} onChange={e => setLocation(e.target.value)} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Journal Notes / Recommendations</label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 focus:border-teal-500 rounded-xl text-white text-sm outline-none transition-colors placeholder:text-zinc-600 resize-none"
              placeholder="Write specific instructions, summaries, or dosages..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
            />
          </div>

          <div className="border-t border-zinc-900 pt-4">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Vitals & Measurements (Optional)</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { label: "BP (mmHg)", placeholder: "120/80", value: bloodPressure, setter: setBloodPressure, type: "text" },
                { label: "Sugar (mg/dL)", placeholder: "90", value: bloodSugar, setter: setBloodSugar, type: "number" },
                { label: "Temp (°F)", placeholder: "98.6", value: temperature, setter: setTemperature, type: "number" },
                { label: "Weight (lbs)", placeholder: "160", value: weight, setter: setWeight, type: "number" },
                { label: "HR (bpm)", placeholder: "72", value: heartRate, setter: setHeartRate, type: "number" },
              ].map(({ label, placeholder, value, setter, type }) => (
                <div key={label}>
                  <label className="text-[10px] text-zinc-500 font-medium block mb-1">{label}</label>
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={value}
                    onChange={e => setter(e.target.value)}
                    className="w-full h-9 px-2 bg-zinc-900/20 border border-zinc-800 rounded-lg text-white text-xs outline-none focus:border-teal-500 transition-colors placeholder:text-zinc-700"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-900">
          <button onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-60 transition-opacity flex items-center gap-2"
          >
            {loading && <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>}
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
