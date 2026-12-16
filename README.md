# Nzila

Nzila est une Progressive Web App mobile-first de mise en relation entre passagers et chauffeurs de taxi à Matadi et Boma, République démocratique du Congo.

## Fonctionnalités incluses

- Interface passager avec sélection de ville, départ, destination, estimation et recherche
- Écran chauffeur avec forfait, statut en ligne/hors ligne et demande de course
- Espace ambassadeur avec chauffeurs, forfaits et commissions
- Dashboard super administrateur avec statistiques, courses et filtres
- Authentification par téléphone prête pour Supabase Auth
- Configuration centralisée de l’application
- Moteur de tarification configurable
- Machines d’état pour les transitions de courses
- Manifest PWA et service worker
- Gestion de connexion interrompue
- Schéma PostgreSQL versionné avec RLS
- Attribution atomique d’une course
- Validation centralisée des forfaits
- Commissions idempotentes liées aux paiements

## Stack

- Next.js App Router
- React
- TypeScript strict
- CSS mobile-first
- Supabase Auth, PostgreSQL, Realtime et Storage
- Lucide React
- Zod

## Démarrage

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

L’application est disponible sur `http://localhost:3000`.

## Routes principales

| Route | Usage |
|---|---|
| `/` | Application passager |
| `/login` | Connexion par téléphone ou email |
| `/courses` | Historique des courses du passager |
| `/account` | Compte, informations et déconnexion |
| `/driver` | Tableau de bord chauffeur |
| `/ambassador` | Tableau de bord ambassadeur |
| `/admin` | Tableau de bord super administrateur |

Ces écrans sont des vues MVP reliables à démontrer avant configuration complète de Supabase.

### Choix du rôle à la connexion

Avant de se connecter ou de créer un compte, l’utilisateur choisit une interface :

- **Passager** — rôle appliqué par défaut
- **Chauffeur** — crée une demande `PENDING`
- **Ambassadeur** — crée une demande `PENDING`

Chaque inscription déclenche `handle_new_user()`, qui conserve par défaut le rôle `PASSENGER`. Une demande chauffeur ou ambassadeur est créée uniquement si l’inscription contient `desired_role=DRIVER` ou `desired_role=AMBASSADOR`, ou lorsqu’elle est soumise depuis le compte.

### Adaptation des interfaces

- **Passager** : interface mobile-first
- **Chauffeur** : interface mobile-first
- **Ambassadeur** : interface mobile-first
- **Administrateur / Super administrateur** : interface web avec barre latérale permanente

## Configuration Supabase

1. Créez un projet Supabase.
2. Renseignez les variables publiques dans `.env.local`.
3. Appliquez la migration :

```powershell
npx supabase login
npx supabase init
npx supabase db push
```

La migration principale se trouve dans :

- `supabase/migrations/001_initial_schema.sql`

## Attribution des rôles

L’attribution des rôles doit être effectuée depuis le **SQL Editor Supabase** avec les droits administrateur. Ne fournissez jamais au frontend une fonction permettant à un utilisateur de modifier son propre rôle.

Les exemples ci-dessous peuvent cibler un utilisateur par email ou par UUID.

## Création automatique des passagers

Chaque création réussie via Supabase Auth déclenche `handle_new_user()`. Cette fonction doit attribuer automatiquement :

- le rôle `PASSENGER`
- une ligne dans `public.passengers`

Le déclencheur est inclus dans `001_initial_schema.sql`. Une inscription par téléphone ou email crée donc directement un compte passager.

### Demande pour devenir chauffeur ou ambassadeur

Depuis l’écran Compte, un passager peut appeler la fonction SQL suivante :

```sql
SELECT public.submit_role_change_request('DRIVER');
-- ou
SELECT public.submit_role_change_request('AMBASSADOR');
```

Cette fonction crée une ligne `PENDING` dans `public.role_change_requests` et refuse les demandes si l’utilisateur n’est pas passager.

Un administrateur consulte les demandes :

```sql
SELECT *
FROM public.role_change_requests
WHERE status = 'PENDING'
ORDER BY created_at DESC;
```

Puis approuve ou refuse une demande :

```sql
SELECT public.review_role_change_request(
  'UUID_DE_LA_DEMANDE',
  true,
  'Profil vérifié'
);

-- Refus
SELECT public.review_role_change_request(
  'UUID_DE_LA_DEMANDE',
  false,
  'Informations complémentaires nécessaires'
);
```

### Passager

```sql
WITH target_user AS (
  SELECT id
  FROM auth.users
  WHERE email = 'passager@example.com'
)
UPDATE public.profiles p
SET role = 'PASSENGER', status = 'APPROVED', updated_at = now()
FROM target_user u
WHERE p.id = u.id;

INSERT INTO public.passengers(profile_id)
SELECT id
FROM public.profiles
WHERE role = 'PASSENGER'
  AND id = (
    SELECT id
    FROM auth.users
    WHERE email = 'passager@example.com'
  )
ON CONFLICT (profile_id) DO NOTHING;
```

### Chauffeur

```sql
WITH target_user AS (
  SELECT id
  FROM auth.users
  WHERE email = 'chauffeur@example.com'
)
UPDATE public.profiles p
SET role = 'DRIVER', status = 'APPROVED', updated_at = now()
FROM target_user u
WHERE p.id = u.id;

INSERT INTO public.drivers(profile_id, status)
SELECT id, 'PENDING'
FROM public.profiles
WHERE role = 'DRIVER'
  AND id = (
    SELECT id
    FROM auth.users
    WHERE email = 'chauffeur@example.com'
  )
ON CONFLICT (profile_id) DO NOTHING;
```

Une fois le véhicule et les informations du chauffeur contrôlés, approuvez-le :

```sql
UPDATE public.drivers
SET status = 'APPROVED'
WHERE profile_id = (
  SELECT id
  FROM auth.users
  WHERE email = 'chauffeur@example.com'
);
```

### Ambassadeur

```sql
WITH target_user AS (
  SELECT id
  FROM auth.users
  WHERE email = 'ambassadeur@example.com'
)
UPDATE public.profiles p
SET role = 'AMBASSADOR', status = 'APPROVED', updated_at = now()
FROM target_user u
WHERE p.id = u.id;

INSERT INTO public.ambassadors(profile_id, status)
SELECT id, 'APPROVED'
FROM public.profiles
WHERE role = 'AMBASSADOR'
  AND id = (
    SELECT id
    FROM auth.users
    WHERE email = 'ambassadeur@example.com'
  )
ON CONFLICT (profile_id) DO NOTHING;
```

### Administrateur

```sql
WITH target_user AS (
  SELECT id
  FROM auth.users
  WHERE email = 'admin@example.com'
)
UPDATE public.profiles p
SET role = 'ADMIN', status = 'APPROVED', updated_at = now()
FROM target_user u
WHERE p.id = u.id;
```

### Super administrateur

```sql
WITH target_user AS (
  SELECT id
  FROM auth.users
  WHERE email = 'superadmin@example.com'
)
UPDATE public.profiles p
SET role = 'SUPER_ADMIN', status = 'APPROVED', updated_at = now()
FROM target_user u
WHERE p.id = u.id;
```

### Attribution par UUID

```sql
UPDATE public.profiles
SET role = 'DRIVER',
    status = 'APPROVED',
    updated_at = now()
WHERE id = '00000000-0000-0000-0000-000000000000';
```

Remplacez l’UUID et `DRIVER` selon le rôle souhaité :
`PASSENGER`, `DRIVER`, `AMBASSADOR`, `ADMIN` ou `SUPER_ADMIN`.

### Attribution par numéro de téléphone

```sql
UPDATE public.profiles
SET role = 'DRIVER',
    status = 'APPROVED',
    updated_at = now()
WHERE id = (
  SELECT id
  FROM auth.users
  WHERE phone = '+243810000000'
);
```

Après tout changement de rôle, vérifiez le résultat :

```sql
SELECT p.id, p.full_name, p.phone, p.role, p.status, u.email
FROM public.profiles p
LEFT JOIN auth.users u ON u.id = p.id
WHERE u.email = 'utilisateur@example.com'
   OR u.phone = '+243810000000';
```

## Sécurité

- Les rôles ne sont jamais modifiés depuis le frontend.
- Toutes les tables sensibles utilisent Row Level Security.
- La disponibilité exige :
  - compte approuvé
  - véhicule approuvé
  - forfait actif
  - chauffeur en ligne
  - position récente
  - aucune course active
- Les acceptations de courses passent par `public.accept_ride(...)` avec verrouillage transactionnel.
- Les paiements validés par `public.validate_driver_payment(...)` activent le forfait et génèrent au plus une commission grâce à la contrainte unique sur `payment_id`.
- La clé `SUPABASE_SERVICE_ROLE_KEY` ne doit jamais être exposée au navigateur.

## Architecture

```text
src/
  app/             Pages App Router
  components/      Composants réutilisables
  config/          Configuration centrale
  lib/
    pricing/       Tarification
    rides/         États des courses
    supabase/      Client Supabase
    validation/    Schémas Zod
  types/           Types TypeScript
supabase/
  migrations/      Migrations PostgreSQL
public/
  sw.js            Service worker
  logoNzilApp.webp Logo
```

## PWA

La PWA contient un manifest, un thème, une icône, un service worker et une gestion de perte de connexion.
Les fonctions nécessitant Supabase ne sont pas disponibles hors ligne. Le service worker met en cache l’application, mais ne doit pas afficher les données serveur comme valides hors réseau.

## Tarification

La tarification initiale est centralisée dans `src/lib/pricing/pricing.ts` :

- Tarif de base
- Prix par kilomètre
- Prix minimum
- Majoration nocturne

Les règles finales doivent être chargées depuis Supabase avant une mise en production.

## Scripts

```powershell
npm run dev
npm run build
npm run lint
npm run start
```

## Avant le pilote terrain

- Ajouter les clés Supabase réelles
- Valider les véhicules et chauffeurs
- Configurer les prix Matadi/Boma
- Configurer les plans d’abonnement
- Intégrer le fournisseur de paiement local
- Configurer les clés VAPID pour les notifications push
- Activer Supabase Realtime sur les courses et demandes
- Faire les tests de paiement et d’acceptation concurrente

## Licence

Projet privé Nzila.
# nzilapp
