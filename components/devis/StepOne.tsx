"use client";

import { UseFormRegister, FieldErrors } from "react-hook-form";
import { DevisFormData } from "@/lib/validations";

interface StepOneProps {
  register: UseFormRegister<DevisFormData>;
  errors: FieldErrors<DevisFormData>;
}

const etablissements = ["Restaurant", "Hôtel", "Copropriété", "Autre"] as const;

export default function StepOne({ register, errors }: StepOneProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-1">
          Votre établissement
        </h2>
        <p className="text-sm text-gray-500">
          Décrivez votre établissement et sa superficie.
        </p>
      </div>

      {/* Type d'établissement */}
      <div>
        <label
          htmlFor="etablissement"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Type d&apos;établissement <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <select
          id="etablissement"
          {...register("etablissement")}
          className={`w-full px-4 py-3 rounded-lg border bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
            errors.etablissement
              ? "border-red-400 focus:ring-red-400"
              : "border-gray-300"
          }`}
          aria-describedby={errors.etablissement ? "etablissement-error" : undefined}
          aria-invalid={!!errors.etablissement}
          aria-required="true"
        >
          <option value="">-- Sélectionnez --</option>
          {etablissements.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        {errors.etablissement && (
          <p
            id="etablissement-error"
            role="alert"
            className="mt-1 text-sm text-red-600"
          >
            {errors.etablissement.message}
          </p>
        )}
      </div>

      {/* Surface */}
      <div>
        <label
          htmlFor="surface"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Surface en m² <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <input
          id="surface"
          type="number"
          min={10}
          max={50000}
          placeholder="Ex : 150"
          {...register("surface", { valueAsNumber: true })}
          className={`w-full px-4 py-3 rounded-lg border bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
            errors.surface
              ? "border-red-400 focus:ring-red-400"
              : "border-gray-300"
          }`}
          aria-describedby={errors.surface ? "surface-error" : undefined}
          aria-invalid={!!errors.surface}
          aria-required="true"
        />
        <p className="mt-1 text-xs text-gray-400">Entre 10 et 50 000 m²</p>
        {errors.surface && (
          <p id="surface-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.surface.message}
          </p>
        )}
      </div>
    </div>
  );
}