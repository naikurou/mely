// Récompenses : confettis, étoiles, petit son doux.
// Animations en transform/opacity uniquement, courtes, désactivées si l'iPhone
// demande « Réduire les animations ». Jamais de son d'erreur dans l'appli.

(function () {
  var COULEURS = ["#ff2e93", "#ff6f61", "#8b3dff", "#ffc93c", "#ffffff"];

  function mouvementReduit() {
    return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // Explosion de confettis et d'étoiles depuis un élément (ou le centre de l'écran).
  // force : "petite" (une case cochée) ou "grande" (tout est fait).
  function confettis(depuis, force) {
    if (mouvementReduit()) return;
    var n = force === "grande" ? 46 : 16;
    var r = depuis ? depuis.getBoundingClientRect() : null;
    var x = r ? r.left + r.width / 2 : innerWidth / 2;
    var y = r ? r.top + r.height / 2 : innerHeight / 3;
    var calque = document.createElement("div");
    calque.className = "calque-fete";
    calque.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) {
      var p = document.createElement("span");
      var etoile = i % 4 === 0;
      p.className = etoile ? "paillette etoile" : "paillette";
      var angle = Math.random() * Math.PI * 2;
      var dist = (force === "grande" ? 140 : 70) + Math.random() * (force === "grande" ? 160 : 60);
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      p.style.setProperty("--dy", Math.sin(angle) * dist + (force === "grande" ? 120 : 40) + "px");
      p.style.setProperty("--rot", (Math.random() * 540 - 270) + "deg");
      p.style.color = COULEURS[i % COULEURS.length];
      p.style.background = etoile ? "" : COULEURS[i % COULEURS.length];
      p.style.animationDelay = (Math.random() * 0.08) + "s";
      calque.appendChild(p);
    }
    document.body.appendChild(calque);
    setTimeout(function () { calque.remove(); }, 1100);
  }

  // Petit carillon doux (deux notes), fabriqué par le téléphone : aucun fichier, aucun réseau.
  var audio = null;
  function son(type) {
    if (!Donnees.etat.profil.sons) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var notes = type === "grand" ? [659, 784, 1047] : [784, 1047];
      notes.forEach(function (f, i) {
        var o = audio.createOscillator(), g = audio.createGain();
        var t0 = audio.currentTime + i * 0.09;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(0.12, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
        o.connect(g); g.connect(audio.destination);
        o.start(t0); o.stop(t0 + 0.5);
      });
    } catch (e) { /* pas de son : tant pis, rien de grave */ }
  }

  // La mascotte fait un petit saut de joie.
  function mascotteContente() {
    document.querySelectorAll(".mascotte").forEach(function (m) {
      m.classList.remove("joie");
      void m.offsetWidth; // relance l'animation
      m.classList.add("joie");
    });
  }

  function bravo(depuis, force) {
    confettis(depuis, force);
    son(force === "grande" ? "grand" : "petit");
    mascotteContente();
  }

  window.Fete = { bravo: bravo, confettis: confettis, son: son };
})();
