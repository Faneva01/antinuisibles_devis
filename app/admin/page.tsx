"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import DevisTable from "@/components/admin/DevisTable";
import StatusFilter from "@/components/admin/StatusFilter";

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

const ADMIN_TOKEN = process.env.NEXT_PUBLIC_ADMIN_TOKEN || "";

function getAuthHeaders(): HeadersInit {
  // Le token est lu depuis localStorage pour le back-office (session navigateur)
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("admin_token") || ADMIN_TOKEN
      : ADMIN_TOKEN;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export default function AdminPage() {
  const router = useRouter();
  const [devis, setDevis] = useState<Devis[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    perPage: 10,
    totalPages: 1,
  });
  const [statut, setStatut] = useState("");
  const [recherche, setRecherche] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [lastDayCount, setLastDayCount] = useState<number | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchDevis = useCallback(
    async (options?: { q?: string; statut?: string; page?: number }) => {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (options?.statut || statut) params.set("statut", options?.statut ?? statut);
      if (options?.q !== undefined ? options.q : recherche)
        params.set("q", options?.q !== undefined ? options.q : recherche);
      params.set("page", String(options?.page ?? page));

      try {
        const res = await fetch(`/api/admin/devis?${params}`, {
          headers: getAuthHeaders(),
        });

        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }

        const json = await res.json();
        setDevis(json.data || []);
        setPagination(json.pagination || { total: 0, page: 1, perPage: 10, totalPages: 1 });
      } catch {
        console.error("Erreur chargement devis");
      } finally {
        setIsLoading(false);
      }
    },
    [statut, recherche, page, router]
  );

  // Charge au montage et sur changement de filtre/page
  useEffect(() => {
    fetchDevis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statut, page]);

  // Debounce recherche (300ms)
  const handleSearchChange = (value: string) => {
    setRecherche(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchDevis({ q: value, page: 1 });
    }, 300);
  };

  // Indicateur de charge : demandes des 24 dernières heures
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/devis?page=1", {
          headers: getAuthHeaders(),
        });
        if (!res.ok) return;
        const json = await res.json();
        const allData: Devis[] = json.data || [];
        const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
        const count = allData.filter(
          (d) => new Date(d.created_at).getTime() > oneDayAgo
        ).length;
        setLastDayCount(count);
      } catch {}
    })();
  }, []);

  const handleStatutChange = async (id: string, newStatut: string) => {
    try {
      const res = await fetch("/api/admin/devis", {
        method: "PATCH",
        headers: getAuthHeaders(),
        body: JSON.stringify({ id, statut: newStatut }),
      });
      if (res.ok) {
        setDevis((prev) =>
          prev.map((d) => (d.id === id ? { ...d, statut: newStatut } : d))
        );
      }
    } catch {
      console.error("Erreur mise à jour statut");
    }
  };

  const handleExportCsv = () => {
    const params = new URLSearchParams({ export: "csv" });
    if (statut) params.set("statut", statut);
    if (recherche) params.set("q", recherche);

    // Appel direct avec le token dans l'URL n'est pas recommandé —
    // on crée un lien temporaire via fetch blob pour garder l'auth dans les headers
    fetch(`/api/admin/devis?${params}`, { headers: getAuthHeaders() })
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `devis_export_${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      });
  };

  const handleLogout = async () => {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.push("/admin/login");
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Back-office</h1>
          <p className="text-sm text-gray-500">Antinuisibles Paris — Gestion des devis</p>
        </div>
        <div className="flex items-center gap-4">
          {lastDayCount !== null && (
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-1.5">
              <span className="text-orange-500 text-sm">🔥</span>
              <span className="text-sm text-orange-700 font-medium">
                {lastDayCount} demande{lastDayCount > 1 ? "s" : ""} / 24h
              </span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm text-gray-500 hover:text-red-600 transition focus:outline-none focus:ring-2 focus:ring-red-400 rounded-lg"
          >
            Déconnexion
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Barre d'outils */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <StatusFilter current={statut} onChange={(s) => { setStatut(s); setPage(1); }} />

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Recherche */}
            <div className="relative flex-1 sm:w-72">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" aria-hidden="true">
                🔍
              </span>
              <input
                type="search"
                placeholder="Rechercher par nom ou email…"
                value={recherche}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-green-500 transition"
                aria-label="Rechercher par nom ou email"
              />
            </div>

            {/* Export CSV */}
            <button
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-green-500 whitespace-nowrap"
              title="Exporter les résultats filtrés en CSV"
            >
              ⬇️ CSV
            </button>
          </div>
        </div>

        {/* Tableau */}
        <DevisTable
          data={devis}
          pagination={pagination}
          onPageChange={(p) => setPage(p)}
          onStatutChange={handleStatutChange}
          isLoading={isLoading}
        />
      </div>
    </main>
  );
}