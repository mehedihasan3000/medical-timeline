import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MongoClient, ObjectId, Db, Collection } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/medical_timeline";

// 1. MongoDB Native Client Connection
console.log("Connecting to MongoDB...");
const mongoClient = new MongoClient(MONGODB_URI);
await mongoClient.connect();
const db: Db = mongoClient.db();
console.log("MongoDB connected successfully.");

// 2. Initialize Better Auth (using MongoDB adapter)
export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
  emailAndPassword: {
    enabled: true,
  },
  secret: process.env.BETTER_AUTH_SECRET || "default_development_secret_key_12345",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000/api/auth",
});

// 3. Define the Medical Event type
interface MedicalEvent {
  _id?: ObjectId;
  userId: string;
  title: string;
  type: "appointment" | "medication" | "vaccination" | "lab_result" | "surgery" | "symptom" | "other";
  date: Date;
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
  createdAt: Date;
  updatedAt: Date;
}

// Get strongly-typed collection reference
const eventsCollection: Collection<MedicalEvent> = db.collection<MedicalEvent>("events");

// 4. Set up Express App
const app = express();

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// CRITICAL: Mount Better Auth BEFORE express.json()
// to prevent JSON body parsing from interfering with Better Auth streams
app.all("/api/auth/*", toNodeHandler(auth));

// Apply JSON middleware for all other routes
app.use(express.json());

// Extend Express Request for TypeScript safety
interface AuthenticatedRequest extends Request {
  user?: { id: string; name: string; email: string };
  session?: any;
}

// 5. Authentication Middleware
async function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      return res.status(401).json({ error: "Unauthorized: No active session" });
    }

    req.user = session.user as any;
    req.session = session.session;
    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ error: "Unauthorized: Session verification failed" });
  }
}

// 6. Medical Events CRUD API

// GET /api/events - Fetch all events for the authenticated user
app.get("/api/events", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const events = await eventsCollection
      .find({ userId })
      .sort({ date: -1 })
      .toArray();
    return res.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return res.status(500).json({ error: "Failed to fetch medical events" });
  }
});

// POST /api/events - Create a new event
app.post("/api/events", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { title, type, date, notes, doctor, location, severity, status, metrics } = req.body;

    if (!title || !type || !date) {
      return res.status(400).json({ error: "Title, type, and date are required fields" });
    }

    const validTypes = ["appointment", "medication", "vaccination", "lab_result", "surgery", "symptom", "other"];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `Invalid type. Must be one of: ${validTypes.join(", ")}` });
    }

    const now = new Date();
    const newEvent: MedicalEvent = {
      userId,
      title,
      type,
      date: new Date(date),
      notes: notes || undefined,
      doctor: doctor || undefined,
      location: location || undefined,
      severity: severity || undefined,
      status: status || undefined,
      metrics: metrics || undefined,
      createdAt: now,
      updatedAt: now,
    };

    const result = await eventsCollection.insertOne(newEvent);
    return res.status(201).json({ ...newEvent, _id: result.insertedId });
  } catch (error) {
    console.error("Error creating event:", error);
    return res.status(500).json({ error: "Failed to create medical event" });
  }
});

// PUT /api/events/:id - Update an existing event
app.put("/api/events/:id", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const eventId = req.params.id;

    if (!ObjectId.isValid(eventId)) {
      return res.status(400).json({ error: "Invalid event ID format" });
    }

    const { title, type, date, notes, doctor, location, severity, status, metrics } = req.body;

    if (!title || !type || !date) {
      return res.status(400).json({ error: "Title, type, and date are required fields" });
    }

    const updateData: Partial<MedicalEvent> = {
      title,
      type,
      date: new Date(date),
      notes: notes || undefined,
      doctor: doctor || undefined,
      location: location || undefined,
      severity: severity || undefined,
      status: status || undefined,
      metrics: metrics || undefined,
      updatedAt: new Date(),
    };

    const result = await eventsCollection.findOneAndUpdate(
      { _id: new ObjectId(eventId), userId },
      { $set: updateData },
      { returnDocument: "after" }
    );

    if (!result) {
      return res.status(404).json({ error: "Medical event not found or unauthorized access" });
    }

    return res.json(result);
  } catch (error) {
    console.error("Error updating event:", error);
    return res.status(500).json({ error: "Failed to update medical event" });
  }
});

// DELETE /api/events/:id - Delete an event
app.delete("/api/events/:id", authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const eventId = req.params.id;

    if (!ObjectId.isValid(eventId)) {
      return res.status(400).json({ error: "Invalid event ID format" });
    }

    const result = await eventsCollection.deleteOne({
      _id: new ObjectId(eventId),
      userId,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Medical event not found or unauthorized access" });
    }

    return res.json({ message: "Medical event deleted successfully" });
  } catch (error) {
    console.error("Error deleting event:", error);
    return res.status(500).json({ error: "Failed to delete medical event" });
  }
});

// 7. Start the Server
app.listen(PORT, () => {
  console.log(`✅ Backend server running on http://localhost:${PORT}`);
});
