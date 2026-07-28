import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const produitsTable = pgTable("produits", {
  id: serial("id").primaryKey(),
  nom: text("nom").notNull(),
  description: text("description"),
  reference: text("reference"),
  categorie: text("categorie").notNull(),
  quantite: integer("quantite").notNull().default(0),
  seuilAlerte: integer("seuil_alerte").notNull().default(5),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProduitSchema = createInsertSchema(produitsTable).omit({ id: true, createdAt: true });
export type InsertProduit = z.infer<typeof insertProduitSchema>;
export type Produit = typeof produitsTable.$inferSelect;
