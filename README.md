# Antinuisibles Paris — Module de devis en ligne

Application de gestion des demandes de devis pour une agence de désinfection et dératisation parisienne. Développée en Next.js 16 avec Supabase comme base de données.

---

## Lancement rapide

```bash
npm install
cp .env.example .env.local
# Remplir .env.local avec vos clés (voir section Configuration)
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

---

## Configuration

Avant de lancer, créez un fichier `.env.local` à la racine avec les valeurs suivantes :

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

ADMIN_TOKEN=une_chaine_longue_et_aleatoire
NEXT_PUBLIC_ADMIN_TOKEN=meme_valeur_que_ADMIN_TOKEN
ADMIN_PASSWORD=votre_mot_de_passe_admin

# Optionnel — pour les emails de confirmation
RESEND_API_KEY=
```

Les clés Supabase se trouvent dans votre projet sur [supabase.com](https://supabase.com) → Settings → API.

> Ne commitez jamais `.env.local` sur GitHub.

---

## Base de données

Dans Supabase → SQL Editor, exécutez ce script une seule fois pour créer les tables :

```sql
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

CREATE TABLE rate_limits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ip TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_rate_limits_ip ON rate_limits(ip);
CREATE INDEX idx_rate_limits_created_at ON rate_limits(created_at);
```

---

## Accès

**Formulaire public**
- [http://localhost:3000/devis](http://localhost:3000/devis) — aucune authentification requise

**Back-office**
- [http://localhost:3000/admin](http://localhost:3000/admin)
- Mot de passe : valeur de `ADMIN_PASSWORD` dans votre `.env.local`

**API admin (en ligne de commande)**
```bash
curl -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  http://localhost:3000/api/admin/devis
```

---

## Tester l'API

```bash
# Soumettre un devis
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

# Lister les devis
curl -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  "http://localhost:3000/api/admin/devis?page=1&statut=nouveau"

# Exporter en CSV
curl -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  "http://localhost:3000/api/admin/devis?export=csv" -o devis.csv

# Changer le statut d'un devis
curl -X PATCH http://localhost:3000/api/admin/devis \
  -H "Authorization: Bearer VOTRE_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"id": "UUID_DU_DEVIS", "statut": "traité"}'
```

---

## Sécurité

Le rate limiting est géré en base de données (table `rate_limits`) — pas de Redis nécessaire, compatible Vercel serverless. Chaque IP est limitée à 3 soumissions par heure, avec nettoyage automatique des entrées expirées.

L'API admin rejette toute requête sans token Bearer valide avec un HTTP 401. Le back-office est protégé par un cookie httpOnly posé au moment du login — la page est inaccessible sans ce cookie, même en accès direct.

La clé `SUPABASE_SERVICE_ROLE_KEY` n'est jamais exposée au navigateur. Elle est utilisée uniquement dans les API Routes côté serveur.

---

*Développé par Faneva Ratsarahasimbola*