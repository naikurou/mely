// Écriture : tracer au doigt des formes, chiffres, lettres latines et arabes sur un modèle.
// Le point de départ (numéroté) et le sens du trait (flèche) sont indiqués.
// Mesures : recouvrement du modèle, précision du trait, fluidité, sens.
// Les modèles sont SIMPLIFIÉS (tracés dans une grille 100 × 100) : à montrer à l'ergothérapeute.

(function () {
  var O = Jeux.outils;

  // Chaque modèle = liste de traits (chemins SVG), dans l'ordre où on les écrit.
  var MODELES = {
    formes: [
      { nom: "Trait", traits: ["M15 50 L85 50"] },
      { nom: "Vague", traits: ["M8 50 Q22 22 36 50 T64 50 T92 50"] },
      { nom: "Rond", traits: ["M50 14 C28 14 16 32 16 50 C16 70 30 86 50 86 C70 86 84 70 84 50 C84 30 72 14 50 14"] },
      { nom: "Carré", traits: ["M20 20 L80 20 L80 80 L20 80 L20 20"] },
      { nom: "Triangle", traits: ["M50 14 L86 82 L14 82 L50 14"] },
      { nom: "Boucles", traits: ["M8 68 C22 68 30 26 20 26 C10 26 14 68 34 68 C48 68 56 26 46 26 C36 26 40 68 60 68 C74 68 82 26 72 26 C62 26 66 68 92 68"] },
      { nom: "Créneaux", traits: ["M8 70 L8 34 L30 34 L30 70 L52 70 L52 34 L74 34 L74 70 L92 70"] },
      { nom: "Spirale", traits: ["M50 50 C50 44 58 44 58 50 C58 58 44 60 42 50 C40 38 62 34 66 50 C70 68 38 72 32 50 C28 30 72 24 78 50"] }
    ],
    chiffres: [
      { nom: "0", traits: ["M50 12 C30 12 22 34 22 50 C22 70 32 88 50 88 C68 88 78 70 78 50 C78 32 70 12 50 12"] },
      { nom: "1", traits: ["M34 30 L56 12 L56 88"] },
      { nom: "2", traits: ["M27 30 C30 16 42 12 51 12 C66 12 74 22 72 35 C70 50 42 68 25 88 L78 88"] },
      { nom: "3", traits: ["M28 20 C38 10 70 10 70 28 C70 42 56 48 44 48 C60 48 74 56 74 70 C74 90 40 94 26 80"] },
      { nom: "4", traits: ["M58 12 L22 64 L80 64", "M62 38 L62 88"] },
      { nom: "5", traits: ["M36 12 L31 46 C46 38 72 40 72 64 C72 88 40 92 26 80", "M36 12 L72 12"] },
      { nom: "6", traits: ["M68 16 C56 10 30 14 26 46 C22 76 34 88 50 88 C66 88 74 76 74 64 C74 50 64 44 52 44 C38 44 28 54 27 62"] },
      { nom: "7", traits: ["M25 14 L75 14 L42 88", "M36 52 L66 52"] },
      { nom: "8", traits: ["M64 22 C60 12 40 10 35 20 C29 32 42 42 50 48 C62 56 72 64 68 77 C64 91 36 91 32 77 C28 64 40 56 50 48 C58 42 70 32 64 22"] },
      { nom: "9", traits: ["M72 32 C72 18 62 12 50 12 C36 12 28 22 28 34 C28 46 38 54 50 54 C62 54 72 46 72 32 L72 52 C72 72 62 88 40 88"] }
    ],
    lettres: [
      { nom: "a", traits: ["M68 44 C62 36 56 34 50 34 C38 34 30 46 30 58 C30 72 40 82 50 82 C60 82 68 72 68 60", "M68 34 L68 82"] },
      { nom: "c", traits: ["M70 42 C64 34 56 32 50 32 C36 32 28 46 28 58 C28 72 38 82 52 82 C60 82 66 78 70 72"] },
      { nom: "e", traits: ["M30 58 L70 58 C70 42 60 34 50 34 C38 34 30 46 30 58 C30 72 40 82 52 82 C60 82 66 78 70 72"] },
      { nom: "i", traits: ["M50 38 L50 82", "M50 20 L50 23"] },
      { nom: "l", traits: ["M50 10 L50 78 C50 84 54 86 62 84"] },
      { nom: "o", traits: ["M50 32 C36 32 28 44 28 57 C28 70 36 82 50 82 C64 82 72 70 72 57 C72 44 64 32 50 32"] },
      { nom: "n", traits: ["M32 34 L32 82", "M32 50 C36 38 44 34 52 34 C62 34 68 40 68 50 L68 82"] },
      { nom: "m", traits: ["M22 34 L22 82", "M22 50 C26 38 32 34 38 34 C46 34 50 40 50 48 L50 82", "M50 48 C52 38 58 34 64 34 C72 34 78 40 78 48 L78 82"] },
      { nom: "u", traits: ["M32 34 L32 66 C32 78 40 82 50 82 C60 82 68 76 68 66", "M68 34 L68 82"] },
      { nom: "s", traits: ["M68 40 C62 32 52 32 46 32 C36 32 30 38 32 46 C34 56 66 56 68 68 C70 78 60 84 50 84 C40 84 32 80 30 74"] },
      { nom: "v", traits: ["M28 34 L50 82 L72 34"] },
      { nom: "r", traits: ["M36 34 L36 82", "M36 52 C40 40 48 34 62 36"] }
    ],
    // Lettres arabes, forme isolée, écrites de droite à gauche. Points = petits traits.
    arabes: [
      { nom: "ا", son: "alif", traits: ["M50 12 L50 86"] },
      { nom: "ب", son: "bā’", traits: ["M84 40 C86 60 78 66 64 66 L36 66 C22 66 14 60 16 42", "M50 82 L50 85"] },
      { nom: "ت", son: "tā’", traits: ["M84 52 C86 70 78 76 64 76 L36 76 C22 76 14 70 16 52", "M58 40 L58 43", "M42 40 L42 43"] },
      { nom: "ث", son: "thā’", traits: ["M84 56 C86 74 78 80 64 80 L36 80 C22 80 14 74 16 56", "M50 28 L50 31", "M58 42 L58 45", "M42 42 L42 45"] },
      { nom: "ن", son: "nūn", traits: ["M78 40 C84 62 74 80 50 80 C26 80 16 62 22 40", "M50 50 L50 53"] },
      { nom: "د", son: "dāl", traits: ["M42 28 C52 38 62 48 62 58 C62 68 52 70 32 68"] },
      { nom: "ذ", son: "dhāl", traits: ["M42 34 C52 44 62 54 62 64 C62 74 52 76 32 74", "M42 16 L42 19"] },
      { nom: "ر", son: "rā’", traits: ["M64 32 C66 48 60 62 50 72 C44 78 36 82 24 84"] },
      { nom: "ز", son: "zāy", traits: ["M64 38 C66 54 60 66 50 74 C44 80 36 84 24 86", "M64 20 L64 23"] },
      { nom: "و", son: "wāw", traits: ["M58 50 C68 44 70 32 62 28 C54 24 46 32 50 40 C56 48 64 52 62 62 C60 74 48 82 28 84"] },
      { nom: "ل", son: "lām", traits: ["M70 12 L70 62 C70 78 60 86 48 86 C34 86 26 78 26 62"] },
      { nom: "س", son: "sīn", traits: ["M90 42 L90 52 C90 57 84 57 82 52 L82 44 L82 52 C82 57 76 57 74 52 L74 44 L74 56 C74 76 62 84 46 84 C30 84 18 74 18 58"] }
    ]
  };
  var CATEGORIES = [
    { id: "formes", nom: "Formes" }, { id: "chiffres", nom: "Chiffres" },
    { id: "lettres", nom: "Lettres" }, { id: "arabes", nom: "حروف · arabe" }
  ];

  // Échantillonne un chemin SVG en points (grâce au navigateur).
  var svgCache = {};
  function echantillonner(d) {
    if (svgCache[d]) return svgCache[d];
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.getElementById("svg-mesure");
    if (!svg) {
      svg = document.createElementNS(ns, "svg");
      svg.id = "svg-mesure"; svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
      svg.style.position = "absolute";
      document.body.appendChild(svg);
    }
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", d); svg.appendChild(p);
    var lg = p.getTotalLength(), pts = [];
    var n = Math.max(2, Math.ceil(lg / 1.5));
    for (var i = 0; i <= n; i++) { var q = p.getPointAtLength(lg * i / n); pts.push({ x: q.x, y: q.y }); }
    p.remove();
    return (svgCache[d] = pts);
  }

  function categorieChoisie(niveau) {
    var s = Jeux.stats("ecriture");
    if (s.categorie) return s.categorie;
    return niveau <= 2 ? "formes" : niveau <= 5 ? "chiffres" : "lettres";
  }

  Jeux.ajouter({
    id: "ecriture", famille: "ecriture", titre: "Tracer au doigt", ico: "✍️",
    consigne: "Pars du point ① et suis la flèche. Trace par-dessus le modèle, à ton rythme.",
    options: function () {
      var cat = Jeux.stats("ecriture").categorie || "";
      return '<div class="champ"><span>Je veux tracer</span><div class="puces">' +
        '<button data-action="ecr-cat" data-cat="" aria-pressed="' + !cat + '">✨ Au choix de Pépite</button>' +
        CATEGORIES.map(function (c) { return '<button data-action="ecr-cat" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + c.nom + '</button>'; }).join("") +
        '</div></div>';
    },
    lancer: function (zone, ctx) {
      var cat = categorieChoisie(ctx.niveau);
      var liste = O.melanger(MODELES[cat].slice()).slice(0, ctx.court ? 2 : 3);
      var tol = Math.max(5, 11 - ctx.niveau * 0.6);    // tolérance (en unités du modèle)
      var majAv = O.avancement(zone, liste.length);
      var titre = document.createElement("p");
      titre.className = "titre-modele";
      zone.appendChild(titre);
      var S = Math.round(Math.min(zone.clientWidth || 340, window.innerHeight * 0.5, 420));
      var conteneur = document.createElement("div");
      conteneur.className = "cadre-ecriture";
      zone.appendChild(conteneur);
      var t = O.canvas(conteneur, S, "toile-ecriture");
      var cv = t.cv, c = t.c, L = t.l;
      var k = L / 100, ox = 0, oy = (S - 100 * k) / 2;     // modèle 100×100 centré
      var boutons = document.createElement("div");
      boutons.className = "rangee";
      boutons.innerHTML = '<button class="btn" data-ecr="recommencer">↺ Recommencer</button><button class="btn plein" data-ecr="fini">✓ J\'ai fini</button>';
      zone.appendChild(boutons);
      var retour = document.createElement("p");
      retour.className = "retour-ecriture doux centre";
      zone.appendChild(retour);

      var i = 0, modele, pointsModele, traits, actif = false, scores = [], couvertures = [], fluidites = [], attente = false;

      function versEcran(p) { return { x: ox + p.x * k, y: oy + p.y * k }; }
      function versModele(p) { return { x: (p.x - ox) / k, y: (p.y - oy) / k, t: p.t }; }

      function charger() {
        modele = liste[i];
        pointsModele = modele.traits.map(echantillonner);
        traits = []; attente = false; retour.textContent = "";
        titre.innerHTML = cat === "arabes"
          ? 'Trace <span class="lettre-ar" lang="ar">' + modele.nom + '</span> <span class="doux">(' + modele.son + ')</span>'
          : 'Trace : <b>' + App.esc(modele.nom) + '</b>';
        boutons.querySelector('[data-ecr="fini"]').textContent = "✓ J'ai fini";
        dessiner();
      }

      function chemin(pts, largeur, coul, pointille) {
        c.beginPath();
        pts.forEach(function (p, j) { var e = versEcran(p); if (j) c.lineTo(e.x, e.y); else c.moveTo(e.x, e.y); });
        c.lineWidth = largeur; c.strokeStyle = coul; c.lineCap = "round"; c.lineJoin = "round";
        c.setLineDash(pointille ? [1, largeur * 3 + 6] : []);
        c.stroke(); c.setLineDash([]);
      }
      function dessiner(montrerCorrection) {
        c.clearRect(0, 0, L, S);
        // lignes d'écriture discrètes
        c.strokeStyle = O.couleur("trait"); c.lineWidth = 1;
        [34, 82].forEach(function (y) { var e = versEcran({ x: 0, y: y }); c.beginPath(); c.moveTo(0, e.y); c.lineTo(L, e.y); c.stroke(); });
        // aide selon le niveau : large bande pâle (débutant) → seulement pointillés (avancé)
        pointsModele.forEach(function (pts) {
          if (ctx.niveau <= 4 || montrerCorrection) chemin(pts, tol * 1.3 * k, O.couleur("carte-forte"));
          chemin(pts, 4, O.couleur("doux"), true);
        });
        // départs numérotés + flèches de sens
        pointsModele.forEach(function (pts, n) {
          var a = versEcran(pts[0]);
          if (pts.length > 6) {
            var j = Math.min(pts.length - 1, Math.round(pts.length * 0.14) + 3);
            var b = versEcran(pts[j]), b0 = versEcran(pts[j - 3]);
            var ang = Math.atan2(b.y - b0.y, b.x - b0.x);
            c.save(); c.translate(b.x, b.y); c.rotate(ang);
            c.beginPath(); c.moveTo(9, 0); c.lineTo(-7, -8); c.lineTo(-7, 8); c.closePath();
            c.fillStyle = "#ffc93c"; c.fill(); c.restore();
          }
          c.beginPath(); c.arc(a.x, a.y, 13, 0, 7); c.fillStyle = O.couleur("accent"); c.fill();
          c.fillStyle = O.couleur("sur-accent"); c.font = "bold 15px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(String(n + 1), a.x, a.y + 1);
        });
        // tracé de Melyna
        traits.forEach(function (tr) {
          c.beginPath();
          tr.forEach(function (p, j) { var e = versEcran(p); if (j) c.lineTo(e.x, e.y); else c.moveTo(e.x, e.y); });
          c.lineWidth = 7; c.strokeStyle = "#ffc93c"; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
        });
      }

      cv.addEventListener("pointerdown", function (ev) {
        if (attente) return;
        cv.setPointerCapture(ev.pointerId); actif = true;
        traits.push([versModele(O.pointeur(cv, ev))]);
        dessiner();
      });
      cv.addEventListener("pointermove", function (ev) {
        if (!actif) return;
        var evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
        evs.forEach(function (e) { traits[traits.length - 1].push(versModele(O.pointeur(cv, e))); });
        dessiner();
      });
      function lever() { actif = false; }
      cv.addEventListener("pointerup", lever);
      cv.addEventListener("pointercancel", lever);

      function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
      function evaluer() {
        var tousModele = [].concat.apply([], pointsModele);
        var tousUser = [].concat.apply([], traits);
        if (tousUser.length < 3) return null;
        var couverts = tousModele.filter(function (m) { return tousUser.some(function (u) { return dist(m, u) <= tol; }); }).length;
        var couverture = couverts / tousModele.length * 100;
        var justes = tousUser.filter(function (u) { return tousModele.some(function (m) { return dist(m, u) <= tol * 1.2; }); }).length;
        var precision = justes / tousUser.length * 100;
        // fluidité : vitesse régulière + pas trop de levers de doigt en plus
        var vitesses = [];
        traits.forEach(function (tr) {
          for (var j = 2; j < tr.length; j++) {
            var dt = tr[j].t - tr[j - 2].t;
            if (dt > 0) vitesses.push(dist(tr[j], tr[j - 2]) / dt);
          }
        });
        var m = O.moyenne(vitesses);
        var fluidite = Math.max(0, 100 - (m ? O.ecartType(vitesses) / m : 1) * 55 - Math.max(0, traits.length - pointsModele.length) * 10);
        // sens : chaque trait commence plutôt près du départ que de l'arrivée du trait modèle le plus proche
        var bonsSens = 0;
        traits.forEach(function (tr) {
          var meilleur = null, dm = 1e9;
          pointsModele.forEach(function (pts) {
            var d = O.moyenne(tr.filter(function (_, j) { return j % 4 === 0; }).map(function (u) {
              return Math.min.apply(null, pts.map(function (p) { return dist(p, u); }));
            }));
            if (d < dm) { dm = d; meilleur = pts; }
          });
          var a = meilleur[0], b = meilleur[meilleur.length - 1];
          if (dist(a, b) < 8 || dist(tr[0], a) <= dist(tr[0], b)) bonsSens++;
        });
        var sens = bonsSens / traits.length * 100;
        return { couverture: couverture, precision: precision, fluidite: fluidite, sens: sens,
          score: couverture * 0.45 + precision * 0.3 + fluidite * 0.15 + sens * 0.1 };
      }

      boutons.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-ecr]");
        if (!b) return;
        if (b.dataset.ecr === "recommencer") { if (!attente) { traits = []; dessiner(); retour.textContent = ""; } return; }
        if (attente) { suivant(); return; }
        var r = evaluer();
        if (!r) { retour.textContent = "Trace la forme avec ton doigt, puis touche « J'ai fini »."; return; }
        scores.push(r.score); couvertures.push(r.couverture); fluidites.push(r.fluidite);
        attente = true;
        dessiner(true);
        retour.innerHTML = "Recouvrement <b>" + Math.round(r.couverture) + " %</b> · Fluidité <b>" + Math.round(r.fluidite) + " %</b>" +
          (r.sens < 100 ? "<br>Astuce : pars du point ① et suis la flèche." : "");
        if (r.score >= 60) { O.ding(); Fete.confettis(cv, "petite"); }
        majAv(i + 1);
        b.textContent = i + 1 < liste.length ? "Suivant ›" : "Voir mon résultat ✨";
      });
      function suivant() {
        i++;
        if (i >= liste.length) {
          return ctx.fin({
            score: O.moyenne(scores),
            mesures: [
              { nom: "Recouvrement du modèle", texte: Math.round(O.moyenne(couvertures)) + " %" },
              { nom: "Fluidité", texte: Math.round(O.moyenne(fluidites)) + " %" },
              { nom: "Tracés", texte: liste.map(function (x) { return x.nom; }).join("  ") }
            ]
          });
        }
        charger();
      }
      charger();
    }
  });

  Object.assign(Jeux.actions, {
    "ecr-cat": function (el) {
      Jeux.stats("ecriture").categorie = el.dataset.cat; Donnees.sauver();
      document.querySelectorAll('[data-action="ecr-cat"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    }
  });

  window.MODELES_ECRITURE = MODELES;   // pour les tests
})();
