import { Router } from "express";
import { db } from "@workspace/db";
import { guesthousesTable } from "@workspace/db";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/adminAuth";
import {
  ListGuesthousesQueryParams,
  CreateGuesthouseBody,
  GetGuesthouseParams,
  UpdateGuesthouseParams,
  UpdateGuesthouseBody,
  DeleteGuesthouseParams,
  ToggleFeaturedParams,
  ToggleFeaturedBody,
} from "@workspace/api-zod";

const router = Router();

function formatGuesthouse(g: typeof guesthousesTable.$inferSelect) {
  return {
    ...g,
    pricePerNight: g.pricePerNight,
    rating: g.rating,
    images: (g.images as string[]) ?? [],
    amenities: (g.amenities as string[]) ?? [],
    createdAt: g.createdAt.toISOString(),
  };
}

router.get("/guesthouses", async (req, res) => {
  const parsed = ListGuesthousesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query params" });
    return;
  }

  const { region, city, minPrice, maxPrice, minRating, page = 1, limit = 12 } = parsed.data;

  const conditions = [];
  if (region) conditions.push(eq(guesthousesTable.region, region));
  if (city) conditions.push(eq(guesthousesTable.city, city));
  if (minPrice !== undefined) conditions.push(gte(guesthousesTable.pricePerNight, minPrice));
  if (maxPrice !== undefined) conditions.push(lte(guesthousesTable.pricePerNight, maxPrice));
  if (minRating !== undefined) conditions.push(gte(guesthousesTable.rating, minRating));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [items, countResult] = await Promise.all([
    db.select().from(guesthousesTable).where(where).limit(limit).offset((page - 1) * limit).orderBy(guesthousesTable.createdAt),
    db.select({ count: sql<number>`count(*)::int` }).from(guesthousesTable).where(where),
  ]);

  const total = countResult[0]?.count ?? 0;
  res.json({
    data: items.map(formatGuesthouse),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  });
});

router.get("/guesthouses/featured", async (_req, res) => {
  const items = await db.select().from(guesthousesTable).where(eq(guesthousesTable.featured, true)).limit(8);
  res.json(items.map(formatGuesthouse));
});

router.get("/guesthouses/:id", async (req, res) => {
  const parsed = GetGuesthouseParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [item] = await db.select().from(guesthousesTable).where(eq(guesthousesTable.id, parsed.data.id));
  if (!item) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(formatGuesthouse(item));
});

router.post("/guesthouses", requireAdmin, async (req, res) => {
  const parsed = CreateGuesthouseBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const [created] = await db.insert(guesthousesTable).values({
    name: data.name,
    region: data.region,
    city: data.city,
    description: data.description,
    phone: data.phone,
    whatsapp: data.whatsapp ?? null,
    pricePerNight: data.pricePerNight,
    rating: data.rating ?? 0,
    featured: data.featured ?? false,
    images: (data.images as string[]) ?? [],
    amenities: (data.amenities as string[]) ?? [],
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
  }).returning();

  res.status(201).json(formatGuesthouse(created));
});

router.put("/guesthouses/:id", requireAdmin, async (req, res) => {
  const paramsParsed = UpdateGuesthouseParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateGuesthouseBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const data = bodyParsed.data;
  const [updated] = await db.update(guesthousesTable)
    .set({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.region !== undefined && { region: data.region }),
      ...(data.city !== undefined && { city: data.city }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.whatsapp !== undefined && { whatsapp: data.whatsapp }),
      ...(data.pricePerNight !== undefined && { pricePerNight: data.pricePerNight }),
      ...(data.rating !== undefined && { rating: data.rating }),
      ...(data.featured !== undefined && { featured: data.featured }),
      ...(data.images !== undefined && { images: data.images as string[] }),
      ...(data.amenities !== undefined && { amenities: data.amenities as string[] }),
      ...(data.latitude !== undefined && { latitude: data.latitude }),
      ...(data.longitude !== undefined && { longitude: data.longitude }),
    })
    .where(eq(guesthousesTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(formatGuesthouse(updated));
});

router.delete("/guesthouses/:id", requireAdmin, async (req, res) => {
  const parsed = DeleteGuesthouseParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(guesthousesTable).where(eq(guesthousesTable.id, parsed.data.id));
  res.status(204).send();
});

router.patch("/guesthouses/:id/featured", requireAdmin, async (req, res) => {
  const paramsParsed = ToggleFeaturedParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = ToggleFeaturedBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }

  const [updated] = await db.update(guesthousesTable)
    .set({ featured: bodyParsed.data.featured })
    .where(eq(guesthousesTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(formatGuesthouse(updated));
});

export default router;
