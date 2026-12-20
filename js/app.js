// Mely — cœur de l'appli : navigation entre écrans, Aujourd'hui, premier lancement,
// « Ça ne va pas », Calme, Moi. Les écrans Rappels sont dans rappels.js.
// Principe : chaque écran est une fonction qui renvoie du HTML ; les boutons portent
// un attribut data-action, traité par un seul écouteur (plus simple et plus robuste).

(function () {
  var vue = document.getElementById("vue");
  var barre = document.getElementById("barre");
  var D = window.Donnees, Dt = window.Dates;

  // ---------- Outils ----------

  // Protège tout texte saisi par l'utilisatrice avant de l'afficher.
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function mascotte(classe) {
    return '<svg class="mascotte ' + (classe || "") + '" viewBox="0 0 64 64" aria-hidden="true"><use href="#pepite"/></svg>';
  }
  function eclats() {
    return '<span class="eclats" aria-hidden="true"><svg viewBox="0 0 20 20"><use href="#etoile"/></svg>' +
      '<svg class="mini" viewBox="0 0 20 20"><use href="#etoile"/></svg></span>';
  }
  function boutonSos() {
    return '<button class="btn-sos" data-action="aller" data-vers="#/sos">🫶 ' + t("sos") + '</button>';
  }
  // En-tête d'un écran secondaire : bouton Retour + bouton SOS.
  function enTete(retour) {
    return '<div class="haut"><button class="btn-retour" data-action="aller" data-vers="' + retour + '">‹ ' +
      t("retour") + '</button>' + boutonSos() + '</div>';
  }
  function joursEnTexte(jours) {
    if (jours.length === 7) return "Tous les jours";
    if (jours.join() === "1,2,3,4,5") return "Du lundi au vendredi";
    return jours.slice().sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); })
      .map(function (j) { return t("jours_courts")[j]; }).join(", ");
  }
  // Puces des 7 jours (lundi en premier), pour les formulaires.
  function pucesJours(nom, choisis) {
    var ordre = [1, 2, 3, 4, 5, 6, 0];
    return '<div class="jours" data-jours="' + nom + '">' + ordre.map(function (j) {
      return '<button type="button" class="jour" data-action="basculer" aria-pressed="' +
        (choisis.indexOf(j) !== -1) + '" data-jour="' + j + '">' + t("jours_courts")[j] + '</button>';
    }).join("") + '</div>';
  }
  function lirePuces(racine, nom) {
    var bloc = racine.querySelector('[data-jours="' + nom + '"]');
    return Array.prototype.slice.call(bloc.querySelectorAll('[aria-pressed="true"]'))
      .map(function (b) { return +b.dataset.jour; });
  }
  function interrupteur(id, libelle, actif, detail) {
    return '<button type="button" class="interrupteur" role="switch" data-action="basculer-switch" id="' + id +
      '" aria-checked="' + !!actif + '"><span>' + libelle + (detail ? '<small class="doux petit" style="display:block">' + detail + '</small>' : '') +
      '</span><span class="rail"></span></button>';
  }

  var minuteurToast;
  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(minuteurToast);
    minuteurToast = setTimeout(function () { el.classList.remove("visible"); }, 2800);
  }

  // Applique thème, fond, taille du texte.
  function appliquerApparence() {
    var p = D.etat.profil;
    document.body.className = "theme-" + p.theme + " fond-" + p.fond;
    document.documentElement.className = "theme-" + p.theme;
    document.documentElement.style.setProperty("--echelle", p.tailleTexte);
    var couleurs = { bonbon: "#ffe9f0", galaxie: "#2a0f2b", sunset: "#22091f", glam: "#1c1014" };
    document.querySelector('meta[name="theme-color"]').setAttribute("content", couleurs[p.theme] || "#2a0f2b");
  }

  // ---------- Navigation ----------
  var routes = [];
  function route(motif, ecran, options) { routes.push({ motif: motif, ecran: ecran, options: options || {} }); }

  function rendre() {
    var chemin = (location.hash || "#/aujourdhui").slice(1);

    // Premier lancement : sur iPhone, d'abord l'installation, puis l'accueil guidé.
    if (!D.etat.bienvenueFaite && chemin.indexOf("/bienvenue") !== 0 && chemin !== "/installer" && chemin !== "/sos") {
      if (doitProposerInstallation()) { location.replace("#/installer"); return; }
      location.replace("#/bienvenue/1"); return;
    }

    for (var i = 0; i < routes.length; i++) {
      var m = chemin.match(routes[i].motif);
      if (m) {
        var html = routes[i].ecran.apply(null, m.slice(1));
        if (html === null) return; // l'écran a redirigé
        vue.innerHTML = html;
        var avecBarre = !routes[i].options.sansBarre;
        vue.classList.toggle("sans-barre", !avecBarre);
        barre.classList.toggle("cache", !avecBarre);
        majBarre(routes[i].options.onglet);
        window.scrollTo(0, 0);
        if (routes[i].options.apres) routes[i].options.apres.apply(null, m.slice(1));
        return;
      }
    }
    location.replace("#/aujourdhui");
  }
  function majBarre(onglet) {
    barre.querySelectorAll("a").forEach(function (a) {
      if (a.dataset.onglet === onglet) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  // ---------- Installation sur l'iPhone ----------
  function estIOS() {
    return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function estInstallee() {
    return navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  }
  function doitProposerInstallation() {
    return estIOS() && !estInstallee() && sessionStorage.getItem("mely-safari") !== "oui";
  }

  route(/^\/installer$/, function () {
    return '<div class="centre" style="margin-top:20px">' + mascotte() .replace('class="mascotte ', 'style="width:96px;height:96px" class="mascotte ') + '</div>' +
      '<h1 class="centre">' + t("installer_titre") + '</h1>' +
      '<p class="centre doux" style="margin-bottom:18px">' + t("installer_texte") + '</p>' +
      '<ol class="tuto">' +
      '<li>' + Rappels.dessin("partager") + '<div>Dans Safari, touche le bouton <b>Partager</b> (le carré avec une flèche), en bas de l\'écran.</div></li>' +
      '<li>' + Rappels.dessin("ecran") + '<div>Fais défiler et touche <b>Sur l\'écran d\'accueil</b>.</div></li>' +
      '<li>' + Rappels.dessin("ajouter") + '<div>Touche <b>Ajouter</b>, puis ouvre l\'appli depuis ton écran d\'accueil.</div></li>' +
      '</ol>' +
      '<button class="btn discret large" data-action="continuer-safari">' + t("installer_continuer") + '</button>';
  }, { sansBarre: true });

  // ---------- Aujourd'hui ----------
  function salutation() {
    var h = new Date().getHours();
    return h < 12 ? t("bonjour_matin") : h < 18 ? t("bonjour_aprem") : t("bonjour_soir");
  }
  function messageDuJour() {
    var m = t("messages");
    var debut = new Date(new Date().getFullYear(), 0, 0);
    var n = Dt.ecartJours(debut, new Date());
    return m[n % m.length];
  }
  function texteSerie() {
    var n = D.serie();
    if (n === 0) return D.aDejaUnHistorique() ? "🌱 " + t("serie_reprise") : "";
    return "🔥 " + (n === 1 ? t("serie_un") : t("serie_n", { n: n }));
  }
  function soireeVisible() {
    if (!D.etat.soiree.actif) return false;
    var maintenant = new Date().getHours() * 60 + new Date().getMinutes();
    var debut = Dt.minutes(D.etat.profil.coucher) - 120;
    return maintenant >= debut || maintenant < 240;
  }

  route(/^\/aujourdhui$/, function () {
    var e = D.etat, p = e.profil, j = D.jour();
    var html = '<div class="haut"><span class="date">' + esc(cap(Dt.dateLongue(new Date()))) + '</span>' + boutonSos() + '</div>';
    html += '<div class="bandeau" aria-hidden="true">' + mascotte() + '</div>';
    html += '<h1>' + salutation() + (p.prenom ? " " + esc(p.prenom) : "") + " " + eclats() + '</h1>';

    // Message du jour (la mascotte est dans le bandeau, sauf fond uni)
    html += '<div class="carte message">' + (p.fond === "uni" ? mascotte() : "") +
      '<p>' + esc(messageDuJour()) + '<small>' + t("signature_mascotte") + '</small></p></div>';

    var s = texteSerie();
    html += '<div><span class="serie" id="serie"' + (s ? "" : ' hidden') + '>' + s + '</span></div>';

    // Ordonnance bientôt à renouveler
    var o = D.prochaineOrdonnance();
    if (o && o.dans <= 5 && !j.ordonnance) {
      var txt = o.dans > 1 ? t("ordonnance_dans", { n: o.dans, date: Dt.dateCourte(o.date) })
        : o.dans === 1 ? t("ordonnance_demain", { date: Dt.dateCourte(o.date) })
        : o.dans === 0 ? t("ordonnance_aujourdhui") : t("ordonnance_retard", { date: Dt.dateCourte(o.date) });
      html += '<div class="carte liseree"><h3>📄 ' + t("ordonnance_titre") + '</h3><p>' + txt + '</p>' +
        '<button class="btn large" style="margin-top:10px" data-action="ordonnance-faite">✓ ' + t("ordonnance_faite") + '</button></div>';
    }

    // Prises du jour
    var prises = D.prisesDuJour();
    html += '<div class="carte liseree"><h3>💊 ' + t("mes_prises") + '</h3>';
    if (!prises.length) html += '<p class="doux">' + t("aucune_prise") + '</p>';
    prises.forEach(function (tr) {
      var fait = !!j.prises[tr.id];
      html += '<button class="coche" role="checkbox" aria-checked="' + fait + '" data-action="prise" data-id="' + esc(tr.id) + '">' +
        '<span class="case">' + (fait ? "✓" : "") + '</span><span class="libelle">' + esc(tr.libelle) +
        (tr.nom ? '<small>' + esc(tr.nom) + '</small>' : '') + '</span><span class="info">' + Dt.heureLisible(tr.heure) + '</span></button>';
    });
    html += '<p class="doux petit cache" id="tout-fait" style="margin-top:6px">' + t("toutes_prises") + '</p></div>';

    // Routine du soir (à l'approche du coucher)
    if (soireeVisible()) html += Rappels.carteSoiree(j);

    // Prochain rendez-vous ou devoir
    html += '<div class="carte liseree"><h3>📅 ' + t("a_venir") + '</h3>';
    var ev = D.evenementsAVenir()[0];
    html += ev ? Rappels.ligneEvenement(ev) : '<p class="doux">' + t("rien_a_venir") + '</p>';
    html += '</div>';

    html += '<button class="btn-brille" data-action="aller" data-vers="#/jeux"><span>✨ ' + t("seance_bouton") + '</span></button>';
    return html;
  }, { onglet: "aujourdhui", apres: majToutFait });

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function majToutFait() {
    var cases = vue.querySelectorAll('[data-action="prise"]');
    var faites = vue.querySelectorAll('[data-action="prise"][aria-checked="true"]');
    var msg = document.getElementById("tout-fait");
    if (msg) msg.classList.toggle("cache", !(cases.length && cases.length === faites.length));
    return cases.length && cases.length === faites.length;
  }
  function majSerie() {
    var el = document.getElementById("serie");
    if (!el) return;
    var s = texteSerie();
    var change = el.textContent !== s;
    el.textContent = s;
    el.hidden = !s;
    if (change) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  }

  // ---------- Jeux (étapes suivantes) ----------
  route(/^\/jeux$/, function () {
    return '<div class="haut"><span></span>' + boutonSos() + '</div>' +
      '<h1>🎯 ' + t("onglet_jeux") + '</h1>' +
      '<div class="carte message">' + mascotte() + '<p><b>' + t("bientot") + '</b><br>' + t("bientot_jeux") + '</p></div>';
  }, { onglet: "jeux" });

  // ---------- Calme ----------
  route(/^\/calme$/, function () {
    return '<div class="haut"><span></span>' + boutonSos() + '</div>' +
      '<h1>🌙 ' + t("onglet_calme") + '</h1>' +
      '<button class="btn-brille" data-action="aller" data-vers="#/respirer"><span>🫧 ' + t("sos_respirer") + '</span></button>' +
      '<div class="carte message">' + mascotte() + '<p>' + t("bientot_calme") + '</p></div>';
  }, { onglet: "calme" });

  // ---------- Respiration (version simple, enrichie à l'étape 3) ----------
  var respi = null;
  route(/^\/respirer$/, function () {
    arreterRespiration();
    return enTete("#/calme") +
      '<h1>🫧 ' + t("sos_respirer") + '</h1>' +
      '<div class="respiration" aria-live="polite"><div class="cercle" id="cercle"></div><span class="consigne" id="consigne">Prête ?</span></div>' +
      '<p class="centre doux" style="margin-bottom:12px">Inspire 4 secondes, souffle 6 secondes.</p>' +
      '<div class="segments" id="durees">' +
      [1, 2, 3].map(function (n) { return '<button data-action="respirer" data-min="' + n + '" aria-pressed="false">' + n + ' min</button>'; }).join("") +
      '</div>';
  }, { sansBarre: true });

  function lancerRespiration(min) {
    arreterRespiration();
    var cercle = document.getElementById("cercle"), consigne = document.getElementById("consigne");
    var fin = Date.now() + min * 60000;
    function cycle() {
      if (!document.getElementById("cercle")) return arreterRespiration();
      if (Date.now() >= fin) {
        consigne.textContent = "Bien joué";
        cercle.className = "cercle";
        D.jour().respiration = true; D.sauver();
        Fete.bravo(cercle, "petite");
        respi = null;
        return;
      }
      cercle.className = "cercle inspire"; consigne.textContent = t("inspire");
      respi = setTimeout(function () {
        cercle.className = "cercle souffle"; consigne.textContent = t("souffle");
        respi = setTimeout(cycle, 6000);
      }, 4000);
    }
    cycle();
  }
  function arreterRespiration() { if (respi) { clearTimeout(respi); respi = null; } }

  // ---------- Ça ne va pas ----------
  route(/^\/sos$/, function () {
    var p = D.etat.profil;
    var html = '<div class="haut"><button class="btn-retour" data-action="retour">‹ ' + t("retour") + '</button></div>' +
      '<div class="carte message" style="margin-top:8px">' + mascotte() + '<p><b style="font-family:var(--titre);font-size:1.25rem">' +
      t("sos_titre") + '</b><br>' + t("sos_phrase") + '</p></div>' +
      '<button class="btn-brille" data-action="aller" data-vers="#/respirer"><span>🫧 ' + t("sos_respirer") + '</span></button>' +
      '<h2>' + t("sos_appeler") + '</h2>';
    if (p.contactTel) {
      html += '<a class="tel" href="tel:' + esc(p.contactTel.replace(/[^\d+]/g, "")) + '"><span class="ico">💗</span><span>' +
        esc(p.contactNom || t("sos_contact")) + '<small>' + t("sos_contact") + '</small></span></a>';
    }
    html += '<a class="tel" href="tel:0800235236"><span class="ico">📞</span><span>' + t("sos_fsj") +
      ' · 0 800 235 236<small>' + t("sos_fsj_detail") + '</small></span></a>' +
      '<a class="tel" href="tel:3114"><span class="ico">📞</span><span>' + t("sos_3114") +
      '<small>' + t("sos_3114_detail") + '</small></span></a>';
    if (!p.contactTel) {
      html += '<p class="doux petit">Tu peux ajouter ta personne de confiance dans Moi.</p>';
    }
    return html;
  }, { sansBarre: true });

  // ---------- Premier lancement ----------
  var NB_ETAPES = 5;
  function points(n) {
    var h = '<div class="points" aria-label="Étape ' + n + ' sur ' + NB_ETAPES + '">';
    for (var i = 1; i <= NB_ETAPES; i++) h += '<i class="' + (i === n ? "ici" : "") + '"></i>';
    return h + '</div>';
  }
  function piedBienvenue(n) {
    return '<div class="rangee" style="margin-top:18px">' +
      (n > 1 ? '<button class="btn discret" data-action="aller" data-vers="#/bienvenue/' + (n - 1) + '">‹ ' + t("retour") + '</button>' : '') +
      '<button class="btn plein" data-action="bienvenue-suivant" data-etape="' + n + '">' + (n === NB_ETAPES ? "C'est parti ✨" : t("suivant") + " ›") + '</button></div>' +
      (n < NB_ETAPES ? '<button class="btn discret large" style="margin-top:10px" data-action="bienvenue-passer" data-etape="' + n + '">' + t("passer") + '</button>' : '');
  }
  var THEMES = [
    { id: "bonbon", nom: "Rose bonbon", c: "linear-gradient(135deg,#ff2e93,#ffe9f0)" },
    { id: "galaxie", nom: "Violet galaxie", c: "linear-gradient(135deg,#8b3dff,#2a0f2b)" },
    { id: "sunset", nom: "Corail sunset", c: "linear-gradient(135deg,#ff6f61,#ff2e93)" },
    { id: "glam", nom: "Doré glam", c: "linear-gradient(135deg,#ffc93c,#1c1014)" }
  ];
  var FONDS = [
    { id: "etoiles", nom: "✦ Étoiles" }, { id: "soleil", nom: "🌅 Soleil" },
    { id: "vagues", nom: "🌊 Vagues" }, { id: "uni", nom: "◻️ Uni" }
  ];
  function choixThemes() {
    return '<div class="themes">' + THEMES.map(function (th) {
      return '<button type="button" class="choix-theme" data-action="theme" data-theme="' + th.id + '" aria-pressed="' +
        (D.etat.profil.theme === th.id) + '"><i style="background:' + th.c + '"></i>' + th.nom + '</button>';
    }).join("") + '</div>';
  }
  function choixFonds() {
    return '<div class="themes">' + FONDS.map(function (f) {
      return '<button type="button" class="choix-theme" data-action="fond" data-fond="' + f.id + '" aria-pressed="' +
        (D.etat.profil.fond === f.id) + '">' + f.nom + '</button>';
    }).join("") + '</div>';
  }

  route(/^\/bienvenue\/(\d)$/, function (n) {
    n = +n;
    var e = D.etat, p = e.profil;
    var html = points(n);
    if (n === 1) {
      html += '<div class="centre">' + mascotte().replace('class="mascotte ', 'style="width:90px;height:90px" class="mascotte ') + '</div>' +
        '<h1 class="centre">Bienvenue ' + eclats() + '</h1>' +
        '<p class="centre doux" style="margin-bottom:16px">Moi c\'est Pépite. On règle ton appli en 5 petites étapes.</p>' +
        '<label class="champ"><span>Ton prénom</span><input type="text" id="prenom" autocomplete="given-name" value="' + esc(p.prenom) + '"></label>' +
        '<div class="champ"><span>' + t("theme") + '</span>' + choixThemes() + '</div>';
    }
    if (n === 2) {
      html += '<h1>💊 Tes traitements</h1>' +
        '<div class="bulle-prive">🔒 <span>' + t("prive") + '</span></div>' +
        '<p class="doux" style="margin-bottom:12px">Écris le nom si tu veux, c\'est facultatif.</p>';
      e.traitements.forEach(function (tr) {
        html += '<div class="carte liseree" data-traitement="' + esc(tr.id) + '">' +
          interrupteur("actif-" + tr.id, '<b>' + esc(tr.libelle) + '</b>', tr.actif) +
          '<label class="champ"><span>Heure</span><input type="time" data-champ="heure" value="' + esc(tr.heure) + '"></label>' +
          '<label class="champ"><span>Nom (facultatif)</span><input type="text" data-champ="nom" value="' + esc(tr.nom) + '"></label>' +
          '<div class="champ"><span>Jours</span>' + pucesJours("j-" + tr.id, tr.jours) + '</div></div>';
      });
    }
    if (n === 3) {
      html += '<h1>📄 Ton ordonnance</h1>' +
        '<p style="margin-bottom:14px">Elle se renouvelle tous les 28 jours. Je te préviens 5 jours avant, puis la veille.</p>' +
        '<label class="champ"><span>Date du dernier renouvellement</span><input type="date" id="ordo" value="' + esc(e.ordonnance.derniere) + '"></label>';
    }
    if (n === 4) {
      html += '<h1>🌙 Ta soirée</h1>' +
        '<label class="champ"><span>Heure du coucher</span><input type="time" id="coucher" value="' + esc(p.coucher) + '">' +
        '<small>Je te rappelle de poser les écrans 1 h 30 avant.</small></label>' +
        '<div class="champ"><span>' + t("jours_cours") + '</span>' + pucesJours("cours", p.joursCours) +
        '<small>Pour le traitement de midi, je me base sur ces jours.</small></div>';
    }
    if (n === 5) {
      html += '<h1>💗 Ta personne de confiance</h1>' +
        '<p style="margin-bottom:14px">Quelqu\'un que tu peux appeler en un geste quand ça ne va pas.</p>' +
        '<label class="champ"><span>Prénom</span><input type="text" id="cnom" value="' + esc(p.contactNom) + '"></label>' +
        '<label class="champ"><span>Numéro</span><input type="tel" id="ctel" value="' + esc(p.contactTel) + '"></label>';
    }
    return html + piedBienvenue(n);
  }, { sansBarre: true });

  // Enregistre ce qui a été saisi à l'étape n du premier lancement.
  function lireEtape(n) {
    var e = D.etat, p = e.profil;
    if (n === 1) p.prenom = document.getElementById("prenom").value.trim();
    if (n === 2) {
      e.traitements.forEach(function (tr) {
        var bloc = vue.querySelector('[data-traitement="' + tr.id + '"]');
        if (!bloc) return;
        tr.actif = document.getElementById("actif-" + tr.id).getAttribute("aria-checked") === "true";
        tr.heure = bloc.querySelector('[data-champ="heure"]').value || tr.heure;
        tr.nom = bloc.querySelector('[data-champ="nom"]').value.trim();
        tr.jours = lirePuces(bloc, "j-" + tr.id);
      });
    }
    if (n === 3) {
      var d = document.getElementById("ordo").value;
      e.ordonnance.derniere = d;
      e.ordonnance.actif = !!d;
    }
    if (n === 4) {
      p.coucher = document.getElementById("coucher").value || p.coucher;
      var avant = p.joursCours.join();
      p.joursCours = lirePuces(vue, "cours");
      // Le traitement de midi suit les jours de cours, s'il n'a pas été réglé autrement.
      var midi = e.traitements.filter(function (tr) { return tr.id === "midi"; })[0];
      if (midi && midi.jours.join() === avant) midi.jours = p.joursCours.slice();
    }
    if (n === 5) {
      p.contactNom = document.getElementById("cnom").value.trim();
      p.contactTel = document.getElementById("ctel").value.trim();
    }
    D.sauver();
  }
  function finBienvenue() {
    D.etat.bienvenueFaite = true;
    D.etat.calendrier.modifie = true;
    D.sauver();
    Fete.bravo(null, "grande");
    location.hash = "#/rappels/calendrier";
  }

  // ---------- Moi ----------
  route(/^\/moi$/, function () {
    var e = D.etat, p = e.profil;
    var html = '<div class="haut"><span></span>' + boutonSos() + '</div>' +
      '<div class="carte message">' + mascotte() + '<p><b style="font-family:var(--titre);font-size:1.3rem">' +
      esc(p.prenom || t("moi_titre")) + '</b><small>' + texteSerie() + '</small></p></div>';

    html += '<h2>🎨 ' + t("theme") + '</h2>' + choixThemes();
    html += '<h2>🖼️ ' + t("fond") + '</h2>' + choixFonds();

    html += '<h2>⚙️ ' + t("reglages") + '</h2><div class="carte">';
    html += '<div class="champ"><span>' + t("taille_texte") + '</span><div class="segments">' +
      [[1, "A"], [1.15, "A+"], [1.3, "A++"]].map(function (x) {
        return '<button data-action="taille" data-taille="' + x[0] + '" aria-pressed="' + (p.tailleTexte === x[0]) + '">' + x[1] + '</button>';
      }).join("") + '</div></div>';
    html += '<div class="champ"><span>' + t("main") + '</span><div class="segments">' +
      ['droite', 'gauche'].map(function (m) {
        return '<button data-action="main" data-main="' + m + '" aria-pressed="' + (p.main === m) + '">' + (m === "droite" ? "✋ " + t("main_droite") : "🤚 " + t("main_gauche")) + '</button>';
      }).join("") + '</div></div>';
    html += interrupteur("sw-sons", "🔔 " + t("sons"), p.sons);
    html += interrupteur("sw-discret", "🔒 Titres discrets dans le Calendrier", p.calTitresDiscrets,
      "« Traitement du matin » au lieu du nom du médicament.");
    html += '</div>';

    html += '<h2>💗 ' + t("contact") + '</h2><div class="carte">' +
      '<label class="champ"><span>Prénom</span><input type="text" id="cnom" value="' + esc(p.contactNom) + '"></label>' +
      '<label class="champ"><span>Numéro</span><input type="tel" id="ctel" value="' + esc(p.contactTel) + '"></label>' +
      '<button class="btn large" data-action="contact">✓ ' + t("enregistrer") + '</button></div>';

    html += '<h2>💾 ' + t("donnees") + '</h2><div class="carte">' +
      '<p class="doux petit" style="margin-bottom:10px">Tes données sont seulement dans ce téléphone. Fais une sauvegarde de temps en temps (dans Fichiers ou iCloud).' +
      (e.derniereSauvegarde ? '<br>Dernière : ' + Dt.dateCourte(Dt.versDate(e.derniereSauvegarde)) + '.' : '') + '</p>' +
      '<button class="btn plein large" data-action="sauvegarder">💾 ' + t("sauvegarder") + '</button>' +
      '<label class="btn large" style="margin-top:10px">📂 ' + t("restaurer") + '<input type="file" id="fichier-restaurer" accept=".json,application/json" hidden></label>' +
      '<button class="btn discret large" style="margin-top:10px" data-action="effacer">🗑️ ' + t("tout_effacer") + '</button></div>';

    html += '<p class="centre doux petit" id="version" style="margin-top:20px">Mely</p>';
    return html;
  }, { onglet: "moi", apres: afficherVersion });

  // La version affichée = le nom du cache du service worker (donc la constante VERSION de sw.js).
  function afficherVersion() {
    if (!window.caches) return;
    caches.keys().then(function (cles) {
      var c = cles.filter(function (k) { return k.indexOf("mely-") === 0; })[0];
      var el = document.getElementById("version");
      if (el && c) el.textContent = "Mely · version " + c.replace("mely-", "");
    }).catch(function () {});
  }

  // ---------- Sauvegarde / restauration ----------
  function sauvegarder() {
    var nom = "mely-sauvegarde-" + Dt.cleJour() + ".json";
    var contenu = D.exporterJSON();
    var fichier = new File([contenu], nom, { type: "application/json" });
    function noter() { D.etat.derniereSauvegarde = Dt.cleJour(); D.sauver(); toast("Sauvegarde prête ✓"); }
    if (navigator.canShare && navigator.canShare({ files: [fichier] })) {
      navigator.share({ files: [fichier] }).then(noter).catch(function () {});
    } else {
      var url = URL.createObjectURL(fichier);
      var a = document.createElement("a");
      a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      noter();
    }
  }
  function restaurer(fichier) {
    var lecteur = new FileReader();
    lecteur.onload = function () {
      var ok = false;
      try { ok = D.importerJSON(lecteur.result); } catch (e) { ok = false; }
      if (ok) { appliquerApparence(); toast("Données restaurées ✓"); rendre(); }
      else toast("Ce fichier n'est pas une sauvegarde de Mely.");
    };
    lecteur.readAsText(fichier);
  }

  // ---------- Toutes les actions (un seul écouteur) ----------
  var actions = {
    aller: function (el) { location.hash = el.dataset.vers; },
    retour: function () { if (history.length > 1) history.back(); else location.hash = "#/aujourdhui"; },
    basculer: function (el) { el.setAttribute("aria-pressed", String(el.getAttribute("aria-pressed") !== "true")); },
    "basculer-switch": function (el) {
      var v = el.getAttribute("aria-checked") !== "true";
      el.setAttribute("aria-checked", String(v));
      if (el.id === "sw-sons") { D.etat.profil.sons = v; D.sauver(); if (v) Fete.son("petit"); }
      if (el.id === "sw-discret") { D.etat.profil.calTitresDiscrets = v; D.etat.calendrier.modifie = true; D.sauver(); }
    },
    "continuer-safari": function () { sessionStorage.setItem("mely-safari", "oui"); location.hash = "#/bienvenue/1"; },

    prise: function (el) {
      var j = D.jour(), id = el.dataset.id;
      var fait = el.getAttribute("aria-checked") !== "true";
      if (fait) { var n = new Date(); j.prises[id] = Dt.deux(n.getHours()) + ":" + Dt.deux(n.getMinutes()); }
      else delete j.prises[id];
      D.sauver();
      el.setAttribute("aria-checked", String(fait));
      el.querySelector(".case").textContent = fait ? "✓" : "";
      var tout = majToutFait();
      majSerie();
      if (fait) Fete.bravo(el.querySelector(".case"), tout ? "grande" : "petite");
    },
    "ordonnance-faite": function (el) {
      D.etat.ordonnance.derniere = Dt.cleJour();
      D.jour().ordonnance = true;
      D.etat.calendrier.modifie = true;
      D.sauver();
      Fete.bravo(el, "grande");
      toast("Noté ! Pense à mettre ton Calendrier à jour.");
      setTimeout(rendre, 900);
    },

    theme: function (el) {
      D.etat.profil.theme = el.dataset.theme; D.sauver(); appliquerApparence();
      vue.querySelectorAll('[data-action="theme"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    },
    fond: function (el) {
      D.etat.profil.fond = el.dataset.fond; D.sauver(); appliquerApparence();
      vue.querySelectorAll('[data-action="fond"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    },
    taille: function (el) {
      D.etat.profil.tailleTexte = +el.dataset.taille; D.sauver(); appliquerApparence();
      vue.querySelectorAll('[data-action="taille"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    },
    main: function (el) {
      D.etat.profil.main = el.dataset.main; D.sauver();
      vue.querySelectorAll('[data-action="main"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    },
    contact: function () {
      D.etat.profil.contactNom = document.getElementById("cnom").value.trim();
      D.etat.profil.contactTel = document.getElementById("ctel").value.trim();
      D.sauver(); toast("Enregistré ✓");
    },
    sauvegarder: sauvegarder,
    effacer: function () {
      if (!confirm("Effacer toutes tes données de ce téléphone ? Fais une sauvegarde avant si tu veux les garder.")) return;
      if (!confirm("Sûre ? Cette action ne peut pas être annulée.")) return;
      D.toutEffacer(); appliquerApparence(); location.hash = "#/bienvenue/1"; rendre();
    },

    respirer: function (el) {
      vue.querySelectorAll('[data-action="respirer"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
      lancerRespiration(+el.dataset.min);
    },

    "bienvenue-suivant": function (el) {
      var n = +el.dataset.etape;
      lireEtape(n);
      if (n === NB_ETAPES) finBienvenue(); else location.hash = "#/bienvenue/" + (n + 1);
    },
    "bienvenue-passer": function (el) {
      var n = +el.dataset.etape;
      if (n === 1) lireEtape(1);   // le thème est déjà choisi, on garde aussi le prénom
      location.hash = "#/bienvenue/" + (n + 1);
    }
  };

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-action]");
    if (!el) return;
    var a = actions[el.dataset.action] || Rappels.actions[el.dataset.action];
    if (a) { ev.preventDefault(); a(el, ev); }
  });
  document.addEventListener("change", function (ev) {
    if (ev.target.id === "fichier-restaurer" && ev.target.files[0]) restaurer(ev.target.files[0]);
  });
  window.addEventListener("hashchange", function () { arreterRespiration(); rendre(); });

  // Quand on revient dans l'appli après minuit, l'écran du jour se met à jour.
  var jourAffiche = Dt.cleJour();
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && Dt.cleJour() !== jourAffiche) { jourAffiche = Dt.cleJour(); rendre(); }
  });

  // ---------- Démarrage ----------
  D.charger();
  appliquerApparence();

  window.App = {
    esc: esc, mascotte: mascotte, enTete: enTete, boutonSos: boutonSos, toast: toast, route: route, rendre: rendre,
    pucesJours: pucesJours, lirePuces: lirePuces, interrupteur: interrupteur, joursEnTexte: joursEnTexte, vue: vue
  };
  window.addEventListener("DOMContentLoaded", rendre);
  if (document.readyState !== "loading") setTimeout(rendre, 0);

  // ---------- Service worker (hors ligne) ----------
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
    var dejaControle = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (dejaControle) toast("Nouvelle version installée ✨");
      dejaControle = true;
    });
  }
})();
