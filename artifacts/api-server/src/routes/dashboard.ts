import { Router, type IRouter } from "express";
import { db, produitsTable, clientsTable, mouvementsTable } from "@workspace/db";
import { GetDashboardStatsResponse } from "@workspace/api-zod";
import { sql, lte, gte } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/stats", async (req, res): Promise<void> => {
  const [totalProduitsRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(produitsTable);

  const [totalClientsRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(clientsTable);

  const [totalMouvementsRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(mouvementsTable);

  const alertesRows = await db
    .select()
    .from(produitsTable)
    .where(lte(produitsTable.quantite, produitsTable.seuilAlerte));

  const produitsEnStockRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(produitsTable);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [mouvementsAujRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(mouvementsTable)
    .where(gte(mouvementsTable.createdAt, today));

  // Stock par categorie
  const categorieRows = await db
    .select({
      categorie: produitsTable.categorie,
      total: sql<number>`count(*)::int`,
      quantiteTotale: sql<number>`sum(quantite)::int`,
    })
    .from(produitsTable)
    .groupBy(produitsTable.categorie);

  // Count alerts per category
  const alertesByCategorie: Record<string, number> = {};
  for (const a of alertesRows) {
    alertesByCategorie[a.categorie] = (alertesByCategorie[a.categorie] ?? 0) + 1;
  }

  const stockParCategorie = categorieRows.map((r) => ({
    categorie: r.categorie,
    total: r.total,
    enAlerte: alertesByCategorie[r.categorie] ?? 0,
  }));

  res.json(
    GetDashboardStatsResponse.parse({
      totalProduits: totalProduitsRow?.count ?? 0,
      totalClients: totalClientsRow?.count ?? 0,
      totalMouvements: totalMouvementsRow?.count ?? 0,
      alertesActives: alertesRows.length,
      produitsEnStock: produitsEnStockRows[0]?.count ?? 0,
      mouvementsAujourdhui: mouvementsAujRow?.count ?? 0,
      stockParCategorie,
    })
  );
});

export default router;
