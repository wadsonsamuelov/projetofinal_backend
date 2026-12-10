import { createApp } from "./api/app.js";

const port = Number(process.env.PORT || 3000);
const databasePath = process.env.DATABASE_PATH || "./data/fintrack.db";
const jwtSecret = process.env.JWT_SECRET || "development-only-secret-change-in-production";
const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
const demoEmail = process.env.DEMO_EMAIL || "demo@fintrack.local";
const demoPassword = process.env.DEMO_PASSWORD || "Fintrack!2026";

const { app } = createApp({ databasePath, jwtSecret, jwtExpiresIn: "8h", corsOrigin, demoEmail, demoPassword });
app.listen(port, () => console.log(`Fintrack API listening on http://localhost:${port}`));
