// Précision du doigt : suivre un chemin, toucher des cibles, glisser des formes.
// Aucune pénalité, aucun son d'erreur : quand le doigt sort, le trait pâlit, c'est tout.

(function () {
  var O = Jeux.outils;

  // =====================================================================
  // 1. LE CHEMIN : glisser le doigt entre deux bords, du départ à l'arrivée.
  //    Le chemin se resserre quand elle réussit (niveau).
  // =====================================================================
  Jeux.ajouter({
    id: "chemin", famille: "precision", titre: "Le chemin", ico: "〰️",
    consigne: "Pose ton doigt sur le rond ✦ et glisse jusqu'à l'étoile, sans toucher les bords. Tu peux lever le doigt et reprendre où tu étais.",
    lancer: function (zone, ctx) {
      var tours = ctx.court ? 2 : 3, tour = 0;
      var largeur = Math.max(26, 76 - ctx.niveau * 5);   // largeur du chemin en px
      var majAv = O.avancement(zone, tours);
      var t = O.canvas(zone, null, "toile-chemin");
      var cv = t.cv, c = t.c, L = t.l, H = t.h;
      var dedans = 0, total = 0, ecarts = [], debut = 0, tempsTotal = 0;
      var centre, trace, actif, fini, progres;

      // Chemin en serpentin vertical : courbe lisse échantillonnée en points.
      function nouveauChemin() {
        var amp = Math.min(L * 0.3, 40 + ctx.niveau * 6);
        var ondes = 1 + Math.min(2, Math.floor(ctx.niveau / 4)) + Math.random();
        var phase = Math.random() * Math.PI * 2;
        centre = [];
        var marge = largeur / 2 + 14;    // le départ et l'arrivée restent entiers dans le cadre
        for (var y = marge; y <= H - marge; y += 3) {
          var k = (y - marge) / (H - 2 * marge);
          centre.push({ x: L / 2 + amp * Math.sin(phase + k * ondes * Math.PI * 2) * Math.sin(k * Math.PI * 0.95 + 0.15), y: y });
        }
        trace = []; actif = false; fini = false; progres = 0; debut = 0;
        dessiner();
      }
      function distanceCentre(p) {
        var best = 1e9, idx = 0;
        for (var i = 0; i < centre.length; i++) {
          var dx = centre[i].x - p.x, dy = centre[i].y - p.y, d = dx * dx + dy * dy;
          if (d < best) { best = d; idx = i; }
        }
        return { d: Math.sqrt(best), i: idx };
      }
      function ligne(pts, epaisseur, coul, pointille) {
        c.beginPath();
        pts.forEach(function (p, i) { if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); });
        c.lineWidth = epaisseur; c.strokeStyle = coul; c.lineCap = "round"; c.lineJoin = "round";
        c.setLineDash(pointille ? [2, 10] : []);
        c.stroke(); c.setLineDash([]);
      }
      function dessiner() {
        c.clearRect(0, 0, L, H);
        ligne(centre, largeur + 8, O.couleur("accent"));          // les deux bords
        ligne(centre, largeur, O.couleur("carte-forte"));          // l'intérieur du chemin
        ligne(centre, 3, O.couleur("doux"), true);                 // repère central en pointillé
        var a = centre[0], b = centre[centre.length - 1];
        c.fillStyle = O.couleur("accent"); c.beginPath(); c.arc(a.x, a.y, Math.max(16, largeur / 2), 0, 7); c.fill();
        c.fillStyle = O.couleur("sur-accent"); c.font = "bold 18px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("✦", a.x, a.y + 1);
        c.fillStyle = "#ffc93c"; c.font = "30px sans-serif"; c.fillText("★", b.x, b.y);
        // trace du doigt : couleur vive dedans, pâle dehors
        for (var i = 1; i < trace.length; i++) {
          if (trace[i].saut) continue;
          c.beginPath(); c.moveTo(trace[i - 1].x, trace[i - 1].y); c.lineTo(trace[i].x, trace[i].y);
          c.lineWidth = 6; c.lineCap = "round";
          c.strokeStyle = trace[i].dedans ? "#ffc93c" : "rgba(255,255,255,.35)";
          c.stroke();
        }
      }
      function bas(ev) {
        if (fini) return;
        var p = O.pointeur(cv, ev), dc = distanceCentre(p);
        // On démarre sur le rond de départ, ou on reprend près de l'endroit où on s'était arrêté.
        var permis = trace.length ? dc.d < largeur && Math.abs(dc.i - progres) < 12 : dc.i < 6 && dc.d < largeur;
        if (!permis) return;
        cv.setPointerCapture(ev.pointerId);
        actif = true;
        if (!debut) debut = p.t;
        trace.push({ x: p.x, y: p.y, dedans: true, saut: true });
      }
      function bouge(ev) {
        if (!actif || fini) return;
        var p = O.pointeur(cv, ev), dc = distanceCentre(p);
        var est = dc.d <= largeur / 2;
        total++; if (est) dedans++;
        ecarts.push(Math.min(dc.d / (largeur / 2), 2));
        trace.push({ x: p.x, y: p.y, dedans: est });
        // on avance seulement en suivant le chemin (pas de raccourci d'un bout à l'autre)
        if (dc.i > progres && dc.i - progres < 15 && dc.d < largeur * 1.2) progres = dc.i;
        dessiner();
        if (progres >= centre.length - 3) finTour(p.t);
      }
      function haut() { actif = false; }
      function finTour(t) {
        fini = true; actif = false;
        tempsTotal += (t - debut) / 1000;
        O.ding();
        Fete.confettis(cv, "petite");
        tour++; majAv(tour);
        if (tour >= tours) return setTimeout(resultat, 600);
        setTimeout(nouveauChemin, 700);
      }
      function resultat() {
        var precision = total ? dedans / total * 100 : 0;
        var regularite = Math.max(0, 100 - O.ecartType(ecarts) * 100);
        ctx.fin({
          score: precision * 0.7 + regularite * 0.3,
          mesures: [
            { nom: "Précision", texte: Math.round(precision) + " %" },
            { nom: "Régularité", texte: Math.round(regularite) + " %" },
            { nom: "Temps", texte: O.duree(tempsTotal) }
          ]
        });
      }
      cv.addEventListener("pointerdown", bas);
      cv.addEventListener("pointermove", bouge);
      cv.addEventListener("pointerup", haut);
      cv.addEventListener("pointercancel", haut);
      nouveauChemin();
    }
  });

  // =====================================================================
  // 2. LES CIBLES : toucher le centre des cibles. Elles finissent par bouger lentement.
  // =====================================================================
  Jeux.ajouter({
    id: "cibles", famille: "precision", titre: "Les cibles", ico: "🎯",
    consigne: "Touche le centre de chaque cible. Prends ton temps : seule la précision compte.",
    lancer: function (zone, ctx) {
      var nb = ctx.court ? 8 : 12, n = 0;
      var rayon = Math.max(18, 40 - ctx.niveau * 2);
      var vitesseMax = 8 + ctx.niveau * 7;              // px par seconde
      var debutMouvement = Math.max(1, 6 - Math.floor(ctx.niveau / 2));
      var majAv = O.avancement(zone, nb);
      var t = O.canvas(zone, null, "toile-cibles");
      var cv = t.cv, c = t.c, L = t.l, H = t.h;
      var cible, apparition, essais = 0, precisions = [], reactions = [], anim, dernier, ondes = [];

      function nouvelle() {
        var bouge = n >= debutMouvement;
        var ang = Math.random() * Math.PI * 2, v = bouge ? vitesseMax * (0.5 + Math.random() * 0.5) : 0;
        cible = { x: O.hasard(rayon + 10, L - rayon - 10), y: O.hasard(rayon + 10, H - rayon - 10), vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, nait: performance.now() };
        apparition = performance.now();
      }
      function boucle(now) {
        var dt = dernier ? (now - dernier) / 1000 : 0; dernier = now;
        if (cible) {
          cible.x += cible.vx * dt; cible.y += cible.vy * dt;
          if (cible.x < rayon || cible.x > L - rayon) cible.vx *= -1;
          if (cible.y < rayon || cible.y > H - rayon) cible.vy *= -1;
        }
        c.clearRect(0, 0, L, H);
        if (cible) {
          var age = Math.min(1, (now - cible.nait) / 250);    // apparition douce
          var r = rayon * (0.6 + 0.4 * age);
          [[1, "accent"], [0.66, "carte"], [0.33, "accent"]].forEach(function (a) {
            c.beginPath(); c.arc(cible.x, cible.y, r * a[0], 0, 7); c.fillStyle = O.couleur(a[1]); c.fill();
          });
          c.beginPath(); c.arc(cible.x, cible.y, 3, 0, 7); c.fillStyle = "#ffc93c"; c.fill();
        }
        ondes = ondes.filter(function (o) { return now - o.t < 400; });
        ondes.forEach(function (o) {
          var k = (now - o.t) / 400;
          c.beginPath(); c.arc(o.x, o.y, 8 + k * 26, 0, 7);
          c.strokeStyle = "rgba(255,255,255," + (0.5 * (1 - k)) + ")"; c.lineWidth = 3; c.stroke();
        });
        anim = requestAnimationFrame(boucle);
      }
      cv.addEventListener("pointerdown", function (ev) {
        if (!cible) return;
        var p = O.pointeur(cv, ev);
        ondes.push({ x: p.x, y: p.y, t: performance.now() });
        essais++;
        var d = Math.hypot(p.x - cible.x, p.y - cible.y);
        if (d > rayon * 1.25) return;                      // à côté : on réessaie, sans rien dire
        precisions.push(Math.max(0, 1 - d / (rayon * 1.25)) * 100);
        reactions.push((p.t - apparition) / 1000);
        Fete.confettis({ getBoundingClientRect: function () { var r = cv.getBoundingClientRect(); return { left: r.left + cible.x, top: r.top + cible.y, width: 0, height: 0 }; } }, "petite");
        O.ding();
        n++; majAv(n);
        cible = null;
        if (n >= nb) return setTimeout(fin, 400);
        setTimeout(nouvelle, 350);
      });
      function fin() {
        var precision = O.moyenne(precisions) * (nb / Math.max(nb, essais * 0.85));
        var m = O.moyenne(reactions), regularite = Math.max(0, 100 - (m ? O.ecartType(reactions) / m : 0) * 100);
        ctx.fin({
          score: precision * 0.75 + regularite * 0.25,
          mesures: [
            { nom: "Précision", texte: Math.round(precision) + " %" },
            { nom: "Régularité", texte: Math.round(regularite) + " %" },
            { nom: "Temps moyen par cible", texte: m.toFixed(1).replace(".", ",") + " s" }
          ]
        });
      }
      ctx.nettoyer(function () { cancelAnimationFrame(anim); });
      nouvelle();
      anim = requestAnimationFrame(boucle);
    }
  });

  // =====================================================================
  // 3. LES FORMES : glisser chaque forme dans sa silhouette.
  // =====================================================================
  var FORMES = {
    rond: '<circle cx="50" cy="50" r="40"/>',
    etoile: '<path d="M50 6l12 28 30 3-23 20 7 30-26-16-26 16 7-30-23-20 30-3z"/>',
    coeur: '<path d="M50 88C20 66 6 50 6 32 6 18 17 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 13 0 24 10 24 24 0 18-14 34-44 56z"/>',
    triangle: '<path d="M50 8l42 78H8z"/>',
    carre: '<rect x="12" y="12" width="76" height="76" rx="8"/>',
    losange: '<path d="M50 4l40 46-40 46-40-46z"/>',
    lune: '<path d="M62 8a42 42 0 1 0 30 70A34 34 0 1 1 62 8z"/>',
    nuage: '<path d="M26 78a18 18 0 0 1-2-36 24 24 0 0 1 46-6 18 18 0 0 1 6 42z"/>'
  };
  var COULEURS = ["#ff2e93", "#8b3dff", "#ff6f61", "#ffc93c", "#2ec4b6", "#ff8fc7", "#b88bff", "#ffa94d"];

  Jeux.ajouter({
    id: "formes", famille: "precision", titre: "Les formes", ico: "🧩",
    consigne: "Glisse chaque forme dans sa silhouette. Lâche-la bien au milieu.",
    lancer: function (zone, ctx) {
      var plateaux = ctx.court ? 1 : 2, plateau = 0;
      var nb = Math.min(6, 3 + Math.floor(ctx.niveau / 3));
      var taille = Math.max(54, 84 - ctx.niveau * 3);
      var tolerance = Math.max(14, 44 - ctx.niveau * 3);
      var majAv = O.avancement(zone, plateaux);
      var aire = document.createElement("div");
      aire.className = "aire-formes";
      aire.style.height = Math.round(Math.min(window.innerHeight * 0.6, 540)) + "px";
      zone.appendChild(aire);
      var precisions = [], essais = 0, poses = 0, debut = performance.now();

      function svg(nom, coul, classe) {
        return '<svg viewBox="0 0 100 100" class="' + classe + '" aria-hidden="true"><g fill="' + coul + '">' + FORMES[nom] + '</g></svg>';
      }
      function nouveauPlateau() {
        aire.innerHTML = "";
        var L = aire.clientWidth, H = aire.clientHeight;
        var noms = O.melanger(Object.keys(FORMES)).slice(0, nb);
        var colonnes = Math.min(3, nb), lignes = Math.ceil(nb / colonnes);
        var cases = [];
        noms.forEach(function (nom, i) {
          var col = i % colonnes, lig = Math.floor(i / colonnes);
          cases.push({ nom: nom, x: (col + 0.5) * L / colonnes, y: (lig + 0.5) * (H * 0.5) / lignes });
        });
        cases.forEach(function (cs) {
          var s = document.createElement("div");
          s.className = "silhouette";
          s.style.cssText = "width:" + taille + "px;height:" + taille + "px;left:" + (cs.x - taille / 2) + "px;top:" + (cs.y - taille / 2) + "px";
          s.innerHTML = svg(cs.nom, "none", "contour");
          aire.appendChild(s);
          cs.el = s;
        });
        // les pièces en bas, mélangées
        O.melanger(cases.slice()).forEach(function (cs, i) {
          var col = i % colonnes, lig = Math.floor(i / colonnes);
          var px = (col + 0.5) * L / colonnes, py = H * 0.5 + (lig + 0.5) * (H * 0.5) / lignes;
          var p = document.createElement("div");
          p.className = "piece";
          p.style.cssText = "width:" + taille + "px;height:" + taille + "px;left:" + (px - taille / 2) + "px;top:" + (py - taille / 2) + "px";
          p.innerHTML = svg(cs.nom, COULEURS[Object.keys(FORMES).indexOf(cs.nom)], "");
          p.dataset.nom = cs.nom;
          aire.appendChild(p);
          brancher(p, px, py, cases);
        });
      }
      function brancher(p, x0, y0, cases) {
        var dx = 0, dy = 0, sx, sy, glisse = false;
        p.addEventListener("pointerdown", function (ev) {
          if (p.classList.contains("posee")) return;
          p.setPointerCapture(ev.pointerId); glisse = true;
          sx = ev.clientX - dx; sy = ev.clientY - dy;
          p.classList.add("tenue");
        });
        p.addEventListener("pointermove", function (ev) {
          if (!glisse) return;
          dx = ev.clientX - sx; dy = ev.clientY - sy;
          p.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.08)";
        });
        function lacher() {
          if (!glisse) return;
          glisse = false; p.classList.remove("tenue");
          var cx = x0 + dx, cy = y0 + dy;
          var cible = cases.filter(function (c) { return c.nom === p.dataset.nom; })[0];
          var d = Math.hypot(cx - cible.x, cy - cible.y);
          essais++;
          if (d <= tolerance) {
            precisions.push(Math.max(0, 1 - d / tolerance) * 100);
            dx = cible.x - x0; dy = cible.y - y0;
            p.style.transform = "translate(" + dx + "px," + dy + "px)";
            p.classList.add("posee");
            cible.el.classList.add("remplie");
            O.ding();
            poses++;
            if (poses >= nb * (plateau + 1)) {
              Fete.confettis(aire, "petite");
              plateau++; majAv(plateau);
              if (plateau >= plateaux) setTimeout(fin, 600); else setTimeout(nouveauPlateau, 800);
            }
          } else {
            // la pièce revient doucement à sa place, sans rien dire
            dx = 0; dy = 0;
            p.style.transform = "";
          }
        }
        p.addEventListener("pointerup", lacher);
        p.addEventListener("pointercancel", lacher);
      }
      function fin() {
        var precision = O.moyenne(precisions);
        var reussiteDuPremierCoup = Math.min(100, poses / Math.max(1, essais) * 100);
        ctx.fin({
          score: precision * 0.6 + reussiteDuPremierCoup * 0.4,
          mesures: [
            { nom: "Précision du dépôt", texte: Math.round(precision) + " %" },
            { nom: "Du premier coup", texte: Math.round(reussiteDuPremierCoup) + " %" },
            { nom: "Temps", texte: O.duree((performance.now() - debut) / 1000) }
          ]
        });
      }
      nouveauPlateau();
    }
  });
})();
