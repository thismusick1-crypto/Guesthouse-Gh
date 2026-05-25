import { Router } from "express";
import { db } from "@workspace/db";
import { guesthousesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireAdmin, getSession, createSession, destroySession, ADMIN_USERNAME, ADMIN_PASSWORD } from "../middlewares/adminAuth";
import { AdminLoginBody } from "@workspace/api-zod";

const router = Router();

function getTokenFromRequest(req: import("express").Request): string | undefined {
  const direct = req.headers["x-session-token"] as string | undefined;
  if (direct) return direct;
  const auth = req.headers["authorization"] as string | undefined;
  if (auth?.startsWith("Bearer ")) return auth.slice(7);
  return undefined;
}

function formatGuesthouse(g: typeof guesthousesTable.$inferSelect) {
  return {
    ...g,
    images: (g.images as string[]) ?? [],
    amenities: (g.amenities as string[]) ?? [],
    createdAt: g.createdAt.toISOString(),
  };
}

router.post("/admin/login", async (req, res) => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const { username, password } = parsed.data;
  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = createSession(username);
  res.json({ authenticated: true, username, token });
});

router.post("/admin/logout", (req, res) => {
  const token = getTokenFromRequest(req);
  if (token) destroySession(token);
  res.json({ authenticated: false, username: "" });
});

router.get("/admin/me", (req, res) => {
  const session = getSession(req);
  if (!session?.authenticated) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  res.json({ authenticated: true, username: session.username });
});

router.get("/admin/stats", requireAdmin, async (_req, res) => {
  const [totalResult, featuredResult, avgResult, recentItems, regionRows] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(guesthousesTable),
    db.select({ count: sql<number>`count(*)::int` }).from(guesthousesTable).where(eq(guesthousesTable.featured, true)),
    db.select({
      avgPrice: sql<number>`avg(price_per_night)::numeric(10,2)`,
      avgRating: sql<number>`avg(rating)::numeric(3,2)`,
    }).from(guesthousesTable),
    db.select().from(guesthousesTable).orderBy(guesthousesTable.createdAt).limit(5),
    db.select({ region: guesthousesTable.region, city: guesthousesTable.city }).from(guesthousesTable),
  ]);

  const regionMap = new Map<string, { count: number; cities: Set<string> }>();
  for (const row of regionRows) {
    if (!regionMap.has(row.region)) regionMap.set(row.region, { count: 0, cities: new Set() });
    const entry = regionMap.get(row.region)!;
    entry.count++;
    entry.cities.add(row.city);
  }

  res.json({
    totalListings: totalResult[0]?.count ?? 0,
    featuredCount: featuredResult[0]?.count ?? 0,
    averagePrice: Number(avgResult[0]?.avgPrice ?? 0),
    averageRating: Number(avgResult[0]?.avgRating ?? 0),
    regionBreakdown: Array.from(regionMap.entries()).map(([name, { count, cities }]) => ({
      name, count, cities: Array.from(cities).sort(),
    })),
    recentListings: recentItems.map(formatGuesthouse),
  });
});

export default router;
