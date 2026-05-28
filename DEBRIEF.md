# DEBRIEF — TAXI 86 Pièces Auto

## Stack technique
- **Framework** : Next.js 14 (App Router, TypeScript)
- **Base de données** : PostgreSQL + Prisma ORM
- **Auth** : NextAuth v4 (credentials, JWT)
- **Style** : Tailwind CSS + `@tailwindcss/typography` (classes `prose` pour le rendu HTML)
- **Upload** : API interne `/api/admin/upload` (stockage local `/public/images/`)
- **Éditeur riche** : TipTap v3 (`@tiptap/react`, `starter-kit`, `underline`, `link`, `text-align`, `placeholder`)

---

## Identifiants admin
| Champ | Valeur |
|---|---|
| Email | `admin@autopiecestn.com` |
| Mot de passe | `admin123` |

> Pour créer le compte si absent : `npm run db:seed`

---

## Architecture

```
src/
├── app/
│   ├── layout.tsx                  ← Layout racine (utilise MainLayout pour masquer Header/Footer sur /admin)
│   ├── admin/
│   │   ├── layout.tsx              ← Auth check ADMIN + sidebar
│   │   ├── page.tsx                ← Dashboard (stats, commandes récentes, stock critique)
│   │   ├── produits/               ← CRUD produits
│   │   ├── commandes/              ← Gestion commandes
│   │   ├── articles/               ← CRUD articles/blog
│   │   ├── categories/             ← CRUD catégories
│   │   ├── marques/                ← CRUD marques
│   │   ├── clients/                ← Liste clients
│   │   └── slides/                 ← Gestion slider homepage
│   ├── compte/
│   │   ├── page.tsx                ← Dashboard client
│   │   ├── connexion/              ← Login (credentials)
│   │   ├── commandes/              ← Historique commandes client
│   │   ├── adresses/               ← Adresses de livraison
│   │   └── vehicules/              ← Véhicules sauvegardés
│   ├── catalogue/                  ← Listing produits + fiche produit
│   ├── recherche/                  ← Recherche par plaque / marque/modèle
│   ├── panier/                     ← Panier (placeholder)
│   ├── pro/                        ← Espace professionnel
│   ├── contact/                    ← Formulaire contact
│   └── api/
│       ├── auth/[...nextauth]/     ← NextAuth handler
│       ├── products/               ← GET public produits
│       ├── orders/                 ← POST créer commande
│       ├── slides/                 ← GET slides actifs
│       ├── vehicle-lookup/         ← Lookup plaque (mode démo)
│       ├── vehicle-makes/          ← Marques / modèles / années
│       ├── compte/vehicules/       ← DELETE véhicule client
│       └── admin/
│           ├── products/           ← CRUD complet produits
│           ├── orders/             ← GET liste + PUT statut commandes
│           ├── articles/           ← CRUD articles
│           ├── categories/         ← CRUD catégories
│           ├── brands/             ← CRUD marques
│           ├── customers/          ← GET liste clients
│           ├── slides/             ← CRUD slides
│           └── upload/             ← POST upload image
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   └── MainLayout.tsx          ← Client component : cache Header/Footer sur /admin/*
│   ├── admin/
│   │   ├── AdminSidebar.tsx        ← Sidebar navigation admin (dark)
│   │   └── RichTextEditor.tsx      ← Éditeur TipTap réutilisable (props: value, onChange, placeholder, minHeight)
│   └── home/
│       ├── PromoSlider.tsx
│       └── PopularProductsSlider.tsx
└── lib/
    ├── auth.ts                     ← NextAuth config (credentials, JWT callbacks)
    ├── prisma.ts                   ← Singleton Prisma client
    └── utils.ts                    ← cn, formatPrice, slugify, getOrderStatus*
```

---

## Base de données (Prisma)

### Modèles
| Modèle | Description |
|---|---|
| `User` | Clients + admins (roles: CUSTOMER, PRO, ADMIN) |
| `Product` | Produits avec prix HT/TTC/PRO, stock, images |
| `Category` | Catégories imbriquées (parent/enfant) |
| `Brand` | Marques de pièces |
| `Order` / `OrderItem` | Commandes (guest ou inscrit) |
| `VehicleMake/Model/Year` | Données véhicules Tunisie |
| `VehicleCompatibility` | Compatibilité produit ↔ véhicule |
| `SavedVehicle` | Véhicules sauvegardés par client |
| `Address` | Adresses de livraison client |
| `Quote` / `QuoteItem` | Devis PRO |
| `Slide` | Slides homepage |
| `Article` | Articles/blog |
| `PromoCode` | Codes promo |

### Commandes utiles
```bash
npm run db:seed       # Créer admin + données de base
npm run db:studio     # Interface visuelle Prisma Studio
npm run db:push       # Synchroniser schema → DB
npm run db:migrate    # Créer une migration
```

---

## Fonctionnalités admin (`/admin`)

| Page | URL | Ce qu'on peut faire |
|---|---|---|
| Dashboard | `/admin` | Stats globales, commandes récentes, alertes stock |
| Produits | `/admin/produits` | Lister, créer, modifier, supprimer. Upload images. Filtre par catégorie/marque. Éditeur riche TipTap pour la description |
| Commandes | `/admin/commandes` | Lister avec filtre statut, voir détail, changer statut/paiement |
| Articles | `/admin/articles` | Créer/modifier articles avec image, publier/brouillon. Éditeur riche TipTap. Slug URL éditable avec auto-génération depuis le titre |
| Catégories | `/admin/categories` | CRUD avec hiérarchie parent/enfant |
| Marques | `/admin/marques` | CRUD avec upload logo |
| Clients | `/admin/clients` | Lister avec rôles (CUSTOMER, PRO, ADMIN) |
| Slides | `/admin/slides` | Gérer le slider de la homepage |

---

## Fonctionnalités client (`/compte`)

| Page | URL | Description |
|---|---|---|
| Dashboard | `/compte` | Résumé commandes + liens rapides |
| Connexion | `/compte/connexion` | Login email/mot de passe |
| Commandes | `/compte/commandes` | Historique des commandes |
| Adresses | `/compte/adresses` | Adresses de livraison sauvegardées |
| Véhicules | `/compte/vehicules` | Véhicules sauvegardés, lien vers pièces compatibles |

---

## Variables d'environnement (`.env.local`)

```env
DATABASE_URL="postgresql://postgres:****@localhost:5432/pieces_auto_db"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."
```

---

## Commandes de développement

```bash
npm run dev           # Démarrer le serveur (http://localhost:3000)
npm run build         # Build production
npm run lint          # Vérifier le code
```

---

## Éditeur riche (TipTap)

Le composant `RichTextEditor` est utilisé partout où il faut de la mise en page dans le back office.

**Zones équipées :**
| Formulaire | Champ | Min-height |
|---|---|---|
| `ArticleForm` | `content` | 300px |
| `ProductForm` | `description` | 150px |

**Zones intentionnellement exclues (texte court) :**
- `excerpt` des articles (affiché en `<p>` simple dans les listings)
- Tous les champs du formulaire Slides (badge, titre, sous-titre, description)

**Rendu frontend :**
Les champs équipés stockent du HTML — les pages publiques les affichent via `dangerouslySetInnerHTML` avec les classes `prose prose-sm prose-gray` (plugin `@tailwindcss/typography`).

---

## Slugs articles

Le slug est auto-généré à la création depuis le titre via `slugify()`, et modifiable manuellement en édition.

- **Formulaire** : champ slug avec prévisualisation `/services/{slug}` et bouton "Regénérer depuis le titre"
- **API PUT** `/api/admin/articles/[id]` : accepte et persiste le slug, retourne `409` si conflit

---

## À faire / Prochaines étapes

- [ ] Panier fonctionnel (ajout au panier, persistance)
- [ ] Tunnel de commande complet (choix livraison, paiement)
- [ ] Intégration Konnect (paiement en ligne)
- [ ] Intégration vehiculeapi.tn (lookup plaque réel)
- [ ] Espace PRO (validation, devis)
- [ ] Notifications email (confirmation commande)
- [ ] Page d'inscription client
