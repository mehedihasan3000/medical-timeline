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
        "http://localhost:3000",
      user: {
        additionalFields: {
          role: {
            type: "string",
            required: false,
            defaultValue: "user",
          },
        },
      },
      databaseHooks: {
        user: {
          create: {
            before: async (user) => {
              const adminEmails = (
                process.env.ADMIN_EMAILS || ""
              )
                .split(",")
                .map((e) => e.trim().toLowerCase());
              if (
                user.email &&
                adminEmails.includes(user.email.toLowerCase())
              ) {
                return { data: { ...user, role: "admin" } };
              }
            },
          },
        },
      },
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
      if (!req.body || typeof req.body !== "object") {
        console.error("POST /api/events — req.body is", req.body);
        return res.status(400).json({ error: "Request body is missing or invalid" });
      }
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
      console.error("req.user:", req.user?.id);
      console.error("req.body keys:", Object.keys(req.body || {}));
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
// Helper to get users collection (direct MongoDB access for admin)
// ---------------------------------------------------------------------------
async function getUsersCollection(): Promise<Collection<any>> {
  const database = await getDb();
  return database.collection("user");
}

async function getAccountsCollection(): Promise<Collection<any>> {
  const database = await getDb();
  return database.collection("account");
}

// ---------------------------------------------------------------------------
// Admin Middleware
// ---------------------------------------------------------------------------
async function adminMiddleware(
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

    const user = session.user as any;
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Forbidden: Admin access required" });
    }

    req.user = user;
    req.session = session.session;
    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    return res
      .status(401)
      .json({ error: "Unauthorized: Session verification failed" });
  }
}

// ---------------------------------------------------------------------------
// Admin API Endpoints
// ---------------------------------------------------------------------------

// Helper to serialize _id to string for API responses
function serializeUser(user: any): any {
  if (!user) return user;
  return {
    ...user,
    _id: user._id?.toString(),
  };
}

// GET /api/admin/stats - Aggregate statistics
app.get(
  "/api/admin/stats",
  adminMiddleware,
  async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const usersCollection = await getUsersCollection();
      const eventsCollection = await getEventsCollection();

      const totalUsers = await usersCollection.countDocuments();
      const totalEvents = await eventsCollection.countDocuments();

      const eventsByType = await eventsCollection
        .aggregate([
          { $group: { _id: "$type", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ])
        .toArray();

      const recentUsers = await usersCollection
        .find()
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray();

      const recentEvents = await eventsCollection
        .find()
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray();

      return res.json({
        totalUsers,
        totalEvents,
        eventsByType: eventsByType.map((e: any) => ({
          type: e._id,
          count: e.count,
        })),
        recentUsers: recentUsers.map(serializeUser),
        recentEvents: recentEvents.map((e: any) => ({
          ...e,
          _id: e._id?.toString(),
        })),
      });
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      return res
        .status(500)
        .json({ error: "Failed to fetch admin statistics" });
    }
  }
);

// GET /api/admin/users - Fetch all users
app.get(
  "/api/admin/users",
  adminMiddleware,
  async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const usersCollection = await getUsersCollection();
      const users = await usersCollection
        .find()
        .sort({ createdAt: -1 })
        .toArray();
      return res.json(users.map(serializeUser));
    } catch (error) {
      console.error("Error fetching users:", error);
      return res
        .status(500)
        .json({ error: "Failed to fetch users" });
    }
  }
);

// PUT /api/admin/users/:id/role - Update user role
app.put(
  "/api/admin/users/:id/role",
  adminMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const usersCollection = await getUsersCollection();
      const targetId = req.params.id;

      if (!ObjectId.isValid(targetId)) {
        return res.status(400).json({ error: "Invalid user ID format" });
      }

      // Prevent self-demotion
      if (targetId === req.user!.id) {
        return res
          .status(400)
          .json({ error: "Cannot change your own role" });
      }

      const { role } = req.body;
      if (role !== "admin" && role !== "user") {
        return res
          .status(400)
          .json({ error: "Role must be 'admin' or 'user'" });
      }

      const result = await usersCollection.findOneAndUpdate(
        { _id: new ObjectId(targetId) },
        { $set: { role, updatedAt: new Date() } },
        { returnDocument: "after" }
      );

      if (!result) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.json(serializeUser(result));
    } catch (error) {
      console.error("Error updating user role:", error);
      return res
        .status(500)
        .json({ error: "Failed to update user role" });
    }
  }
);

// DELETE /api/admin/users/:id - Delete user + all their data
app.delete(
  "/api/admin/users/:id",
  adminMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const usersCollection = await getUsersCollection();
      const eventsCollection = await getEventsCollection();
      const accountsCollection = await getAccountsCollection();
      const targetId = req.params.id;

      if (!ObjectId.isValid(targetId)) {
        return res.status(400).json({ error: "Invalid user ID format" });
      }

      // Find the user first
      const user = await usersCollection.findOne({
        _id: new ObjectId(targetId),
      });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Delete events, accounts, and sessions for this user
      await eventsCollection.deleteMany({ userId: targetId });
      await accountsCollection.deleteMany({ userId: targetId });

      // Delete sessions (collection name may be "session")
      const sessionsCollection = await getDb().then((db) =>
        db.collection("session")
      );
      await sessionsCollection.deleteMany({ userId: targetId });

      // Delete the user
      await usersCollection.deleteOne({ _id: new ObjectId(targetId) });

      return res.json({
        message: "User and all associated data deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting user:", error);
      return res
        .status(500)
        .json({ error: "Failed to delete user" });
    }
  }
);

// GET /api/admin/events - Fetch all events across all users
app.get(
  "/api/admin/events",
  adminMiddleware,
  async (_req: AuthenticatedRequest, res: Response) => {
    try {
      const eventsCollection = await getEventsCollection();
      const events = await eventsCollection
        .find()
        .sort({ date: -1 })
        .toArray();

      // Enrich events with user info
      // Events store userId as the user's string `id` field, not the ObjectId `_id`
      const usersCollection = await getUsersCollection();
      const userIds = [...new Set(events.map((e) => e.userId))];
      const users = await usersCollection
        .find({ id: { $in: userIds } })
        .toArray();
      const userMap = new Map(
        users.map((u) => [u.id, u])
      );

      return res.json(
        events.map((e) => ({
          ...e,
          _id: e._id?.toString(),
          user: userMap.get(e.userId)
            ? {
                _id: e.userId,
                name: userMap.get(e.userId)!.name,
                email: userMap.get(e.userId)!.email,
              }
            : null,
        }))
      );
    } catch (error) {
      console.error("Error fetching all events:", error);
      return res
        .status(500)
        .json({ error: "Failed to fetch events" });
    }
  }
);

// DELETE /api/admin/events/:id - Delete any event
app.delete(
  "/api/admin/events/:id",
  adminMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const eventsCollection = await getEventsCollection();
      const eventId = req.params.id;

      if (!ObjectId.isValid(eventId)) {
        return res.status(400).json({ error: "Invalid event ID format" });
      }

      const result = await eventsCollection.deleteOne({
        _id: new ObjectId(eventId),
      });

      if (result.deletedCount === 0) {
        return res.status(404).json({ error: "Medical event not found" });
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
// Global error handler — catches unhandled errors from Express 4 async routes
// Must be registered after all routes.
// ---------------------------------------------------------------------------
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled Express error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ---------------------------------------------------------------------------
// IMPORTANT: Do NOT call app.listen() here for Vercel serverless.
// However, in local development (outside of Vercel), we need the server to
// actually listen on a port. The VERCEL env var is set automatically by Vercel.
// ---------------------------------------------------------------------------
if (!process.env.VERCEL) {
  const PORT = parseInt(process.env.PORT || "5000", 10);
  app.listen(PORT, () => {
    console.log(`🚀 Medical Timeline API running at http://localhost:${PORT}`);
  });
}

export default app;
