"use client";

import { UseFormRegister, FieldErrors } from "react-hook-form";
import { DevisFormData } from "@/lib/validations";

interface StepTwoProps {
  register: UseFormRegister<DevisFormData>;
  errors: FieldErrors<DevisFormData>;
}

const nuisibles = [
  { id: "rats", label: "🐀 Rats", value: "Rats" },
  { id: "cafards", label: "🪳 Cafards", value: "Cafards" },
  { id: "punaises", label: "🐛 Punaises de lit", value: "Punaises de lit" },
  { id: "frelons", label: "🐝 Frelons", value: "Frelons" },
  { id: "autre", label: "🔍 Autre", value: "Autre" },
] as const;

const urgences = [
  {
    value: "Intervention sous 24h",
    label: "Intervention sous 24h",
    description: "Situation urgente, intervention rapide nécessaire",
    badge: "🚨 Urgent",
    badgeColor: "bg-red-100 text-red-700",
  },
  {
    value: "Contrat annuel",
    label: "Contrat annuel",
    description: "Prestation régulière sur l'année",
    badge: "📋 Contrat",
    badgeColor: "bg-blue-100 text-blue-700",
  },
  {
    value: "Simple devis",
    label: "Simple devis",
    description: "Je souhaite juste recevoir un devis",
    badge: "📄 Devis",
    badgeColor: "bg-gray-100 text-gray-700",
  },
] as const;

export default function StepTwo({ register, errors }: StepTwoProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-1">
          Type de nuisible et urgence
        </h2>
        <p className="text-sm text-gray-500">
          Sélectionnez le(s) nuisible(s) concerné(s) et votre niveau d&apos;urgence.
        </p>
      </div>

      {/* Nuisibles */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-3">
          Type(s) de nuisible <span className="text-red-500" aria-hidden="true">*</span>
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {nuisibles.map((n) => (
            <label
              key={n.id}
              className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-green-400 hover:bg-green-50 transition has-[:checked]:border-green-500 has-[:checked]:bg-green-50"
            >
              <input
                type="checkbox"
                value={n.value}
                {...register("nuisibles")}
                className="w-4 h-4 accent-green-600"
              />
              <span className="text-sm text-gray-700">{n.label}</span>
            </label>
          ))}
        </div>
        {errors.nuisibles && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {errors.nuisibles.message}
          </p>
        )}
      </fieldset>

      {/* Urgence */}
      <fieldset>
        <legend className="block text-sm font-medium text-gray-700 mb-3">
          Niveau d&apos;urgence <span className="text-red-500" aria-hidden="true">*</span>
        </legend>
        <div className="space-y-3">
          {urgences.map((u) => (
            <label
              key={u.value}
              className="flex items-start gap-3 p-4 rounded-lg border border-gray-200 cursor-pointer hover:border-green-400 hover:bg-green-50 transition has-[:checked]:border-green-500 has-[:checked]:bg-green-50"
            >
              <input
                type="radio"
                value={u.value}
                {...register("urgence")}
                className="mt-0.5 w-4 h-4 accent-green-600"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-gray-800">{u.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${u.badgeColor}`}>
                    {u.badge}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{u.description}</p>
              </div>
            </label>
          ))}
        </div>
        {errors.urgence && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {errors.urgence.message}
          </p>
        )}
      </fieldset>
    </div>
  );
}