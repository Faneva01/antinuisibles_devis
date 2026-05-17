"use client";

const STATUTS = [
  { value: "", label: "Tous" },
  { value: "nouveau", label: "Nouveaux" },
  { value: "traité", label: "Traités" },
  { value: "archivé", label: "Archivés" },
] as const;

interface StatusFilterProps {
  current: string;
  onChange: (statut: string) => void;
}

export default function StatusFilter({ current, onChange }: StatusFilterProps) {
  return (
    <div
      role="tablist"
      aria-label="Filtrer par statut"
      className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit"
    >
      {STATUTS.map((s) => (
        <button
          key={s.value}
          role="tab"
          aria-selected={current === s.value}
          onClick={() => onChange(s.value)}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-green-500 ${
            current === s.value
              ? "bg-white text-green-800 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}