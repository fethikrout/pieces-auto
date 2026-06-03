# DEBRIEF — TAXI 86 Pièces Auto

> Document de référence du projet. Mis à jour à chaque évolution majeure.

---

## 1. Vue d'ensemble

Application e-commerce de pièces automobiles pour le marché tunisien.

- **Nom commercial** : TAXI 86 Pièces Auto
- **Marché** : Tunisie (prix en dinars, TVA 19 %, 3 décimales)
- **Public** : Particuliers (CLIENT), Professionnels (PRO), Équipe interne (ADMIN, WEBMASTER)

---

## 2. Stack technique

### Frontend
| Technologie | Version | Rôle |
|---|---|---|
| Next.js | 14 App Router | Framework React SSR/SSG |
| TypeScript | 5.x | Typage statique |
| Tailwind CSS | 3.x | Styling utilitaire |
| `@tailwindcss/typography` | — | Classes `prose` pour rendu HTML riche |
| NextAuth | v4 | Authentification (JWT, credentials) |
| TipTap | v3 | Éditeur de texte riche (articles, descriptions) |
| Lucide React | — | Icônes |

### Backend
| Technologie | Version | Rôle |
|---|---|---|
| NestJS | 10.x | Framework API REST |
| TypeScript | 5.x | Typage statique |
| Prisma | 5.x | ORM |
| PostgreSQL | — | Base de données |
| `@nestjs/swagger` | — | Documentation auto (`/docs`) |
| `@nestjs/schedule` | — | Cron jobs (sync stock) |
| `@nestjs/throttler` | — | Rate limiting (120 req/min) |
| `bcryptjs` | — | Hachage mots de passe |

---

## 3. Architecture générale

```
┌─────────────────────────────────────────────────────────────┐
│  Navigateur                                                 │
│    └── http://localhost:3000  (Next.js)                     │
└────────────────────┬────────────────────────────────────────┘
                     │ fetch('/api/...')
┌────────────────────▼────────────────────────────────────────┐
│  Next.js App Router  (port 3000)                            │
│    src/app/api/*/route.ts  ←  proxys fins (3 lignes)        │
│    - adminProxy()  → vérifie session NextAuth (ADMIN/WM)    │
│    - publicProxy() → sans auth                              │
│    - sessionProxy() → injecte userId depuis session         │
│    src/lib/backend.ts  ←  utilitaire proxy                  │
└────────────────────┬────────────────────────────────────────┘
                     │ fetch + x-api-key header
┌────────────────────▼────────────────────────────────────────┐
│  NestJS API  (port 3001)                                    │
│    backend/src/                                             │
│    - 9 modules métier                                       │
│    - Guard ApiKeyGuard (x-api-key)                          │
│    - Guard JwtAuthGuard (Bearer token, prévu futur)         │
└────────────────────┬────────────────────────────────────────┘
                     │ Prisma Client
┌────────────────────▼────────────────────────────────────────┐
│  PostgreSQL                                                 │
│    base : pieces_auto_db                                    │
│    schéma : prisma/schema.prisma (à la racine)              │
└─────────────────────────────────────────────────────────────┘
```

### Règle d'or
- **Next.js** : rendu des pages, session NextAuth, upload fichiers locaux
- **NestJS** : toute la logique métier (CRUD, calculs, cron, API tierces)
- Les routes Next.js `/api/*` ne font que valider la session puis forwarder

---

## 4. Démarrage du projet

### Prérequis
- Node.js 18+
- PostgreSQL local
- Deux terminaux

### Installation
```bash
# Racine (frontend)
npm install

# Backend
cd backend && npm install
```

### Variables d'environnement

**`.env.local`** (Next.js — racine) :
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/pieces_auto_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."

BACKEND_URL="http://localhost:3001"
INTERNAL_API_KEY="dev-api-key"

VEHICLE_API_KEY=""
VEHICLE_API_URL=""
```

**`backend/.env`** (NestJS) :
```env
PORT=3001
DATABASE_URL="postgresql://user:pass@localhost:5432/pieces_auto_db"
JWT_SECRET="..."
INTERNAL_API_KEY="dev-api-key"
FRONTEND_URL="http://localhost:3000"

TECDOC_API_URL=
TECDOC_API_KEY=
STOCK_API_URL=
STOCK_API_KEY=
STOCK_WEBHOOK_SECRET=
VEHICLE_API_URL=
VEHICLE_API_KEY=
```

> `INTERNAL_API_KEY` doit être **identique** dans les deux fichiers.

### Lancement
```bash
# Terminal 1 — Frontend
npm run dev                    # http://localhost:3000

# Terminal 2 — Backend
cd backend && npm run start:dev  # http://localhost:3001
```

### Commandes base de données
```bash
npm run db:seed        # Créer admin + données de démo
npm run db:studio      # Prisma Studio (interface visuelle)
npm run db:push        # Pousser le schema sans migration
npm run db:migrate     # Créer une migration
cd backend && npm run db:generate  # Regénérer le client Prisma (backend)
```

---

## 5. Identifiants admin (dev)

| Champ | Valeur |
|---|---|
| Email | `admin@autopiecestn.com` |
| Mot de passe | `admin123` |

> Créer le compte : `npm run db:seed`

---

## 6. Structure du frontend (Next.js)

```
src/
├── app/
│   ├── layout.tsx                    ← Layout racine, passe <Header /> à MainLayout
│   ├── page.tsx                      ← Homepage
│   ├── admin/
│   │   ├── layout.tsx                ← Auth check ADMIN|WEBMASTER + sidebar
│   │   ├── page.tsx                  ← Dashboard (stats, commandes, stock)
│   │   ├── produits/                 ← CRUD produits (liste, nouveau, [id])
│   │   ├── commandes/                ← Gestion commandes (liste, [id])
│   │   ├── articles/                 ← CRUD articles/services (liste, nouveau, [id])
│   │   ├── categories/               ← CRUD catégories
│   │   ├── marques/                  ← CRUD marques
│   │   ├── clients/                  ← Gestion utilisateurs + changement de rôle
│   │   └── slides/                   ← Slider homepage
│   ├── compte/
│   │   ├── page.tsx                  ← Dashboard client (redirige vers /admin si ADMIN/WM)
│   │   ├── connexion/                ← Login
│   │   ├── inscription/              ← Inscription (CLIENT ou PRO)
│   │   ├── commandes/                ← Historique
│   │   ├── adresses/                 ← Adresses livraison
│   │   └── vehicules/                ← Véhicules sauvegardés
│   ├── catalogue/                    ← Listing + fiche produit + section TecDoc (cross-ref OEM)
│   ├── services/[slug]/              ← Articles/services publics
│   ├── services/                     ← Liste des services (articles root)
│   ├── recherche/                    ← Recherche par plaque / marque/modèle/année + raccourcis TecDoc
│   ├── tecdoc/                       ← Page TecDoc standalone (widget TecDocLookup)
│   ├── panier/                       ← Panier
│   ├── pro/                          ← Espace pro + formulaire devis
│   ├── contact/                      ← Contact
│   └── api/
│       ├── auth/[...nextauth]/       ← NextAuth (reste ici, obligatoire)
│       ├── compte/inscription/       ← Inscription (reste ici, bcrypt+NextAuth)
│       ├── compte/vehicules/[id]/    ← DELETE véhicule (reste ici, session user)
│       ├── admin/upload/             ← Upload images dans public/ (reste ici)
│       ├── products/                 ← proxy → GET /api/products
│       ├── slides/                   ← proxy → GET /api/slides
│       ├── orders/                   ← proxy → POST /api/orders (+ userId session)
│       ├── vehicle-lookup/           ← proxy → POST /api/vehicles/lookup
│       ├── vehicle-makes/            ← proxy → GET /api/vehicles/makes
│       ├── vehicle-makes/[id]/models ← proxy → GET /api/vehicles/makes/:id/models
│       ├── vehicle-makes/models/[id]/years ← proxy → GET /api/vehicles/models/:id/years
│       ├── pro/devis/                ← proxy → POST /api/quotes
│       ├── cart/                     ← GET/POST/DELETE panier BDD (utilisateurs connectés)
│       ├── tecdoc/                   ← GET ?action=groups|articles|article|crossref
│       └── admin/
│           ├── brands/               ← proxy → /api/brands
│           ├── categories/           ← proxy → /api/categories
│           ├── articles/             ← proxy → /api/articles
│           ├── orders/               ← proxy → /api/orders
│           ├── products/             ← proxy → /api/products
│           ├── slides/               ← proxy → /api/slides
│           ├── customers/            ← proxy → GET /api/users
│           └── clients/[id]/         ← proxy → PATCH /api/users/:id/role
├── components/
│   ├── layout/
│   │   ├── Header.tsx                ← Server component : fetch articles depuis NestJS
│   │   ├── HeaderClient.tsx          ← Client component : nav, menu mobile, session
│   │   ├── Footer.tsx
│   │   └── MainLayout.tsx            ← Reçoit header en prop (pattern server→client)
│   ├── admin/
│   │   ├── AdminSidebar.tsx
│   │   └── RichTextEditor.tsx        ← TipTap v3 (toolbar + mode HTML source)
│   ├── tecdoc/
│   │   └── TecDocLookup.tsx          ← Widget recherche TecDoc (véhicule → groupes → articles)
│   └── home/
│       ├── PromoSlider.tsx
│       ├── PopularProductsSlider.tsx
│       └── BrandsSlider.tsx          ← Slider fabricants (scroll horizontal + boutons prev/next)
└── lib/
    ├── auth.ts                       ← NextAuth config + callbacks (role dans JWT)
    ├── prisma.ts                     ← Singleton Prisma (frontend uniquement pour NextAuth)
    ├── backend.ts                    ← adminProxy / publicProxy / sessionProxy / backendFetch
    ├── utils.ts                      ← cn, formatPrice, slugify, getOrderStatus
    └── tecdoc/
        ├── types.ts                  ← Interfaces TecDocService, TecDocArticle, etc.
        ├── mock.ts                   ← MockTecDocService (données déterministes par véhicule)
        └── index.ts                  ← Factory (USE_REAL_TECDOC=true → bascule réel)
```

---

## 7. Structure du backend (NestJS)

```
backend/
├── .env
├── nest-cli.json
├── package.json
├── tsconfig.json
└── src/
    ├── main.ts                       ← Bootstrap : CORS, Swagger /docs, port 3001
    ├── app.module.ts                 ← Module racine + ThrottlerGuard global
    ├── app.controller.ts             ← GET / → health check
    ├── config/
    │   └── configuration.ts          ← Toutes les env vars typées
    ├── prisma/
    │   ├── prisma.service.ts         ← PrismaClient @Global
    │   └── prisma.module.ts
    ├── auth/
    │   ├── auth.module.ts
    │   ├── guards/
    │   │   ├── api-key.guard.ts      ← Vérifie header x-api-key
    │   │   └── jwt.guard.ts          ← Bearer token (usage futur)
    │   └── strategies/
    │       └── jwt.strategy.ts
    ├── common/
    │   └── slugify.ts                ← Utilitaire slug (NFD, lowercase, tirets)
    ├── brands/                       ← GET, POST, PUT/:id, DELETE/:id
    ├── categories/                   ← GET, POST, PUT/:id, DELETE/:id (auto-slug)
    ├── articles/                     ← CRUD + GET /public + GET /slug/:slug
    ├── orders/                       ← CRUD admin + POST public (décrémente stock)
    ├── slides/                       ← CRUD + GET ?activeOnly=true
    ├── users/                        ← GET list, PATCH /:id/role, POST /register
    ├── vehicles/                     ← GET makes/models/years, POST lookup
    ├── quotes/                       ← POST (devis PRO), GET (admin)
    ├── products/                     ← CRUD complet + GET search (véhicule, ref, q)
    ├── tecdoc/                       ← Client HTTP TecDoc + cache mémoire 1h
    ├── stock/                        ← Sync full + webhook entrant
    └── sync/                         ← Cron @every_hour → syncStock()
```

---

## 8. API NestJS — Endpoints

Swagger disponible sur **`http://localhost:3001/docs`**

### Routes publiques (sans auth)
| Méthode | URL | Description |
|---|---|---|
| GET | `/api/products` | Recherche produits (q, categoryId, brandId, make, model, year, page) |
| GET | `/api/products/:id` | Fiche produit par ID |
| GET | `/api/products/slug/:slug` | Fiche produit par slug |
| GET | `/api/slides?activeOnly=true` | Slides actifs |
| GET | `/api/vehicles/makes` | Marques véhicules |
| GET | `/api/vehicles/makes/:id/models` | Modèles d'une marque |
| GET | `/api/vehicles/models/:id/years` | Années d'un modèle |
| POST | `/api/vehicles/lookup` | Lookup par plaque |
| POST | `/api/orders` | Créer une commande |
| POST | `/api/quotes` | Créer un devis PRO |
| GET | `/api/articles/public` | Articles publiés (racine) |
| GET | `/api/articles/slug/:slug` | Article par slug |
| GET | `/` | Health check |

### Routes admin (header `x-api-key` requis)
| Méthode | URL | Description |
|---|---|---|
| GET | `/api/brands` | Liste marques + nb produits |
| POST | `/api/brands` | Créer marque |
| PUT | `/api/brands/:id` | Modifier marque |
| DELETE | `/api/brands/:id` | Supprimer marque |
| GET | `/api/categories` | Liste catégories hiérarchiques |
| POST | `/api/categories` | Créer catégorie (auto-slug) |
| PUT | `/api/categories/:id` | Modifier catégorie |
| DELETE | `/api/categories/:id` | Supprimer catégorie |
| GET | `/api/articles?page=` | Liste articles paginée |
| GET | `/api/articles/:id` | Article par ID |
| POST | `/api/articles` | Créer article (auto-slug) |
| PUT | `/api/articles/:id` | Modifier article |
| DELETE | `/api/articles/:id` | Supprimer article |
| GET | `/api/orders?page=&status=&search=` | Liste commandes |
| GET | `/api/orders/:id` | Détail commande |
| PUT | `/api/orders/:id` | Modifier statut commande |
| DELETE | `/api/orders/:id` | Supprimer commande |
| GET | `/api/slides` | Tous les slides |
| POST | `/api/slides` | Créer slide |
| PUT | `/api/slides/:id` | Modifier slide |
| DELETE | `/api/slides/:id` | Supprimer slide |
| GET | `/api/users?page=&search=` | Liste utilisateurs |
| PATCH | `/api/users/:id/role` | Changer rôle (x-user-role pour restriction WM) |
| POST | `/api/products` | Créer produit |
| PUT | `/api/products/:id` | Modifier produit |
| DELETE | `/api/products/:id` | Supprimer produit |
| PATCH | `/api/products/:id/stock` | Mettre à jour stock uniquement |
| POST | `/api/stock/sync` | Sync stock complète depuis API externe |
| POST | `/api/stock/webhook` | Webhook mise à jour stock (ERP) |
| GET | `/api/tecdoc/makes` | Marques TecDoc |
| GET | `/api/tecdoc/models?makeId=` | Modèles TecDoc |
| GET | `/api/tecdoc/parts` | Recherche pièces TecDoc |
| DELETE | `/api/tecdoc/cache` | Purger cache TecDoc |

---

## 9. Rôles utilisateurs

| Rôle | Accès |
|---|---|
| `CLIENT` | Espace compte, commandes, adresses, véhicules |
| `PRO` | Idem + formulaire devis, tarifs PRO |
| `ADMIN` | Back office complet. Peut changer rôles CLIENT ↔ PRO |
| `WEBMASTER` | Accès total. Seul à pouvoir créer/promouvoir ADMIN/WEBMASTER |

---

## 10. Fonctionnalités back office (`/admin`)

| Page | URL | Fonctionnalités |
|---|---|---|
| Dashboard | `/admin` | Stats globales, commandes récentes, alertes stock critique |
| Produits | `/admin/produits` | Liste paginée, filtre marque/catégorie, CRUD complet, upload images, éditeur riche (description) |
| Commandes | `/admin/commandes` | Liste avec filtre statut, détail avec items, changement statut/paiement |
| Articles | `/admin/articles` | Arborescence parent/enfant, CRUD, éditeur TipTap, slug éditable, publication |
| Catégories | `/admin/categories` | CRUD avec hiérarchie parent/enfant |
| Marques | `/admin/marques` | CRUD avec upload logo |
| Clients | `/admin/clients` | Liste utilisateurs, tri par rôle, changement de rôle inline (RoleSelector) |
| Slides | `/admin/slides` | Gérer le carousel homepage (titre, badge, image, CTA, ordre) |

---

## 11. Éditeur riche TipTap

Composant : `src/components/admin/RichTextEditor.tsx`

**Props** : `value: string`, `onChange: (html: string) => void`, `placeholder?: string`, `minHeight?: number`

**Extensions** : StarterKit, Underline, Link, TextAlign, Placeholder

**Fonctionnalités** :
- Toolbar complète (gras, italic, titres H1-H3, listes, alignement, lien)
- Bouton `</>` → mode HTML source (textarea sombre, monospace vert)
- Synchronisation bidirectionnelle visuel ↔ HTML brut

**Zones équipées** :
| Formulaire | Champ | Min-height |
|---|---|---|
| `ArticleForm` | `content` | 300px |
| `ProductForm` | `description` | 150px |

**Rendu frontend** : `dangerouslySetInnerHTML` + classes `prose prose-sm prose-gray`

---

## 12. Articles / Services

- **URL publique** : `/services/[slug]`
- **Liste publique** : `/services` (articles racine uniquement)
- **Hiérarchie** : un article peut avoir un `parentId` → sous-section visible sur la page parent
- **Header** : les liens "Services" sont **dynamiques** (server component `Header.tsx` → NestJS `/api/articles/public`)
- **Section homepage** : 3 articles de services affichés après la section marques

---

## 13. Modèle de données (Prisma)

Schéma : `prisma/schema.prisma` (partagé frontend + backend)

| Modèle | Description |
|---|---|
| `User` | Compte utilisateur (CLIENT, PRO, ADMIN, WEBMASTER) |
| `Product` | Produit avec prix HT/TTC/PRO, stock, images, slug |
| `Category` | Catégories imbriquées (self-relation) |
| `Brand` | Marques de pièces |
| `Order` / `OrderItem` | Commandes guest ou inscrites |
| `VehicleMake/Model/Year` | Référentiel véhicules |
| `VehicleCompatibility` | Compatibilité produit ↔ véhicule |
| `SavedVehicle` | Véhicules sauvegardés par client |
| `Address` | Adresses de livraison |
| `Quote` / `QuoteItem` | Devis PRO |
| `Slide` | Slides du carousel homepage |
| `Article` | Articles/services (self-relation parent/enfant) |
| `PromoCode` | Codes promotionnels |
| `Cart` / `CartItem` | Panier persistant BDD (1 par user, `userId @unique`) |

---

## 14. Production (Amplify + serveur séparé)

### Frontend (Amplify)
- Fichier `amplify.yml` présent à la racine
- Build : `npx prisma generate && npx prisma migrate deploy && node prisma/seed.js && npm run build`
- Variables d'env à configurer dans la console Amplify

### Backend (serveur séparé)
Le backend NestJS doit tourner sur un serveur indépendant (EC2, Railway, Render, Docker…).

```env
# Dans Amplify — pointer vers le serveur NestJS
BACKEND_URL=https://api.ton-domaine.tn
INTERNAL_API_KEY=une-cle-secrete-forte
```

Le NestJS ne doit **pas** être exposé directement — reverse proxy Nginx devant, et `INTERNAL_API_KEY` changée.

---

## 15. Fonctionnalités récentes

### Panier BDD (persistance cross-device)
- Modèles `Cart` + `CartItem` ajoutés au schéma Prisma
- Route `GET/POST/DELETE /api/cart` (Next.js, Prisma direct)
- `CartProvider` mis à jour : charge le panier serveur à la connexion, fusionne avec localStorage, sync debounce 800ms
- `clearCart()` nettoie aussi la BDD

### Catalogue — Filtre fabricant
- Paramètre `?fabricant=` dans l'URL
- Brands chargées dynamiquement depuis la BDD (avec compteur de produits)
- Sidebar desktop : section "Fabricant" scrollable avec compteurs
- Mobile : 3e ligne de chips horizontaux scrollables
- Chips actifs dismissibles (badge jaune + ✕)

### TecDoc mock
- Couche `src/lib/tecdoc/` : interface `TecDocService`, `MockTecDocService`, factory
- 23 groupes d'articles (freinage, filtres, moteur, suspension, transmission, électricité)
- Marques : BREMBO, BOSCH, MANN-FILTER, SACHS, GATES, NGK, VALEO, SKF, VARTA…
- Références OEM pour Peugeot, Renault, VW, Toyota, Hyundai, Kia
- API `GET /api/tecdoc?action=groups|articles|article|crossref`
- Section TecDoc dans le catalogue (cross-ref OEM ↔ `product.refOem`) via `<Suspense>`
- Raccourcis TecDoc dans la page recherche (Freinage, Filtres, Suspension, Moteur)
- Page dédiée `/tecdoc` avec widget `TecDocLookup`
- **Bascule** : `USE_REAL_TECDOC=true` dans `.env.local` → créer `src/lib/tecdoc/real.ts`

### Logos marques véhicules
- 10 SVGs vectoriels dans `public/images/vehicles/` (Peugeot, Renault, VW, Toyota, Hyundai, Kia, Citroën, Ford, Dacia, Suzuki)
- Couleurs officielles, logo mark ou initiales selon complexité

### Slider fabricants (homepage)
- Section `BrandsSlider` en bas de la homepage (après "Espace Pro")
- Fond `bg-gray-100`, couleurs officielles par marque
- Scroll horizontal manuel avec boutons prev/next (3 cartes/clic)
- Chaque carte lien vers `/catalogue?fabricant=XXX`

### Responsive mobile
- Header : menu burger (correction texte invisible — `text-white` sur fond noir)
- PromoSlider : padding/icône/typo adaptés mobile
- Catégories homepage : images `w-36` → responsive (ne débordent plus sur 2 colonnes)
- Marques véhicules : 5 colonnes, `object-contain`, label ajouté
- Catalogue : barre de filtres mobile (tri + catégories + fabricants en chips scrollables)
- Pages recherche & home : boutons "Par immatriculation / Par Marque" en colonne sur mobile, row sur desktop

---

## 16. À faire / Prochaines étapes

- [x] Panier fonctionnel (ajout, persistance localStorage + BDD)
- [x] Tunnel de commande complet (adresse, livraison, paiement)
- [x] Intégration TecDoc (mock — bascule réel prête)
- [ ] Intégration Konnect (paiement en ligne, sandbox disponible)
- [ ] Intégration vehiculeapi.tn (lookup plaque réel, SOAP)
- [ ] Connecter vrai TecDoc TAPI (`USE_REAL_TECDOC=true` + `real.ts`)
- [ ] Intégration API stock externe (sync cron + webhook prêts)
- [x] Espace PRO complet (validation compte, tarifs, historique devis)
- [x] Notifications email (confirmation commande, devis reçu)
- [x] Dashboard admin enrichi (graphiques CA, top produits)
- [ ] Upload vers S3/CDN (remplacer stockage local)
- [ ] Tests automatisés (Jest backend, Playwright e2e)
