// Les seuls réglages du site.

window.REGLAGES = {
  // LE RÉGLAGE DU JOUR J : passer false à true quand l'appli est visible
  // sur Google Play ET sur l'App Store. Tout le site suit : badges des
  // boutiques sur l'accueil, et /app qui envoie vers la bonne boutique.
  appliDisponible: false,

  // Jeton de campagne Apple (« pt »), un nombre donné par App Store Connect.
  // Vide : les liens marchent, mais Apple ne dit pas quelle vidéo fait installer.
  // Où le trouver : site/MISE-EN-LIGNE.md, partie 5.
  jetonApple: '',

  // Compteur de visites (compteur.js) : clé publique du projet PostHog, faite pour
  // être lue par tous ; elle permet d'envoyer un événement, pas de lire les chiffres.
  // Vide : le compteur est coupé, rien n'est envoyé.
  cleMesure: 'phc_wGEc9qBXhpZSmFQ8FDtDngksEbjGXmyJYELwfbYNDiex',

  // Ne changent pas.
  listeAttente: 'https://attente.esprittactique.fr',
  googlePlay: 'fr.esprittactique.app',
  appStore: 'https://apps.apple.com/app/esprit-tactique/id6844042161',
};
