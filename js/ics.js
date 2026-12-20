// Fabrique un fichier calendrier (.ics) DANS le téléphone, à partir des rappels saisis.
// Une fois ajouté au Calendrier de l'iPhone, ce sont les alarmes du Calendrier (VALARM)
// qui préviennent Melyna : natives, fiables, sans internet, même appli fermée.
// Les heures sont « flottantes » (sans fuseau) : elles suivent l'heure locale du téléphone.

(function () {
  var CODES_JOURS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];

  // Échappe un texte selon la norme iCalendar (RFC 5545).
  function echapper(txt) {
    return String(txt || "")
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
      .replace(/\r?\n/g, "\\n");
  }

  // Coupe les lignes trop longues (75 octets max) comme le veut la norme.
  function plier(ligne) {
    var octets = new TextEncoder().encode(ligne);
    if (octets.length <= 75) return ligne;
    var morceaux = [], courant = "", taille = 0;
    for (var i = 0; i < ligne.length; i++) {
      var c = ligne[i];
      // garde les emojis (paires de substitution) entiers
      if (c >= "\ud800" && c <= "\udbff" && i + 1 < ligne.length) { c += ligne[++i]; }
      var tc = new TextEncoder().encode(c).length;
      var limite = morceaux.length === 0 ? 75 : 74; // la suite commence par un espace
      if (taille + tc > limite) { morceaux.push(courant); courant = ""; taille = 0; }
      courant += c; taille += tc;
    }
    morceaux.push(courant);
    return morceaux.join("\r\n ");
  }

  function dateIcs(d) {   // 20261220
    return d.getFullYear() + Dates.deux(d.getMonth() + 1) + Dates.deux(d.getDate());
  }
  function dateHeureIcs(d, hhmm) {   // 20261220T073000 (heure locale flottante)
    var p = hhmm.split(":");
    return dateIcs(d) + "T" + Dates.deux(+p[0]) + Dates.deux(+p[1]) + "00";
  }
  function horodatage() {   // DTSTAMP en UTC, obligatoire
    var d = new Date();
    return d.getUTCFullYear() + Dates.deux(d.getUTCMonth() + 1) + Dates.deux(d.getUTCDate()) + "T" +
      Dates.deux(d.getUTCHours()) + Dates.deux(d.getUTCMinutes()) + Dates.deux(d.getUTCSeconds()) + "Z";
  }

  // Une alarme qui s'affiche (déclencheur relatif au début de l'événement).
  function alarme(declencheur, texte) {
    return ["BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + echapper(texte),
      "TRIGGER:" + declencheur, "END:VALARM"];
  }

  // Premier jour à partir d'aujourd'hui qui fait partie des jours choisis.
  function premierJour(jours) {
    var d = new Date();
    for (var i = 0; i < 7; i++) {
      var x = Dates.ajouterJours(d, i);
      if (jours.indexOf(x.getDay()) !== -1) return x;
    }
    return d;
  }

  // ---------- Les différents types de rappels ----------

  function vTraitement(tr, discret) {
    var titre = "💊 " + (discret || !tr.nom ? tr.libelle : tr.nom);
    var debut = premierJour(tr.jours);
    var regle = tr.jours.length === 7 ? "RRULE:FREQ=DAILY"
      : "RRULE:FREQ=WEEKLY;BYDAY=" + tr.jours.slice().sort().map(function (j) { return CODES_JOURS[j]; }).join(",");
    return ["BEGIN:VEVENT",
      "UID:mely-traitement-" + tr.id + "@mely",
      "DTSTAMP:" + horodatage(),
      "DTSTART:" + dateHeureIcs(debut, tr.heure),
      "DURATION:PT5M",
      regle,
      "SUMMARY:" + echapper(titre),
      "DESCRIPTION:" + echapper("Pense à cocher « C'est fait » dans l'appli.")]
      .concat(alarme("PT0M", titre), ["END:VEVENT"]);
  }

  function vOrdonnance(prochaine) {
    // Événement « journée entière », répété tous les 28 jours.
    // Alarmes : 5 jours avant à 9 h (-4 j 15 h depuis minuit), puis la veille à 9 h (-15 h).
    var fin = Dates.ajouterJours(prochaine.date, 1);
    return ["BEGIN:VEVENT",
      "UID:mely-ordonnance@mely",
      "DTSTAMP:" + horodatage(),
      "DTSTART;VALUE=DATE:" + dateIcs(prochaine.date),
      "DTEND;VALUE=DATE:" + dateIcs(fin),
      "RRULE:FREQ=DAILY;INTERVAL=" + (Donnees.etat.ordonnance.intervalle || 28),
      "SUMMARY:" + echapper("📄 Renouveler l'ordonnance")]
      .concat(alarme("-P4DT15H", "Ordonnance à renouveler dans 5 jours"),
        alarme("-PT15H", "Ordonnance à renouveler demain"),
        ["END:VEVENT"]);
  }

  function vEcrans(coucher) {
    var heure = Dates.versHHMM(Dates.minutes(coucher) - 90);
    var titre = "📵 On pose les écrans";
    return ["BEGIN:VEVENT",
      "UID:mely-ecrans@mely",
      "DTSTAMP:" + horodatage(),
      "DTSTART:" + dateHeureIcs(new Date(), heure),
      "DURATION:PT15M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:" + echapper(titre),
      "DESCRIPTION:" + echapper("Coucher à " + Dates.heureLisible(coucher) + ". Petite routine du soir dans l'appli.")]
      .concat(alarme("PT0M", titre), ["END:VEVENT"]);
  }

  function vEvenement(ev) {
    var titre = (ev.type === "devoir" ? "📚 " : "📅 ") + ev.titre;
    var desc = ev.type === "devoir" && ev.etapes && ev.etapes.length
      ? "Étapes :\n" + ev.etapes.map(function (e) { return "- " + e.texte; }).join("\n") : "";
    var lignes = ["BEGIN:VEVENT",
      "UID:mely-" + ev.id + "@mely",
      "DTSTAMP:" + horodatage(),
      "DTSTART:" + dateHeureIcs(Dates.versDate(ev.date), ev.heure || "09:00"),
      "DURATION:" + (ev.type === "devoir" ? "PT30M" : "PT1H"),
      "SUMMARY:" + echapper(titre)];
    if (ev.lieu) lignes.push((ev.type === "devoir" ? "DESCRIPTION:" + echapper(ev.lieu + (desc ? "\n" + desc : "")) : "LOCATION:" + echapper(ev.lieu)));
    else if (desc) lignes.push("DESCRIPTION:" + echapper(desc));
    return lignes.concat(alarme("-P1D", titre + " demain"), alarme("-PT1H", titre + " dans 1 heure"), ["END:VEVENT"]);
  }

  // choix = { traitements: bool, ordonnance: bool, ecrans: bool, evenements: bool }
  // ou { evenement: id } pour un seul rendez-vous / devoir.
  function fabriquer(choix) {
    var e = Donnees.etat, lignes = [];
    if (choix.evenement) {
      var seul = e.evenements.filter(function (x) { return x.id === choix.evenement; })[0];
      if (seul) lignes = lignes.concat(vEvenement(seul));
    } else {
      if (choix.traitements) {
        e.traitements.filter(function (tr) { return tr.actif && tr.jours.length; })
          .forEach(function (tr) { lignes = lignes.concat(vTraitement(tr, e.profil.calTitresDiscrets)); });
      }
      if (choix.ordonnance) {
        var p = Donnees.prochaineOrdonnance();
        if (p) lignes = lignes.concat(vOrdonnance(p));
      }
      if (choix.ecrans && e.soiree.actif) lignes = lignes.concat(vEcrans(e.profil.coucher));
      if (choix.evenements) {
        Donnees.evenementsAVenir().forEach(function (ev) { lignes = lignes.concat(vEvenement(ev)); });
      }
    }
    if (!lignes.length) return "";
    return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mely//Rappels//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"]
      .concat(lignes, ["END:VCALENDAR"])
      .map(plier).join("\r\n") + "\r\n";
  }

  // ---------- Les 3 façons de donner le fichier à l'iPhone ----------
  // On ne peut pas savoir à l'avance laquelle marche dans l'appli installée :
  // Melyna (ou Nahil) teste, puis touche « Ça a marché » pour garder la bonne.

  var NOM_FICHIER = "mely-rappels.ics";

  function parLien(ics) {
    var url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    var a = document.createElement("a");
    a.href = url; a.download = NOM_FICHIER;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return Promise.resolve(true);
  }

  function parPartage(ics) {
    var fichier = new File([ics], NOM_FICHIER, { type: "text/calendar" });
    if (!navigator.canShare || !navigator.canShare({ files: [fichier] })) {
      return Promise.resolve(false);
    }
    return navigator.share({ files: [fichier], title: "Mes rappels" })
      .then(function () { return true; })
      .catch(function (err) { return err && err.name === "AbortError" ? true : false; });
  }

  function parOuverture(ics) {
    // Ouvre le fichier dans une fenêtre Safari à part : iOS y affiche « Ajouter au Calendrier ».
    // (Dans une fenêtre séparée pour ne jamais faire quitter l'appli installée.)
    var url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    var fenetre = window.open(url, "_blank");
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return Promise.resolve(!!fenetre);
  }

  var METHODES = { lien: parLien, partage: parPartage, ouvrir: parOuverture };

  function envoyer(ics, methode) {
    return (METHODES[methode] || parLien)(ics);
  }

  window.Ics = { fabriquer: fabriquer, envoyer: envoyer, METHODES: Object.keys(METHODES) };
})();
