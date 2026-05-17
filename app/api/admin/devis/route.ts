import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const VALID_STATUTS = ["nouveau", "traité", "archivé"] as const;
type Statut = (typeof VALID_STATUTS)[number];

function verifyBearerToken(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7).trim();
  return token === process.env.ADMIN_TOKEN;
}

export async function GET(request: NextRequest) {
  if (!verifyBearerToken(request)) {
    return NextResponse.json(
      { error: "Non autorisé. Token Bearer invalide ou manquant." },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const statut = searchParams.get("statut");
    const recherche = searchParams.get("q")?.trim() || "";
    const exportCsv = searchParams.get("export") === "csv";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const perPage = 10;
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    let query = supabaseAdmin
      .from("devis")
      .select(
        "id, created_at, etablissement, surface, nuisibles, urgence, nom, email, telephone, message, statut",
        { count: "exact" }
      )
      .order("created_at", { ascending: false });

    if (statut && VALID_STATUTS.includes(statut as Statut)) {
      query = query.eq("statut", statut);
    }

    if (recherche) {
      query = query.or(`nom.ilike.%${recherche}%,email.ilike.%${recherche}%`);
    }

    if (!exportCsv) {
      query = query.range(from, to);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error("[API admin/devis] Erreur DB :", error.message);
      return NextResponse.json({ error: "Erreur récupération données." }, { status: 500 });
    }

    if (exportCsv && data) {
      const headers = ["ID","Date","Établissement","Surface (m²)","Nuisibles","Urgence","Nom","Email","Téléphone","Message","Statut"];
      const rows = data.map((d) => [
        d.id,
        new Date(d.created_at).toLocaleString("fr-FR"),
        d.etablissement,
        d.surface,
        Array.isArray(d.nuisibles) ? d.nuisibles.join(" | ") : d.nuisibles,
        d.urgence,
        d.nom,
        d.email,
        d.telephone || "",
        (d.message || "").replace(/"/g, '""'),
        d.statut,
      ]);
      const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="devis_${Date.now()}.csv"`,
        },
      });
    }

    return NextResponse.json({
      data,
      pagination: { total: count ?? 0, page, perPage, totalPages: Math.ceil((count ?? 0) / perPage) },
    });
  } catch (err) {
    console.error("[API admin/devis GET] :", err);
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!verifyBearerToken(request)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const { id, statut } = body as { id?: string; statut?: string };
    if (!id || typeof id !== "string") return NextResponse.json({ error: "ID invalide." }, { status: 400 });
    if (!statut || !VALID_STATUTS.includes(statut as Statut))
      return NextResponse.json({ error: `Statut invalide. Acceptés : ${VALID_STATUTS.join(", ")}` }, { status: 400 });

    const { data, error } = await supabaseAdmin.from("devis").update({ statut }).eq("id", id).select("id, statut").single();
    if (error) return NextResponse.json({ error: "Erreur mise à jour." }, { status: 500 });
    return NextResponse.json({ success: true, data });
  } catch {
    return NextResponse.json({ error: "Erreur interne." }, { status: 500 });
  }
}