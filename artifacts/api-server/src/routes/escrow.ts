import { Router } from "express";
import { db } from "@workspace/db";
import { loadsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import jwt from "jsonwebtoken";

const router = Router();
const SECRET = process.env.SESSION_SECRET || "biterlogistics-secret-2025";

function getUser(req: any) {
  const auth = req.headers.authorization;
  if (!auth) return null;
  try {
    return jwt.verify(auth.replace("Bearer ", ""), SECRET) as any;
  } catch { return null; }
}

const escrowStore: Map<string, any> = new Map();

function genId() {
  return `ESC-${Date.now()}-${Math.floor(Math.random() * 9999).toString().padStart(4, "0")}`;
}

router.get("/", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const all = Array.from(escrowStore.values()).sort(
    (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const filtered = user.role === "admin"
    ? all
    : all.filter((e: any) => e.senderId === user.id || e.receiverId === user.id);

  return res.json({ data: filtered, total: filtered.length });
});

router.post("/create", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { amount, receiverCode, description, loadId, expiresInHours = 72 } = req.body;

  if (!amount || Number(amount) <= 0)
    return res.status(400).json({ error: "Geçerli bir tutar gerekli" });
  if (!receiverCode)
    return res.status(400).json({ error: "Alıcı kodu gerekli" });
  if (!description)
    return res.status(400).json({ error: "Açıklama gerekli" });

  const escrow = {
    id: genId(),
    senderId: user.id,
    senderName: `${user.firstName} ${user.lastName}`,
    receiverCode: String(receiverCode),
    receiverId: null as any,
    receiverName: null as any,
    amount: Number(amount),
    description,
    loadId: loadId || null,
    status: "pending",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + Number(expiresInHours) * 3600 * 1000).toISOString(),
    senderConfirmed: false,
    receiverConfirmed: false,
    releasedAt: null as any,
    cancelledAt: null as any,
    disputeReason: null as any,
  };

  escrowStore.set(escrow.id, escrow);
  req.log.info({ escrowId: escrow.id }, "Escrow created");
  return res.status(201).json(escrow);
});

router.post("/:id/claim", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const escrow = escrowStore.get(req.params.id);
  if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
  if (escrow.status !== "pending") return res.status(400).json({ error: "Bu escrow artık talep edilemez" });
  if (escrow.senderId === user.id) return res.status(400).json({ error: "Kendi escrow'unuzu talep edemezsiniz" });
  if (escrow.receiverId) return res.status(400).json({ error: "Bu escrow zaten talep edildi" });
  if (new Date(escrow.expiresAt) < new Date()) return res.status(400).json({ error: "Escrow süresi doldu" });

  const receiverCode = req.body.code;
  if (String(receiverCode) !== String(escrow.receiverCode))
    return res.status(400).json({ error: "Hatalı alıcı kodu" });

  escrow.receiverId = user.id;
  escrow.receiverName = `${user.firstName} ${user.lastName}`;
  escrow.status = "claimed";
  escrowStore.set(escrow.id, escrow);

  return res.json(escrow);
});

router.post("/:id/confirm", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const escrow = escrowStore.get(req.params.id);
  if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
  if (!["claimed", "awaiting_release"].includes(escrow.status))
    return res.status(400).json({ error: "Bu escrow onaylanamaz" });

  if (user.id === escrow.senderId) escrow.senderConfirmed = true;
  else if (user.id === escrow.receiverId) escrow.receiverConfirmed = true;
  else return res.status(403).json({ error: "Bu escrow'a erişim yetkiniz yok" });

  if (escrow.senderConfirmed && escrow.receiverConfirmed) {
    escrow.status = "released";
    escrow.releasedAt = new Date().toISOString();
  } else {
    escrow.status = "awaiting_release";
  }

  escrowStore.set(escrow.id, escrow);
  return res.json(escrow);
});

router.post("/:id/dispute", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const escrow = escrowStore.get(req.params.id);
  if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
  if (!["claimed", "awaiting_release"].includes(escrow.status))
    return res.status(400).json({ error: "Bu escrow'a itiraz edilemez" });

  if (user.id !== escrow.senderId && user.id !== escrow.receiverId)
    return res.status(403).json({ error: "Erişim yetkiniz yok" });

  escrow.status = "disputed";
  escrow.disputeReason = req.body.reason || "Belirtilmedi";
  escrowStore.set(escrow.id, escrow);
  return res.json(escrow);
});

router.post("/:id/cancel", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const escrow = escrowStore.get(req.params.id);
  if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });
  if (escrow.status !== "pending") return res.status(400).json({ error: "Sadece bekleyen escrow'lar iptal edilebilir" });
  if (user.id !== escrow.senderId && user.role !== "admin")
    return res.status(403).json({ error: "Erişim yetkiniz yok" });

  escrow.status = "cancelled";
  escrow.cancelledAt = new Date().toISOString();
  escrowStore.set(escrow.id, escrow);
  return res.json(escrow);
});

router.post("/:id/admin-release", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin yetkisi gerekli" });

  const escrow = escrowStore.get(req.params.id);
  if (!escrow) return res.status(404).json({ error: "Escrow bulunamadı" });

  const { releaseTo } = req.body;
  if (!["sender", "receiver"].includes(releaseTo))
    return res.status(400).json({ error: "releaseTo 'sender' veya 'receiver' olmalı" });

  escrow.status = "released";
  escrow.releasedAt = new Date().toISOString();
  escrow.adminReleasedTo = releaseTo;
  escrowStore.set(escrow.id, escrow);

  req.log.info({ escrowId: escrow.id, releaseTo }, "Admin escrow release");
  return res.json(escrow);
});

router.get("/stats", async (req: any, res: any) => {
  const user = getUser(req);
  if (!user || user.role !== "admin") return res.status(403).json({ error: "Admin yetkisi gerekli" });

  const all = Array.from(escrowStore.values());
  const totalAmount = all.reduce((s: number, e: any) => s + e.amount, 0);
  const released = all.filter((e: any) => e.status === "released");
  const releasedAmount = released.reduce((s: number, e: any) => s + e.amount, 0);

  return res.json({
    total: all.length,
    pending: all.filter((e: any) => e.status === "pending").length,
    claimed: all.filter((e: any) => e.status === "claimed").length,
    awaitingRelease: all.filter((e: any) => e.status === "awaiting_release").length,
    released: released.length,
    disputed: all.filter((e: any) => e.status === "disputed").length,
    cancelled: all.filter((e: any) => e.status === "cancelled").length,
    totalAmount,
    releasedAmount,
    pendingAmount: all.filter((e: any) => ["pending","claimed","awaiting_release"].includes(e.status)).reduce((s: number, e: any) => s + e.amount, 0),
  });
});

export default router;
