// Liens vers les boutiques et nom de campagne. Rien n'est enregistré sur le
// téléphone du visiteur. Les visites sont comptées à part, par compteur.js.
(function () {
  const r = window.REGLAGES;

  // « Le piège de Cruyff » devient « le-piege-de-cruyff » (30 caractères, limite d'Apple).
  function propre(texte) {
    return (texte || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 30)
      .replace(/^-+|-+$/g, '');
  }

  // esprittactique.fr/app?c=cruyff&s=tiktok : c = la vidéo, s = le réseau (facultatif).
  function campagne(recherche, defaut) {
    const p = new URLSearchParams(recherche);
    return { nom: propre(p.get('c')) || defaut, source: propre(p.get('s')) || 'site' };
  }

  function lienGoogle(c) {
    const utm = 'utm_source=' + c.source + '&utm_campaign=' + c.nom;
    return (
      'https://play.google.com/store/apps/details?id=' + r.googlePlay +
      '&referrer=' + encodeURIComponent(utm) + '&' + utm
    );
  }

  function lienApple(c) {
    const lien = r.appStore;
    if (!r.jetonApple) return lien;
    return lien + '?pt=' + encodeURIComponent(r.jetonApple) + '&ct=' + c.nom + '&mt=8';
  }

  function telephone(nav) {
    if (/android/i.test(nav.userAgent)) return 'google';
    if (/iphone|ipad|ipod/i.test(nav.userAgent)) return 'apple';
    // Un iPad récent se présente comme un Mac, mais il a un écran tactile.
    if (/macintosh/i.test(nav.userAgent) && nav.maxTouchPoints > 1) return 'apple';
    return null;
  }

  // Où mène /app : la liste d'attente avant la sortie, puis la boutique du
  // téléphone, ou l'accueil sur ordinateur.
  function destination(nav, recherche) {
    if (!r.appliDisponible) return r.listeAttente;
    const c = campagne(recherche, 'lien-app');
    const t = telephone(nav);
    if (t === 'google') return lienGoogle(c);
    if (t === 'apple') return lienApple(c);
    return '/' + recherche;
  }

  window.LIENS = { destination: destination, campagne: campagne, telephone: telephone };

  if (r.appliDisponible) document.documentElement.classList.add('disponible');

  document.addEventListener('DOMContentLoaded', function () {
    const c = campagne(location.search, 'accueil');
    document.querySelectorAll('[data-boutique]').forEach(function (a) {
      a.href = a.dataset.boutique === 'google' ? lienGoogle(c) : lienApple(c);
    });
  });
})();
