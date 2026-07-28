import { Router, type IRouter } from "express";
import { lte } from "drizzle-orm";
import { db, produitsTable } from "@workspace/db";
import { ListAlertesResponse } from "@workspace/api-zod";
import { sql } from "drizzle-orm";

const router: IRouter = Router();

router.get("/alertes", async (req, res): Promise<void> => {
  const alertes = await db
    .select()
    .from(produitsTable)
    .where(lte(produitsTable.quantite, produitsTable.seuilAlerte));

  res.json(
    ListAlertesResponse.parse(
      alertes.map((p) => ({
        produitId: p.id,
        produitNom: p.nom,
        quantite: p.quantite,
        seuilAlerte: p.seuilAlerte,
        categorie: p.categorie,
        reference: p.reference ?? null,
      }))
    )
  );
});

export default router;
