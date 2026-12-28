// Compteur de visites, sans cookie : rien n'est écrit ni gardé sur l'appareil
// du visiteur, aucun identifiant ne le suit d'une page ou d'un jour à l'autre.
// On compte donc des visites, pas des personnes.
//
// Deux événements seulement, envoyés à PostHog (Union européenne) :
//   site_visite : une page ouverte (page, provenance, vidéo, réseau, appareil) ;
//   site_depart : un départ vers Google Play, l'App Store ou la liste d'attente.
// Tout ajout se reporte dans docs/politique-de-confidentialite.md (« Visites de notre site »).
(function () {
  const cle = window.REGLAGES.cleMesure;
  const enLigne = /(^|\.)esprittactique\.fr$/.test(location.hostname);
  // Le visiteur a demandé à son navigateur de ne pas être mesuré, ou c'est un robot.
  const refuse =
    navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || navigator.webdriver === true;
  const actif = Boolean(cle) && enLigne && !refuse;

  const page = location.pathname.replace(/^\/+|\/+$/g, '').replace(/index\.html$/, '') || 'accueil';

  // Le site d'où vient le visiteur, sans l'adresse complète de la page.
  function provenance() {
    try {
      return new URL(document.referrer).hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }

  const venuDe = provenance();
  const interne = /(^|\.)esprittactique\.fr$/.test(venuDe);
  const c = window.LIENS.campagne(location.search, '');
  const communes = {
    page: page,
    video: c.nom || undefined,
    reseau: c.source === 'site' ? undefined : c.source,
    provenance: interne ? undefined : venuDe || 'direct',
    appareil: { google: 'android', apple: 'iphone' }[window.LIENS.telephone(navigator)] || 'ordinateur',
  };

  function envoyer(evenement, proprietes) {
    if (!actif) return;
    const corps = JSON.stringify({
      api_key: cle,
      event: evenement,
      // Tiré au sort à chaque envoi : deux visites ne peuvent pas être reliées.
      distinct_id: 'site-' + Math.random().toString(36).slice(2) + Date.now().toString(36),
      properties: Object.assign(
        { $process_person_profile: false, $geoip_disable: true },
        communes,
        proprietes,
      ),
    });
    try {
      // « keepalive » : l'envoi aboutit même si la page est quittée aussitôt (/app).
      // En texte simple, pour éviter un aller-retour de vérification du navigateur.
      fetch('https://eu.i.posthog.com/i/v0/e/', {
        method: 'POST',
        body: corps,
        headers: { 'Content-Type': 'text/plain' },
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      }).catch(function () {});
    } catch {
      // Le compteur ne doit jamais gêner le site.
    }
  }

  function vers(adresse) {
    if (/^https:\/\/play\.google\.com\//.test(adresse)) return 'google-play';
    if (/^https:\/\/apps\.apple\.com\//.test(adresse)) return 'app-store';
    if (/^https:\/\/attente\.esprittactique\.fr/.test(adresse)) return 'liste-attente';
    return null;
  }

  // `entree` : arrivée sur le site ; faux quand on passe d'une page à l'autre.
  envoyer('site_visite', { entree: !interne });

  function depart(adresse) {
    const cible = vers(adresse);
    if (cible) envoyer('site_depart', { vers: cible });
  }

  document.addEventListener('click', function (e) {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a) depart(a.href);
  });

  window.COMPTEUR = { depart: depart };
})();
