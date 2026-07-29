# Nova Immobilier

Site vitrine et Espace Propriétaire de **Nova Immobilier** — agence immobilière indépendante
à Kiffane, Tlemcen (Algérie).

Next.js 15 (App Router) + Supabase. Les maquettes issues de Claude Design sont reproduites
à l'identique ; elles sont archivées telles quelles dans `design-reference/`.

## Pages

| Route | Rôle |
| --- | --- |
| `/` | Accueil — hero cinématique, manifeste, services, biens, reels, chiffres, processus |
| `/a-propos` | Histoire de l'agence, chiffres, engagements |
| `/contact` | Coordonnées, horaires, réseaux, carte de Kiffane |
| `/biens/[slug]` | Fiche d'un bien publié — photos, caractéristiques, avis, questions, demande de visite |
| `/admin` | Espace Propriétaire (8 vues), protégé par Supabase Auth |
| `/admin/login` | Connexion propriétaire |

## Architecture

```
app/(site)/      pages publiques      lib/css.ts        parse les styles des maquettes
app/admin/       tableau de bord      lib/site.ts       helpers métier (prix, dates, médias)
app/api/track    ingestion analytics  lib/queries.ts    lectures serveur
components/site  chrome public        lib/supabase/     clients navigateur / serveur
components/admin vues du dashboard    middleware.ts     garde /admin
```

Les maquettes utilisent des styles en ligne. Plutôt que de les retranscrire à la main,
`css()` convertit la chaîne CSS d'origine en objet de style React : le balisage reste
littéralement celui du prototype, sans risque de dérive visuelle.

## Base de données

Le schéma fourni est appliqué tel quel (biens, bien_medias, reels, reservations, avis,
questions, page_views, events, audit_log, profiles + RLS), complété par :

- déclencheurs `updated_at`, `published_at`, journal d'audit, création de profil à l'inscription ;
- tables `settings` (coordonnées et chiffres publics) et `integrations` (état des jetons, 2FA) ;
- buckets Storage `biens` et `reels` — lecture publique, écriture réservée aux administrateurs ;
- RPC d'agrégation `admin_overview`, `admin_visiteurs`, `admin_bien_vues` ;
- RPC d'ingestion `track_view` / `track_event`, seul chemin d'écriture analytique.

### Garanties de sécurité vérifiées

- Un visiteur anonyme ne lit que les biens `publie`, les reels publiés et les avis/questions
  approuvés. `page_views`, `events`, `reservations`, `audit_log` et `profiles` renvoient 0 ligne.
- `avis.ip_hash` et `questions.email` sont refusés à `anon` au niveau colonne, pas seulement
  masqués par une vue.
- Les RPC d'administration sont refusées à `anon` et vérifient `is_admin()` en interne.
- La contrainte `no_double_booking` empêche deux séjours confirmés qui se chevauchent ;
  l'erreur est remontée dans l'interface.
- Aucun mot de passe n'est affiché ni stocké dans l'interface.

## Analytique sans cookies

`/api/track` calcule l'empreinte visiteur côté serveur : `sha256(sel_du_jour | IP | user-agent)`.
Le sel tourne chaque jour, donc une même personne n'est pas corrélable d'un jour à l'autre.
Aucun cookie, aucune donnée personnelle. Le client n'envoie jamais d'identifiant.

## Démarrage local

```bash
npm install
cp .env.example .env.local   # renseigner les clés Supabase
npm run dev
```

## Déploiement Vercel

1. Importer le dépôt sur [vercel.com/new](https://vercel.com/new) (framework détecté : Next.js).
2. Ajouter les variables d'environnement de `.env.example`.
3. Déployer, puis reporter l'URL finale dans `NEXT_PUBLIC_SITE_URL`.
4. Dans Supabase → Authentication → URL Configuration, ajouter l'URL de production
   en *Site URL* et en *Redirect URL*.

## Contenu de démonstration

Six biens et cinq reels reprennent les cartes des maquettes pour que le site soit
présentable dès le premier déploiement. Les visuels sont des photos d'illustration :
remplacez-les par les vraies photos de l'agence depuis l'Espace Propriétaire — chaque
image envoyée est convertie en WebP automatiquement.

Le repère de la carte est positionné approximativement sur Kiffane. Les coordonnées GPS
exactes se règlent dans `app/(site)/contact/page.tsx`.
