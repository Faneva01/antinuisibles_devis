"use client";

const STATUT_STYLES: Record<string, string> = {
  nouveau: "bg-blue-100 text-blue-800",
  traité: "bg-green-100 text-green-800",
  archivé: "bg-gray-100 text-gray-600",
};

const STATUT_NEXT: Record<string, string> = {
  nouveau: "traité",
  traité: "archivé",
  archivé: "nouveau",
};

const STATUT_NEXT_LABEL: Record<string, string> = {
  nouveau: "Marquer traité",
  traité: "Archiver",
  archivé: "Réouvrir",
};

interface Devis {
  id: string;
  created_at: string;
  etablissement: string;
  surface: number;
  nuisibles: string[];
  urgence: string;
  nom: string;
  email: string;
  telephone?: string;
  message?: string;
  statut: string;
}

interface Pagination {
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

interface DevisTableProps {
  data: Devis[];
  pagination: Pagination;
  onPageChange: (page: number) => void;
  onStatutChange: (id: string, newStatut: string) => void;
  isLoading: boolean;
}

export default function DevisTable({
  data,
  pagination,
  onPageChange,
  onStatutChange,
  isLoading,
}: DevisTableProps) {
  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Chargement des données"
        className="flex justify-center items-center py-20 text-gray-400"
      >
        <svg
          className="animate-spin h-8 w-8 mr-3"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
        Chargement...
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-4xl mb-3">📋</p>
        <p className="text-sm">Aucune demande trouvée.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-500 uppercase text-xs tracking-wider">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Date</th>
              <th scope="col" className="px-4 py-3 font-semibold">Établissement</th>
              <th scope="col" className="px-4 py-3 font-semibold">Nuisibles</th>
              <th scope="col" className="px-4 py-3 font-semibold">Urgence</th>
              <th scope="col" className="px-4 py-3 font-semibold">Contact</th>
              <th scope="col" className="px-4 py-3 font-semibold">Statut</th>
              <th scope="col" className="px-4 py-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {data.map((devis) => (
              <tr key={devis.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 whitespace-nowrap text-gray-500">
                  {new Date(devis.created_at).toLocaleDateString("fr-FR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-800">{devis.etablissement}</div>
                  <div className="text-gray-400 text-xs">{devis.surface} m²</div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {(Array.isArray(devis.nuisibles)
                      ? devis.nuisibles
                      : [devis.nuisibles]
                    ).map((n) => (
                      <span
                        key={n}
                        className="px-2 py-0.5 bg-orange-50 text-orange-700 rounded text-xs"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600 text-xs">{devis.urgence}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-800">{devis.nom}</div>
                  <a
                    href={`mailto:${devis.email}`}
                    className="text-blue-600 hover:underline text-xs"
                  >
                    {devis.email}
                  </a>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      STATUT_STYLES[devis.statut] ?? "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {devis.statut}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() =>
                      onStatutChange(devis.id, STATUT_NEXT[devis.statut])
                    }
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-green-700 text-white hover:bg-green-800 transition focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    {STATUT_NEXT_LABEL[devis.statut]}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div
          className="flex items-center justify-between text-sm text-gray-500"
          aria-label="Pagination"
        >
          <p>
            {pagination.total} résultat{pagination.total > 1 ? "s" : ""} —
            page {pagination.page} / {pagination.totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition focus:outline-none focus:ring-2 focus:ring-green-500"
              aria-label="Page précédente"
            >
              ← Préc.
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === pagination.totalPages ||
                  Math.abs(p - pagination.page) <= 1
              )
              .map((p, i, arr) => (
                <span key={p}>
                  {i > 0 && arr[i - 1] !== p - 1 && (
                    <span className="px-1 py-1.5 text-gray-300">…</span>
                  )}
                  <button
                    onClick={() => onPageChange(p)}
                    className={`px-3 py-1.5 rounded-lg border transition focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      p === pagination.page
                        ? "bg-green-700 text-white border-green-700"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                    aria-current={p === pagination.page ? "page" : undefined}
                  >
                    {p}
                  </button>
                </span>
              ))}
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition focus:outline-none focus:ring-2 focus:ring-green-500"
              aria-label="Page suivante"
            >
              Suiv. →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}