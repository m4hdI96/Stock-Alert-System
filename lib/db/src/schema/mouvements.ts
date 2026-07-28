import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { produitsTable } from "./produits";
import { clientsTable } from "./clients";

export const mouvementsTable = pgTable("mouvements", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // "entree" | "sortie"
  quantite: integer("quantite").notNull(),
  produitId: integer("produit_id").notNull().references(() => produitsTable.id),
  clientId: integer("client_id").references(() => clientsTable.id),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMouvementSchema = createInsertSchema(mouvementsTable).omit({ id: true, createdAt: true });
export type InsertMouvement = z.infer<typeof insertMouvementSchema>;
export type Mouvement = typeof mouvementsTable.$inferSelect;
