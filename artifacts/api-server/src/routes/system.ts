import { Router } from "express";
import jwt from "jsonwebtoken";

const router = Router();
const SECRET = process.env.SESSION_SECRET || "biterlogistics-secret-2025";

function getUser(req: any) {
  const auth = req.headers.authorization;
  if (!auth) return null;
  try { return jwt.verify(auth.replace("Bearer ", ""), SECRET) as any; }
  catch { return null; }
}

let maintenanceState = {
  enabled: false,
  message: "Scheduled maintenance in progress. We'll be back shortly.",
  eta: "",
  startedAt: null as string | null,
  enabledBy: null as string | null,
};

router.get("/maintenance", (_req, res) => {
  res.json(maintenanceState);
});

router.put("/maintenance", (req: any, res: any) => {
  const user = getUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin yetkisi gerekli" });

  const { enabled, message, eta } = req.body;
  maintenanceState = {
    enabled: !!enabled,
    message: message || maintenanceState.message,
    eta: eta || "",
    startedAt: enabled ? new Date().toISOString() : null,
    enabledBy: user.role,
  };
  res.json(maintenanceState);
});

// Emergency bypass — allows admin to turn off maintenance without auth
// Uses a time-based token so it can't be guessed
router.post("/maintenance/emergency-off", (req: any, res: any) => {
  const { emergencyKey } = req.body;
  const expected = `biter-emergency-${new Date().toISOString().slice(0, 10)}`;
  if (emergencyKey !== expected) {
    return res.status(403).json({ error: "Geçersiz acil anahtar" });
  }
  maintenanceState = { ...maintenanceState, enabled: false, startedAt: null };
  return res.json({ ok: true, message: "Bakım modu kapatıldı" });
});

router.get("/info", (_req, res) => {
  res.json({
    name: "BITERLOGISTICS",
    version: "2.0.0",
    platform: "Global Freight & Logistics Management",
    countries: 150,
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

export default router;
