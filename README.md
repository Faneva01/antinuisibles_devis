# 🐀 Antinuisibles Paris — Module de devis en ligne

Application Next.js + Supabase pour la gestion des demandes de devis d'une agence de désinfection/dératisation parisienne.

---

## ✅ Ce qui est livré

| Fonctionnalité | Statut |
|---|---|
| Formulaire multi-étapes `/devis` (3 étapes) | ✅ |
| Validation client (Zod + React Hook Form) | ✅ |
| Validation serveur (Zod côté API Route) | ✅ |
| Rate limiting par IP (max 3/heure) | ✅ |
| Sanitisation XSS des inputs | ✅ |
| API POST `/api/devis` → retourne UUID | ✅ |
| API GET `/api/admin/devis` protégée Bearer | ✅ |
| API PATCH `/api/admin/devis` mise à jour statut | ✅ |
| Back-office `/admin` protégé par middleware | ✅ |
| Tableau paginé (10/page) avec filtre statut | ✅ |
| Recherche debounce 300ms (nom / email) | ✅ |
| Changement de statut en 1 clic | ✅ |
| **BONUS** Export CSV filtré | ✅ |
| **BONUS** Email de confirmation (Resend) | ✅ |
| **BONUS** Indicateur demandes 24h | ✅ |
| Accessibilité (labels, focus, ARIA, role=alert) | ✅ |

---

## 🚀 Installation et lancement

### 1. Cloner le projet

```bash
git clone https://github.com/VOTRE_USERNAME/antinuisibles-devis.git
cd antinuisibles-devis
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer les variables d'environnement

```bash
cp .env.example .env.local
nano .env.local   # ou ouvrez avec VS Code
```

Remplissez les valeurs (voir section **Configuration** ci-dessous).

### 4. Créer les tables Supabase

Allez sur [supabase.com](https://supabase.com) → votre projet → **SQL Editor**, puis exécutez :

```sql
-- Table des demandes de devis
CREATE TABLE devis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  etablissement TEXT NOT NULL,
  surface INTEGER NOT NULL,
  nuisibles JSONB NOT NULL,
  urgence TEXT NOT NULL,
  nom TEXT NOT NULL,
  email TEXT NOT NULL,
  telephone TEXT,
  message TEXT,
  statut TEXT DEFAULT 'nouveau'
);

-- Table de rate limiting
CREATE TABLE rate_limits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ip TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les performances
CREATE INDEX idx_rate_limits_ip ON rate_limits(ip);
CREATE INDEX idx_rate_limits_created_at ON rate_limits(created_at);
```

### 5. Lancer en développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000)

---

## ⚙️ Configuration (variables d'environnement)

| Variable | Description | Où la trouver |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de votre projet Supabase | supabase.com → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique Supabase (anon) | supabase.com → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Clé secrète Supabase (service_role) | supabase.com → Settings → API |
| `ADMIN_TOKEN` | Token Bearer pour l'API admin | Inventez une chaîne longue aléatoire |
| `ADMIN_PASSWORD` | Mot de passe du back-office `/admin` | Choisissez un mot de passe fort |
| `RESEND_API_KEY` | Clé API Resend (email) — **optionnel** | resend.com → API Keys |

> ⚠️ **Ne jamais commiter `.env.local` sur GitHub.** Vérifiez que `.gitignore` l'inclut.

---

## 🔑 Accès de test

### Front-office (formulaire public)
- URL : [http://localhost:3000/devis](http://localhost:3000/devis)
- Aucun identifiant requis

### Back-office (tableau de bord)
- URL : [http://localhost:3000/admin](http://localhost:3000/admin)
- Mot de passe : valeur de `ADMIN_PASSWORD` dans votre `.env.local`

### API admin (accès direct)
```bash
curl -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  http://localhost:3000/api/admin/devis
```

---

## 🗂️ Structure du projet

```
antinuisibles_devis/
├── app/
│   ├── page.tsx                     # Page d'accueil
│   ├── devis/
│   │   └── page.tsx                 # Formulaire multi-étapes
│   ├── admin/
│   │   ├── page.tsx                 # Back-office (protégé)
│   │   └── login/
│   │       └── page.tsx             # Connexion admin
│   └── api/
│       ├── devis/
│       │   └── route.ts             # POST /api/devis
│       └── admin/
│           ├── devis/
│           │   └── route.ts         # GET + PATCH /api/admin/devis
│           └── login/
│               └── route.ts         # POST /api/admin/login
├── components/
│   ├── devis/
│   │   ├── StepOne.tsx              # Étape 1 : établissement + surface
│   │   ├── StepTwo.tsx              # Étape 2 : nuisibles + urgence
│   │   └── StepThree.tsx           # Étape 3 : coordonnées contact
│   └── admin/
│       ├── DevisTable.tsx           # Tableau paginé des demandes
│       └── StatusFilter.tsx         # Tabs de filtre par statut
├── lib/
│   ├── supabase.ts                  # Clients Supabase (public + admin)
│   ├── validations.ts               # Schémas Zod partagés
│   └── rateLimit.ts                 # Logique rate limiting
├── middleware.ts                    # Protection route /admin
├── .env.example                     # Variables d'environnement (modèle)
└── README.md
```

---

## 🔒 Sécurité

- **Rate limiting** : max 3 soumissions par IP par heure (table `rate_limits` en base)
- **Sanitisation XSS** : tous les champs texte sont échappés avant insertion
- **Validation Zod** : validation stricte côté client ET côté serveur
- **Auth Bearer** : l'API admin retourne HTTP 401 si le token est absent ou invalide
- **Middleware Next.js** : la page `/admin` est inaccessible sans cookie d'authentification
- **Service Role Key** : utilisée uniquement côté serveur, jamais exposée au client
- **Pas d'IDOR possible** : les données ne sont accessibles qu'avec le token admin valide

---

## 🧪 Tester l'API manuellement

```bash
# Créer un devis
curl -X POST http://localhost:3000/api/devis \
  -H "Content-Type: application/json" \
  -d '{
    "etablissement": "Restaurant",
    "surface": 120,
    "nuisibles": ["Rats", "Cafards"],
    "urgence": "Intervention sous 24h",
    "nom": "Jean Dupont",
    "email": "jean@exemple.fr",
    "telephone": "06 12 34 56 78",
    "message": "Infestation sévère en cuisine."
  }'

# Lister les devis (token requis)
curl -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  "http://localhost:3000/api/admin/devis?page=1&statut=nouveau"

# Exporter en CSV
curl -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  "http://localhost:3000/api/admin/devis?export=csv" \
  -o devis.csv

# Changer le statut d'un devis
curl -X PATCH http://localhost:3000/api/admin/devis \
  -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"id": "UUID_DU_DEVIS", "statut": "traité"}'

# Tester le rate limit (401 sans token)
curl http://localhost:3000/api/admin/devis
# → HTTP 401
```

---

## 📦 Dépendances principales

| Package | Rôle |
|---|---|
| `next` | Framework React (App Router) |
| `@supabase/supabase-js` | Client base de données |
| `zod` | Validation et typage des données |
| `react-hook-form` | Gestion du formulaire |
| `@hookform/resolvers` | Intégration Zod + React Hook Form |
| `resend` | Envoi d'emails de confirmation (bonus) |
| `tailwindcss` | Styles CSS |

---

## 🏗️ Choix techniques

- **App Router Next.js** : API Routes colocalisées, meilleure séparation client/serveur
- **Supabase service_role** : utilisé côté serveur uniquement pour bypasser les politiques RLS et garantir la sécurité
- **Zod partagé** : le même schéma valide côté client (UX instantanée) et côté serveur (sécurité)
- **Rate limiting en base** : simple, sans Redis, compatible avec le déploiement Vercel serverless
- **Middleware cookie** : le back-office est protégé avant même que la page se charge

---

*Développé dans le cadre de l'exercice technique — Faneva Ratsarahasimbola*