// Numéros d'aide selon le pays où se trouve Melyna, et personnes de confiance.
// Les numéros français (Fil Santé Jeunes, 3114) ne fonctionnent pas depuis l'Algérie :
// l'appli affiche ceux du pays choisi dans Moi (Algérie par défaut).
// À VÉRIFIER sur place de temps en temps : les numéros peuvent changer.

(function () {
  var AIDE = {
    DZ: {
      nom: "Algérie",
      indicatif: "213",
      numeros: [
        { tel: "1111", titre: "1111 · Écoute enfance (ONPPE)", detail: "Gratuit · pour les moins de 18 ans", ico: "💬" },
        { tel: "14", titre: "14 · Protection civile", detail: "Urgence, danger immédiat", ico: "🚑" },
        { tel: "17", titre: "17 · Police", detail: "Urgence", ico: "🚓" }
      ]
    },
    FR: {
      nom: "France",
      indicatif: "33",
      numeros: [
        { tel: "0800235236", titre: "Fil Santé Jeunes · 0 800 235 236", detail: "Gratuit et anonyme", ico: "💬" },
        { tel: "3114", titre: "3114", detail: "Jour et nuit, gratuit", ico: "📞" },
        { tel: "112", titre: "112 · Urgences", detail: "Danger immédiat", ico: "🚑" }
      ]
    }
  };
  var NB_CONTACTS = 3;

  function pays() {
    return AIDE[Donnees.etat.profil.pays] ? Donnees.etat.profil.pays : "DZ";
  }

  // Liste des personnes de confiance (reprend l'ancien contact unique s'il existe).
  function contacts() {
    var p = Donnees.etat.profil;
    if (!Array.isArray(p.contacts)) p.contacts = [];
    if (!p.contacts.length && p.contactTel) {
      p.contacts.push({ nom: p.contactNom || "", tel: p.contactTel });
    }
    return p.contacts.filter(function (c) { return c && c.tel; });
  }

  // Numéro au format international sans « + » (pour WhatsApp), ou "" si on ne peut pas savoir.
  // « +33 6 12… » ou « 0033 6… » → 336…, « 05 51… » en Algérie → 21355 1…
  function international(tel) {
    var t = String(tel || "").replace(/[^\d+]/g, "");
    if (t.indexOf("+") === 0) return t.slice(1);
    if (t.indexOf("00") === 0) return t.slice(2);
    if (t.indexOf("0") === 0 && t.length >= 9) return AIDE[pays()].indicatif + t.slice(1);
    return "";
  }

  // Bloc HTML des numéros d'aide + contacts (écran « Ça ne va pas »).
  function blocAppels(esc) {
    var h = "";
    var cs = contacts();
    cs.forEach(function (c) {
      var appel = String(c.tel).replace(/[^\d+]/g, "");
      var wa = international(c.tel);
      h += '<div class="contact-confiance"><span class="ico">💗</span><b>' + esc(c.nom || "Ma personne de confiance") + '</b>' +
        '<div class="rangee"><a class="btn plein" href="tel:' + esc(appel) + '">📞 Appeler</a>' +
        (wa ? '<a class="btn" href="https://wa.me/' + esc(wa) + '" rel="noopener">💬 WhatsApp</a>' : '') + '</div></div>';
    });
    if (!cs.length) h += '<p class="doux petit" style="margin-bottom:10px">Ajoute tes personnes de confiance dans Moi, pour les appeler en un geste.</p>';
    var a = AIDE[pays()];
    h += '<h2>Numéros d\'aide · ' + a.nom + '</h2>';
    a.numeros.forEach(function (n) {
      h += '<a class="tel" href="tel:' + n.tel + '"><span class="ico">' + n.ico + '</span><span>' + n.titre +
        '<small>' + n.detail + '</small></span></a>';
    });
    return h;
  }

  // Champs pour saisir les personnes de confiance (premier lancement et Moi).
  function formulaireContacts(esc, combien) {
    var cs = contacts().slice();
    var h = "";
    for (var i = 0; i < (combien || NB_CONTACTS); i++) {
      var c = cs[i] || { nom: "", tel: "" };
      h += '<div class="carte-contact">' +
        '<label class="champ"><span>Personne ' + (i + 1) + ' · prénom</span><input type="text" data-contact-nom="' + i + '" value="' + esc(c.nom) + '" placeholder="' + (i === 0 ? "Maman" : "") + '"></label>' +
        '<label class="champ"><span>Numéro</span><input type="tel" data-contact-tel="' + i + '" value="' + esc(c.tel) + '" placeholder="+33 6… ou 05…">' +
        (i === 0 ? '<small>Si la personne est dans un autre pays, mets l\'indicatif (+33 pour la France, +213 pour l\'Algérie).</small>' : '') +
        '</label></div>';
    }
    return h;
  }
  function lireContacts(racine) {
    var liste = [];
    racine.querySelectorAll("[data-contact-tel]").forEach(function (champ) {
      var i = champ.dataset.contactTel;
      var nom = racine.querySelector('[data-contact-nom="' + i + '"]').value.trim();
      var tel = champ.value.trim();
      if (tel) liste.push({ nom: nom, tel: tel });
    });
    var p = Donnees.etat.profil;
    p.contacts = liste;
    p.contactNom = ""; p.contactTel = "";   // ancien format, remplacé par la liste
  }

  // Choix du pays (segments).
  function choixPays(esc) {
    return '<div class="segments">' + Object.keys(AIDE).map(function (k) {
      return '<button type="button" data-action="pays" data-pays="' + k + '" aria-pressed="' + (pays() === k) + '">' +
        (k === "DZ" ? "🇩🇿 " : "🇫🇷 ") + AIDE[k].nom + '</button>';
    }).join("") + '</div>';
  }

  window.Aide = {
    blocAppels: blocAppels, formulaireContacts: formulaireContacts, lireContacts: lireContacts,
    choixPays: choixPays, contacts: contacts, international: international, pays: pays
  };
})();
