# Zizou Market

## Installation
1. Créez un projet sur supabase.com.
2. SQL Editor : exécutez `schema.sql` une seule fois.
3. Authentication : désactivez les inscriptions publiques, puis Users > Add user (votre e-mail et mot de passe, confirmé).
4. SQL Editor : `insert into admins select id from auth.users where email='VOTRE_EMAIL';`
5. Dans `config.js`, collez l'URL du projet et la clé publique anon. Il n'y a pas d'autres variables d'environnement.

## Lancer
`python3 -m http.server 8000` dans ce dossier, puis http://localhost:8000 (boutique) et http://localhost:8000/admin.html (administration).

## Mise en ligne
Déposez le dossier sur un hébergeur statique (Netlify, Vercel, Cloudflare). Vérifiez leurs conditions pour un usage commercial.

Sans configuration, la boutique affiche des produits marqués EXEMPLE.

## Les deux boutiques
`#market` = Zizou Market (Homme), `#jewellery` = Zizou Jewellery (Femme). La boutique d’un produit se choisit dans l’administration (champ « Boutique », colonne `audience`). Aucune migration de base n’est nécessaire.

## Catalogue
`catalogue.js` s’affiche tant que la base ne contient aucun produit. Pour les mettre dans Supabase : exécutez `produits.sql`.

## Images
Les bannières sont fixes (`assets/images/`) et ne se modifient pas depuis l’administration. Les logos de marques présents sur les photos fournies ont été effacés.
