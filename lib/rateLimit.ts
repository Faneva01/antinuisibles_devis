import { supabaseAdmin } from "./supabase";

const MAX_REQUESTS = 3;
const WINDOW_MS = 60 * 60 * 1000; // 1 heure en millisecondes

/**
 * Vérifie si une IP a dépassé le rate limit (3 requêtes/heure).
 * Nettoie automatiquement les entrées anciennes (> 1h).
 * Retourne true si la requête est autorisée, false si bloquée.
 */
export async function checkRateLimit(ip: string): Promise<boolean> {
  const oneHourAgo = new Date(Date.now() - WINDOW_MS).toISOString();

  // 1. Supprimer les anciennes entrées (> 1h) pour cette IP
  await supabaseAdmin
    .from("rate_limits")
    .delete()
    .eq("ip", ip)
    .lt("created_at", oneHourAgo);

  // 2. Compter les requêtes restantes dans la fenêtre
  const { count, error } = await supabaseAdmin
    .from("rate_limits")
    .select("*", { count: "exact", head: true })
    .eq("ip", ip)
    .gte("created_at", oneHourAgo);

  if (error) {
    // En cas d'erreur DB, on laisse passer pour ne pas bloquer légitimement
    console.error("[RateLimit] Erreur comptage :", error.message);
    return true;
  }

  if ((count ?? 0) >= MAX_REQUESTS) {
    return false; // Bloqué
  }

  // 3. Enregistrer la nouvelle requête
  await supabaseAdmin.from("rate_limits").insert({ ip });

  return true; // Autorisé
}