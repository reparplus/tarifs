# Configurateur de tarifs (HTML/CSS/JS)

## Ouvrir
- Double-cliquez sur `index.html` (fonctionne en local).
- Ou déposez le dossier sur votre hébergement.

## Mettre votre numéro WhatsApp
Dans `script.js` :
- `WHATSAPP_NUMBER = "33600000000";`  (format international sans +, sans espaces)

## Ajouter / remplacer des logos de marque
1) Déposez vos fichiers dans `assets/logos/`
2) Dans `script.js`, mappez les marques :
```js
const BRAND_LOGOS = {
  "Apple": "assets/logos/apple.svg",
  "Samsung": "assets/logos/samsung.svg",
  "Xiaomi": "assets/logos/xiaomi.svg"
};
```

> Les fichiers fournis sont des pictos **génériques** (pas des logos officiels). Remplacez-les par vos visuels.


## Icônes par réparation
Dans `script.js`, modifiez `REPAIR_ICONS` pour associer vos libellés à : screen, battery, charge, camera.


## Sous-catégorie Samsung (S / A)
Dans `DATA`, Samsung est organisé ainsi : `Samsung -> Samsung S / Samsung A -> Modèles -> Réparations`.

## Animations
Le slide entre étapes est automatique + effet fade/slide sur la carte active. Les animations respectent 'prefers-reduced-motion'.


## Autres pannes
Si l'utilisateur sélectionne **Autres pannes**, le configurateur affiche un message de contact (appel / WhatsApp / boutique) au lieu d'un prix.


## Liste des réparations Smartphone
Le configurateur affiche toujours la liste complète (Ecrans, Batterie, Caméra avant, etc.). Si un prix n'est pas défini pour un modèle, il affiche 'Sur devis' avec boutons Appeler / WhatsApp / Boutique.


## Boutique
Dans `script.js`, remplacez `SHOP_MAP_URL` par le lien Google Maps exact de votre boutique.


## Vos choix en haut
Les choix sélectionnés apparaissent en haut sous forme de chips cliquables pour revenir à une étape.


## Badge Ouvert/Fermé
Le badge en haut se met à jour automatiquement selon les horaires définis (planning en minutes dans `OPENING_SCHEDULE`). Il se rafraîchit toutes les minutes.


## Badge Bientôt ouvert + Horaires du jour
Le badge passe en 'Bientôt ouvert' quand l'ouverture est dans moins de 30 minutes. Le texte 'Ouvert aujourd’hui : ...' s’affiche sous le badge.


## Image dans la promo
Placez votre bannière dans `assets/promo/` et indiquez son chemin dans `PROMO_IMAGE_URL`. Mettre `""` pour désactiver.
