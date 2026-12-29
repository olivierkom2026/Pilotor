# Pilotor

**Pilotor, ton business piloté depuis WhatsApp.**

SaaS WhatsApp Business **multi-métiers** pour PME, d'abord Cameroun et Afrique francophone.
Un moteur commun — prospects/clients, pipeline, conversations, devis à valider, rendez-vous,
documents, échéances/rappels, factures et paiements Mobile Money en suivi, exports CSV —
et des **modèles par métier** :

| Métier | Menu Pilotor | Exemple |
|---|---|---|
| Cabinet comptable | **Pilot Cabinet** (menu pilote) | CEFC : IGS / Réel / Performance, contrat mensuel ou mission payée avant démarrage |
| Commerce / boutique | Pilot Vente | Commandes WhatsApp, livraison |
| Restaurant | Pilot Resto | Réservations, commandes |
| Formateur / communauté | Pilot Pass | Accès payant assisté, renouvellements |

> Pilotor est la marque du produit tout-en-un (famille Viraltor / Olikartor). Le cœur de son identité, c'est **« Pilot »** — l'application qui pilote ; **« -or »** n'est que la terminaison de la marque de l'entreprise créatrice, pas un suffixe à mettre partout. Les métiers sont donc des **menus de Pilotor**, pas des SaaS ou applications séparées : **Pilot Cabinet** (cabinets comptables, menu pilote), **Pilot Vente** (commerce), **Pilot Resto** (restaurants) et **Pilot Pass** (formateurs et communautés). Pilot Cabinet n'est que le menu cabinet ; le produit est le moteur général, adaptable à n'importe quelle entreprise. Et quand une entreprise crée son compte, elle garde **son propre nom** : les menus Pilot ne changent pas, l'identité de l'entreprise cliente n'est pas absorbée par la marque.

## État de cette version (v0.1)

- Application web autonome (Next.js), responsive mobile, en français.
- **Mode démo complet sans base de données** : données fictives étiquetées, réinitialisables,
  stockées dans le navigateur. Parfait pour tester dès le déploiement.
- Conversations **simulées** : aucun message WhatsApp réel n'est envoyé.
  La vraie connexion passera par l'API officielle Meta via un fournisseur partenaire,
  avec accord des contacts (opt-in), fenêtre de service de 24 h et modèles approuvés hors fenêtre.
  L'API officielle ne publie pas les statuts et ne gère pas groupes/canaux : ces actions restent manuelles.
- Devis : envoi bloqué tant que le propriétaire n'a pas validé.
- Mission ponctuelle / accès communauté : travail bloqué avant paiement.
- Schéma Supabase multi-entreprise (RLS) fourni dans `supabase/schema.sql`, prêt à brancher.

## Lancer en local

```bash
npm install
npm run dev
# ouvrir http://localhost:3000
```

Build de production : `npm run build` puis `npm start`.

## Mettre le code sur GitHub (dépôt `pilotor`)

1. Sur [github.com/new](https://github.com/new), créer le dépôt **`pilotor`** en **Private**,
   **sans** cocher README, .gitignore ni licence (dépôt vide), puis **Create repository**.
2. Donner à Muse l'accès à ce dépôt via la sélection de dépôts GitHub de Muse
   (cocher `pilotor`), puis le signaler à Muse : il poussera le code et relira l'état distant.
3. Ne jamais mettre de clé secrète, mot de passe ou fichier `.env.local` dans GitHub.

## Déployer sur Vercel (avec déploiements automatiques)

1. Aller sur [vercel.com](https://vercel.com) et se connecter avec le compte **GitHub** (olivierkom2026).
2. **Add New… > Project**, puis **Import** le dépôt `pilotor`.
3. Framework détecté : **Next.js**. Ne rien changer (Root Directory = `./`).
4. Cliquer **Deploy**. Vercel donne une URL publique : l'application fonctionne tout de suite en mode démo.
5. Ensuite, **chaque push sur GitHub redéploiera automatiquement** le site. Rien d'autre à faire.

## Brancher Supabase (quand on passe aux vraies données)

Important : **le lien d'un projet Supabase seul ne donne aucun accès en écriture à la base.**
Il faut soit exécuter le SQL fourni dans le projet, soit connecter un accès approprié.
Ne jamais envoyer de mot de passe ou de clé secrète dans un chat ou dans GitHub.

1. Créer un projet sur [supabase.com](https://supabase.com) (ou ouvrir le projet existant).
2. Menu **SQL Editor > New query** : coller tout le contenu de `supabase/schema.sql`, cliquer **Run**.
   Cela crée les tables (entreprises, membres, contacts, messages, devis, rendez-vous,
   documents, échéances, factures, journal d'audit) et les règles de sécurité RLS :
   chaque entreprise ne voit que ses propres données.
3. Menu **Project Settings > API** : copier
   - **Project URL** → variable `NEXT_PUBLIC_SUPABASE_URL`
   - clé **anon public** → variable `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Mettre ces deux variables :
   - en local : dans un fichier `.env.local` (voir `.env.example`, jamais commité) ;
   - sur Vercel : **Project > Settings > Environment Variables**, mêmes noms, puis redéployer.
5. La clé `service_role` ne doit **jamais** aller dans le navigateur ni dans GitHub.

L'étape suivante de développement sera de brancher l'interface sur ces tables
(connexion utilisateur Supabase Auth + lecture/écriture par entreprise).
En attendant, l'application reste testable en mode démo, sans Supabase.

## Structure

```
app/            interface (page unique, onglets métier)
lib/templates.js  modèles par métier + données fictives de démonstration
supabase/schema.sql  schéma PostgreSQL multi-tenant + RLS
.env.example    variables à renseigner (sans secrets)
```

## Règles produit

- Validation humaine avant tout envoi de devis ou conseil personnalisé.
- Documents sensibles via portail sécurisé, jamais archivés dans WhatsApp.
- Relances uniquement avec accord du contact (opt-in), jamais de spam.
- Aucune promesse de gains garantis pour les communautés payantes.
- Données de chaque entreprise cloisonnées (multi-tenant, RLS).
