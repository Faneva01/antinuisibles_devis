import { z } from "zod";

// Regex téléphone français : 06, 07, 01-05, +33
const PHONE_FR_REGEX =
  /^(?:(?:\+|00)33[\s.-]?(?:\(0\)[\s.-]?)?|0)[1-9](?:[\s.-]?\d{2}){4}$/;

export const devisSchema = z.object({
  etablissement: z.enum(["Restaurant", "Hôtel", "Copropriété", "Autre"], {
    required_error: "Veuillez sélectionner un type d'établissement.",
  }),
  surface: z
    .number({
      required_error: "La surface est requise.",
      invalid_type_error: "La surface doit être un nombre.",
    })
    .min(10, "Surface minimale : 10 m².")
    .max(50000, "Surface maximale : 50 000 m²."),
  nuisibles: z
    .array(z.enum(["Rats", "Cafards", "Punaises de lit", "Frelons", "Autre"]))
    .min(1, "Sélectionnez au moins un type de nuisible."),
  urgence: z.enum(
    ["Intervention sous 24h", "Contrat annuel", "Simple devis"],
    {
      required_error: "Veuillez choisir un niveau d'urgence.",
    }
  ),
  nom: z
    .string()
    .min(2, "Le nom doit contenir au moins 2 caractères.")
    .max(100, "Le nom est trop long."),
  email: z.string().email("Adresse email invalide."),
  telephone: z
    .string()
    .optional()
    .refine(
      (val) => !val || PHONE_FR_REGEX.test(val),
      "Format téléphone invalide (ex: 06 12 34 56 78)."
    ),
  message: z
    .string()
    .max(500, "Le message ne doit pas dépasser 500 caractères.")
    .optional(),
});

export type DevisFormData = z.infer<typeof devisSchema>;