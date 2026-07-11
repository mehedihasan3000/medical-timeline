export interface MedicalEvent {
  _id: string;
  userId: string;
  title: string;
  type: "appointment" | "medication" | "vaccination" | "lab_result" | "surgery" | "symptom" | "other";
  date: string;
  notes?: string;
  doctor?: string;
  location?: string;
  severity?: string;
  status?: string;
  metrics?: {
    bloodPressure?: string;
    bloodSugar?: number;
    temperature?: number;
    weight?: number;
    heartRate?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export type CreateEventInput = Omit<MedicalEvent, "_id" | "userId" | "createdAt" | "updatedAt">;

// Helper to get cookies or check credentials. Fetch will attach them automatically as it is same-origin
export async function apiRequest(path: string, options: RequestInit = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    let errMsg = "An error occurred";
    try {
      const errData = await res.json();
      errMsg = errData.error || errMsg;
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }

  if (res.status === 204) return null;
  return res.json();
}

export const medicalEventsApi = {
  getEvents: (): Promise<MedicalEvent[]> => {
    return apiRequest("/api/events");
  },
  createEvent: (data: CreateEventInput): Promise<MedicalEvent> => {
    return apiRequest("/api/events", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
  updateEvent: (id: string, data: CreateEventInput): Promise<MedicalEvent> => {
    return apiRequest(`/api/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
  deleteEvent: (id: string): Promise<{ message: string }> => {
    return apiRequest(`/api/events/${id}`, {
      method: "DELETE",
    });
  },
};

// ---------------------------------------------------------------------------
// Admin API
// ---------------------------------------------------------------------------
export interface AdminStats {
  totalUsers: number;
  totalEvents: number;
  eventsByType: { type: string; count: number }[];
  recentUsers: AdminUser[];
  recentEvents: MedicalEvent[];
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminEvent extends MedicalEvent {
  user: { _id: string; name: string; email: string } | null;
}

export const adminApi = {
  getStats: (): Promise<AdminStats> => {
    return apiRequest("/api/admin/stats");
  },
  getUsers: (): Promise<AdminUser[]> => {
    return apiRequest("/api/admin/users");
  },
  updateUserRole: (id: string, role: "admin" | "user"): Promise<AdminUser> => {
    return apiRequest(`/api/admin/users/${id}/role`, {
      method: "PUT",
      body: JSON.stringify({ role }),
    });
  },
  deleteUser: (id: string): Promise<{ message: string }> => {
    return apiRequest(`/api/admin/users/${id}`, {
      method: "DELETE",
    });
  },
  getEvents: (): Promise<AdminEvent[]> => {
    return apiRequest("/api/admin/events");
  },
  deleteEvent: (id: string): Promise<{ message: string }> => {
    return apiRequest(`/api/admin/events/${id}`, {
      method: "DELETE",
    });
  },
};
