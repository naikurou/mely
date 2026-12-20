// Écrans « Rappels » : traitements, ordonnance, soirée, rendez-vous et devoirs,
// export vers le Calendrier de l'iPhone (avec tuto illustré) et historique.

(function () {
  var D = window.Donnees, Dt = window.Dates, A = window.App;
  var esc = A.esc;

  function vue() { return A.vue; }
  function changementCalendrier() { D.etat.calendrier.modifie = true; }

  // ---------- Morceaux réutilisés par l'écran Aujourd'hui ----------

  function carteSoiree(j) {
    var e = D.etat;
    var ecrans = Dt.versHHMM(Dt.minutes(e.profil.coucher) - 90);
    var h = '<div class="carte liseree"><h3>🌙 ' + t("soiree_titre") + '</h3>' +
      '<p class="doux" style="margin-bottom:4px">' + t("soiree_ecrans", { heure: Dt.heureLisible(ecrans) }) + '</p>';
    e.soiree.etapes.forEach(function (et) {
      var fait = !!j.soiree[et.id];
      h += '<button class="coche" role="checkbox" aria-checked="' + fait + '" data-action="soiree" data-id="' + esc(et.id) + '">' +
        '<span class="case">' + (fait ? "✓" : "") + '</span><span class="libelle">' + esc(et.texte) + '</span></button>';
    });
    return h + '</div>';
  }

  function ligneEvenement(ev) {
    var d = Dt.versDate(ev.date);
    var jourNom = t("jours_longs")[d.getDay()];
    var h = '<a class="ligne" href="#/rappels/evt/' + esc(ev.id) + '"><span class="pastille"><b>' + d.getDate() + '</b><span>' +
      d.toLocaleDateString("fr-FR", { month: "short" }) + '</span></span><span class="corps"><b>' +
      (ev.type === "devoir" ? "📚 " : "") + esc(ev.titre) + '</b><small>' + jourNom.charAt(0).toUpperCase() + jourNom.slice(1) +
      (ev.heure ? " · " + Dt.heureLisible(ev.heure) : "") + (ev.lieu ? " · " + esc(ev.lieu) : "") + '</small>';
    if (ev.type === "devoir" && ev.etapes && ev.etapes.length) {
      var ok = ev.etapes.filter(function (x) { return x.fait; }).length;
      h += '<small>' + ok + ' étape' + (ok > 1 ? "s" : "") + ' sur ' + ev.etapes.length + '</small><span class="etapes-barre">' +
        ev.etapes.map(function (x) { return '<i class="' + (x.fait ? "ok" : "") + '"></i>'; }).join("") + '</span>';
    }
    return h + '</span><span class="fleche">›</span></a>';
  }

  // ---------- Petites illustrations pour les tutos (iPhone stylisé) ----------
  function dessin(type) {
    var cadre = '<rect x="3" y="3" width="68" height="114" rx="14" fill="var(--fond)" stroke="var(--doux)" stroke-width="3"/>';
    var c = "";
    if (type === "partager") {
      c = '<rect x="10" y="94" width="54" height="16" rx="6" fill="var(--carte-forte)"/>' +
        '<g stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round"><rect x="31" y="98" width="12" height="10" rx="2"/><path d="M37 92v10M33.5 95.5 37 92l3.5 3.5"/></g>' +
        '<circle cx="37" cy="100" r="12" fill="none" stroke="#ffc93c" stroke-width="2.5"/>';
    } else if (type === "ecran") {
      c = '<rect x="10" y="40" width="54" height="70" rx="8" fill="var(--carte)"/>' +
        '<rect x="15" y="50" width="44" height="12" rx="4" fill="var(--carte-forte)"/>' +
        '<rect x="15" y="68" width="44" height="12" rx="4" fill="var(--accent)"/>' +
        '<g stroke="var(--sur-accent)" stroke-width="2" stroke-linecap="round"><path d="M21 74h6M24 71v6"/></g>' +
        '<rect x="15" y="86" width="44" height="12" rx="4" fill="var(--carte-forte)"/>';
    } else if (type === "ajouter") {
      c = '<rect x="10" y="14" width="54" height="14" rx="5" fill="var(--carte)"/>' +
        '<rect x="42" y="17" width="18" height="8" rx="4" fill="var(--accent)"/>' +
        '<rect x="22" y="48" width="30" height="30" rx="8" fill="var(--corps-mascotte)"/>' +
        '<path d="M37 54l2 5 5 .5-4 3 1.2 5L37 65l-4.2 2.5L34 62.5l-4-3 5-.5z" fill="#ffc93c"/>';
    } else if (type === "fichier") {
      c = '<rect x="10" y="30" width="54" height="50" rx="10" fill="var(--carte)"/>' +
        '<rect x="24" y="40" width="26" height="30" rx="4" fill="var(--carte-forte)"/>' +
        '<text x="37" y="60" font-size="11" text-anchor="middle" fill="var(--encre)" font-family="sans-serif">.ics</text>' +
        '<rect x="14" y="88" width="46" height="16" rx="8" fill="var(--accent)"/>';
    } else if (type === "tout") {
      c = '<rect x="10" y="14" width="54" height="14" rx="5" fill="var(--carte)"/>' +
        '<rect x="12" y="34" width="50" height="10" rx="4" fill="var(--carte-forte)"/>' +
        '<rect x="12" y="48" width="50" height="10" rx="4" fill="var(--carte-forte)"/>' +
        '<rect x="12" y="62" width="50" height="10" rx="4" fill="var(--carte-forte)"/>' +
        '<rect x="38" y="17" width="23" height="8" rx="4" fill="var(--accent)"/>' +
        '<circle cx="49.5" cy="21" r="9" fill="none" stroke="#ffc93c" stroke-width="2.5"/>';
    } else if (type === "cloche") {
      c = '<rect x="8" y="16" width="58" height="22" rx="8" fill="var(--carte)"/>' +
        '<rect x="14" y="22" width="10" height="10" rx="3" fill="var(--accent)"/>' +
        '<rect x="28" y="22" width="32" height="4" rx="2" fill="var(--doux)"/><rect x="28" y="29" width="22" height="4" rx="2" fill="var(--trait)"/>' +
        '<path d="M37 56c-7 0-10 5-10 11v7l-3 4h26l-3-4v-7c0-6-3-11-10-11z" fill="#ffc93c"/><circle cx="37" cy="82" r="3" fill="#ffc93c"/>';
    }
    return '<svg viewBox="0 0 74 120" aria-hidden="true">' + cadre + c + '</svg>';
  }

  // ---------- Écran principal Rappels ----------
  A.route(/^\/rappels$/, function () {
    var e = D.etat;
    var h = '<div class="haut"><span></span>' + A.boutonSos() + '</div><h1>⏰ ' + t("rappels_titre") + '</h1>';

    h += '<div class="tuiles">' +
      '<button class="tuile" data-action="aller" data-vers="#/rappels/ajout/rdv"><span class="ico">📅</span>+ ' + t("ajouter_rdv") + '</button>' +
      '<button class="tuile" data-action="aller" data-vers="#/rappels/ajout/devoir"><span class="ico">📚</span>+ ' + t("ajouter_devoir") + '</button></div>';

    if (e.calendrier.modifie) {
      h += '<div class="bulle-prive">📲 <span>Des changements ne sont pas encore dans ton Calendrier.</span></div>';
    }
    h += '<button class="btn-brille" data-action="aller" data-vers="#/rappels/calendrier"><span>📲 ' + t("vers_calendrier") + '</span></button>';

    // RDV et devoirs à venir
    var avenir = D.evenementsAVenir();
    h += '<div class="carte liseree"><h3>📅 ' + t("rdv_devoirs") + '</h3>';
    h += avenir.length ? avenir.map(ligneEvenement).join("") : '<p class="doux">' + t("rien_a_venir") + '</p>';
    var passes = D.evenementsPasses().length;
    if (passes) h += '<a class="ligne" href="#/rappels/passes"><span class="ico">🗂️</span><span class="corps">' + t("passes") + ' (' + passes + ')</span><span class="fleche">›</span></a>';
    h += '</div>';

    // Traitements
    h += '<div class="carte liseree"><h3>💊 ' + t("traitements") + '</h3>';
    e.traitements.forEach(function (tr) {
      h += '<a class="ligne" href="#/rappels/traitement/' + esc(tr.id) + '"><span class="ico">' + (tr.actif ? "💊" : "⏸️") + '</span>' +
        '<span class="corps"><b>' + esc(tr.libelle) + '</b><small>' + (tr.actif ? Dt.heureLisible(tr.heure) + " · " + A.joursEnTexte(tr.jours) : "En pause") +
        '</small></span><span class="fleche">›</span></a>';
    });
    h += '<a class="ligne" href="#/rappels/traitement/nouveau"><span class="ico">➕</span><span class="corps">' + t("ajouter_traitement") + '</span></a></div>';

    // Ordonnance et soirée
    var o = D.prochaineOrdonnance();
    h += '<div class="carte liseree"><h3>🗓️ Régulier</h3>' +
      '<a class="ligne" href="#/rappels/ordonnance"><span class="ico">📄</span><span class="corps"><b>' + t("ordonnance_titre") + '</b><small>' +
      (o ? "Prochaine : " + Dt.dateCourte(o.date) : "Pas encore réglée") + '</small></span><span class="fleche">›</span></a>' +
      '<a class="ligne" href="#/rappels/soiree"><span class="ico">🌙</span><span class="corps"><b>' + t("soiree_routine") + '</b><small>' +
      (e.soiree.actif ? "Coucher " + Dt.heureLisible(e.profil.coucher) + " · écrans à " + Dt.heureLisible(Dt.versHHMM(Dt.minutes(e.profil.coucher) - 90)) : "En pause") +
      '</small></span><span class="fleche">›</span></a>' +
      '<a class="ligne" href="#/rappels/historique"><span class="ico">🕘</span><span class="corps"><b>' + t("historique") + '</b></span><span class="fleche">›</span></a></div>';
    return h;
  }, { onglet: "rappels" });

  // ---------- Fiche d'un traitement ----------
  A.route(/^\/rappels\/traitement\/([\w-]+)$/, function (id) {
    var tr = id === "nouveau"
      ? { id: "", libelle: "", nom: "", heure: "08:00", jours: [0, 1, 2, 3, 4, 5, 6], actif: true }
      : D.etat.traitements.filter(function (x) { return x.id === id; })[0];
    if (!tr) { location.replace("#/rappels"); return null; }
    return A.enTete("#/rappels") +
      '<h1>💊 ' + (id === "nouveau" ? t("ajouter_traitement") : esc(tr.libelle)) + '</h1>' +
      '<div class="bulle-prive">🔒 <span>' + t("prive") + '</span></div>' +
      '<div class="carte" id="form-traitement" data-id="' + esc(id) + '">' +
      A.interrupteur("tr-actif", "Rappel actif", tr.actif) +
      '<label class="champ"><span>Nom du rappel</span><input type="text" id="tr-libelle" value="' + esc(tr.libelle) + '" placeholder="Traitement du matin"></label>' +
      '<label class="champ"><span>Nom du médicament (facultatif)</span><input type="text" id="tr-nom" value="' + esc(tr.nom) + '">' +
      '<small>Visible seulement dans l\'appli, sauf si tu enlèves les « titres discrets » dans Moi.</small></label>' +
      '<label class="champ"><span>Heure</span><input type="time" id="tr-heure" value="' + esc(tr.heure) + '"></label>' +
      '<div class="champ"><span>Jours</span>' + A.pucesJours("tr-jours", tr.jours) + '</div>' +
      '<button class="btn plein large" data-action="tr-enregistrer">✓ ' + t("enregistrer") + '</button>' +
      (id !== "nouveau" ? '<button class="btn discret large" style="margin-top:10px" data-action="tr-supprimer">🗑️ ' + t("supprimer") + '</button>' : '') +
      '</div>';
  }, { onglet: "rappels" });

  // ---------- Ordonnance ----------
  A.route(/^\/rappels\/ordonnance$/, function () {
    var o = D.etat.ordonnance, p = D.prochaineOrdonnance();
    return A.enTete("#/rappels") + '<h1>📄 ' + t("ordonnance_titre") + '</h1><div class="carte">' +
      A.interrupteur("or-actif", "Me rappeler le renouvellement", o.actif) +
      '<label class="champ"><span>Dernier renouvellement</span><input type="date" id="or-date" value="' + esc(o.derniere) + '"></label>' +
      '<label class="champ"><span>Tous les</span><select id="or-intervalle">' +
      [28, 30, 56, 84, 90].map(function (n) { return '<option value="' + n + '"' + (o.intervalle === n ? " selected" : "") + '>' + n + ' jours</option>'; }).join("") +
      '</select></label>' +
      (p ? '<p style="margin-bottom:12px">Prochain : <b>' + Dt.dateLongue(p.date) + '</b>.<br><span class="doux">Je te préviens 5 jours avant, puis la veille.</span></p>' : '') +
      '<button class="btn plein large" data-action="or-enregistrer">✓ ' + t("enregistrer") + '</button></div>';
  }, { onglet: "rappels" });

  // ---------- Soirée ----------
  A.route(/^\/rappels\/soiree$/, function () {
    var e = D.etat;
    return A.enTete("#/rappels") + '<h1>🌙 ' + t("soiree_routine") + '</h1><div class="carte" id="form-soiree">' +
      A.interrupteur("so-actif", "Rappel « on pose les écrans »", e.soiree.actif) +
      '<label class="champ"><span>' + t("coucher") + '</span><input type="time" id="so-coucher" value="' + esc(e.profil.coucher) + '">' +
      '<small>Le rappel arrive 1 h 30 avant.</small></label>' +
      '<div class="champ"><span>Ma routine du soir</span><div id="so-etapes">' +
      e.soiree.etapes.map(function (et) { return ligneEtape(et.texte, et.id); }).join("") +
      '</div><button type="button" class="btn discret large" data-action="ajouter-etape" data-dans="so-etapes">➕ Ajouter</button></div>' +
      '<div class="champ"><span>' + t("jours_cours") + '</span>' + A.pucesJours("so-cours", e.profil.joursCours) + '</div>' +
      '<button class="btn plein large" data-action="so-enregistrer">✓ ' + t("enregistrer") + '</button></div>';
  }, { onglet: "rappels" });

  // Une étape éditable (routine du soir ou devoir).
  function ligneEtape(texte, id, fait) {
    return '<div class="rangee etape" style="margin-bottom:8px;flex-wrap:nowrap" data-id="' + esc(id || "") + '"' + (fait ? ' data-fait="1"' : "") + '>' +
      '<input type="text" class="etape-texte" style="flex:1;min-height:52px;padding:10px 14px;border-radius:16px;border:2px solid var(--trait);background:var(--fond);min-width:0" value="' + esc(texte) + '">' +
      '<button type="button" class="btn discret" style="flex:none;padding:0 14px" data-action="retirer-etape" aria-label="Retirer">✕</button></div>';
  }
  function lireEtapes(idBloc) {
    return Array.prototype.slice.call(document.querySelectorAll("#" + idBloc + " .etape"))
      .map(function (l) {
        return { id: l.dataset.id || D.nouvelId(), texte: l.querySelector(".etape-texte").value.trim(), fait: l.dataset.fait === "1" };
      })
      .filter(function (x) { return x.texte; });
  }

  // ---------- Ajouter / modifier un rendez-vous ou un devoir ----------
  function formulaireEvenement(ev, retour) {
    var devoir = ev.type === "devoir";
    return A.enTete(retour) +
      '<h1>' + (devoir ? "📚 " : "📅 ") + (ev.id ? t("modifier") : (devoir ? "Nouveau devoir" : "Nouveau rendez-vous")) + '</h1>' +
      '<div class="carte" id="form-evt" data-id="' + esc(ev.id || "") + '" data-type="' + ev.type + '">' +
      '<label class="champ"><span>' + (devoir ? "Devoir" : "Quoi ?") + '</span><input type="text" id="ev-titre" value="' + esc(ev.titre) + '" placeholder="' +
      (devoir ? "Rédaction d'anglais" : "Ergothérapie") + '"></label>' +
      '<label class="champ"><span>' + (devoir ? "À rendre le" : "Date") + '</span><input type="date" id="ev-date" value="' + esc(ev.date) + '"></label>' +
      '<label class="champ"><span>Heure</span><input type="time" id="ev-heure" value="' + esc(ev.heure) + '"></label>' +
      '<label class="champ"><span>' + (devoir ? "Matière" : "Lieu") + ' (facultatif)</span><input type="text" id="ev-lieu" value="' + esc(ev.lieu) + '"></label>' +
      (devoir ? '<div class="champ"><span>Petites étapes</span><small style="margin:0 0 8px">Découpe le devoir en morceaux faciles à commencer.</small><div id="ev-etapes">' +
        (ev.etapes && ev.etapes.length ? ev.etapes : [{ texte: "Lire la consigne" }, { texte: "Faire un brouillon" }, { texte: "Recopier et envoyer" }])
          .map(function (x) { return ligneEtape(x.texte, x.id, x.fait); }).join("") +
        '</div><button type="button" class="btn discret large" data-action="ajouter-etape" data-dans="ev-etapes">➕ Ajouter une étape</button></div>' : '') +
      '<p class="doux petit" style="margin-bottom:12px">Rappel la veille et 1 h avant.</p>' +
      '<button class="btn plein large" data-action="ev-enregistrer">✓ ' + t("enregistrer") + '</button></div>';
  }

  A.route(/^\/rappels\/ajout\/(rdv|devoir)$/, function (type) {
    var demain = Dt.cleJour(Dt.ajouterJours(new Date(), 1));
    return formulaireEvenement({ type: type, titre: "", date: demain, heure: type === "devoir" ? "18:00" : "14:00", lieu: "" }, "#/rappels");
  }, { onglet: "rappels" });

  A.route(/^\/rappels\/evt\/([\w-]+)\/modifier$/, function (id) {
    var ev = trouver(id);
    if (!ev) { location.replace("#/rappels"); return null; }
    return formulaireEvenement(ev, "#/rappels/evt/" + id);
  }, { onglet: "rappels" });

  function trouver(id) { return D.etat.evenements.filter(function (x) { return x.id === id; })[0]; }

  // ---------- Fiche d'un rendez-vous ou devoir ----------
  A.route(/^\/rappels\/evt\/([\w-]+)$/, function (id) {
    var ev = trouver(id);
    if (!ev) { location.replace("#/rappels"); return null; }
    var d = Dt.versDate(ev.date);
    var h = A.enTete("#/rappels") + '<h1>' + (ev.type === "devoir" ? "📚 " : "📅 ") + esc(ev.titre) + '</h1>' +
      '<div class="carte"><p><b>' + Dt.dateLongue(d) + '</b>' + (ev.heure ? " · " + Dt.heureLisible(ev.heure) : "") + '</p>' +
      (ev.lieu ? '<p class="doux">' + esc(ev.lieu) + '</p>' : '') + '</div>';
    if (ev.type === "devoir" && ev.etapes && ev.etapes.length) {
      h += '<div class="carte liseree"><h3>🪜 Mes étapes</h3>';
      ev.etapes.forEach(function (x) {
        h += '<button class="coche" role="checkbox" aria-checked="' + !!x.fait + '" data-action="etape-devoir" data-ev="' + esc(ev.id) + '" data-id="' + esc(x.id) + '">' +
          '<span class="case">' + (x.fait ? "✓" : "") + '</span><span class="libelle">' + esc(x.texte) + '</span></button>';
      });
      h += '<p class="doux petit" style="margin-top:6px">Commence par la plus petite. Une seule à la fois.</p></div>';
    }
    h += '<button class="btn-brille" data-action="ev-calendrier" data-id="' + esc(ev.id) + '"><span>📲 ' + t("vers_calendrier") + '</span></button>';
    h += '<div class="rangee">' +
      (ev.fait ? '' : '<button class="btn plein" data-action="ev-fait" data-id="' + esc(ev.id) + '">✓ ' + t("cest_fait") + '</button>') +
      '<button class="btn" data-action="aller" data-vers="#/rappels/evt/' + esc(ev.id) + '/modifier">✏️ ' + t("modifier") + '</button>' +
      '<button class="btn discret" data-action="ev-supprimer" data-id="' + esc(ev.id) + '">🗑️ ' + t("supprimer") + '</button></div>';
    return h;
  }, { onglet: "rappels" });

  A.route(/^\/rappels\/passes$/, function () {
    var liste = D.evenementsPasses();
    return A.enTete("#/rappels") + '<h1>🗂️ ' + t("passes") + '</h1><div class="carte">' +
      (liste.length ? liste.map(ligneEvenement).join("") : '<p class="doux">Rien pour l\'instant.</p>') + '</div>';
  }, { onglet: "rappels" });

  // ---------- Ajouter au Calendrier ----------
  A.route(/^\/rappels\/calendrier$/, function () {
    var e = D.etat;
    var nbTr = e.traitements.filter(function (x) { return x.actif && x.jours.length; }).length;
    var nbEv = D.evenementsAVenir().length;
    var o = D.prochaineOrdonnance();
    function choix(id, libelle, detail, possible) {
      if (!possible) return "";
      return '<button class="coche choix" role="checkbox" aria-checked="true" data-action="basculer-coche" data-choix="' + id + '">' +
        '<span class="case">✓</span><span class="libelle">' + libelle + '<small>' + detail + '</small></span></button>';
    }
    var h = A.enTete("#/rappels") + '<h1>📲 ' + t("cal_titre") + '</h1>' +
      '<p style="margin-bottom:14px">' + t("cal_intro") + '</p>' +
      '<div class="carte liseree"><h3>✅ ' + t("cal_choix") + '</h3>' +
      choix("traitements", "Mes traitements", nbTr + " rappel" + (nbTr > 1 ? "s" : "") + ", à l'heure pile", nbTr > 0) +
      choix("ordonnance", "Mon ordonnance", o ? "5 jours avant et la veille" : "", !!o) +
      choix("ecrans", "On pose les écrans", "Tous les soirs à " + Dt.heureLisible(Dt.versHHMM(Dt.minutes(e.profil.coucher) - 90)), e.soiree.actif) +
      choix("evenements", "Rendez-vous et devoirs à venir", nbEv + " · la veille et 1 h avant", nbEv > 0) +
      '</div>';
    h += '<button class="btn-brille" data-action="cal-envoyer" data-methode="' + (e.calendrier.methode || "lien") + '"><span>📲 ' + t("cal_bouton") + '</span></button>';
    h += '<div id="cal-retour" class="carte cache"><p style="margin-bottom:10px"><b>Les rappels sont dans ton Calendrier ?</b></p>' +
      '<button class="btn plein large" data-action="cal-ok">🎉 Oui, ' + t("cal_marche").toLowerCase() + '</button>' +
      '<p class="doux petit" style="margin:12px 0 8px">' + t("cal_autre") + '</p><div class="rangee">' +
      '<button class="btn" data-action="cal-envoyer" data-methode="lien">⬇️ ' + t("cal_methode_lien") + '</button>' +
      '<button class="btn" data-action="cal-envoyer" data-methode="partage">📤 ' + t("cal_methode_partage") + '</button>' +
      '<button class="btn" data-action="cal-envoyer" data-methode="ouvrir">🗓️ ' + t("cal_methode_ouvrir") + '</button></div></div>';

    h += '<h2>Comment ça se passe</h2><ol class="tuto">' +
      '<li>' + dessin("fichier") + '<div>Touche <b>Ajouter au Calendrier</b>. Ton iPhone ouvre la liste des rappels. S\'il propose de télécharger, accepte puis ouvre le fichier.</div></li>' +
      '<li>' + dessin("tout") + '<div>Touche <b>Tout ajouter</b> (en haut à droite), puis choisis ton calendrier.</div></li>' +
      '<li>' + dessin("cloche") + '<div>C\'est tout ! Ton iPhone te préviendra tout seul, même sans internet.</div></li>' +
      '</ol><p class="doux petit">' + t("cal_double") + '</p>';
    return h;
  }, { onglet: "rappels" });

  // ---------- Historique (30 derniers jours) ----------
  A.route(/^\/rappels\/historique$/, function () {
    var h = A.enTete("#/rappels") + '<h1>🕘 ' + t("historique") + '</h1><div class="carte">';
    var lignes = 0;
    for (var i = 0; i < 30; i++) {
      var d = Dt.ajouterJours(new Date(), -i), cle = Dt.cleJour(d), j = D.etat.journal[cle];
      var attendues = D.prisesDuJour(d);
      var faites = j ? attendues.filter(function (tr) { return j.prises[tr.id]; }).length : 0;
      if (!j && i > 0) continue;
      var bouts = [];
      if (attendues.length) bouts.push("💊 " + faites + "/" + attendues.length);
      if (j && Object.keys(j.soiree).length) bouts.push("🌙 " + Object.keys(j.soiree).length);
      if (j && j.ordonnance) bouts.push("📄 ordonnance");
      if (j && j.respiration) bouts.push("🫧");
      if (!bouts.length) continue;
      lignes++;
      h += '<div class="ligne"><span class="ico">' + (attendues.length && faites === attendues.length ? "⭐" : "·") + '</span><span class="corps"><b>' +
        (i === 0 ? "Aujourd'hui" : i === 1 ? "Hier" : Dt.dateLongue(d)) + '</b><small>' + bouts.join("  ·  ") + '</small></span></div>';
    }
    if (!lignes) h += '<p class="doux">Ton historique apparaîtra ici dès que tu coches quelque chose.</p>';
    return h + '</div>';
  }, { onglet: "rappels" });

  // ---------- Actions ----------
  var actions = {
    soiree: function (el) {
      var j = D.jour(), id = el.dataset.id, fait = el.getAttribute("aria-checked") !== "true";
      if (fait) j.soiree[id] = true; else delete j.soiree[id];
      D.sauver();
      el.setAttribute("aria-checked", String(fait));
      el.querySelector(".case").textContent = fait ? "✓" : "";
      if (fait) {
        var toutes = D.etat.soiree.etapes.every(function (x) { return j.soiree[x.id]; });
        Fete.bravo(el.querySelector(".case"), toutes ? "grande" : "petite");
      }
    },
    "basculer-coche": function (el) {
      var v = el.getAttribute("aria-checked") !== "true";
      el.setAttribute("aria-checked", String(v));
      el.querySelector(".case").textContent = v ? "✓" : "";
    },

    "tr-enregistrer": function () {
      var bloc = document.getElementById("form-traitement"), id = bloc.dataset.id;
      var libelle = document.getElementById("tr-libelle").value.trim();
      if (!libelle) { A.toast("Donne un nom au rappel."); document.getElementById("tr-libelle").focus(); return; }
      var jours = A.lirePuces(bloc, "tr-jours");
      if (!jours.length) { A.toast("Choisis au moins un jour."); return; }
      var tr = id === "nouveau" ? { id: D.nouvelId() } : D.etat.traitements.filter(function (x) { return x.id === id; })[0];
      tr.libelle = libelle;
      tr.nom = document.getElementById("tr-nom").value.trim();
      tr.heure = document.getElementById("tr-heure").value || "08:00";
      tr.jours = jours;
      tr.actif = document.getElementById("tr-actif").getAttribute("aria-checked") === "true";
      if (id === "nouveau") D.etat.traitements.push(tr);
      changementCalendrier(); D.sauver();
      A.toast("Enregistré ✓"); location.hash = "#/rappels";
    },
    "tr-supprimer": function () {
      var id = document.getElementById("form-traitement").dataset.id;
      if (!confirm("Supprimer ce rappel ? Pense aussi à l'enlever du Calendrier.")) return;
      D.etat.traitements = D.etat.traitements.filter(function (x) { return x.id !== id; });
      changementCalendrier(); D.sauver(); location.hash = "#/rappels";
    },

    "or-enregistrer": function () {
      var o = D.etat.ordonnance;
      o.derniere = document.getElementById("or-date").value;
      o.intervalle = +document.getElementById("or-intervalle").value || 28;
      o.actif = document.getElementById("or-actif").getAttribute("aria-checked") === "true" && !!o.derniere;
      if (!o.derniere && document.getElementById("or-actif").getAttribute("aria-checked") === "true") {
        A.toast("Indique la date du dernier renouvellement."); return;
      }
      changementCalendrier(); D.sauver(); A.toast("Enregistré ✓"); A.rendre();
    },

    "so-enregistrer": function () {
      var e = D.etat;
      e.soiree.actif = document.getElementById("so-actif").getAttribute("aria-checked") === "true";
      e.profil.coucher = document.getElementById("so-coucher").value || e.profil.coucher;
      e.soiree.etapes = lireEtapes("so-etapes").map(function (x) { return { id: x.id, texte: x.texte }; });
      e.profil.joursCours = A.lirePuces(document.getElementById("form-soiree"), "so-cours");
      changementCalendrier(); D.sauver(); A.toast("Enregistré ✓"); location.hash = "#/rappels";
    },

    "ajouter-etape": function (el) {
      var bloc = document.getElementById(el.dataset.dans);
      bloc.insertAdjacentHTML("beforeend", ligneEtape("", ""));
      bloc.lastElementChild.querySelector("input").focus();
    },
    "retirer-etape": function (el) { el.closest(".etape").remove(); },

    "ev-enregistrer": function () {
      var bloc = document.getElementById("form-evt");
      var titre = document.getElementById("ev-titre").value.trim();
      var date = document.getElementById("ev-date").value;
      if (!titre) { A.toast("Écris un titre."); document.getElementById("ev-titre").focus(); return; }
      if (!date) { A.toast("Choisis une date."); return; }
      var nouveau = !bloc.dataset.id;
      var ev = nouveau ? { id: D.nouvelId(), type: bloc.dataset.type, fait: false } : trouver(bloc.dataset.id);
      ev.titre = titre; ev.date = date;
      ev.heure = document.getElementById("ev-heure").value || "09:00";
      ev.lieu = document.getElementById("ev-lieu").value.trim();
      if (ev.type === "devoir") ev.etapes = lireEtapes("ev-etapes");
      if (nouveau) D.etat.evenements.push(ev);
      changementCalendrier(); D.sauver();
      A.toast("Enregistré ✓");
      location.hash = "#/rappels/evt/" + ev.id;
    },
    "etape-devoir": function (el) {
      var ev = trouver(el.dataset.ev);
      var x = ev.etapes.filter(function (s) { return s.id === el.dataset.id; })[0];
      x.fait = !x.fait;
      var toutes = ev.etapes.every(function (s) { return s.fait; });
      if (x.fait) D.jour().evenement = true;
      D.sauver();
      el.setAttribute("aria-checked", String(x.fait));
      el.querySelector(".case").textContent = x.fait ? "✓" : "";
      if (x.fait) Fete.bravo(el.querySelector(".case"), toutes ? "grande" : "petite");
    },
    "ev-fait": function (el) {
      var ev = trouver(el.dataset.id);
      ev.fait = true; D.jour().evenement = true; D.sauver();
      Fete.bravo(el, "grande");
      setTimeout(function () { location.hash = "#/rappels"; }, 800);
    },
    "ev-supprimer": function (el) {
      if (!confirm("Supprimer ? Pense aussi à l'enlever du Calendrier si tu l'avais ajouté.")) return;
      D.etat.evenements = D.etat.evenements.filter(function (x) { return x.id !== el.dataset.id; });
      D.sauver(); location.hash = "#/rappels";
    },
    "ev-calendrier": function (el) {
      var ics = Ics.fabriquer({ evenement: el.dataset.id });
      if (ics) Ics.envoyer(ics, D.etat.calendrier.methode || "lien");
    },

    "cal-envoyer": function (el) {
      var choix = {};
      vue().querySelectorAll('[data-choix]').forEach(function (c) { choix[c.dataset.choix] = c.getAttribute("aria-checked") === "true"; });
      var ics = Ics.fabriquer(choix);
      if (!ics) { A.toast(t("cal_rien")); return; }
      var methode = el.dataset.methode;
      sessionStorage.setItem("mely-methode-essayee", methode);
      Ics.envoyer(ics, methode).then(function (ok) {
        if (!ok) A.toast("Cette façon ne marche pas ici. Essaie une autre.");
        var r = document.getElementById("cal-retour");
        if (r) r.classList.remove("cache");
      });
    },
    "cal-ok": function (el) {
      var c = D.etat.calendrier;
      c.methode = sessionStorage.getItem("mely-methode-essayee") || c.methode || "lien";
      c.dernierExport = Dt.cleJour();
      c.modifie = false;
      D.sauver();
      Fete.bravo(el, "grande");
      A.toast("Super ! Je retiens cette façon de faire.");
      setTimeout(function () { location.hash = "#/aujourdhui"; }, 1000);
    }
  };

  window.Rappels = { actions: actions, carteSoiree: carteSoiree, ligneEvenement: ligneEvenement, dessin: dessin };
})();
