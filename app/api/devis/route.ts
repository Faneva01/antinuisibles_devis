import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase";
import { devisSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rateLimit";

// Sanitisation simple : supprime les balises HTML pour prévenir XSS
function sanitizeString(str: string): string {
  return str
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/&(?!lt;|gt;|amp;|quot;|#)/g, "&amp;")
    .replace(/"/g, "&quot;")
    .trim();
}

export async function POST(request: NextRequest) {
  try {
    // 1. Récupérer l'IP du demandeur
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    // 2. Vérifier le rate limit
    const allowed = await checkRateLimit(ip);
    if (!allowed) {
      return NextResponse.json(
        {
          error:
            "Trop de demandes. Vous avez atteint la limite de 3 soumissions par heure. Réessayez plus tard.",
        },
        { status: 429 }
      );
    }

    // 3. Parser le body JSON
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Corps de la requête invalide (JSON malformé)." },
        { status: 400 }
      );
    }

    // 4. Validation côté serveur avec Zod
    const parsed = devisSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      return NextResponse.json(
        { error: "Données invalides.", details: fieldErrors },
        { status: 422 }
      );
    }

    const data = parsed.data;

    // 5. Sanitisation de tous les champs texte
    const sanitized = {
      etablissement: sanitizeString(data.etablissement),
      surface: data.surface,
      nuisibles: data.nuisibles, // jsonb — pas de HTML
      urgence: sanitizeString(data.urgence),
      nom: sanitizeString(data.nom),
      email: sanitizeString(data.email),
      telephone: data.telephone ? sanitizeString(data.telephone) : null,
      message: data.message ? sanitizeString(data.message) : null,
      statut: "nouveau",
    };

    // 6. Insertion en base avec le client admin (bypass RLS)
    const { data: inserted, error: dbError } = await supabaseAdmin
      .from("devis")
      .insert(sanitized)
      .select("id")
      .single();

    if (dbError) {
      console.error("[API /api/devis] Erreur DB :", dbError.message);
      return NextResponse.json(
        { error: "Erreur lors de l'enregistrement. Veuillez réessayer." },
        { status: 500 }
      );
    }

    // 7. (Bonus) Envoyer email de confirmation si Resend est configuré
    if (process.env.RESEND_API_KEY) {
      try {
        await sendConfirmationEmail(data.email, data.nom, inserted.id);
      } catch (emailErr) {
        // L'email est non-bloquant
        console.warn("[API /api/devis] Erreur email :", emailErr);
      }
    }

    // 8. Retourner l'UUID de la demande
    return NextResponse.json(
      {
        success: true,
        id: inserted.id,
        message:
          "Votre demande de devis a bien été enregistrée. Référence : " +
          inserted.id,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[API /api/devis] Erreur inattendue :", err);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

async function sendConfirmationEmail(
  email: string,
  nom: string,
  id: string
): Promise<void> {
  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);

  await resend.emails.send({
    from: "Antinuisibles Paris <noreply@votredomaine.fr>",
    to: email,
    subject: "✅ Votre demande de devis a été reçue",
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1a1a2e;">Bonjour ${nom},</h2>
        <p>Nous avons bien reçu votre demande de devis. Notre équipe vous contactera dans les plus brefs délais.</p>
        <p><strong>Numéro de référence :</strong> <code>${id}</code></p>
        <p style="color: #666;">Conservez ce numéro pour toute communication avec nous.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
        <p style="font-size: 12px; color: #999;">Antinuisibles Paris — Service de désinfection et dératisation</p>
      </div>
    `,
  });
}