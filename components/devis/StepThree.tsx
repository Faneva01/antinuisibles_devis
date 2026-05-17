"use client";

import { UseFormRegister, FieldErrors } from "react-hook-form";
import { DevisFormData } from "@/lib/validations";

interface StepThreeProps {
  register: UseFormRegister<DevisFormData>;
  errors: FieldErrors<DevisFormData>;
}

export default function StepThree({ register, errors }: StepThreeProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-1">
          Vos coordonnées
        </h2>
        <p className="text-sm text-gray-500">
          Comment vous contacter pour vous faire parvenir le devis ?
        </p>
      </div>

      {/* Nom */}
      <div>
        <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1">
          Nom du contact <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <input
          id="nom"
          type="text"
          placeholder="Jean Dupont"
          autoComplete="name"
          {...register("nom")}
          className={`w-full px-4 py-3 rounded-lg border bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
            errors.nom ? "border-red-400 focus:ring-red-400" : "border-gray-300"
          }`}
          aria-describedby={errors.nom ? "nom-error" : undefined}
          aria-invalid={!!errors.nom}
          aria-required="true"
        />
        {errors.nom && (
          <p id="nom-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.nom.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Adresse email <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <input
          id="email"
          type="email"
          placeholder="jean@exemple.fr"
          autoComplete="email"
          {...register("email")}
          className={`w-full px-4 py-3 rounded-lg border bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
            errors.email ? "border-red-400 focus:ring-red-400" : "border-gray-300"
          }`}
          aria-describedby={errors.email ? "email-error" : undefined}
          aria-invalid={!!errors.email}
          aria-required="true"
        />
        {errors.email && (
          <p id="email-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Téléphone */}
      <div>
        <label
          htmlFor="telephone"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Téléphone <span className="text-gray-400 text-xs font-normal">(optionnel)</span>
        </label>
        <input
          id="telephone"
          type="tel"
          placeholder="06 12 34 56 78"
          autoComplete="tel"
          {...register("telephone")}
          className={`w-full px-4 py-3 rounded-lg border bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition ${
            errors.telephone ? "border-red-400 focus:ring-red-400" : "border-gray-300"
          }`}
          aria-describedby={errors.telephone ? "telephone-error" : "telephone-hint"}
          aria-invalid={!!errors.telephone}
        />
        <p id="telephone-hint" className="mt-1 text-xs text-gray-400">
          Format français : 06 12 34 56 78 ou +33 6 12 34 56 78
        </p>
        {errors.telephone && (
          <p id="telephone-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.telephone.message}
          </p>
        )}
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor="message"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Message libre <span className="text-gray-400 text-xs font-normal">(optionnel)</span>
        </label>
        <textarea
          id="message"
          rows={4}
          placeholder="Précisez votre situation, l'état de l'infestation, vos disponibilités..."
          maxLength={500}
          {...register("message")}
          className={`w-full px-4 py-3 rounded-lg border bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 transition resize-none ${
            errors.message ? "border-red-400 focus:ring-red-400" : "border-gray-300"
          }`}
          aria-describedby={errors.message ? "message-error" : "message-hint"}
          aria-invalid={!!errors.message}
        />
        <p id="message-hint" className="mt-1 text-xs text-gray-400">
          Maximum 500 caractères
        </p>
        {errors.message && (
          <p id="message-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.message.message}
          </p>
        )}
      </div>
    </div>
  );
}