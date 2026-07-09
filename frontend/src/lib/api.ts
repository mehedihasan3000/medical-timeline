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
