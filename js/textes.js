// Tous les textes de l'interface, rangés par langue.
// Pour ajouter l'arabe ou l'anglais plus tard : copier le bloc « fr », le traduire
// sous la clé « ar » ou « en », puis choisir la langue dans les réglages.
// Règles d'écriture : phrases courtes, une consigne à la fois, jamais « échec »,
// ton d'égal à égal (elle a 17 ans).

window.TEXTES = {
  fr: {
    appli: "Mely",

    // Onglets du bas
    onglet_aujourdhui: "Aujourd'hui",
    onglet_rappels: "Rappels",
    onglet_jeux: "Jeux",
    onglet_calme: "Calme",
    onglet_moi: "Moi",

    sos: "Ça ne va pas",
    retour: "Retour",
    enregistrer: "Enregistrer",
    annuler: "Annuler",
    supprimer: "Supprimer",
    modifier: "Modifier",
    passer: "Passer",
    suivant: "Suivant",
    cest_fait: "C'est fait",
    fermer: "Fermer",

    bonjour_matin: "Bonjour",
    bonjour_aprem: "Hello",
    bonjour_soir: "Bonsoir",

    signature_mascotte: "Pépite, ta coéquipière",

    // Messages du jour (un par jour, en boucle)
    messages: [
      "Un pas à la fois, c'est déjà avancer.",
      "Tu as le droit d'aller à ton rythme.",
      "Petit effort, grande fierté.",
      "Aujourd'hui compte, même s'il est calme.",
      "Ta façon de faire est la bonne pour toi.",
      "Commencer, c'est déjà la moitié du chemin.",
      "Tu progresses, même quand ça ne se voit pas.",
      "Une chose à la fois. Tu gères.",
      "Respire. Tu as le temps.",
      "Ce que tu fais aujourd'hui t'aide demain.",
      "Être régulière vaut mieux qu'être parfaite.",
      "Tu peux être fière de tes petits pas.",
      "Ton cerveau apprend à chaque essai.",
      "Une pause, c'est aussi avancer."
    ],

    serie_un: "1 jour",
    serie_n: "{n} jours de suite",
    serie_reprise: "Reprends quand tu veux",

    mes_prises: "Mes prises",
    aucune_prise: "Rien à prendre aujourd'hui.",
    toutes_prises: "Tout est fait pour aujourd'hui. Bravo !",
    a_venir: "À venir",
    rien_a_venir: "Rien de prévu. Ajoute un rendez-vous ou un devoir dans Rappels.",
    seance_bouton: "Ma séance de 5 minutes",

    ordonnance_titre: "Ordonnance",
    ordonnance_dans: "À renouveler dans {n} jours ({date}).",
    ordonnance_demain: "À renouveler demain ({date}).",
    ordonnance_aujourdhui: "À renouveler aujourd'hui.",
    ordonnance_retard: "Le renouvellement était prévu le {date}.",
    ordonnance_faite: "Renouvelée aujourd'hui",

    soiree_titre: "Ma soirée",
    soiree_ecrans: "On pose les écrans à {heure}.",

    // Rappels
    rappels_titre: "Mes rappels",
    ajouter_rdv: "Rendez-vous",
    ajouter_devoir: "Devoir",
    traitements: "Traitements",
    ajouter_traitement: "Ajouter un traitement",
    soiree_routine: "Soirée et écrans",
    rdv_devoirs: "Rendez-vous et devoirs",
    vers_calendrier: "Ajouter au Calendrier",
    historique: "Historique",
    passes: "Passés",

    // Calendrier
    cal_titre: "Ajouter au Calendrier",
    cal_intro: "Ton iPhone t'enverra les rappels lui-même, même si l'appli est fermée.",
    cal_choix: "Ce que j'ajoute",
    cal_bouton: "Ajouter au Calendrier",
    cal_marche: "Ça a marché",
    cal_autre: "Ça ne marche pas ? Essaie une autre façon :",
    cal_methode_lien: "Télécharger le fichier",
    cal_methode_partage: "Partager le fichier",
    cal_methode_ouvrir: "Ouvrir directement",
    cal_rien: "Coche au moins un rappel.",
    cal_double: "Tu as modifié un rappel déjà ajouté ? Supprime l'ancien dans Calendrier pour ne pas l'avoir en double.",

    // Confidentialité
    prive: "Ça reste uniquement dans ton téléphone.",

    // Installation
    installer_titre: "Installe l'appli d'abord",
    installer_texte: "Comme ça, elle marche sans internet et tes données restent dans ton téléphone.",
    installer_continuer: "Continuer dans Safari",

    // SOS
    sos_titre: "Ça va aller",
    sos_phrase: "Ce que tu ressens est réel, et ça va passer. Tu n'es pas seule.",
    sos_respirer: "Respirer avec moi",
    sos_appeler: "Parler à quelqu'un",
    sos_fsj: "Fil Santé Jeunes",
    sos_fsj_detail: "Gratuit et anonyme",
    sos_3114: "3114",
    sos_3114_detail: "Jour et nuit, gratuit",
    sos_contact: "Ma personne de confiance",

    // Respiration
    inspire: "Inspire",
    souffle: "Souffle",

    // Moi
    moi_titre: "Moi",
    reglages: "Réglages",
    theme: "Mon thème",
    fond: "Fond d'accueil",
    taille_texte: "Taille du texte",
    sons: "Sons",
    main: "Main dominante",
    main_droite: "Droite",
    main_gauche: "Gauche",
    coucher: "Heure du coucher",
    jours_cours: "Jours de cours",
    contact: "Personnes de confiance",
    donnees: "Mes données",
    sauvegarder: "Sauvegarder mes données",
    restaurer: "Restaurer",
    tout_effacer: "Tout effacer",

    bientot: "Bientôt ici",
    bientot_jeux: "Les jeux de précision, d'écriture, de rythme et de chiffres arrivent dans les prochaines étapes.",
    bientot_calme: "La respiration guidée et le journal d'humeur arrivent à la prochaine étape.",

    jours_courts: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],
    jours_longs: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
  }
};

// Langue utilisée (une seule pour l'instant).
window.LANGUE = "fr";

// t("cle") renvoie le texte ; t("cle", {n: 3}) remplace {n} par 3.
window.t = function (cle, valeurs) {
  var texte = (TEXTES[LANGUE] && TEXTES[LANGUE][cle]);
  if (texte === undefined) texte = TEXTES.fr[cle];
  if (texte === undefined) return cle;
  if (valeurs && typeof texte === "string") {
    Object.keys(valeurs).forEach(function (k) {
      texte = texte.split("{" + k + "}").join(valeurs[k]);
    });
  }
  return texte;
};
