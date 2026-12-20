// Données de l'appli : tout est rangé dans le localStorage du téléphone, sous une seule clé.
// RIEN n'est envoyé ailleurs. Aucune donnée personnelle n'est écrite dans le code :
// les valeurs par défaut ci-dessous sont des libellés génériques modifiables.

(function () {
  var CLE = "mely-donnees";
  var VERSION_DONNEES = 1;

  // ---------- Petits outils de dates (heure locale du téléphone) ----------

  // "2026-12-20" pour une date donnée (par défaut : aujourd'hui).
  function cleJour(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + deux(d.getMonth() + 1) + "-" + deux(d.getDate());
  }
  function deux(n) { return (n < 10 ? "0" : "") + n; }

  // "2026-12-20" -> Date à minuit (heure locale).
  function versDate(cle) {
    var p = cle.split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function ajouterJours(d, n) {
    var r = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
    return r;
  }
  // Nombre de jours entiers entre deux dates (b - a).
  function ecartJours(a, b) {
    var ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((ub - ua) / 86400000);
  }
  // "07:30" -> minutes depuis minuit.
  function minutes(hhmm) {
    var p = (hhmm || "00:00").split(":");
    return (+p[0]) * 60 + (+p[1]);
  }
  function versHHMM(min) {
    min = ((min % 1440) + 1440) % 1440;
    return deux(Math.floor(min / 60)) + ":" + deux(min % 60);
  }
  // "07:30" -> "7 h 30", "20:00" -> "20 h"
  function heureLisible(hhmm) {
    var p = (hhmm || "").split(":");
    if (p.length < 2) return "";
    return (+p[0]) + " h" + (p[1] === "00" ? "" : " " + p[1]);
  }
  // Date -> "22 déc."
  function dateCourte(d) {
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }
  function dateLongue(d) {
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }
  function nouvelId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // ---------- État par défaut (premier lancement) ----------
  function etatInitial() {
    return {
      version: VERSION_DONNEES,
      bienvenueFaite: false,
      profil: {
        prenom: "",
        theme: "galaxie",        // bonbon | galaxie | sunset | glam
        fond: "etoiles",         // uni | etoiles | soleil | vagues
        tailleTexte: 1,          // 1 | 1.15 | 1.3
        sons: true,
        main: "droite",
        coucher: "22:30",
        joursCours: [1, 2, 3, 4, 5],   // 0 = dimanche
        pays: "DZ",              // pays où elle se trouve : numéros d'aide (aide.js)
        contacts: [],            // personnes de confiance [{nom, tel}]
        contactNom: "",          // ancien format (un seul contact), repris dans contacts
        contactTel: "",
        monnaie: "EUR",          // jeu de la monnaie : EUR ou DZD
        calTitresDiscrets: true  // dans le Calendrier : « Traitement du matin » plutôt que le nom saisi
      },
      // Traitements : libellé générique + nom facultatif saisi par elle.
      traitements: [
        { id: "matin", libelle: "Traitement du matin", nom: "", heure: "07:30", jours: [1, 2, 3, 4, 5], actif: true },
        { id: "midi", libelle: "Traitement de midi", nom: "", heure: "12:15", jours: [1, 2, 3, 4, 5], actif: true },
        { id: "soir", libelle: "Traitement du soir", nom: "", heure: "20:00", jours: [0, 1, 2, 3, 4, 5, 6], actif: true }
      ],
      ordonnance: { actif: false, derniere: "", intervalle: 28 },
      soiree: {
        actif: true,
        etapes: [
          { id: "sac", texte: "Mon sac est prêt" },
          { id: "affaires", texte: "Mes affaires de demain sont prêtes" },
          { id: "respi", texte: "Une minute de respiration" }
        ]
      },
      // Rendez-vous et devoirs
      evenements: [],
      // Ce qui a été fait, jour par jour : { "2026-12-20": { prises: {matin: "07:42"}, soiree: {sac: true}, ordonnance: true } }
      journal: {},
      calendrier: { methode: "", dernierExport: "" },
      // Jeux : { cibles: { niveau: 3, seances: [{ date, score, mesures, main }] }, … }
      jeux: {},
      derniereSauvegarde: ""
    };
  }

  // ---------- Lecture / écriture ----------
  var etat;

  function charger() {
    try {
      var brut = localStorage.getItem(CLE);
      etat = brut ? fusionner(etatInitial(), JSON.parse(brut)) : etatInitial();
    } catch (e) {
      etat = etatInitial();
    }
    return etat;
  }

  // Complète les données sauvegardées avec les champs ajoutés dans une version plus récente.
  function fusionner(base, sauve) {
    Object.keys(sauve).forEach(function (k) {
      var v = sauve[k];
      if (v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) {
        base[k] = fusionner(base[k], v);
      } else {
        base[k] = v;
      }
    });
    return base;
  }

  function sauver() {
    try {
      localStorage.setItem(CLE, JSON.stringify(etat));
      return true;
    } catch (e) {
      return false;
    }
  }

  // ---------- Journal du jour ----------
  function jour(cle) {
    cle = cle || cleJour();
    if (!etat.journal[cle]) etat.journal[cle] = { prises: {}, soiree: {} };
    if (!etat.journal[cle].prises) etat.journal[cle].prises = {};
    if (!etat.journal[cle].soiree) etat.journal[cle].soiree = {};
    return etat.journal[cle];
  }

  // Traitements à prendre un jour donné, triés par heure.
  function prisesDuJour(d) {
    d = d || new Date();
    var j = d.getDay();
    return etat.traitements
      .filter(function (tr) { return tr.actif && tr.jours.indexOf(j) !== -1; })
      .sort(function (a, b) { return minutes(a.heure) - minutes(b.heure); });
  }

  // Un jour « compte » pour la série dès qu'une chose y a été faite.
  function jourActif(cle) {
    var j = etat.journal[cle];
    if (!j) return false;
    return Object.keys(j.prises || {}).length > 0 ||
      Object.keys(j.soiree || {}).length > 0 ||
      !!j.ordonnance || !!j.evenement || !!j.seance || !!j.jeu || !!j.respiration;
  }

  // Série : jours d'affilée jusqu'à aujourd'hui (ou hier, si rien encore aujourd'hui).
  function serie() {
    var d = new Date();
    if (!jourActif(cleJour(d))) d = ajouterJours(d, -1);
    var n = 0;
    while (jourActif(cleJour(d))) { n++; d = ajouterJours(d, -1); }
    return n;
  }
  function aDejaUnHistorique() {
    return Object.keys(etat.journal).some(jourActif);
  }

  // ---------- Ordonnance ----------
  // Renvoie { date, dans } ou null si l'ordonnance n'est pas suivie.
  function prochaineOrdonnance() {
    var o = etat.ordonnance;
    if (!o.actif || !o.derniere) return null;
    var date = ajouterJours(versDate(o.derniere), o.intervalle || 28);
    return { date: date, dans: ecartJours(new Date(), date) };
  }

  // ---------- Événements (RDV, devoirs) ----------
  function dateEvenement(ev) {
    var d = versDate(ev.date);
    var m = minutes(ev.heure || "09:00");
    d.setHours(Math.floor(m / 60), m % 60);
    return d;
  }
  // À venir : non faits, pas encore passés (on garde ceux d'aujourd'hui toute la journée).
  function evenementsAVenir() {
    var aujourdhui = cleJour();
    return etat.evenements
      .filter(function (ev) { return !ev.fait && ev.date >= aujourdhui; })
      .sort(function (a, b) { return dateEvenement(a) - dateEvenement(b); });
  }
  function evenementsPasses() {
    var aujourdhui = cleJour();
    return etat.evenements
      .filter(function (ev) { return ev.fait || ev.date < aujourdhui; })
      .sort(function (a, b) { return dateEvenement(b) - dateEvenement(a); });
  }

  // ---------- Sauvegarde / restauration (fichier JSON) ----------
  function exporterJSON() {
    return JSON.stringify({ appli: "mely", exporteLe: new Date().toISOString(), donnees: etat }, null, 2);
  }
  // Renvoie true si le fichier est valide et a été chargé.
  function importerJSON(texte) {
    var obj = JSON.parse(texte);
    var d = obj && obj.appli === "mely" ? obj.donnees : null;
    if (!d || typeof d !== "object" || !d.profil) return false;
    etat = fusionner(etatInitial(), d);
    sauver();
    return true;
  }
  function toutEffacer() {
    localStorage.removeItem(CLE);
    etat = etatInitial();
  }

  // Accès public
  window.Donnees = {
    charger: charger,
    sauver: sauver,
    get etat() { return etat; },
    jour: jour,
    prisesDuJour: prisesDuJour,
    serie: serie,
    aDejaUnHistorique: aDejaUnHistorique,
    jourActif: jourActif,
    prochaineOrdonnance: prochaineOrdonnance,
    evenementsAVenir: evenementsAVenir,
    evenementsPasses: evenementsPasses,
    dateEvenement: dateEvenement,
    exporterJSON: exporterJSON,
    importerJSON: importerJSON,
    toutEffacer: toutEffacer,
    nouvelId: nouvelId
  };
  window.Dates = {
    cleJour: cleJour, versDate: versDate, ajouterJours: ajouterJours, ecartJours: ecartJours,
    minutes: minutes, versHHMM: versHHMM, heureLisible: heureLisible,
    dateCourte: dateCourte, dateLongue: dateLongue, deux: deux
  };
})();
