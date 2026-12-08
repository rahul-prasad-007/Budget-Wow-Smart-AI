import "./loadEnv.js";
import express from "express";
import cors from "cors";
import connectDB, { isDbConnected } from "../../database/connection.js";
import { isGoogleConfigured } from "./config/google.js";
import authRoutes from "./routes/authRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import receiptRoutes from "./routes/receiptRoutes.js";
import insightsRoutes from "./routes/insightsRoutes.js";
import { handleUploadError } from "./middleware/upload.js";
import { getAllowedClientOrigins, normalizeBaseUrl } from "./utils/url.js";

const app = express();
const PORT = process.env.PORT || 5000;

const allowedClientOrigins = getAllowedClientOrigins();
const defaultClientOrigin = [...allowedClientOrigins][0];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, defaultClientOrigin);
      }
      if (allowedClientOrigins.has(normalizeBaseUrl(origin))) {
        return callback(null, origin);
      }
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    service: "BudgetWow Smart AI API",
    health: "/api/health",
  });
});

/** Always 200 when the process is up — Render health checks must not fail while MongoDB is connecting. */
app.get("/api/health", (_req, res) => {
  const dbConnected = isDbConnected();
  res.status(200).json({
    status: dbConnected ? "ok" : "degraded",
    database: dbConnected ? "connected" : "disconnected",
    message: "BudgetWow Smart AI API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/receipts", receiptRoutes);
app.use("/api/insights", insightsRoutes);

app.use(handleUploadError);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const connectDatabaseWithRetry = async (attempt = 1) => {
  const maxAttempts = 12;

  try {
    await connectDB();
  } catch (error) {
    console.error(
      `MongoDB connection failed (attempt ${attempt}/${maxAttempts}):`,
      error.message
    );
    if (attempt < maxAttempts) {
      setTimeout(() => connectDatabaseWithRetry(attempt + 1), 5000);
    } else {
      console.error(
        "Could not connect to MongoDB. Fix MONGODB_URI in backend/.env — login/signup will fail until the database is reachable."
      );
    }
  }
};

const startServer = async () => {
  if (!process.env.JWT_SECRET?.trim()) {
    console.error(
      "JWT_SECRET is required in backend/.env (or Render environment variables)."
    );
    process.exit(1);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    if (process.env.NODE_ENV === "production") {
      if (!process.env.CLIENT_URL || process.env.CLIENT_URL.includes("localhost")) {
        console.warn(
          "CLIENT_URL should be your production frontend URL (e.g. https://your-app.netlify.app) for CORS and OAuth redirects."
        );
      }
      if (!process.env.API_URL) {
        console.warn(
          "API_URL should be your Render service URL (e.g. https://budgetwow-api.onrender.com) for Google OAuth callbacks."
        );
      }
    }
    if (!isGoogleConfigured()) {
      console.warn(
        "Google OAuth is NOT configured. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to backend/.env — see GOOGLE_AUTH_SETUP.md"
      );
    } else {
      console.log("Google OAuth is configured");
    }
  });

  connectDatabaseWithRetry();
};

startServer();
