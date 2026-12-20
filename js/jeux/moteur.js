// Moteur commun des jeux : liste des jeux, niveau qui s'adapte tout seul, main choisie,
// historique, comparaison avec soi-même uniquement, petit graphique, séance du jour (3 jeux).
// Chaque jeu s'enregistre avec Jeux.ajouter({ id, famille, titre, ico, consigne, lancer }).
// lancer(zone, ctx) : ctx = { niveau, main, court, fin(resultat), nettoyer(fn) }
// resultat = { score: 0-100, mesures: [{ nom, texte }], principal: "précision" }

(function () {
  var D = window.Donnees, Dt = window.Dates;
  var JEUX = {}, ORDRE = [];
  var FAMILLES = [
    { id: "precision", titre: "Précision du doigt", ico: "🎯" },
    { id: "ecriture", titre: "Écriture", ico: "✍️" },
    { id: "rythme", titre: "Rythme et deux mains", ico: "🥁" },
    { id: "chiffres", titre: "Chiffres", ico: "🔢" }
  ];
  var NIVEAU_MAX = 10;

  function ajouter(jeu) { JEUX[jeu.id] = jeu; ORDRE.push(jeu.id); }
  function esc(s) { return App.esc(s); }

  // ---------- Données de progression ----------
  function stats(id) {
    var j = D.etat.jeux || (D.etat.jeux = {});
    if (!j[id]) j[id] = { niveau: 1, seances: [] };
    return j[id];
  }
  // Le niveau monte si c'est réussi, baisse un peu si c'était trop dur. Jamais affiché comme une note.
  function adapter(id, score) {
    var s = stats(id);
    if (score >= 80) s.niveau = Math.min(NIVEAU_MAX, s.niveau + 1);
    else if (score < 45) s.niveau = Math.max(1, s.niveau - 1);
    return s.niveau;
  }
  function enregistrerResultat(id, res, main) {
    var s = stats(id);
    s.seances.push({ date: Dt.cleJour(), heure: Date.now(), score: Math.round(res.score), main: main, niveau: s.niveau });
    if (s.seances.length > 200) s.seances = s.seances.slice(-200);
    var avant = s.niveau;
    adapter(id, res.score);
    D.jour().jeu = true;
    D.sauver();
    return { avant: avant, apres: s.niveau };
  }

  // Comparaison avec elle-même : depuis lundi, sinon depuis la dernière fois. Jamais négatif.
  function comparaison(id, score) {
    var s = stats(id).seances;
    if (s.length < 2) return "Première fois : c'est ton point de départ ✨";
    var lundi = Dt.ajouterJours(new Date(), -((new Date().getDay() + 6) % 7));
    var cleLundi = Dt.cleJour(lundi);
    var precedentes = s.slice(0, -1);
    var semaine = precedentes.filter(function (x) { return x.date >= cleLundi; });
    var ref = semaine.length ? semaine[0] : precedentes[precedentes.length - 1];
    var depuis = semaine.length ? (Dt.cleJour() === cleLundi ? "depuis ce matin" : "depuis lundi") : "depuis la dernière fois";
    var diff = Math.round(score - ref.score);
    if (diff > 0) return "+" + diff + " % " + depuis + " 🚀";
    if (diff === 0) return "Aussi bien que " + depuis.replace("depuis ", "") + ". Régulière 💪";
    return "Chaque essai entraîne ton cerveau. Continue à ton rythme 🌱";
  }

  // Petit graphique : les 12 derniers scores.
  function graphique(id) {
    var s = stats(id).seances.slice(-12);
    if (s.length < 2) return "";
    var l = 300, h = 80, pas = l / (s.length - 1);
    var pts = s.map(function (x, i) { return [Math.round(i * pas), Math.round(h - 8 - (x.score / 100) * (h - 16))]; });
    return '<svg class="graphique" viewBox="-6 0 312 ' + h + '" role="img" aria-label="Tes derniers scores">' +
      '<polyline points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
      pts.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === pts.length - 1 ? 6 : 4) + '" fill="' + (i === pts.length - 1 ? "#ffc93c" : "var(--accent)") + '"/>'; }).join("") +
      '</svg>';
  }

  function etoiles(score) {
    var n = score >= 85 ? 3 : score >= 60 ? 2 : 1;   // toujours au moins une étoile
    return '<span class="etoiles" aria-label="' + n + ' étoiles sur 3">' + "★★★".slice(0, n) + '<span class="vides">' + "★★★".slice(n) + '</span></span>';
  }

  // ---------- Exécution d'un jeu ----------
  var nettoyages = [];
  function arreter() { nettoyages.forEach(function (f) { try { f(); } catch (e) {} }); nettoyages = []; }

  function lancerJeu(id, zone, options, quandFini) {
    arreter();
    var jeu = JEUX[id];
    zone.innerHTML = "";
    zone.className = "zone-jeu";
    var ctx = {
      niveau: stats(id).niveau,
      main: D.etat.profil.main,
      court: !!options.court,
      nettoyer: function (f) { nettoyages.push(f); },
      fin: function (res) {
        arreter();
        res.score = Math.max(0, Math.min(100, res.score));
        var niv = enregistrerResultat(id, res, ctx.main);
        quandFini(res, niv);
      }
    };
    jeu.lancer(zone, ctx);
  }

  function carteResultat(id, res, niv) {
    var h = '<div class="carte liseree resultat">' +
      '<div class="message">' + App.mascotte("joie") + '<p><b style="font-family:var(--titre);font-size:1.3rem">' +
      (res.score >= 85 ? "Excellent !" : res.score >= 60 ? "Bien joué !" : "C'est fait, bravo d'avoir essayé !") + '</b><br>' + etoiles(res.score) + '</p></div>' +
      '<p class="progres">' + comparaison(id, res.score) + '</p><ul class="mesures">' +
      (res.mesures || []).map(function (m) { return '<li><span>' + m.nom + '</span><b>' + m.texte + '</b></li>'; }).join("") + '</ul>' +
      graphique(id);
    if (niv && niv.apres > niv.avant) h += '<p class="doux petit">Tu passes au niveau ' + niv.apres + ' pour la prochaine fois.</p>';
    if (niv && niv.apres < niv.avant) h += '<p class="doux petit">On ajuste un peu la difficulté pour la prochaine fois.</p>';
    return h + '</div>';
  }

  // ---------- Écran Jeux (accueil de la section) ----------
  function choixMain() {
    var m = D.etat.profil.main;
    return '<div class="segments choix-main" role="group" aria-label="Main utilisée">' +
      '<button data-action="jeu-main" data-main="droite" aria-pressed="' + (m === "droite") + '">✋ Main droite</button>' +
      '<button data-action="jeu-main" data-main="gauche" aria-pressed="' + (m === "gauche") + '">🤚 Main gauche</button></div>';
  }

  App.route(/^\/jeux$/, function () {
    var h = '<div class="haut"><span></span>' + App.boutonSos() + '</div>' +
      '<h1>🎯 ' + t("onglet_jeux") + '</h1>' +
      '<button class="btn-brille" data-action="aller" data-vers="#/jeux/seance"><span>✨ Ma séance du jour · 5 min</span></button>' +
      '<p class="doux petit" style="margin:-6px 0 12px">3 petits exercices variés, enchaînés. La difficulté s\'adapte à toi.</p>' +
      choixMain();
    FAMILLES.forEach(function (f) {
      h += '<h2>' + f.ico + ' ' + f.titre + '</h2><div class="grille-jeux">';
      ORDRE.filter(function (id) { return JEUX[id].famille === f.id; }).forEach(function (id) {
        var j = JEUX[id], s = stats(id), dernier = s.seances[s.seances.length - 1];
        h += '<a class="carte-jeu" href="#/jeux/j/' + id + '"><span class="deco-jeu" aria-hidden="true">' + j.ico + '</span>' +
          '<b>' + j.titre + '</b><small>Niveau ' + s.niveau + (dernier ? ' · ' + "★★★".slice(0, dernier.score >= 85 ? 3 : dernier.score >= 60 ? 2 : 1) : '') + '</small></a>';
      });
      h += '</div>';
    });
    h += '<p class="doux petit" style="margin-top:16px">Ici on entraîne le geste et le sens des nombres. Partout ailleurs, la calculatrice est toujours autorisée.</p>';
    return h;
  }, { onglet: "jeux" });

  // ---------- Un jeu seul ----------
  App.route(/^\/jeux\/j\/(\w+)$/, function (id) {
    var j = JEUX[id];
    if (!j) { location.replace("#/jeux"); return null; }
    return '<div class="haut"><button class="btn-retour" data-action="aller" data-vers="#/jeux">‹ Jeux</button>' + App.boutonSos() + '</div>' +
      '<h1 class="titre-jeu">' + j.ico + ' ' + j.titre + '</h1>' +
      '<div id="ecran-jeu"><div class="carte consigne"><p>' + j.consigne + '</p></div>' +
      (j.options ? j.options(esc) : '') + choixMain() +
      '<button class="btn plein large" style="margin-top:14px" data-action="jeu-commencer" data-id="' + id + '">▶ Commencer</button></div>';
  }, { sansBarre: true });

  function jouerSeul(id) {
    var ecran = document.getElementById("ecran-jeu");
    var zone = document.createElement("div");
    ecran.innerHTML = "";
    ecran.appendChild(zone);
    lancerJeu(id, zone, {}, function (res, niv) {
      ecran.innerHTML = carteResultat(id, res, niv) +
        '<div class="rangee"><button class="btn plein" data-action="jeu-rejouer" data-id="' + id + '">↺ Encore</button>' +
        '<button class="btn" data-action="aller" data-vers="#/jeux">🎯 Autre jeu</button></div>';
      Fete.bravo(ecran.querySelector(".resultat"), res.score >= 60 ? "grande" : "petite");
    });
  }

  // ---------- Séance du jour : 3 jeux de familles différentes ----------
  function choisirSeance() {
    // Tourne chaque jour : un jeu de geste, un jeu de chiffres, un autre jeu de geste.
    var n = Dt.ecartJours(new Date(2026, 0, 1), new Date());
    function parFamille(f, decalage) {
      var ids = ORDRE.filter(function (id) { return JEUX[id].famille === f; });
      return ids[(n + decalage) % ids.length];
    }
    var gestes = ["precision", "ecriture", "rythme"];
    var g1 = gestes[n % 3], g2 = gestes[(n + 1) % 3];
    return [parFamille(g1, 0), parFamille("chiffres", 0), parFamille(g2, 1)];
  }

  var seance = null;
  App.route(/^\/jeux\/seance$/, function () {
    seance = { liste: choisirSeance(), i: 0, resultats: [] };
    return '<div class="haut"><button class="btn-retour" data-action="aller" data-vers="#/jeux">‹ Arrêter</button>' + App.boutonSos() + '</div>' +
      '<div id="ecran-jeu"></div>';
  }, { sansBarre: true, apres: function () { etapeSeance(); } });

  function etapeSeance() {
    var ecran = document.getElementById("ecran-jeu");
    if (!ecran || !seance) return;
    if (seance.i >= seance.liste.length) return finSeance(ecran);
    var id = seance.liste[seance.i], j = JEUX[id];
    ecran.innerHTML = '<div class="points">' + seance.liste.map(function (x, k) { return '<i class="' + (k === seance.i ? "ici" : "") + '"></i>'; }).join("") + '</div>' +
      '<p class="doux centre">Exercice ' + (seance.i + 1) + ' sur ' + seance.liste.length + '</p>' +
      '<h1 class="titre-jeu">' + j.ico + ' ' + j.titre + '</h1>' +
      '<div class="carte consigne"><p>' + j.consigne + '</p></div>' + choixMain() +
      '<button class="btn plein large" style="margin-top:14px" data-action="seance-go">▶ C\'est parti</button>';
  }
  function jouerEtapeSeance() {
    var ecran = document.getElementById("ecran-jeu");
    var id = seance.liste[seance.i];
    var zone = document.createElement("div");
    ecran.innerHTML = '<p class="doux centre petit">' + JEUX[id].ico + ' ' + JEUX[id].titre + ' · ' + (seance.i + 1) + '/' + seance.liste.length + '</p>';
    ecran.appendChild(zone);
    lancerJeu(id, zone, { court: true }, function (res, niv) {
      seance.resultats.push({ id: id, res: res });
      ecran.innerHTML = carteResultat(id, res, niv) +
        '<button class="btn plein large" data-action="seance-suivant">' + (seance.i + 1 < seance.liste.length ? "Exercice suivant ›" : "Voir mon bilan ✨") + '</button>';
      Fete.bravo(ecran.querySelector(".resultat"), "petite");
    });
  }
  function finSeance(ecran) {
    D.jour().seance = true; D.sauver();
    var moyenne = Math.round(seance.resultats.reduce(function (a, r) { return a + r.res.score; }, 0) / Math.max(1, seance.resultats.length));
    ecran.innerHTML = '<div class="carte liseree resultat centre"><div style="display:flex;justify-content:center">' +
      App.mascotte("joie").replace('class="mascotte ', 'style="width:96px;height:96px" class="mascotte ') + '</div>' +
      '<h1>Séance terminée ' + etoiles(moyenne) + '</h1><p>Tu as fait tes 3 exercices. C\'est exactement comme ça qu\'on progresse.</p></div>' +
      '<div class="carte"><ul class="mesures">' + seance.resultats.map(function (r) {
        return '<li><span>' + JEUX[r.id].ico + ' ' + JEUX[r.id].titre + '</span><b>' + Math.round(r.res.score) + ' %</b></li>';
      }).join("") + '</ul></div>' +
      '<div class="rangee"><button class="btn plein" data-action="aller" data-vers="#/aujourdhui">🏠 Accueil</button>' +
      '<button class="btn" data-action="aller" data-vers="#/jeux">🎯 Autres jeux</button></div>';
    Fete.bravo(ecran.querySelector(".resultat"), "grande");
    seance = null;
  }

  // ---------- Outils partagés par les jeux ----------

  // Crée un canvas net sur écran Retina, à la largeur de la zone.
  function canvas(zone, hauteur, classe) {
    var cv = document.createElement("canvas");
    cv.className = "toile " + (classe || "");
    zone.appendChild(cv);
    var l = zone.clientWidth || 340;
    var h = Math.round(hauteur || Math.min(window.innerHeight * 0.58, 520));
    var r = window.devicePixelRatio || 1;
    cv.width = Math.round(l * r); cv.height = Math.round(h * r);
    cv.style.width = l + "px"; cv.style.height = h + "px";
    var c = cv.getContext("2d");
    c.setTransform(r, 0, 0, r, 0, 0);
    return { cv: cv, c: c, l: l, h: h };
  }
  function pointeur(cv, ev) {
    var r = cv.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top, t: performance.now() };
  }
  // Couleurs du thème lues dans le CSS (pour dessiner dans les canvas).
  function couleur(nom) {
    return getComputedStyle(document.body).getPropertyValue("--" + nom).trim() || "#fff";
  }
  function moyenne(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function ecartType(a) {
    var m = moyenne(a);
    return Math.sqrt(moyenne(a.map(function (x) { return (x - m) * (x - m); })));
  }
  function duree(sec) {
    sec = Math.round(sec);
    return sec < 60 ? sec + " s" : Math.floor(sec / 60) + " min " + (sec % 60 ? (sec % 60) + " s" : "");
  }
  function hasard(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function melanger(t) {
    for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = t[i]; t[i] = t[j]; t[j] = x; }
    return t;
  }
  // Barre de progression discrète (pas de chrono) : « 3 sur 8 ».
  function avancement(zone, total) {
    var p = document.createElement("div");
    p.className = "avancement";
    zone.appendChild(p);
    function maj(n) {
      p.innerHTML = '<span style="transform:scaleX(' + (n / total) + ')"></span>';
      p.setAttribute("aria-label", n + " sur " + total);
    }
    maj(0);
    return maj;
  }
  // Petit son doux de réussite (jamais de son d'erreur).
  function ding() { Fete.son("petit"); }

  // ---------- Actions ----------
  var actions = {
    "jeu-main": function (el) {
      D.etat.profil.main = el.dataset.main; D.sauver();
      document.querySelectorAll('[data-action="jeu-main"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    },
    "jeu-commencer": function (el) { jouerSeul(el.dataset.id); },
    "jeu-rejouer": function (el) { App.rendre(); setTimeout(function () { jouerSeul(el.dataset.id); }, 0); },
    "seance-go": function () { jouerEtapeSeance(); },
    "seance-suivant": function () { seance.i++; etapeSeance(); window.scrollTo(0, 0); }
  };

  window.Jeux = {
    ajouter: ajouter, arreter: arreter, actions: actions, stats: stats, JEUX: JEUX,
    outils: { canvas: canvas, pointeur: pointeur, couleur: couleur, moyenne: moyenne, ecartType: ecartType, duree: duree,
      hasard: hasard, melanger: melanger, avancement: avancement, ding: ding }
  };
})();
