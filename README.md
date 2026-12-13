# ForgeWeb : site vitrine

Site statique en quatre pages (accueil, services, FAQ, contact), en français avec un bouton pour passer en anglais.
Aucune dépendance et aucune étape de build : HTML, CSS et JavaScript simples.

## Voir le site
- Ouvre `index.html` dans un navigateur, ou lance un petit serveur dans ce dossier : `python3 -m http.server 8000` puis ouvre http://localhost:8000
- Les polices (Fredoka et Nunito) viennent de Google Fonts : il faut une connexion internet pour les voir.

## À remplacer en premier
1. **Coordonnées** : `js/config.js` (numéro WhatsApp, e-mail, lieu). Elles alimentent la page Contact, le pied de page et le formulaire.
2. **Textes** : `js/i18n.js`. Chaque texte existe en français et en anglais. Les textes actuels sont provisoires.
3. **Tarifs** : les cartes de la page Services indiquent « sur devis ». Modifie les clés `price` et `price_v`.
4. **Couleurs et polices** : le bloc `:root` en haut de `css/style.css`.

## Fichiers
- `index.html`, `services.html`, `faq.html`, `contact.html`
- `css/style.css` : tout le style
- `js/main.js` : langue, menu, animations, formulaire
- `js/i18n.js` : textes FR et EN
- `js/config.js` : coordonnées
- `favicon.svg` : icône du site

## Mise en ligne
Le dossier peut être déposé tel quel sur Netlify, Vercel, Cloudflare Pages ou GitHub Pages (hébergement de fichiers statiques).

## Formulaire de contact
Il n'y a pas de serveur : le bouton ouvre WhatsApp avec le message déjà écrit. Si tu veux recevoir les messages par e-mail, il faudra brancher un service de formulaires.

## Accessibilité
Le site respecte le réglage « réduire les animations » du système et se parcourt au clavier.
