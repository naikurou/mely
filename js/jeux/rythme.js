// Rythme et deux mains : taper en rythme sur une pulsation visuelle et sonore,
// alterner gauche/droite, taper des deux mains ensemble, reproduire des séquences.
// L'écart en millisecondes devient des étoiles. Jamais de son d'erreur.

(function () {
  var O = Jeux.outils;
  var MODES = [
    { id: "une", nom: "✋ Une main" },
    { id: "alterne", nom: "🔁 Gauche / droite" },
    { id: "deux", nom: "🙌 Les deux ensemble" },
    { id: "sequence", nom: "🎵 Séquences" }
  ];

  // Horloge commune au son et aux touchers : celle de l'audio si possible (précise).
  var audio = null;
  function contexteAudio() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
    } catch (e) { audio = null; }
    return audio;
  }
  function maintenant() { return audio ? audio.currentTime : performance.now() / 1000; }
  // Petit « toc » doux programmé à l'instant t (secondes, horloge audio).
  function toc(t, aigu) {
    if (!audio || !Donnees.etat.profil.sons) return;
    var o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine"; o.frequency.value = aigu ? 880 : 660;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + 0.15);
  }

  function modeChoisi(niveau, court) {
    var s = Jeux.stats("rythme");
    if (s.mode && !court) return s.mode;
    // en séance : on fait tourner les modes selon le niveau
    var dispo = niveau <= 2 ? ["une"] : niveau <= 4 ? ["une", "alterne"] : niveau <= 6 ? ["alterne", "deux", "sequence"] : ["deux", "sequence", "alterne"];
    return dispo[Math.floor(Math.random() * dispo.length)];
  }

  Jeux.ajouter({
    id: "rythme", famille: "rythme", titre: "Le rythme", ico: "🥁",
    consigne: "Regarde le cercle et écoute le « toc ». Tape en même temps, comme une musique. Les 4 premiers sont pour écouter.",
    options: function () {
      var m = Jeux.stats("rythme").mode || "une";
      return '<div class="champ"><span>Exercice</span><div class="puces">' + MODES.map(function (x) {
        return '<button data-action="ry-mode" data-mode="' + x.id + '" aria-pressed="' + (m === x.id) + '">' + x.nom + '</button>';
      }).join("") + '</div></div>';
    },
    lancer: function (zone, ctx) {
      contexteAudio();   // on est dans un toucher : l'iPhone autorise le son
      var mode = modeChoisi(ctx.niveau, ctx.court);
      if (mode === "sequence") return sequences(zone, ctx);
      pulsation(zone, ctx, mode);
    }
  });

  // ---------- Pulsation (une main, alternance, deux mains) ----------
  function pulsation(zone, ctx, mode) {
    var bpm = 56 + ctx.niveau * 5;                 // 61 à 106 battements par minute
    var intervalle = 60 / bpm;
    var ecoute = 4, nb = ctx.court ? 12 : 16;
    var consigne = document.createElement("p");
    consigne.className = "consigne-rythme centre";
    zone.appendChild(consigne);
    var rond = document.createElement("div");
    rond.className = "pulse";
    rond.innerHTML = '<span></span>';
    zone.appendChild(rond);
    var etoilesLigne = document.createElement("div");
    etoilesLigne.className = "ligne-etoiles";
    zone.appendChild(etoilesLigne);
    var pads = document.createElement("div");
    pads.className = "pads" + (mode === "une" ? " un" : "");
    var gauche = ctx.main === "gauche";
    pads.innerHTML = mode === "une"
      ? '<button class="pad" data-cote="m">' + (gauche ? "🤚" : "✋") + '<span>Tape ici</span></button>'
      : '<button class="pad" data-cote="g">🤚<span>Gauche</span></button><button class="pad" data-cote="d">✋<span>Droite</span></button>';
    zone.appendChild(pads);

    var t0 = maintenant() + 0.8, fini = false, anim, dernierBattement = -1;
    var resultats = [];   // par battement : { ecart (ms), etoiles }
    var touches = [];     // { t, cote }
    // côté attendu par battement en alternance : on commence par la main dominante
    function coteAttendu(i) {
      if (mode !== "alterne") return null;
      var premier = gauche ? "g" : "d";
      return (i % 2 === 0) ? premier : (premier === "g" ? "d" : "g");
    }
    for (var i = 0; i < ecoute + nb; i++) toc(t0 + i * intervalle, i < ecoute);
    consigne.textContent = "Écoute…";

    function boucle() {
      var t = maintenant();
      var i = Math.floor((t - t0) / intervalle + 0.5);
      var phase = ((t - t0) / intervalle) % 1;
      if (t >= t0 - 0.05) {
        var s = Math.max(0, 1 - Math.min(phase, 1 - phase) * 4);   // gonfle sur chaque temps
        rond.firstChild.style.transform = "scale(" + (0.55 + 0.45 * s) + ")";
      }
      if (i !== dernierBattement && i >= 0) {
        dernierBattement = i;
        if (i < ecoute) consigne.textContent = "Écoute… " + (i + 1);
        else if (i < ecoute + nb) {
          var a = coteAttendu(i - ecoute);
          consigne.textContent = mode === "deux" ? "Les deux mains !" : a ? (a === "g" ? "⬅ Gauche" : "Droite ➡") : "À toi !";
          pads.querySelectorAll(".pad").forEach(function (p) { p.classList.toggle("attendu", !!a && p.dataset.cote === a); });
        }
      }
      if (t > t0 + (ecoute + nb) * intervalle + 0.4) return finir();
      anim = requestAnimationFrame(boucle);
    }
    function toucher(ev) {
      var p = ev.target.closest(".pad");
      if (!p || fini) return;
      ev.preventDefault();
      p.classList.remove("tape"); void p.offsetWidth; p.classList.add("tape");
      var t = maintenant();
      touches.push({ t: t, cote: p.dataset.cote });
      var i = Math.round((t - t0) / intervalle);
      if (i < ecoute || i >= ecoute + nb) return;
      var k = i - ecoute;
      var ecart = Math.abs(t - (t0 + i * intervalle)) * 1000;
      if (ecart > intervalle * 1000 * 0.45) return;          // touche entre deux temps : ignorée
      var attendu = coteAttendu(k);
      if (mode === "deux") {
        // il faut les deux pads, à moins de 120 ms l'un de l'autre
        var autres = touches.filter(function (x) { return x.cote !== p.dataset.cote && Math.abs(x.t - t) < 0.12; });
        if (!autres.length) return;
        ecart = (ecart + Math.abs(autres[0].t - (t0 + i * intervalle)) * 1000) / 2;
      }
      if (attendu && p.dataset.cote !== attendu) return;     // mauvais côté : pas d'étoile, rien de plus
      if (resultats[k] && resultats[k].ecart <= ecart) return;
      var e = ecart <= 70 ? 3 : ecart <= 140 ? 2 : ecart <= 230 ? 1 : 0;
      resultats[k] = { ecart: ecart, etoiles: e };
      if (e) {
        var span = document.createElement("span");
        span.textContent = "★★★".slice(0, e);
        span.className = "etoile-pop";
        etoilesLigne.appendChild(span);
        if (etoilesLigne.children.length > 6) etoilesLigne.firstChild.remove();
      }
    }
    pads.addEventListener("pointerdown", toucher);
    function finir() {
      if (fini) return; fini = true;
      cancelAnimationFrame(anim);
      var r = []; for (var k = 0; k < nb; k++) r.push(resultats[k] || { ecart: null, etoiles: 0 });
      var ecarts = r.filter(function (x) { return x.ecart !== null; }).map(function (x) { return x.ecart; });
      var totalEtoiles = r.reduce(function (a, x) { return a + x.etoiles; }, 0);
      var precision = totalEtoiles / (nb * 3) * 100;
      var m = O.moyenne(ecarts);
      var regularite = ecarts.length > 2 ? Math.max(0, 100 - O.ecartType(ecarts) / Math.max(m, 30) * 50) : 0;
      ctx.fin({
        score: precision * 0.8 + regularite * 0.2,
        mesures: [
          { nom: "Étoiles", texte: totalEtoiles + " / " + (nb * 3) },
          { nom: "Écart moyen", texte: ecarts.length ? Math.round(m) + " ms" : "—" },
          { nom: "Tempo", texte: bpm + " battements / min" },
          { nom: "Exercice", texte: MODES.filter(function (x) { return x.id === mode; })[0].nom }
        ]
      });
    }
    ctx.nettoyer(function () { fini = true; cancelAnimationFrame(anim); });
    anim = requestAnimationFrame(boucle);
  }

  // ---------- Séquences : regarder, puis reproduire gauche/droite ----------
  function sequences(zone, ctx) {
    var nbSeq = ctx.court ? 3 : 5, s = 0, longueur = Math.min(8, 3 + Math.floor(ctx.niveau / 2));
    var majAv = O.avancement(zone, nbSeq);
    var consigne = document.createElement("p");
    consigne.className = "consigne-rythme centre";
    zone.appendChild(consigne);
    var pastilles = document.createElement("div");
    pastilles.className = "ligne-etoiles";
    zone.appendChild(pastilles);
    var pads = document.createElement("div");
    pads.className = "pads";
    pads.innerHTML = '<button class="pad" data-cote="g">🤚<span>Gauche</span></button><button class="pad" data-cote="d">✋<span>Droite</span></button>';
    zone.appendChild(pads);
    var seq, saisie, montre = false, justes = 0, total = 0, minuteurs = [];

    function attendre(f, ms) { minuteurs.push(setTimeout(f, ms)); }
    function allumer(cote) {
      var p = pads.querySelector('[data-cote="' + cote + '"]');
      p.classList.add("allume");
      toc(maintenant() + 0.01, cote === "d");
      attendre(function () { p.classList.remove("allume"); }, 380);
    }
    function nouvelle() {
      seq = []; for (var i = 0; i < longueur; i++) seq.push(Math.random() < 0.5 ? "g" : "d");
      saisie = []; montre = true;
      consigne.textContent = "Regarde bien…";
      pastilles.innerHTML = seq.map(function () { return "<i>•</i>"; }).join("");
      seq.forEach(function (c, i) { attendre(function () { allumer(c); }, 600 + i * 650); });
      attendre(function () { montre = false; consigne.textContent = "À toi : refais la même suite."; }, 600 + seq.length * 650);
    }
    pads.addEventListener("pointerdown", function (ev) {
      var p = ev.target.closest(".pad");
      if (!p || montre) return;
      ev.preventDefault();
      p.classList.remove("tape"); void p.offsetWidth; p.classList.add("tape");
      toc(maintenant() + 0.01, p.dataset.cote === "d");
      var k = saisie.length;
      saisie.push(p.dataset.cote);
      var bon = seq[k] === p.dataset.cote;
      total++; if (bon) justes++;
      pastilles.children[k].textContent = bon ? "★" : "•";
      if (saisie.length >= seq.length) {
        montre = true;
        var parfait = saisie.every(function (c, i) { return c === seq[i]; });
        consigne.textContent = parfait ? "Parfait !" : "Bien essayé !";
        if (parfait) { O.ding(); Fete.confettis(pads, "petite"); }
        s++; majAv(s);
        if (s >= nbSeq) return attendre(fin, 900);
        attendre(nouvelle, 1200);
      }
    });
    function fin() {
      var score = total ? justes / total * 100 : 0;
      ctx.fin({
        score: score,
        mesures: [
          { nom: "Bonnes touches", texte: Math.round(score) + " %" },
          { nom: "Longueur des suites", texte: longueur + " gestes" }
        ]
      });
    }
    ctx.nettoyer(function () { minuteurs.forEach(clearTimeout); });
    nouvelle();
  }

  Object.assign(Jeux.actions, {
    "ry-mode": function (el) {
      Jeux.stats("rythme").mode = el.dataset.mode; Donnees.sauver();
      document.querySelectorAll('[data-action="ry-mode"]').forEach(function (b) { b.setAttribute("aria-pressed", String(b === el)); });
    }
  });
})();
