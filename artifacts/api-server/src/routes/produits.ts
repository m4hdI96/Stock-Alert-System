import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, produitsTable } from "@workspace/db";
import {
  CreateProduitBody,
  UpdateProduitBody,
  GetProduitParams,
  UpdateProduitParams,
  DeleteProduitParams,
  ListProduitsResponse,
  GetProduitResponse,
  CreateProduitResponse,
  UpdateProduitResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/produits", async (req, res): Promise<void> => {
  const produits = await db
    .select()
    .from(produitsTable)
    .orderBy(produitsTable.createdAt);

  const mapped = produits.map((p) => ({
    ...p,
    enAlerte: p.quantite <= p.seuilAlerte,
    createdAt: p.createdAt.toISOString(),
  }));

  res.json(ListProduitsResponse.parse(mapped));
});

router.post("/produits", async (req, res): Promise<void> => {
  const parsed = CreateProduitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [produit] = await db
    .insert(produitsTable)
    .values({
      nom: parsed.data.nom,
      description: parsed.data.description ?? null,
      reference: parsed.data.reference ?? null,
      categorie: parsed.data.categorie,
      quantite: parsed.data.quantite ?? 0,
      seuilAlerte: parsed.data.seuilAlerte ?? 5,
    })
    .returning();

  res.status(201).json(
    CreateProduitResponse.parse({
      ...produit,
      enAlerte: produit.quantite <= produit.seuilAlerte,
      createdAt: produit.createdAt.toISOString(),
    })
  );
});

router.get("/produits/:id", async (req, res): Promise<void> => {
  const params = GetProduitParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [produit] = await db
    .select()
    .from(produitsTable)
    .where(eq(produitsTable.id, params.data.id));

  if (!produit) {
    res.status(404).json({ error: "Produit non trouvé" });
    return;
  }

  res.json(
    GetProduitResponse.parse({
      ...produit,
      enAlerte: produit.quantite <= produit.seuilAlerte,
      createdAt: produit.createdAt.toISOString(),
    })
  );
});

router.patch("/produits/:id", async (req, res): Promise<void> => {
  const params = UpdateProduitParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProduitBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [produit] = await db
    .update(produitsTable)
    .set(parsed.data)
    .where(eq(produitsTable.id, params.data.id))
    .returning();

  if (!produit) {
    res.status(404).json({ error: "Produit non trouvé" });
    return;
  }

  res.json(
    UpdateProduitResponse.parse({
      ...produit,
      enAlerte: produit.quantite <= produit.seuilAlerte,
      createdAt: produit.createdAt.toISOString(),
    })
  );
});

router.delete("/produits/:id", async (req, res): Promise<void> => {
  const params = DeleteProduitParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [produit] = await db
    .delete(produitsTable)
    .where(eq(produitsTable.id, params.data.id))
    .returning();

  if (!produit) {
    res.status(404).json({ error: "Produit non trouvé" });
    return;
  }

  res.sendStatus(204);
});

export default router;
