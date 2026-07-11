import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { MongoClient, ObjectId, Db, Collection } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/medical_timeline";

// ---------------------------------------------------------------------------
// Lazy MongoDB connection with connection caching
// Vercel serverless functions are stateless but Node modules are cached between
// warm invocations, so we reuse the same MongoClient across requests.
// ---------------------------------------------------------------------------
let mongoClient: MongoClient | null = null;
let db: Db | null = null;

async function getDb(): Promise<Db> {
  if (db && mongoClient) {
    return db;
  }
  mongoClient = new MongoClient(MONGODB_URI);
  await mongoClient.connect();
  db = mongoClient.db("medical-timeline-agentcode");
  console.log("MongoDB connected successfully.");
  return db;
}

// ---------------------------------------------------------------------------
// Better Auth — initialised lazily so it can use the connected db
// We use `any` here because better-auth infers a very specific generic from
// the options object that doesn't widen to Auth<BetterAuthOptions>.
// ---------------------------------------------------------------------------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _authPromise: Promise<any> | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getAuth(): Promise<any> {
  if (_authPromise) return _authPromise;
  _authPromise = getDb().then((database) =>
    betterAuth({
      database: mongodbAdapter(database, {
        client: mongoClient!,
      }),
      emailAndPassword: {
        enabled: true,
      },
      secret:
        process.env.BETTER_AUTH_SECRET ||
        "default_development_secret_key_12345",
      baseURL:
        process.env.BETTER_AUTH_URL ||
        "http://localhost:5000/api/auth",
    })
  );
  return _authPromise;
}

// ---------------------------------------------------------------------------
// Define the Medical Event type
// ---------------------------------------------------------------------------
interface MedicalEvent {
  _id?: ObjectId;
  userId: string;
  title: string;
  type:
    | "appointment"
    | "medication"
    | "vaccination"
    | "lab_result"
    | "surgery"
    | "symptom"
    | "other";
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

// Extend Express Request for TypeScript safety
interface AuthenticatedRequest extends Request {
  user?: { id: string; name: string; email: string };
  session?: any;
}

// ---------------------------------------------------------------------------
// Set up Express App
// ---------------------------------------------------------------------------
const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.NEXT_PUBLIC_APP_URL || "*",
    credentials: true,
  })
);

// ---------------------------------------------------------------------------
// Better Auth handler — must be mounted BEFORE express.json()
// We use a wrapper so auth is resolved lazily (needs DB connection first)
// ---------------------------------------------------------------------------
app.all("/api/auth/*", async (req: Request, res: Response) => {
  try {
    const auth = await getAuth();
    return toNodeHandler(auth)(req, res);
  } catch (err) {
    console.error("Auth handler error:", err);
    res.status(500).json({ error: "Auth service unavailable" });
  }
});

// Apply JSON middleware for all other routes
app.use(express.json());

// ---------------------------------------------------------------------------
// Authentication Middleware
// ---------------------------------------------------------------------------
async function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const auth = await getAuth();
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
    return res
      .status(401)
      .json({ error: "Unauthorized: Session verification failed" });
  }
}

// ---------------------------------------------------------------------------
// Helper to get events collection (lazy DB)
// ---------------------------------------------------------------------------
async function getEventsCollection(): Promise<Collection<MedicalEvent>> {
  const database = await getDb();
  return database.collection<MedicalEvent>("events");
}

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get("/", (_req: Request, res: Response) => {
  res.json({ status: "OK", message: "Medical Timeline API is running" });
});

// ---------------------------------------------------------------------------
// Medical Events CRUD API
// ---------------------------------------------------------------------------

// GET /api/events - Fetch all events for the authenticated user
app.get(
  "/api/events",
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const eventsCollection = await getEventsCollection();
      const userId = req.user!.id;
      const events = await eventsCollection
        .find({ userId })
        .sort({ date: -1 })
        .toArray();
      return res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      return res
        .status(500)
        .json({ error: "Failed to fetch medical events" });
    }
  }
);

// POST /api/events - Create a new event
app.post(
  "/api/events",
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const eventsCollection = await getEventsCollection();
      const userId = req.user!.id;
      const {
        title,
        type,
        date,
        notes,
        doctor,
        location,
        severity,
        status,
        metrics,
      } = req.body;

      if (!title || !type || !date) {
        return res
          .status(400)
          .json({ error: "Title, type, and date are required fields" });
      }

      const validTypes = [
        "appointment",
        "medication",
        "vaccination",
        "lab_result",
        "surgery",
        "symptom",
        "other",
      ];
      if (!validTypes.includes(type)) {
        return res.status(400).json({
          error: `Invalid type. Must be one of: ${validTypes.join(", ")}`,
        });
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
      return res
        .status(500)
        .json({ error: "Failed to create medical event" });
    }
  }
);

// PUT /api/events/:id - Update an existing event
app.put(
  "/api/events/:id",
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const eventsCollection = await getEventsCollection();
      const userId = req.user!.id;
      const eventId = req.params.id;

      if (!ObjectId.isValid(eventId)) {
        return res
          .status(400)
          .json({ error: "Invalid event ID format" });
      }

      const {
        title,
        type,
        date,
        notes,
        doctor,
        location,
        severity,
        status,
        metrics,
      } = req.body;

      if (!title || !type || !date) {
        return res
          .status(400)
          .json({ error: "Title, type, and date are required fields" });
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
        return res.status(404).json({
          error: "Medical event not found or unauthorized access",
        });
      }

      return res.json(result);
    } catch (error) {
      console.error("Error updating event:", error);
      return res
        .status(500)
        .json({ error: "Failed to update medical event" });
    }
  }
);

// DELETE /api/events/:id - Delete an event
app.delete(
  "/api/events/:id",
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const eventsCollection = await getEventsCollection();
      const userId = req.user!.id;
      const eventId = req.params.id;

      if (!ObjectId.isValid(eventId)) {
        return res
          .status(400)
          .json({ error: "Invalid event ID format" });
      }

      const result = await eventsCollection.deleteOne({
        _id: new ObjectId(eventId),
        userId,
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({
          error: "Medical event not found or unauthorized access",
        });
      }

      return res.json({ message: "Medical event deleted successfully" });
    } catch (error) {
      console.error("Error deleting event:", error);
      return res
        .status(500)
        .json({ error: "Failed to delete medical event" });
    }
  }
);

// ---------------------------------------------------------------------------
// IMPORTANT: Do NOT call app.listen() here.
// Vercel serverless functions require exporting the app as the default export.
// The runtime handles incoming HTTP requests — no port binding needed.
// ---------------------------------------------------------------------------
export default app;
