"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "@/lib/auth-client";
import { adminApi, AdminStats, AdminUser, AdminEvent } from "@/lib/api";
import Link from "next/link";
import {
  ShieldCheck,
  Person,
  TrashBin,
  Magnifier,
  ArrowRightFromSquare,
  HeartPulse,
  Calendar,
  Pill,
  Flask,
  CardHeart,
  FileText,
  ArrowLeft,
  ChartBar,
  Persons,
  Clock,
  TriangleExclamation,
} from "@gravity-ui/icons";

export default function AdminPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Search states
  const [userSearch, setUserSearch] = useState("");
  const [eventSearch, setEventSearch] = useState("");
  const [eventTypeFilter, setEventTypeFilter] = useState("all");
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "events">("overview");

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, usersData, eventsData] = await Promise.all([
        adminApi.getStats(),
        adminApi.getUsers(),
        adminApi.getEvents(),
      ]);
      setStats(statsData);
      setUsers(usersData);
      setEvents(eventsData);
    } catch (err: any) {
      console.error("Admin load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!sessionPending) {
      if (!session) {
        router.push("/login");
      } else if ((session.user as any).role !== "admin") {
        router.push("/dashboard");
      } else {
        loadData();
      }
    }
  }, [session, sessionPending, router]);

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  const handleRoleChange = async (userId: string, newRole: "admin" | "user") => {
    try {
      await adminApi.updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err: any) {
      alert(err?.message || "Failed to update role");
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (
      !confirm(
        `Permanently delete "${userName}" and ALL their medical events? This cannot be undone.`
      )
    )
      return;
    try {
      await adminApi.deleteUser(userId);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      setEvents((prev) => prev.filter((e) => e.userId !== userId));
    } catch (err: any) {
      alert(err?.message || "Failed to delete user");
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("Delete this medical event?")) return;
    try {
      await adminApi.deleteEvent(eventId);
      setEvents((prev) => prev.filter((e) => e._id !== eventId));
    } catch (err: any) {
      alert(err?.message || "Failed to delete event");
    }
  };

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const filteredUsers = users.filter((u) => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  });

  const filteredEvents = events.filter((e) => {
    if (eventTypeFilter !== "all" && e.type !== eventTypeFilter) return false;
    if (!eventSearch.trim()) return true;
    const q = eventSearch.toLowerCase();
    return (
      e.title.toLowerCase().includes(q) ||
      e.notes?.toLowerCase().includes(q) ||
      e.user?.name.toLowerCase().includes(q) ||
      e.user?.email.toLowerCase().includes(q)
    );
  });

  const eventCategories = [
    { value: "all", label: "All Types" },
    { value: "appointment", label: "Appointments" },
    { value: "medication", label: "Medications" },
    { value: "vaccination", label: "Vaccinations" },
    { value: "lab_result", label: "Lab Results" },
    { value: "surgery", label: "Surgeries" },
    { value: "symptom", label: "Symptoms" },
    { value: "other", label: "Other" },
  ];

  const getEventIcon = (type: string) => {
    const map: Record<string, React.ReactNode> = {
      appointment: <Calendar className="w-4 h-4" />,
      medication: <Pill className="w-4 h-4" />,
      vaccination: <ShieldCheck className="w-4 h-4" />,
      lab_result: <Flask className="w-4 h-4" />,
      surgery: <CardHeart className="w-4 h-4" />,
      symptom: <HeartPulse className="w-4 h-4" />,
      other: <FileText className="w-4 h-4" />,
    };
    return map[type] || map.other;
  };

  const getEventColor = (type: string) => {
    const map: Record<string, string> = {
      appointment: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      medication: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      vaccination: "text-teal-400 bg-teal-500/10 border-teal-500/20",
      lab_result: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      surgery: "text-rose-400 bg-rose-500/10 border-rose-500/20",
      symptom: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      other: "text-zinc-400 bg-zinc-500/10 border-zinc-500/20",
    };
    return map[type] || map.other;
  };

  if (sessionPending) {
    return (
      <div className="min-h-screen bg-[#09090b] flex flex-col justify-center items-center gap-4">
        <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-zinc-500 text-sm">Loading Admin Panel...</p>
      </div>
    );
  }
  if (!session) return null;

  const maxEventCount = stats?.eventsByType.length
    ? Math.max(...stats.eventsByType.map((e) => e.count), 1)
    : 1;

  return (
    <div className="relative min-h-screen bg-[#09090b] text-white flex flex-col">
      <div className="absolute top-[-5%] left-[-5%] w-[35%] h-[35%] rounded-full bg-teal-500/[0.03] blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-5%] right-[-5%] w-[35%] h-[35%] rounded-full bg-blue-500/[0.03] blur-[120px] pointer-events-none" />

      {/* Navbar */}
      <nav className="border-b border-zinc-900 bg-zinc-950/40 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-zinc-400 hover:text-white transition-colors p-1"
              title="Back to Dashboard"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <ShieldCheck className="text-white w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">Admin Panel</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold">{session.user.name}</span>
              <span className="text-xs text-zinc-500">{session.user.email}</span>
            </div>
            <button onClick={handleLogout} title="Logout" className="text-zinc-400 hover:text-white transition-colors p-2">
              <ArrowRightFromSquare className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Tab Navigation */}
      <div className="border-b border-zinc-900 bg-zinc-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-6">
            {[
              { id: "overview" as const, label: "Overview", icon: <ChartBar className="w-4 h-4" /> },
              { id: "users" as const, label: "Users", icon: <Persons className="w-4 h-4" /> },
              { id: "events" as const, label: "Event Log", icon: <Clock className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-teal-500 text-teal-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 z-10">
        {loading ? (
          <div className="flex justify-center items-center py-32">
            <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : activeTab === "overview" ? (
          <OverviewTab stats={stats} maxEventCount={maxEventCount} formatDate={formatDate} />
        ) : activeTab === "users" ? (
          <UsersTab
            users={filteredUsers}
            search={userSearch}
            onSearchChange={setUserSearch}
            onRoleChange={handleRoleChange}
            onDelete={handleDeleteUser}
            currentUserId={session.user.id}
            formatDate={formatDate}
          />
        ) : (
          <EventsTab
            events={filteredEvents}
            search={eventSearch}
            onSearchChange={setEventSearch}
            typeFilter={eventTypeFilter}
            onTypeFilterChange={setEventTypeFilter}
            onDelete={handleDeleteEvent}
            categories={eventCategories}
            getEventIcon={getEventIcon}
            getEventColor={getEventColor}
            formatDate={formatDate}
          />
        )}
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Overview Tab
// ---------------------------------------------------------------------------
function OverviewTab({
  stats,
  maxEventCount,
  formatDate,
}: {
  stats: AdminStats | null;
  maxEventCount: number;
  formatDate: (d: string) => string;
}) {
  if (!stats) return null;

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, icon: <Persons className="w-5 h-5" />, color: "text-blue-400 bg-blue-500/10" },
    { label: "Total Events", value: stats.totalEvents, icon: <Clock className="w-5 h-5" />, color: "text-teal-400 bg-teal-500/10" },
    {
      label: "Active Medications",
      value: stats.eventsByType.find((e) => e.type === "medication")?.count || 0,
      icon: <Pill className="w-5 h-5" />,
      color: "text-emerald-400 bg-emerald-500/10",
    },
    {
      label: "Scheduled Appointments",
      value: stats.eventsByType.find((e) => e.type === "appointment")?.count || 0,
      icon: <Calendar className="w-5 h-5" />,
      color: "text-purple-400 bg-purple-500/10",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-5 flex flex-col gap-3"
          >
            <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center`}>
              {card.icon}
            </div>
            <div>
              <p className="text-2xl font-bold">{card.value}</p>
              <p className="text-xs text-zinc-500 mt-0.5">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Events By Type Bar Chart */}
        <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6">
          <h3 className="text-sm font-semibold text-zinc-300 mb-4 flex items-center gap-2">
            <ChartBar className="w-4 h-4 text-teal-400" /> Events by Type
          </h3>
          <div className="flex flex-col gap-3">
            {stats.eventsByType.map((item) => (
              <div key={item.type} className="flex items-center gap-3">
                <span className="w-24 text-xs text-zinc-400 capitalize truncate">
                  {item.type.replace("_", " ")}
                </span>
                <div className="flex-1 h-5 bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-teal-500 to-blue-600 rounded-full transition-all duration-500"
                    style={{ width: `${(item.count / maxEventCount) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-zinc-500 w-8 text-right">
                  {item.count}
                </span>
              </div>
            ))}
            {stats.eventsByType.length === 0 && (
              <p className="text-xs text-zinc-600 py-4 text-center">No events yet</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-6">
          <h3 className="text-sm font-semibold text-zinc-300 mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-400" /> Recent Registrations
          </h3>
          <div className="flex flex-col gap-2">
            {stats.recentUsers.map((user: any) => (
              <div
                key={user._id}
                className="flex items-center gap-3 px-3 py-2 rounded-xl bg-zinc-800/30"
              >
                <div className="w-7 h-7 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-400">
                  {user.name?.charAt(0)?.toUpperCase() || "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                </div>
                <span className="text-xs text-zinc-600">{formatDate(user.createdAt)}</span>
              </div>
            ))}
            {stats.recentUsers.length === 0 && (
              <p className="text-xs text-zinc-600 py-4 text-center">No users yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Users Tab
// ---------------------------------------------------------------------------
function UsersTab({
  users,
  search,
  onSearchChange,
  onRoleChange,
  onDelete,
  currentUserId,
  formatDate,
}: {
  users: AdminUser[];
  search: string;
  onSearchChange: (v: string) => void;
  onRoleChange: (id: string, role: "admin" | "user") => void;
  onDelete: (id: string, name: string) => void;
  currentUserId: string;
  formatDate: (d: string) => string;
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <div className="relative max-w-xs">
        <Magnifier className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-teal-500/50 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-zinc-800/60">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-900/60">
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Name</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Email</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Role</th>
              <th className="text-left px-4 py-3 text-zinc-500 font-medium">Joined</th>
              <th className="text-right px-4 py-3 text-zinc-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr
                key={user._id}
                className="border-b border-zinc-800/40 hover:bg-zinc-800/20 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                      {user.name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <span className="font-medium">{user.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-400">{user.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                      user.role === "admin"
                        ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                        : "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-500 text-xs">
                  {formatDate(user.createdAt)}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {user._id !== currentUserId && (
                      <>
                        <button
                          onClick={() =>
                            onRoleChange(
                              user._id,
                              user.role === "admin" ? "user" : "admin"
                            )
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                            user.role === "admin"
                              ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20"
                              : "bg-teal-500/10 text-teal-400 border border-teal-500/20 hover:bg-teal-500/20"
                          }`}
                        >
                          {user.role === "admin" ? "Demote" : "Promote"}
                        </button>
                        <button
                          onClick={() => onDelete(user._id, user.name)}
                          className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                          title="Delete user"
                        >
                          <TrashBin className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-8 text-zinc-600 text-xs">
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Events Tab
// ---------------------------------------------------------------------------
function EventsTab({
  events,
  search,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  onDelete,
  categories,
  getEventIcon,
  getEventColor,
  formatDate,
}: {
  events: AdminEvent[];
  search: string;
  onSearchChange: (v: string) => void;
  typeFilter: string;
  onTypeFilterChange: (v: string) => void;
  onDelete: (id: string) => void;
  categories: { value: string; label: string }[];
  getEventIcon: (type: string) => React.ReactNode;
  getEventColor: (type: string) => string;
  formatDate: (d: string) => string;
}) {
  return (
    <div className="flex flex-col gap-4">
      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Magnifier className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search events, users..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-teal-500/50 transition-colors"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => onTypeFilterChange(e.target.value)}
          className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 focus:outline-none focus:border-teal-500/50 transition-colors"
        >
          {categories.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Event Cards */}
      <div className="flex flex-col gap-3">
        {events.map((event) => (
          <div
            key={event._id}
            className="rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-4 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div className={`w-10 h-10 rounded-xl ${getEventColor(event.type)} flex items-center justify-center flex-shrink-0 border`}>
              {getEventIcon(event.type)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm">{event.title}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getEventColor(event.type)} border`}>
                  {event.type.replace("_", " ")}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-zinc-500 flex-wrap">
                {event.date && <span>{formatDate(event.date)}</span>}
                {event.doctor && <span>• {event.doctor}</span>}
                {event.location && <span>• {event.location}</span>}
              </div>
              {event.notes && (
                <p className="text-xs text-zinc-600 mt-1 line-clamp-1">{event.notes}</p>
              )}
              {event.user && (
                <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-zinc-600">
                  <Person className="w-3 h-3" />
                  <span>{event.user.name}</span>
                  <span className="text-zinc-700">({event.user.email})</span>
                </div>
              )}
            </div>
            <button
              onClick={() => onDelete(event._id)}
              className="self-end sm:self-center p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              title="Delete event"
            >
              <TrashBin className="w-4 h-4" />
            </button>
          </div>
        ))}
        {events.length === 0 && (
          <div className="text-center py-16">
            <TriangleExclamation className="w-8 h-8 mx-auto text-zinc-700 mb-3" />
            <p className="text-zinc-600 text-sm">No events found</p>
          </div>
        )}
      </div>
    </div>
  );
}
