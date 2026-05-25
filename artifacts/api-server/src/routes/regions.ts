import { Router } from "express";
import { db } from "@workspace/db";
import { guesthousesTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/regions", async (_req, res) => {
  const rows = await db
    .select({
      region: guesthousesTable.region,
      city: guesthousesTable.city,
    })
    .from(guesthousesTable);

  const regionMap = new Map<string, { count: number; cities: Set<string> }>();
  for (const row of rows) {
    if (!regionMap.has(row.region)) {
      regionMap.set(row.region, { count: 0, cities: new Set() });
    }
    const entry = regionMap.get(row.region)!;
    entry.count++;
    entry.cities.add(row.city);
  }

  const result = Array.from(regionMap.entries()).map(([name, { count, cities }]) => ({
    name,
    count,
    cities: Array.from(cities).sort(),
  }));

  res.json(result);
});

export default router;
