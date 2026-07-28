import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, mouvementsTable, produitsTable, clientsTable } from "@workspace/db";
import {
  CreateMouvementBody,
  ListMouvementsResponse,
  CreateMouvementResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/mouvements", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      id: mouvementsTable.id,
      type: mouvementsTable.type,
      quantite: mouvementsTable.quantite,
      produitId: mouvementsTable.produitId,
      produitNom: produitsTable.nom,
      clientId: mouvementsTable.clientId,
      clientNom: clientsTable.nom,
      notes: mouvementsTable.notes,
      createdAt: mouvementsTable.createdAt,
    })
    .from(mouvementsTable)
    .leftJoin(produitsTable, eq(mouvementsTable.produitId, produitsTable.id))
    .leftJoin(clientsTable, eq(mouvementsTable.clientId, clientsTable.id))
    .orderBy(desc(mouvementsTable.createdAt));

  res.json(
    ListMouvementsResponse.parse(
      rows.map((r) => ({
        ...r,
        produitNom: r.produitNom ?? "",
        clientNom: r.clientNom ?? null,
        createdAt: r.createdAt.toISOString(),
      }))
    )
  );
});

router.post("/mouvements", async (req, res): Promise<void> => {
  const parsed = CreateMouvementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { type, quantite, produitId, clientId, notes } = parsed.data;

  // Check product exists
  const [produit] = await db
    .select()
    .from(produitsTable)
    .where(eq(produitsTable.id, produitId));

  if (!produit) {
    res.status(400).json({ error: "Produit non trouvé" });
    return;
  }

  // Check stock for exits
  if (type === "sortie" && produit.quantite < quantite) {
    res.status(400).json({ error: "Stock insuffisant" });
    return;
  }

  // Update product stock
  const newQuantite =
    type === "entree"
      ? produit.quantite + quantite
      : produit.quantite - quantite;

  await db
    .update(produitsTable)
    .set({ quantite: newQuantite })
    .where(eq(produitsTable.id, produitId));

  // Record movement
  const [mouvement] = await db
    .insert(mouvementsTable)
    .values({
      type,
      quantite,
      produitId,
      clientId: clientId ?? null,
      notes: notes ?? null,
    })
    .returning();

  // Fetch client name
  let clientNom: string | null = null;
  if (mouvement.clientId) {
    const [client] = await db
      .select()
      .from(clientsTable)
      .where(eq(clientsTable.id, mouvement.clientId));
    clientNom = client?.nom ?? null;
  }

  res.status(201).json(
    CreateMouvementResponse.parse({
      ...mouvement,
      produitNom: produit.nom,
      clientNom,
      createdAt: mouvement.createdAt.toISOString(),
    })
  );
});

export default router;
