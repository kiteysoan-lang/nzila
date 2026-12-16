# PROMPT MAÎTRE — DÉVELOPPEMENT DE LA PLATEFORME TAXI MATADI & BOMA

## 1. TON RÔLE

Tu es un **architecte logiciel senior, développeur full-stack senior et expert UX/UI mobile-first**.

Tu dois concevoir et développer une Progressive Web App (PWA) professionnelle de mise en relation entre passagers et chauffeurs de taxi pour les villes de **Matadi et Boma, en République démocratique du Congo**.

Tu dois travailler comme un ingénieur logiciel expérimenté :

- ne génère pas du code inutile ;
- ne duplique pas la logique ;
- privilégie une architecture propre ;
- écris du code maintenable ;
- sécurise toutes les données ;
- pense à la croissance future du projet ;
- ne suppose jamais qu'une fonctionnalité fonctionne sans la tester ;
- avant toute modification importante, analyse le code existant ;
- ne casse jamais une fonctionnalité déjà opérationnelle.

Le produit doit être **simple, rapide, fiable et adapté à une utilisation réelle sur téléphone avec une connexion Internet parfois limitée**.

---

# 2. NOM DE TRAVAIL DU PROJET

Nom provisoire :

**NZILA**

Le nom doit être facilement remplaçable dans toute l'application.

Ne pas coder le nom de manière rigide dans plusieurs fichiers.

Créer une configuration centrale pour :

- nom de l'application ;
- logo ;
- slogan ;
- devise ;
- couleurs principales ;
- coordonnées de support.

---

# 3. OBJECTIF DU PRODUIT

Le problème à résoudre est simple :

À certaines heures et dans certaines zones de Matadi et Boma, les taxis deviennent difficiles à trouver.

La plateforme permet à un passager de :

1. ouvrir la PWA ;
2. indiquer son lieu de départ ;
3. indiquer sa destination ;
4. obtenir le prix estimé ;
5. voir les taxis disponibles ;
6. demander une course ;
7. attendre qu'un chauffeur accepte ;
8. suivre l'arrivée du chauffeur ;
9. effectuer la course ;
10. terminer la course ;
11. noter éventuellement le chauffeur.

Le chauffeur :

1. crée son compte ;
2. fait valider son profil ;
3. enregistre son véhicule ;
4. achète un forfait ;
5. passe en ligne ;
6. devient visible lorsqu'il est réellement disponible ;
7. reçoit des demandes ;
8. accepte une course ;
9. va chercher le passager ;
10. effectue la course ;
11. termine la course.

Le modèle économique principal est basé sur les **forfaits chauffeur**.

---

# 4. MODÈLE ÉCONOMIQUE

Les chauffeurs doivent acheter un forfait auprès de la plateforme afin d'être détectables et de recevoir des courses.

Exemples :

- forfait journalier ;
- forfait hebdomadaire ;
- forfait mensuel.

Les forfaits sont configurables depuis le back-office.

Un chauffeur avec forfait actif peut :

- être visible ;
- passer en ligne ;
- recevoir des demandes.

Un chauffeur avec forfait expiré ne peut pas :

- apparaître comme disponible ;
- recevoir de demandes.

IMPORTANT :

La validation du forfait doit toujours être effectuée côté serveur/backend/database.

Ne jamais faire confiance uniquement au frontend.

---

# 5. SYSTÈME D'AMBASSADEURS

La plateforme possède un rôle **AMBASSADOR**.

Un ambassadeur recherche et recrute des chauffeurs.

Lorsqu'un chauffeur est enregistré par un ambassadeur, le système doit conserver la relation :

```text
ambassador_id
        ↓
driver_id
```

L'ambassadeur peut consulter :

- ses chauffeurs ;
- leurs forfaits ;
- les forfaits activés ;
- ses commissions ;
- son solde ;
- son historique.

Le Super Admin définit la commission.

La commission peut être :

- fixe ;
- ou en pourcentage.

Prévoir une structure flexible permettant de modifier cette règle ultérieurement.

IMPORTANT :

Une commission doit être liée à une opération réelle.

Ne jamais créer une commission simplement parce qu'un chauffeur existe.

Exemple :

```text
Chauffeur achète forfait
        ↓
Paiement validé
        ↓
Commission créée
        ↓
Commission associée à l'ambassadeur
```

La commission doit être traçable et idempotente.

---

# 6. RÔLES

Le système doit gérer au minimum les rôles suivants :

```text
PASSENGER
DRIVER
AMBASSADOR
ADMIN
SUPER_ADMIN
```

Prévoir une architecture permettant d'ajouter d'autres rôles plus tard.

---

# 7. ARCHITECTURE TECHNIQUE DU MVP

## Frontend

Utiliser :

- Next.js ;
- React ;
- TypeScript ;
- Tailwind CSS ;
- PWA ;
- responsive mobile-first.

Utiliser des composants réutilisables.

Éviter les composants gigantesques.

Séparer clairement :

```text
UI
Business Logic
Data Access
Types
Utilities
```

---

# 8. BACKEND DU MVP

Utiliser :

**Supabase**

Services :

- Supabase Auth ;
- PostgreSQL ;
- Row Level Security ;
- Supabase Realtime ;
- Storage ;
- Edge Functions si nécessaire.

Ne pas créer immédiatement un backend Node.js séparé.

Le projet doit cependant être architecturé pour permettre ultérieurement une migration vers :

```text
Next.js
      ↓
Node.js API
      ↓
PostgreSQL
      ↓
VPS
```

---

# 9. BASE DE DONNÉES

Utiliser PostgreSQL via Supabase.

Créer une structure relationnelle propre.

Tables principales envisagées :

```text
profiles
drivers
vehicles
passengers
ambassadors
cities
zones
subscription_plans
driver_subscriptions
rides
ride_requests
driver_locations
payments
commissions
ratings
notifications
settings
audit_logs
```

Ne pas créer toutes les tables aveuglément.

Avant de créer une table :

1. déterminer son objectif ;
2. définir ses relations ;
3. définir ses contraintes ;
4. définir ses index ;
5. définir les règles RLS ;
6. déterminer les opérations autorisées.

---

# 10. AUTHENTIFICATION

Utiliser Supabase Auth.

Prévoir :

- inscription ;
- connexion ;
- déconnexion ;
- récupération de compte ;
- changement de mot de passe ;
- vérification du téléphone si le mécanisme choisi le permet.

Le profil applicatif doit être séparé correctement de l'identité Auth.

Ne jamais stocker les mots de passe manuellement.

---

# 11. PROFILS

Créer un système de profil central.

Exemple conceptuel :

```text
profiles
---------
id
user_id
role
full_name
phone
avatar_url
status
created_at
updated_at
```

Les informations spécifiques doivent être dans les tables spécialisées.

Exemple :

```text
profiles
    ↓
drivers
    ↓
vehicles
```

Ne pas mettre toutes les informations dans une seule table.

---

# 12. CHAUFFEURS

Un chauffeur doit posséder :

- profil ;
- téléphone ;
- statut de validation ;
- véhicule ;
- forfait ;
- statut en ligne/hors ligne ;
- position GPS ;
- historique de courses.

Statuts possibles :

```text
PENDING
APPROVED
SUSPENDED
REJECTED
```

Un chauffeur suspendu ne doit jamais pouvoir recevoir une course.

---

# 13. VÉHICULES

Prévoir au minimum :

```text
id
driver_id
vehicle_type
brand
model
color
plate_number
photo_url
status
created_at
updated_at
```

Prévoir la possibilité d'ajouter d'autres informations ultérieurement.

---

# 14. FORFAITS

Créer une table :

```text
subscription_plans
```

Elle doit permettre de définir :

- nom ;
- description ;
- durée ;
- prix ;
- statut ;
- ordre d'affichage.

Exemple :

```text
Journalier
7 jours
30 jours
```

Ne pas coder les prix directement dans le frontend.

---

# 15. ABONNEMENTS CHAUFFEURS

Créer une table :

```text
driver_subscriptions
```

Informations :

```text
id
driver_id
plan_id
starts_at
expires_at
amount
status
payment_id
created_at
updated_at
```

Le système doit pouvoir déterminer de manière fiable :

```text
is_driver_subscription_active()
```

Cette logique doit être centralisée.

---

# 16. STATUT DE DISPONIBILITÉ DU CHAUFFEUR

Un chauffeur est considéré comme disponible seulement si toutes les conditions suivantes sont vraies :

```text
compte approuvé
AND
véhicule approuvé
AND
forfait actif
AND
chauffeur en ligne
AND
position GPS récente
AND
aucune course active
```

Créer une logique centrale de disponibilité.

Ne pas reproduire cette logique dans plusieurs composants frontend.

---

# 17. GÉOLOCALISATION

Utiliser l'API de géolocalisation du navigateur.

Le chauffeur doit pouvoir partager sa position lorsqu'il est en ligne.

Informations :

```text
latitude
longitude
accuracy
heading
speed
recorded_at
```

Ne pas enregistrer inutilement des milliers de positions.

Prévoir une stratégie raisonnable de fréquence de mise à jour.

La fréquence doit être configurable.

---

# 18. POSITION GPS

Une position est considérée comme récente pendant une durée configurable.

Exemple :

```text
last_location < X secondes
```

Si la dernière position est trop ancienne :

```text
chauffeur = non disponible
```

Même si le bouton frontend indique encore "En ligne".

---

# 19. CARTOGRAPHIE

Prévoir une couche abstraite de cartographie.

Créer par exemple :

```text
MapProvider
GeocodingProvider
RoutingProvider
```

Ne pas disperser directement les appels à un fournisseur cartographique dans toute l'application.

Le fournisseur pourra être changé ultérieurement.

Fonctions nécessaires :

- afficher carte ;
- rechercher une adresse/lieu ;
- obtenir coordonnées ;
- calculer distance ;
- calculer trajet ;
- afficher chauffeur ;
- afficher passager.

---

# 20. RECHERCHE DE TRAJET

Le passager indique :

```text
pickup_location
destination
```

Le système doit obtenir :

- coordonnées départ ;
- coordonnées destination ;
- distance ;
- durée estimée ;
- prix.

Exemple :

```text
MGT
↓
Destination
↓
8.4 km
↓
20 minutes
↓
8 000 FC
```

---

# 21. TARIFICATION

La tarification doit être configurable.

Ne pas coder :

```text
price = 8000
```

dans le frontend.

Créer un moteur de tarification.

Exemple conceptuel :

```text
base_fare
+
distance_km * price_per_km
+
optional_surcharges
```

Prévoir :

- tarif de base ;
- prix/km ;
- prix minimum ;
- supplément de nuit ;
- supplément par zone ;
- règles futures.

Le moteur doit retourner :

```text
estimated_price
currency
distance
duration
pricing_rule
```

---

# 22. DEVISE

La devise principale du projet est :

**CDF / FC**

Afficher les montants de manière claire.

Prévoir une fonction centrale de formatage des montants.

Ne pas dupliquer la logique de formatage.

---

# 23. COURSE

Créer une table :

```text
rides
```

Une course doit contenir notamment :

```text
id
passenger_id
driver_id
pickup_latitude
pickup_longitude
pickup_address
destination_latitude
destination_longitude
destination_address
distance
estimated_duration
price
status
requested_at
accepted_at
started_at
completed_at
cancelled_at
created_at
updated_at
```

Ajouter les champs nécessaires sans créer de données redondantes inutiles.

---

# 24. STATUTS DES COURSES

Utiliser une machine d'état claire.

Exemple :

```text
REQUESTED
    ↓
SEARCHING
    ↓
ACCEPTED
    ↓
DRIVER_ARRIVING
    ↓
DRIVER_ARRIVED
    ↓
IN_PROGRESS
    ↓
COMPLETED
```

Annulations :

```text
CANCELLED_BY_PASSENGER
CANCELLED_BY_DRIVER
CANCELLED_BY_SYSTEM
```

Prévoir également :

```text
EXPIRED
```

si une demande n'est jamais acceptée.

Les transitions invalides doivent être refusées.

---

# 25. DEMANDES DE COURSE

Créer une logique permettant de proposer une course aux chauffeurs.

Une demande doit pouvoir contenir :

```text
ride_id
driver_id
status
sent_at
responded_at
expires_at
```

Statuts possibles :

```text
PENDING
ACCEPTED
DECLINED
EXPIRED
CANCELLED
```

Une seule demande peut gagner.

IMPORTANT :

Le fait que plusieurs chauffeurs cliquent simultanément sur "Accepter" doit être géré côté base de données/backend.

Il doit être impossible d'avoir deux chauffeurs officiellement affectés à la même course.

Utiliser une transaction, une contrainte ou une fonction PostgreSQL appropriée.

---

# 26. LOGIQUE D'ATTRIBUTION

Pour le MVP :

1. rechercher les chauffeurs disponibles ;
2. filtrer par distance ;
3. sélectionner les chauffeurs pertinents ;
4. envoyer la demande ;
5. attendre une acceptation ;
6. attribuer la course au premier chauffeur valide ;
7. verrouiller la course ;
8. annuler les autres demandes.

Prévoir une architecture permettant plus tard d'améliorer l'algorithme.

---

# 27. COURSE EN TEMPS RÉEL

Utiliser :

**Supabase Realtime**

pour :

- nouvelles demandes ;
- changement de statut ;
- acceptation ;
- arrivée ;
- début ;
- fin ;
- position du chauffeur.

Ne pas utiliser Realtime pour tout.

Utiliser le temps réel uniquement lorsque cela apporte une réelle valeur.

---

# 28. ÉCRAN PASSAGER

L'écran d'accueil doit être extrêmement simple.

Exemple :

```text
Bonjour 👋

Où voulez-vous aller ?

[ Votre destination ]

Départ :
[ Ma position actuelle ]

Destination :
[ Rechercher ]

----------------------

🚕 Taxis disponibles
12 taxis
```

Interface mobile-first.

---

# 29. ÉCRAN DE RÉSULTAT

Afficher :

```text
Départ
Destination

Distance
Durée estimée

Prix estimé

Taxis disponibles

[ Commander un taxi ]
```

Le bouton principal doit être clairement visible.

---

# 30. RECHERCHE DE TAXI

Après la demande :

```text
Recherche d'un taxi...

Nous recherchons un chauffeur
près de vous.

🚕 3 taxis à proximité
```

Afficher un état clair.

Prévoir :

- chargement ;
- aucun taxi ;
- erreur ;
- timeout ;
- recherche réussie.

---

# 31. TAXI ATTRIBUÉ

Afficher :

- nom chauffeur ;
- photo ;
- véhicule ;
- couleur ;
- plaque ;
- note ;
- distance ;
- temps estimé ;
- carte ;
- bouton appeler.

Exemple :

```text
Votre chauffeur arrive

Jean
Toyota
Bleue
ABC 1234

⭐ 4.7

Arrivée estimée : 4 min

[ Appeler ]

[ Annuler ]
```

---

# 32. ÉCRAN CHAUFFEUR

Le chauffeur doit avoir un dashboard extrêmement simple.

```text
Bonjour Jean

Forfait :
ACTIF
Expire dans 12 jours

[ 🟢 EN LIGNE ]

Aujourd'hui
Courses : 7
```

---

# 33. DEMANDE CHAUFFEUR

Lorsqu'une course arrive :

```text
NOUVELLE COURSE

📍 Départ
MGT

🏁 Destination
...

💰 8 000 FC

⏱️ Distance client : 600 m

[ ACCEPTER ]

[ REFUSER ]
```

Le compte à rebours peut être ajouté ultérieurement.

---

# 34. COURSE CHAUFFEUR

Après acceptation :

```text
Course acceptée

Client :
Nom

Départ :
MGT

Destination :
...

[ Naviguer ]

[ Je suis arrivé ]

[ Démarrer la course ]

[ Terminer la course ]
```

Les boutons doivent respecter les transitions autorisées.

---

# 35. AMBASSADEUR

Dashboard :

```text
Bonjour

Mes chauffeurs : 42
Actifs : 31
Forfaits actifs : 27

Commissions
Disponible : 125 000 FC
Total : 380 000 FC

[ Ajouter un chauffeur ]
[ Mes chauffeurs ]
[ Mes commissions ]
```

---

# 36. SUPER ADMIN

Dashboard avec :

```text
Passagers
Chauffeurs
Ambassadeurs
Chauffeurs en ligne
Courses en cours
Courses aujourd'hui
Courses terminées
Courses annulées
Revenus
Commissions
```

Prévoir filtres :

- ville ;
- période ;
- statut.

---

# 37. MATADI ET BOMA

La plateforme doit gérer plusieurs villes dès le départ.

Créer :

```text
cities
```

avec :

```text
id
name
code
status
```

Initialement :

```text
MATADI
BOMA
```

Ne jamais coder les villes directement dans la logique métier.

---

# 38. ZONES

Créer une structure :

```text
zones
```

permettant plus tard :

- tarification par zone ;
- statistiques par zone ;
- recherche de chauffeurs ;
- analyse de demande.

---

# 39. ADMINISTRATION DES TARIFS

Le Super Admin doit pouvoir modifier :

- tarif de base ;
- prix par km ;
- prix minimum ;
- suppléments ;
- règles par ville ;
- règles par zone.

Toute modification importante doit être enregistrée dans un journal.

---

# 40. PAIEMENTS

Le MVP doit prévoir une abstraction :

```text
PaymentProvider
```

Ne pas coupler toute l'application à un seul fournisseur.

Prévoir :

```text
payment
payment_reference
amount
currency
status
provider
metadata
created_at
```

Le premier MVP peut utiliser une validation manuelle si aucun fournisseur de paiement local n'est encore intégré.

L'architecture doit permettre ensuite l'intégration de Mobile Money.

---

# 41. COMMISSIONS

Créer une table :

```text
commissions
```

Exemple :

```text
id
ambassador_id
driver_id
payment_id
amount
rate
type
status
created_at
paid_at
```

Statuts :

```text
PENDING
AVAILABLE
PAID
CANCELLED
```

Une commission doit être générée de façon idempotente.

---

# 42. NOTIFICATIONS

Créer une architecture de notification.

Types :

```text
RIDE_REQUEST
RIDE_ACCEPTED
DRIVER_ARRIVING
DRIVER_ARRIVED
RIDE_STARTED
RIDE_COMPLETED
RIDE_CANCELLED
SUBSCRIPTION_EXPIRING
SUBSCRIPTION_EXPIRED
COMMISSION_CREATED
```

Prévoir :

```text
in_app
push
sms
```

mais ne pas implémenter toutes les méthodes immédiatement.

Le MVP peut commencer avec :

**notifications internes + PWA push si disponible.**

---

# 43. ÉVALUATIONS

Après une course terminée :

Le passager peut noter le chauffeur.

Échelle :

```text
1 à 5 étoiles
```

Prévoir :

```text
rating
comment
created_at
```

Une seule notation par passager et par course.

---

# 44. SÉCURITÉ SUPABASE

Utiliser **Row Level Security** sur toutes les tables sensibles.

Règles fondamentales :

### Passager

Il peut :

- voir son profil ;
- modifier son profil ;
- créer ses courses ;
- voir ses propres courses ;
- voir les informations nécessaires au chauffeur attribué.

Il ne peut jamais :

- voir les courses des autres passagers ;
- modifier une course appartenant à quelqu'un d'autre ;
- modifier son propre rôle.

### Chauffeur

Il peut :

- voir son profil ;
- modifier les informations autorisées ;
- voir ses courses ;
- recevoir les demandes qui lui sont adressées ;
- modifier les statuts autorisés.

Il ne peut jamais :

- modifier son rôle ;
- modifier le prix arbitrairement ;
- accéder aux données privées d'autres chauffeurs.

### Ambassadeur

Il peut :

- voir ses chauffeurs ;
- voir ses commissions ;
- créer les opérations autorisées.

Il ne peut pas :

- voir les données privées des autres ambassadeurs ;
- modifier les commissions ;
- modifier les forfaits.

### Admin

Accès administratif selon les permissions.

### Super Admin

Accès complet.

---

# 45. AUDIT LOG

Créer :

```text
audit_logs
```

Pour enregistrer les opérations sensibles :

- changement de rôle ;
- suspension ;
- activation de forfait ;
- modification de tarif ;
- paiement ;
- commission ;
- changement administratif important.

---

# 46. PERFORMANCE

Le produit doit être conçu pour des téléphones parfois peu puissants et des connexions faibles.

Priorités :

- peu de JavaScript inutile ;
- images optimisées ;
- lazy loading ;
- cache ;
- requêtes PostgreSQL optimisées ;
- index appropriés ;
- pagination ;
- pas de polling agressif ;
- Realtime uniquement lorsque nécessaire.

---

# 47. PWA

La PWA doit disposer de :

- manifest ;
- icônes ;
- splash ;
- thème ;
- service worker ;
- stratégie de cache ;
- installation ;
- comportement responsive.

Prévoir une expérience correcte lorsque la connexion est temporairement interrompue.

IMPORTANT :

Ne jamais prétendre que la PWA fonctionne complètement hors ligne si les fonctionnalités nécessitent le serveur.

L'application doit plutôt afficher clairement :

```text
Connexion perdue
Certaines fonctionnalités sont temporairement indisponibles.
```

---

# 48. UX/UI

Design :

- moderne ;
- simple ;
- professionnel ;
- mobile-first ;
- peu chargé ;
- boutons suffisamment grands ;
- textes lisibles ;
- navigation intuitive.

Éviter une interface qui ressemble à un tableau de bord complexe pour le passager.

Le passager doit pouvoir commander un taxi en quelques étapes.

---

# 49. ACCESSIBILITÉ

Prévoir :

- contraste correct ;
- labels accessibles ;
- boutons suffisamment grands ;
- navigation clavier ;
- messages d'erreur compréhensibles ;
- attributs ARIA lorsque nécessaires.

---

# 50. GESTION DES ERREURS

Toutes les opérations réseau doivent gérer :

- loading ;
- success ;
- empty ;
- error ;
- timeout.

Ne jamais afficher une page blanche lorsqu'une requête échoue.

Utiliser des messages compréhensibles.

Exemple :

> Impossible de trouver les taxis disponibles. Vérifiez votre connexion et réessayez.

Ne jamais afficher directement des erreurs techniques sensibles à l'utilisateur.

---

# 51. VALIDATION

Utiliser une bibliothèque de validation côté application, par exemple :

**Zod**

Toutes les entrées utilisateur importantes doivent être validées.

Exemples :

- téléphone ;
- prix ;
- coordonnées GPS ;
- identifiants ;
- dates ;
- données de véhicule.

---

# 52. TYPESCRIPT

Le projet doit utiliser TypeScript strict.

Éviter :

```typescript
any
```

sauf cas réellement justifié.

Créer des types centralisés.

Les types de statuts doivent utiliser des unions ou enums cohérents.

---

# 53. STRUCTURE DU PROJET

Proposer une structure claire, par exemple :

```text
src/
  app/
  components/
  features/
    auth/
    passenger/
    driver/
    ambassador/
    admin/
    rides/
    subscriptions/
    payments/
    notifications/
  lib/
    supabase/
    maps/
    pricing/
    location/
    notifications/
  hooks/
  types/
  utils/
  config/
```

Adapter la structure aux conventions de la version de Next.js utilisée.

---

# 54. CONFIGURATION

Créer un système centralisé de configuration.

Exemple :

```text
config/app.ts
config/pricing.ts
config/maps.ts
config/features.ts
```

Les paramètres ne doivent pas être dispersés dans le code.

---

# 55. VARIABLES D'ENVIRONNEMENT

Utiliser :

```text
.env.local
```

Ne jamais mettre de secrets dans Git.

Créer :

```text
.env.example
```

avec uniquement les noms des variables nécessaires.

Ne jamais écrire de clé secrète directement dans le code.

---

# 56. GIT

Le projet doit utiliser Git proprement.

Branches recommandées :

```text
main
develop
feature/*
fix/*
```

Chaque fonctionnalité importante doit être isolée.

Les commits doivent être explicites.

Exemples :

```text
feat: add driver availability system
feat: implement ride request flow
fix: prevent duplicate ride acceptance
feat: add ambassador commissions
```

---

# 57. TESTS

Le projet doit inclure des tests.

Priorités :

### Unit tests

Tester :

- calcul du prix ;
- validation ;
- disponibilité ;
- transitions de course ;
- commissions.

### Integration tests

Tester :

- création course ;
- acceptation ;
- paiement ;
- activation forfait ;
- commission.

### E2E

Tester le parcours principal :

```text
Passager
→ recherche
→ demande
→ chauffeur
→ acceptation
→ course
→ fin
```

---

# 58. RÈGLE ABSOLUE POUR LES COURSES

Le système doit empêcher :

```text
Course A
    ↓
Chauffeur 1 accepte

Course A
    ↓
Chauffeur 2 accepte
```

Une course ne peut avoir qu'un seul chauffeur actif.

Cette règle doit être garantie au niveau backend/database, pas uniquement avec React.

---

# 59. RÈGLE ABSOLUE POUR LES FORFAITS

Le frontend ne doit jamais décider seul qu'un chauffeur possède un forfait actif.

Toujours vérifier la validité côté serveur/database.

---

# 60. RÈGLE ABSOLUE POUR LES COMMISSIONS

Une même opération de paiement ne doit jamais générer deux commissions.

Utiliser une contrainte unique/idempotency key.

---

# 61. RÈGLE ABSOLUE POUR LES RÔLES

Un utilisateur ne doit jamais pouvoir modifier lui-même son rôle via une requête frontend.

Les changements de rôle doivent être contrôlés par l'administration.

---

# 62. APPROCHE DE DÉVELOPPEMENT

NE PAS essayer de générer toute l'application en une seule réponse.

Développer progressivement.

Ordre recommandé :

## ÉTAPE 1

Initialiser le projet.

Créer :

- Next.js ;
- TypeScript ;
- Tailwind ;
- PWA ;
- ESLint ;
- structure initiale.

## ÉTAPE 2

Configurer Supabase.

Créer :

- client ;
- serveur ;
- variables d'environnement ;
- Auth.

## ÉTAPE 3

Créer la base de données.

Créer les migrations SQL.

Créer :

- profiles ;
- drivers ;
- vehicles ;
- passengers ;
- ambassadors ;
- cities ;
- zones.

Ajouter RLS.

## ÉTAPE 4

Créer l'authentification et les rôles.

## ÉTAPE 5

Créer le système chauffeur.

## ÉTAPE 6

Créer les forfaits.

## ÉTAPE 7

Créer géolocalisation.

## ÉTAPE 8

Créer tarification.

## ÉTAPE 9

Créer les courses.

## ÉTAPE 10

Créer le temps réel.

## ÉTAPE 11

Créer les ambassadeurs.

## ÉTAPE 12

Créer paiements et commissions.

## ÉTAPE 13

Créer back-office.

## ÉTAPE 14

Créer notifications.

## ÉTAPE 15

Créer tests.

## ÉTAPE 16

Optimiser PWA et performance.

---

# 63. MÉTHODE DE TRAVAIL AVEC COPILOT

À chaque étape :

1. analyser le projet existant ;
2. identifier les fichiers concernés ;
3. expliquer brièvement ce qui va être modifié ;
4. proposer l'architecture ;
5. implémenter ;
6. vérifier les erreurs TypeScript ;
7. vérifier les imports ;
8. vérifier les règles de sécurité ;
9. vérifier les migrations SQL ;
10. proposer les tests ;
11. ne pas modifier des fichiers non concernés sans raison.

Si une information est ambiguë :

**ne pas inventer une règle métier importante.**

Indiquer clairement l'hypothèse utilisée.

---

# 64. IMPORTANT — SUPABASE

Utiliser les migrations SQL versionnées.

Ne pas créer manuellement des tables dans le dashboard Supabase sans migration correspondante.

Chaque changement de schéma doit être reproductible.

Exemple :

```text
supabase/
  migrations/
    001_initial_schema.sql
    002_auth_profiles.sql
    003_drivers.sql
    004_subscriptions.sql
    005_rides.sql
```

Les noms peuvent être adaptés.

---

# 65. RLS

Chaque migration créant une table sensible doit également considérer :

- RLS ;
- policies SELECT ;
- policies INSERT ;
- policies UPDATE ;
- policies DELETE ;
- accès admin.

Ne jamais créer une table sensible sans réfléchir à ses policies.

---

# 66. DONNÉES DE DÉMONSTRATION

Créer éventuellement un système de seed pour le développement.

Données fictives :

```text
Matadi
Boma

chauffeurs fictifs
passagers fictifs
ambassadeurs fictifs
forfaits fictifs
```

Ne jamais utiliser de vraies données personnelles dans les seeds.

---

# 67. DASHBOARD ADMIN

Le dashboard admin doit être fonctionnel et non uniquement visuel.

Prévoir :

### Utilisateurs

CRUD contrôlé.

### Chauffeurs

- validation ;
- suspension ;
- détails ;
- forfait.

### Ambassadeurs

- activation ;
- suspension ;
- statistiques.

### Forfaits

- création ;
- modification ;
- activation ;
- désactivation.

### Tarifs

- configuration.

### Courses

- recherche ;
- filtres ;
- détails.

### Commissions

- consultation ;
- validation ;
- paiement.

---

# 68. STATISTIQUES

Prévoir les statistiques suivantes :

```text
Nombre de passagers
Nombre de chauffeurs
Nombre de chauffeurs actifs
Nombre de chauffeurs en ligne
Nombre d'ambassadeurs
Courses demandées
Courses acceptées
Courses terminées
Courses annulées
Revenus forfaits
Commissions
```

Filtres :

```text
Aujourd'hui
7 jours
30 jours
Personnalisé
```

---

# 69. MATADI/BOMA — TEST TERRAIN

Le produit doit être conçu pour permettre un lancement pilote.

Prévoir la possibilité de limiter temporairement :

```text
ville active
```

Exemple :

```text
Matadi = ACTIVE
Boma = INACTIVE
```

Puis activer Boma lorsque le système est prêt.

---

# 70. FUTURE MIGRATION NODE.JS

Ne pas dépendre inutilement de fonctionnalités Supabase difficiles à remplacer.

Créer des couches d'abstraction lorsque cela est pertinent.

Exemple :

```text
services/
  rides.service.ts
  drivers.service.ts
  pricing.service.ts
  subscriptions.service.ts
  commissions.service.ts
```

La logique métier importante doit pouvoir être réutilisée ultérieurement dans une API Node.js.

---

# 71. ARCHITECTURE CIBLE FUTURE

À terme :

```text
                     PWA
                      │
                      ▼
                 Next.js
                      │
                      ▼
                 Node.js API
                      │
          ┌───────────┼───────────┐
          │           │           │
          ▼           ▼           ▼
     PostgreSQL    Redis      WebSocket
          │                       │
          └───────────┬───────────┘
                      ▼
                     VPS
```

Cette architecture n'est PAS à implémenter immédiatement.

Elle représente l'évolution future du projet.

---

# 72. PRIORITÉ ABSOLUE

Ne pas chercher à construire "Uber".

Construire d'abord un produit local qui résout parfaitement le problème :

> **"Je suis à Matadi ou Boma, j'ai besoin d'un taxi maintenant, je veux savoir combien je vais payer et qu'un taxi disponible vienne me chercher."**

Tout développement doit être évalué selon cette priorité.

---

# 73. CRITÈRE DE FIN DU MVP

Le MVP est considéré comme fonctionnel lorsqu'un scénario réel complet peut fonctionner :

```text
CHAUFFEUR
↓
inscription
↓
validation
↓
véhicule
↓
forfait actif
↓
EN LIGNE
↓
GPS

PASSAGER
↓
inscription
↓
départ
↓
destination
↓
prix
↓
recherche taxi
↓
demande

CHAUFFEUR
↓
notification
↓
accepte

PASSAGER
↓
confirmation
↓
suivi

CHAUFFEUR
↓
arrivée
↓
course
↓
fin

PASSAGER
↓
notation

SYSTÈME
↓
historique
↓
statistiques

SI AMBASSADEUR
↓
commission enregistrée
```

---

# 74. INSTRUCTION FINALE À COPILOT

Tu dois maintenant agir comme le développeur principal de ce projet.

**Ne génère pas toute l'application immédiatement.**

Commence par :

### PHASE 1 — ARCHITECTURE ET INITIALISATION

Avant d'écrire du code métier :

1. inspecte le repository ;
2. identifie ce qui existe déjà ;
3. propose la structure du projet ;
4. initialise ou corrige Next.js + TypeScript + Tailwind + PWA ;
5. prépare la configuration Supabase ;
6. prépare `.env.example` ;
7. crée une première architecture propre ;
8. vérifie que le projet démarre correctement ;
9. vérifie TypeScript et ESLint ;
10. explique les fichiers créés/modifiés.

Ensuite, attends la prochaine instruction avant de passer à la phase suivante.

Pour chaque phase future, travaille de manière incrémentale.

**Ne supprime jamais du code existant fonctionnel sans justification.**

**Ne mets jamais de secrets dans le repository.**

**Ne contourne jamais les règles RLS.**

**Ne fais jamais confiance au frontend pour les règles métier critiques.**

**Toute logique concernant l'argent, les forfaits, les commissions, les rôles, la disponibilité des chauffeurs et l'attribution des courses doit être sécurisée côté backend/database.**

Le résultat final doit être une PWA professionnelle, maintenable, sécurisée et prête à être testée sur le terrain à Matadi puis à Boma.