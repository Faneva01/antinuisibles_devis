import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex flex-col items-center justify-center px-6 text-white">
      <div className="max-w-2xl text-center space-y-6">
        <div className="text-6xl mb-4">🐀</div>
        <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
          Antinuisibles Paris
        </h1>
        <p className="text-green-200 text-lg">
          Service professionnel de désinfection et dératisation — Paris et Île-de-France.
          Intervention rapide, devis gratuit.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Link
            href="/devis"
            className="px-8 py-4 bg-white text-green-900 font-semibold rounded-xl hover:bg-green-50 transition shadow-lg focus:outline-none focus:ring-4 focus:ring-white/50 text-lg"
          >
            Demander un devis gratuit →
          </Link>
          <Link
            href="/admin"
            className="px-8 py-4 bg-green-700/50 border border-green-500 text-white font-medium rounded-xl hover:bg-green-700 transition focus:outline-none focus:ring-4 focus:ring-green-400/50"
          >
            Accès back-office 🔒
          </Link>
        </div>
        <p className="text-green-400 text-sm pt-2">
          ✅ Réponse sous 24h &nbsp;·&nbsp; 🛡️ Produits homologués &nbsp;·&nbsp; 📍 Paris & IDF
        </p>
      </div>
    </main>
  );
}