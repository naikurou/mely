// Chiffres (dyscalculie) : on entraîne le SENS des nombres, pas le calcul.
// Ligne 0–100 puis 0–1000, estimation sans compter, mots ↔ chiffres, rendre la monnaie.
// Ailleurs, la calculatrice reste toujours autorisée.

(function () {
  var O = Jeux.outils;
  function fmt(n) { return n.toLocaleString("fr-FR"); }

  // ---------- Nombres en lettres (orthographe traditionnelle : « deux cent quatre ») ----------
  var UNITES = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix",
    "onze", "douze", "treize", "quatorze", "quinze", "seize"];
  var DIZAINES = { 2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante" };
  function sous100(n) {
    if (n <= 16) return UNITES[n];
    if (n < 20) return "dix-" + UNITES[n - 10];
    if (n < 70) {
      var d = Math.floor(n / 10), u = n % 10;
      return DIZAINES[d] + (u === 0 ? "" : u === 1 ? " et un" : "-" + UNITES[u]);
    }
    if (n < 80) return n === 71 ? "soixante et onze" : "soixante-" + sous100(n - 60);
    if (n === 80) return "quatre-vingts";
    return "quatre-vingt-" + sous100(n - 80);
  }
  function sous1000(n) {
    var c = Math.floor(n / 100), r = n % 100;
    if (c === 0) return sous100(r);
    var debut = c === 1 ? "cent" : UNITES[c] + " cent";
    if (r === 0) return c === 1 ? "cent" : debut + "s";
    return debut + " " + sous100(r);
  }
  function enLettres(n) {
    if (n < 1000) return sous1000(n);
    var m = Math.floor(n / 1000), r = n % 1000;
    var debut = m === 1 ? "mille" : sous1000(m).replace(/cents$/, "cent").replace(/vingts$/, "vingt") + " mille";
    return r ? debut + " " + sous1000(r) : debut;
  }

  // Questions à choix : boutons larges, un seul choix à la fois.
  function choix(zone, options, quand) {
    var b = document.createElement("div");
    b.className = "choix-reponses";
    b.innerHTML = options.map(function (o, i) { return '<button class="btn large" data-i="' + i + '">' + o.texte + '</button>'; }).join("");
    zone.appendChild(b);
    b.addEventListener("click", function (ev) {
      var x = ev.target.closest("[data-i]");
      if (!x || b.dataset.fait) return;
      b.dataset.fait = "1";
      var o = options[+x.dataset.i];
      x.classList.add(o.bon ? "juste" : "choisi");
      if (!o.bon) b.querySelectorAll("[data-i]").forEach(function (y) { if (options[+y.dataset.i].bon) y.classList.add("juste"); });
      quand(o.bon);
    });
  }

  // =====================================================================
  // 1. LA LIGNE DES NOMBRES
  // =====================================================================
  Jeux.ajouter({
    id: "ligne", famille: "chiffres", titre: "La ligne des nombres", ico: "📏",
    consigne: "Place le nombre sur la ligne. Touche ou glisse le curseur, puis valide.",
    lancer: function (zone, ctx) {
      var nb = ctx.court ? 4 : 6, q = 0, erreurs = [];
      var max = ctx.niveau <= 3 ? 100 : 1000;
      var majAv = O.avancement(zone, nb);
      var bloc = document.createElement("div");
      zone.appendChild(bloc);
      var cible, valeur;

      function question() {
        var pas = ctx.niveau <= 1 ? 10 : ctx.niveau === 4 ? 100 : ctx.niveau <= 6 && max === 1000 ? 10 : 1;
        do { cible = Math.round(O.hasard(1, max - 1) / pas) * pas; } while (cible <= 0 || cible >= max);
        valeur = max / 2;
        bloc.innerHTML = '<p class="grand-nombre">' + fmt(cible) + '</p>' +
          '<div class="ligne-nombres" id="ligne"><div class="piste" id="piste"><div class="rail"></div>' +
          '<span class="graduation" style="left:0">0</span><span class="graduation" style="left:50%">' + fmt(max / 2) + '</span>' +
          '<span class="graduation" style="left:100%">' + fmt(max) + '</span>' +
          '<div class="curseur" id="curseur" style="left:50%"><i></i></div><div class="vrai cache" id="vrai"><i></i><b></b></div></div></div>' +
          '<p class="retour-ecriture doux centre" id="retour-ligne"></p>' +
          '<button class="btn plein large" id="valider-ligne">✓ Valider</button>';
        var ligne = bloc.querySelector("#ligne"), curseur = bloc.querySelector("#curseur"), actif = false;
        function placer(ev) {
          var r = bloc.querySelector("#piste").getBoundingClientRect();   // la piste = de 0 à max
          var k = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
          valeur = k * max;
          curseur.style.left = (k * 100) + "%";
        }
        ligne.addEventListener("pointerdown", function (ev) { if (bloc.dataset.fait) return; ligne.setPointerCapture(ev.pointerId); actif = true; placer(ev); });
        ligne.addEventListener("pointermove", function (ev) { if (actif) placer(ev); });
        ligne.addEventListener("pointerup", function () { actif = false; });
        bloc.dataset.fait = "";
        bloc.querySelector("#valider-ligne").addEventListener("click", function () {
          if (bloc.dataset.fait) return suivant();
          bloc.dataset.fait = "1";
          var err = Math.abs(valeur - cible) / max * 100;
          erreurs.push(err);
          var vrai = bloc.querySelector("#vrai");
          vrai.style.left = (cible / max * 100) + "%";
          vrai.querySelector("b").textContent = fmt(cible);
          vrai.classList.remove("cache");
          var ecart = Math.round(Math.abs(valeur - cible));
          bloc.querySelector("#retour-ligne").textContent = err <= 3 ? "Dans le mille 🎯" : err <= 8 ? "Tout près ! Tu étais à " + fmt(ecart) + " près." : "L'étoile montre où il était. Tu étais à " + fmt(ecart) + " près.";
          if (err <= 8) O.ding();
          q++; majAv(q);
          this.textContent = q < nb ? "Suivant ›" : "Voir mon résultat ✨";
        });
      }
      function suivant() {
        if (q >= nb) {
          var m = O.moyenne(erreurs);
          return ctx.fin({
            score: Math.max(0, 100 - m * 5),
            mesures: [
              { nom: "Écart moyen", texte: m.toFixed(1).replace(".", ",") + " % de la ligne" },
              { nom: "Ligne", texte: "0 à " + fmt(max) }
            ]
          });
        }
        question();
      }
      question();
    }
  });

  // =====================================================================
  // 2. ESTIMER SANS COMPTER : un coup d'œil, puis choisir.
  // =====================================================================
  Jeux.ajouter({
    id: "estimation", famille: "chiffres", titre: "Un coup d'œil", ico: "👀",
    consigne: "Des points apparaissent un court instant. Ne compte pas : devine à l'œil combien il y en a.",
    lancer: function (zone, ctx) {
      var nb = ctx.court ? 4 : 6, q = 0, justes = 0;
      var majAv = O.avancement(zone, nb);
      var bloc = document.createElement("div");
      zone.appendChild(bloc);
      var minuteur;
      function question() {
        var maxPts = 20 + ctx.niveau * 12;
        var n = O.hasard(Math.max(6, Math.round(maxPts * 0.25)), maxPts);
        var ratio = Math.max(1.25, 2 - ctx.niveau * 0.08);   // écart entre les propositions
        var opts = O.melanger([n, Math.round(n * ratio), Math.max(2, Math.round(n / ratio))]);
        bloc.innerHTML = '<div class="nuage-points" id="nuage"></div><p class="consigne-rythme centre" id="msg-est">Regarde…</p><div id="zone-choix"></div>';
        var nuage = bloc.querySelector("#nuage");
        var L = nuage.clientWidth || 320, H = 220, pts = [];
        for (var i = 0; i < n; i++) {
          var x, y, essai = 0;
          do { x = O.hasard(10, L - 10); y = O.hasard(10, H - 10); essai++; }
          while (essai < 40 && pts.some(function (p) { return Math.hypot(p.x - x, p.y - y) < 14; }));
          pts.push({ x: x, y: y });
          nuage.insertAdjacentHTML("beforeend", '<i style="left:' + x + 'px;top:' + y + 'px"></i>');
        }
        var duree = Math.max(900, 2200 - ctx.niveau * 120);
        minuteur = setTimeout(function () {
          nuage.classList.add("voile");
          bloc.querySelector("#msg-est").textContent = "Combien à peu près ?";
          choix(bloc.querySelector("#zone-choix"), opts.map(function (o) { return { texte: "environ " + o, bon: o === n }; }), function (bon) {
            if (bon) { justes++; O.ding(); }
            nuage.classList.remove("voile");
            bloc.querySelector("#msg-est").textContent = "Il y en avait " + n + ".";
            q++; majAv(q);
            minuteur = setTimeout(q < nb ? question : fin, 1500);
          });
        }, duree);
      }
      function fin() {
        ctx.fin({ score: justes / nb * 100, mesures: [{ nom: "Bonnes estimations", texte: justes + " / " + nb }] });
      }
      ctx.nettoyer(function () { clearTimeout(minuteur); });
      question();
    }
  });

  // =====================================================================
  // 3. MOTS ↔ CHIFFRES : « deux cent quatre » → 204, et inversement.
  // =====================================================================
  function pieges(n) {
    // erreurs typiques de position : 204 → 240, 2004, 24, 214…
    var s = String(n), c = {};
    function aj(x) { if (x > 0 && x !== n && x < 100000) c[x] = true; }
    if (s.length >= 2) aj(+s.split("").reverse().join(""));
    if (s.indexOf("0") > -1) aj(+s.replace("0", "")); else aj(+(s.slice(0, -1) + "0" + s.slice(-1)));
    aj(n + (s.length >= 3 ? 10 : 1)); aj(n - (s.length >= 3 ? 10 : 1));
    aj(+(s[0] + "0" + s.slice(1)));
    aj(n + Math.pow(10, Math.max(1, s.length - 2)));
    return O.melanger(Object.keys(c).map(Number)).slice(0, 3);
  }
  Jeux.ajouter({
    id: "mots", famille: "chiffres", titre: "Mots et chiffres", ico: "🔤",
    consigne: "Lis bien, puis choisis la bonne façon d'écrire le nombre.",
    lancer: function (zone, ctx) {
      var nb = ctx.court ? 4 : 6, q = 0, justes = 0;
      var majAv = O.avancement(zone, nb);
      var bloc = document.createElement("div");
      zone.appendChild(bloc);
      var minuteur;
      function tirage() {
        if (ctx.niveau <= 3) return O.hasard(17, 99);
        if (ctx.niveau <= 6) return O.hasard(101, 999);
        return O.hasard(1001, 9999);
      }
      function question() {
        var n = tirage(), versChiffres = q % 2 === 0;
        var opts = [n].concat(pieges(n));
        while (opts.length < 4) { var x = tirage(); if (opts.indexOf(x) < 0) opts.push(x); }
        opts = O.melanger(opts);
        bloc.innerHTML = '<p class="doux centre">' + (versChiffres ? "Écris en chiffres :" : "Comment se lit ce nombre ?") + '</p>' +
          '<p class="' + (versChiffres ? "grand-mot" : "grand-nombre") + '">' + (versChiffres ? enLettres(n) : fmt(n)) + '</p><div id="zone-choix"></div>';
        choix(bloc.querySelector("#zone-choix"), opts.map(function (o) {
          return { texte: versChiffres ? fmt(o) : enLettres(o), bon: o === n };
        }), function (bon) {
          if (bon) { justes++; O.ding(); }
          q++; majAv(q);
          minuteur = setTimeout(q < nb ? question : fin, bon ? 900 : 1800);
        });
      }
      function fin() {
        ctx.fin({ score: justes / nb * 100, mesures: [
          { nom: "Bonnes réponses", texte: justes + " / " + nb },
          { nom: "Nombres", texte: ctx.niveau <= 3 ? "jusqu'à 99" : ctx.niveau <= 6 ? "jusqu'à 999" : "jusqu'à 9 999" }
        ] });
      }
      ctx.nettoyer(function () { clearTimeout(minuteur); });
      question();
    }
  });

  // =====================================================================
  // 4. RENDRE LA MONNAIE : toucher ou glisser pièces et billets.
  // =====================================================================
  var MONNAIES = {
    EUR: { nom: "Euros", symbole: "€", centimes: true,
      pieces: [1, 2, 5, 10, 20, 50, 100, 200], billets: [500, 1000, 2000],   // en centimes
      payes: [500, 1000, 2000, 5000] },
    DZD: { nom: "Dinars", symbole: "DA", centimes: false,
      pieces: [5, 10, 20, 50, 100, 200], billets: [500, 1000, 2000],
      payes: [500, 1000, 2000] }
  };
  // Étiquette d'une pièce ou d'un billet : « 50 » + « c », « 2 » + « € », « 200 » + « DA ».
  function etiquette(v, m) {
    var billet = m.billets.indexOf(v) > -1;
    var n = m.centimes ? (v < 100 ? v : v / 100) : v;
    var u = m.centimes ? (v < 100 ? "c" : "€") : "DA";
    return '<button class="' + (billet ? "billet" : "piece-monnaie") + (m.centimes && v < 100 ? " cuivre" : "") + '" data-v="' + v + '">' + n + '<small>' + u + '</small></button>';
  }
  function texteMontant(v, m) {
    if (!m.centimes) return fmt(v) + " " + m.symbole;
    return (v / 100).toFixed(2).replace(".", ",").replace(",00", "") + " " + m.symbole;
  }

  Jeux.ajouter({
    id: "monnaie", famille: "chiffres", titre: "Rendre la monnaie", ico: "🪙",
    consigne: "Quelqu'un achète quelque chose et paie. Rends-lui sa monnaie avec les pièces et les billets.",
    options: function () {
      var m = Donnees.etat.profil.monnaie || "EUR";
      return '<div class="champ"><span>Monnaie</span><div class="puces">' + Object.keys(MONNAIES).map(function (k) {
        return '<button data-action="mo-monnaie" data-m="' + k + '" aria-pressed="' + (m === k) + '">' + (k === "EUR" ? "€ " : "DA ") + MONNAIES[k].nom + '</button>';
      }).join("") + '</div></div>';
    },
    lancer: function (zone, ctx) {
      var m = MONNAIES[Donnees.etat.profil.monnaie] || MONNAIES.EUR;
      var nb = ctx.court ? 3 : 4, q = 0, points = [];
      var majAv = O.avancement(zone, nb);
      var bloc = document.createElement("div");
      zone.appendChild(bloc);
      var montrerTotal = ctx.niveau <= 6;   // aide : le total de la main est affiché aux premiers niveaux

      function prixAuHasard(paye) {
        var pas;
        if (m.centimes) pas = ctx.niveau <= 3 ? 100 : ctx.niveau <= 6 ? 10 : 1;
        else pas = ctx.niveau <= 3 ? 100 : ctx.niveau <= 6 ? 10 : 5;
        var p;
        do { p = Math.round(O.hasard(Math.round(paye * 0.15), paye - pas) / pas) * pas; } while (p <= 0 || p >= paye);
        return p;
      }
      function question() {
        var payes = m.payes.slice(0, ctx.niveau <= 3 ? 2 : m.payes.length);
        var paye = payes[O.hasard(0, payes.length - 1)];
        var prix = prixAuHasard(paye), rendu = paye - prix, main = [], essais = 0;
        // aux premiers niveaux, pas de petites pièces inutiles (les prix sont ronds)
        var plusPetite = m.centimes ? (ctx.niveau <= 3 ? 100 : ctx.niveau <= 6 ? 10 : 1) : (ctx.niveau <= 3 ? 100 : ctx.niveau <= 6 ? 10 : 5);
        var valeurs = m.pieces.concat(m.billets).filter(function (v) { return v < paye && v >= plusPetite; });
        bloc.innerHTML = '<div class="carte ticket"><p>🛍️ Ça coûte <b>' + texteMontant(prix, m) + '</b>.</p>' +
          '<p>💵 On te donne <b>' + texteMontant(paye, m) + '</b>.</p></div>' +
          '<div class="plateau-monnaie" id="plateau"><p class="doux petit" id="total-main">Dépose la monnaie ici</p><div id="dans-main"></div></div>' +
          '<div class="caisse" id="caisse">' + valeurs.map(function (v) { return etiquette(v, m); }).join("") + '</div>' +
          '<p class="retour-ecriture doux centre" id="retour-monnaie"></p>' +
          '<button class="btn plein large" id="valider-monnaie">✓ C\'est bon</button>';
        var plateau = bloc.querySelector("#plateau"), dansMain = bloc.querySelector("#dans-main");
        function maj() {
          var total = main.reduce(function (a, v) { return a + v; }, 0);
          dansMain.innerHTML = main.map(function (v, i) {
            return etiquette(v, m).replace('data-v="', 'aria-label="Retirer" data-retirer="' + i + '" data-x="').replace('class="', 'class="mini ');
          }).join("");
          bloc.querySelector("#total-main").textContent = main.length
            ? (montrerTotal ? "Dans ta main : " + texteMontant(total, m) : "Touche une pièce pour la retirer")
            : "Dépose la monnaie ici";
          return total;
        }
        // Toucher une pièce l'ajoute ; on peut aussi la faire glisser jusqu'au plateau.
        bloc.querySelectorAll("#caisse [data-v]").forEach(function (b) {
          var sx, sy, bouge = false;
          b.addEventListener("pointerdown", function (ev) { b.setPointerCapture(ev.pointerId); sx = ev.clientX; sy = ev.clientY; bouge = false; b.classList.add("tenue"); });
          b.addEventListener("pointermove", function (ev) {
            if (!b.classList.contains("tenue")) return;
            var dx = ev.clientX - sx, dy = ev.clientY - sy;
            if (Math.abs(dx) + Math.abs(dy) > 8) bouge = true;
            if (bouge) b.style.transform = "translate(" + dx + "px," + dy + "px) scale(1.1)";
          });
          function lacher(ev) {
            if (!b.classList.contains("tenue")) return;
            b.classList.remove("tenue"); b.style.transform = "";
            var r = plateau.getBoundingClientRect();
            var dedans = ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
            if (!bouge || dedans) { main.push(+b.dataset.v); maj(); }
          }
          b.addEventListener("pointerup", lacher);
          b.addEventListener("pointercancel", function () { b.classList.remove("tenue"); b.style.transform = ""; });
        });
        dansMain.addEventListener("click", function (ev) {
          var x = ev.target.closest("[data-retirer]");
          if (!x || bloc.dataset.fait) return;
          main.splice(+x.dataset.retirer, 1); maj();
        });
        bloc.dataset.fait = "";
        bloc.querySelector("#valider-monnaie").addEventListener("click", function () {
          if (bloc.dataset.fait) return q < nb ? question() : fin();
          var total = maj(), retour = bloc.querySelector("#retour-monnaie");
          essais++;
          if (total === rendu) {
            bloc.dataset.fait = "1";
            points.push(essais === 1 ? 100 : essais === 2 ? 75 : 50);
            retour.textContent = "Exact : " + texteMontant(rendu, m) + " 🎉";
            O.ding(); Fete.confettis(plateau, "petite");
            q++; majAv(q);
            this.textContent = q < nb ? "Suivant ›" : "Voir mon résultat ✨";
          } else if (essais >= 3) {
            bloc.dataset.fait = "1";
            points.push(25);
            retour.textContent = "Il fallait rendre " + texteMontant(rendu, m) + ". On en refait une autre.";
            q++; majAv(q);
            this.textContent = q < nb ? "Suivant ›" : "Voir mon résultat ✨";
          } else {
            retour.textContent = total < rendu ? "Il manque encore un peu." : "Un peu trop : retire une pièce.";
          }
        });
        maj();
      }
      function fin() {
        ctx.fin({ score: O.moyenne(points), mesures: [
          { nom: "Monnaie juste", texte: points.filter(function (p) { return p >= 50; }).length + " / " + nb },
          { nom: "Du premier coup", texte: points.filter(function (p) { return p === 100; }).length + " / " + nb },
          { nom: "Monnaie", texte: m.nom }
        ] });
      }
      question();
    }
  });

  Object.assign(Jeux.actions, {
    "mo-monnaie": function (el) {
      Donnees.etat.profil.monnaie = el.dataset.m; Donnees.sauver();
      document.querySelectorAll('[data-action="mo-monnaie"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    }
  });

  window.NombresFr = { enLettres: enLettres };   // pour les tests
})();
