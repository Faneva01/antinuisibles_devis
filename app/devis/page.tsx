"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { devisSchema, DevisFormData } from "@/lib/validations";
import StepOne from "@/components/devis/StepOne";
import StepTwo from "@/components/devis/StepTwo";
import StepThree from "@/components/devis/StepThree";

// Champs à valider à chaque étape avant de passer à la suivante
const STEP_FIELDS: (keyof DevisFormData)[][] = [
  ["etablissement", "surface"],
  ["nuisibles", "urgence"],
  ["nom", "email", "telephone", "message"],
];

const STEP_LABELS = ["Établissement", "Nuisibles", "Contact"];

export default function DevisPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{
    success: boolean;
    message: string;
    id?: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<DevisFormData>({
    resolver: zodResolver(devisSchema),
    mode: "onTouched",
  });

  const goNext = async () => {
    const fieldsToValidate = STEP_FIELDS[currentStep];
    const isValid = await trigger(fieldsToValidate);
    if (isValid) setCurrentStep((s) => Math.min(s + 1, 2));
  };

  const goPrev = () => setCurrentStep((s) => Math.max(s - 1, 0));

  const onSubmit = async (data: DevisFormData) => {
    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const res = await fetch("/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        setSubmitResult({
          success: false,
          message: json.error || "Une erreur est survenue. Veuillez réessayer.",
        });
      } else {
        setSubmitResult({
          success: true,
          message: json.message,
          id: json.id,
        });
      }
    } catch {
      setSubmitResult({
        success: false,
        message: "Impossible de contacter le serveur. Vérifiez votre connexion.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Écran de succès ───────────────────────────────────────────────────
  if (submitResult?.success) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-3xl">
            ✅
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Demande envoyée !</h1>
          <p className="text-gray-600">{submitResult.message}</p>
          {submitResult.id && (
            <div className="bg-gray-50 rounded-lg p-3 text-left">
              <p className="text-xs text-gray-500 mb-1">Votre numéro de référence :</p>
              <code className="text-xs text-green-700 font-mono break-all">
                {submitResult.id}
              </code>
            </div>
          )}
          <p className="text-sm text-gray-500">
            Conservez cette référence. Notre équipe vous contactera sous 24h.
          </p>
          <a
            href="/"
            className="inline-block mt-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
          >
            Retour à l&apos;accueil
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center px-4 py-10">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden">
        {/* Header */}
        <div className="bg-green-700 px-8 py-6 text-white">
          <p className="text-green-200 text-sm mb-1">Antinuisibles Paris</p>
          <h1 className="text-2xl font-bold">Demande de devis</h1>
          <p className="text-green-200 text-sm mt-1">
            Réponse garantie sous 24h — Devis gratuit et sans engagement
          </p>
        </div>

        {/* Progress bar */}
        <div className="px-8 pt-6">
          <div className="flex items-center gap-2 mb-2">
            {STEP_LABELS.map((label, i) => (
              <div key={i} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                      i < currentStep
                        ? "bg-green-600 text-white"
                        : i === currentStep
                        ? "bg-green-700 text-white ring-4 ring-green-200"
                        : "bg-gray-200 text-gray-400"
                    }`}
                    aria-current={i === currentStep ? "step" : undefined}
                  >
                    {i < currentStep ? "✓" : i + 1}
                  </div>
                  <span
                    className={`text-xs mt-1 font-medium whitespace-nowrap ${
                      i === currentStep ? "text-green-700" : "text-gray-400"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                {i < STEP_LABELS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 mt-[-12px] transition-colors ${
                      i < currentStep ? "bg-green-500" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="px-8 py-6">
            {currentStep === 0 && (
              <StepOne register={register} errors={errors} />
            )}
            {currentStep === 1 && (
              <StepTwo register={register} errors={errors} />
            )}
            {currentStep === 2 && (
              <StepThree register={register} errors={errors} />
            )}
          </div>

          {/* Erreur API */}
          {submitResult && !submitResult.success && (
            <div
              role="alert"
              className="mx-8 mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700"
            >
              {submitResult.message}
            </div>
          )}

          {/* Navigation */}
          <div className="px-8 pb-8 flex items-center justify-between gap-4">
            {currentStep > 0 ? (
              <button
                type="button"
                onClick={goPrev}
                className="px-5 py-2.5 rounded-lg border border-gray-300 text-gray-600 text-sm font-medium hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                ← Précédent
              </button>
            ) : (
              <div />
            )}

            {currentStep < 2 ? (
              <button
                type="button"
                onClick={goNext}
                className="px-6 py-2.5 rounded-lg bg-green-700 text-white text-sm font-medium hover:bg-green-800 transition focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                Suivant →
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-green-700 text-white text-sm font-medium hover:bg-green-800 transition focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
                aria-busy={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>
                    Envoi en cours...
                  </>
                ) : (
                  "Envoyer ma demande ✓"
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
}