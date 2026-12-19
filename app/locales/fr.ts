// Dictionnaire de l'interface en français (langue par défaut).
// Variables : {nom} remplacé par t('cle', { nom: valeur }).
export default {
  // En-tête
  'site.titre': 'Révision FHH – Management des SI',
  'nav.revision_rapide': 'Révision rapide',
  'nav.cas_pratiques': 'Cas pratiques',
  'nav.theme_aria': 'Basculer le thème clair/sombre',
  'nav.langue_aria': 'Langue de l\'interface',
  'langue.passer_fr': 'Passer en français',
  'langue.passer_en': 'Passer en anglais',

  // Mode statique (GitHub Pages)
  'statique.progression_navigateur': 'Ta progression est enregistrée dans ce navigateur (elle n\'est pas partagée entre appareils).',

  // Communs
  'commun.retour_accueil': 'Retour à l\'accueil',
  'commun.retour_chapitres': 'Retour aux chapitres',
  'commun.retour_cas': 'Retour aux cas pratiques',
  'commun.reessayer': 'Réessayer',
  'erreur.api_titre': 'Impossible de joindre l\'API.',
  'erreur.api_description': 'Le serveur ne répond pas ou la requête a échoué.',

  // Accueil
  'accueil.titre': 'Management des systèmes d\'information',
  'accueil.sous_titre': 'Révise le cours chapitre par chapitre : fiches, flashcards et quiz.',
  'accueil.progression_globale': 'Progression globale',
  'accueil.chargement': 'Chargement des chapitres',
  'accueil.vide': 'Aucun chapitre pour le moment.',
  'accueil.chapitre': 'Chapitre {numero}',
  'accueil.progression': 'Progression',
  'accueil.flashcards_sues': '{sues}/{total} flashcards sues',
  'accueil.quiz_aucun': 'Quiz pas encore fait',
  'accueil.quiz_meilleur': 'Meilleur score quiz : {score} %',

  // Révision rapide
  'revision.titre': 'Révision rapide',
  'revision.intro': 'Des questions tirées au hasard dans tous les chapitres, pour réviser rapidement avant un examen.',
  'revision.nombre': 'Nombre de questions',
  'revision.commencer': 'Commencer',
  'revision.chargement': 'Chargement des questions…',
  'revision.erreur_titre': 'Erreur',

  // Page chapitre
  'chapitre.titre_onglet': 'Chapitre',
  'chapitre.entete': 'Chapitre {numero} – {titre}',
  'chapitre.introuvable_titre': 'Chapitre introuvable',
  'chapitre.introuvable_description': 'Ce chapitre n\'existe pas.',
  'chapitre.onglet_fiche': 'Fiche',
  'chapitre.onglet_flashcards': 'Flashcards',
  'chapitre.onglet_quiz': 'Quiz',
  'chapitre.quiz_erreur': 'Le quiz n\'a pas pu être chargé.',

  // Rendu markdown
  'markdown.schema_erreur': 'Schéma non affichable',
  'markdown.image_agrandie': 'Image agrandie',
  'markdown.figure': 'Figure',

  // Fiches
  'fiche.aucune': 'Aucune fiche pour ce chapitre.',

  // Flashcards
  'flashcards.aucune': 'Aucune flashcard pour ce chapitre.',
  'flashcards.filtre_aria': 'Filtre des flashcards',
  'flashcards.filtre_toutes': 'Toutes',
  'flashcards.filtre_a_revoir': 'À revoir',
  'flashcards.filtre_non_sues': 'Non sues',
  'flashcards.sues': '{sues} sues / {total}',
  'flashcards.aucune_filtre': 'Aucune carte dans ce filtre',
  'flashcards.carte': 'Carte {i} / {n}',
  'flashcards.statut_nouvelle': 'Nouvelle',
  'flashcards.statut_je_sais': 'Je sais',
  'flashcards.statut_a_revoir': 'À revoir',
  'flashcards.question': 'Question',
  'flashcards.reponse': 'Réponse',
  'flashcards.cacher_reponse': 'Cacher la réponse',
  'flashcards.afficher_reponse': 'Afficher la réponse',
  'flashcards.retourner': 'Retourner',
  'flashcards.je_sais': 'Je sais',
  'flashcards.a_revoir': 'À revoir',
  'flashcards.precedente': 'Précédente',
  'flashcards.suivante': 'Suivante',
  'flashcards.toast_titre': 'Statut non enregistré',
  'flashcards.toast_description': 'Impossible de joindre l\'API. Réessaie dans un instant.',

  // Quiz
  'quiz.aucune_question': 'Aucune question disponible',
  'quiz.resultat': 'Résultat',
  'quiz.recapitulatif': 'Récapitulatif',
  'quiz.correct': 'Correct',
  'quiz.incorrect': 'Incorrect',
  'quiz.ta_reponse': 'Ta réponse : ',
  'quiz.bonne_reponse': 'Bonne réponse : ',
  'quiz.recommencer': 'Recommencer',
  'quiz.question': 'Question {i} / {n}',
  'quiz.bien': 'Bonne réponse !',
  'quiz.mal': 'Mauvaise réponse',
  'quiz.voir_resultat': 'Voir le résultat',
  'quiz.question_suivante': 'Question suivante',
  'quiz.message_100': 'Parfait ! Tu maîtrises ce sujet.',
  'quiz.message_70': 'Très bien, continue comme ça !',
  'quiz.message_50': 'Pas mal, encore un peu de révision.',
  'quiz.message_0': 'Il faut retravailler ce chapitre, courage !',
  'quiz.toast_titre': 'Résultat non enregistré',
  'quiz.toast_description': 'Impossible de sauvegarder ton score. Vérifie que le serveur est lancé.',

  // Cas pratiques
  'cas.titre': 'Cas pratiques',
  'cas.titre_onglet_detail': 'Cas pratique',
  'cas.intro': 'Sujets d\'examen et devoirs (énoncés en anglais) : rédige ta réponse, elle est enregistrée, puis compare-la au corrigé proposé.',
  'cas.chargement': 'Chargement des cas pratiques',
  'cas.vide': 'Aucun cas pratique pour le moment.',
  'cas.type_examen': 'Examen',
  'cas.type_devoir': 'Devoir',
  'cas.reponses_redigees': 'Réponses rédigées',
  'cas.introuvable_titre': 'Cas pratique introuvable',
  'cas.introuvable_description': 'Ce cas pratique n\'existe pas.',
  'cas.avertissement': 'Les corrigés sont proposés à partir des notions du cours FHH ; ils ne sont pas officiels.',
  'cas.annexes': 'Annexes',
  'cas.question': 'Question {numero}',
  'cas.point': '{n} pt',
  'cas.points': '{n} pts',
  'cas.placeholder': 'Rédige ta réponse ici…',
  'cas.aria_reponse': 'Ma réponse à la question {numero}',
  'cas.enregistrer': 'Enregistrer ma réponse',
  'cas.enregistree': 'Réponse enregistrée',
  'cas.masquer': 'Masquer',
  'cas.afficher_corrige': 'Afficher le corrigé proposé',
  'cas.corrige_titre': 'Corrigé proposé (non officiel)',
  'cas.chapitre_lie': 'Ch. {numero} – {titre}',
  'cas.toast_ok': 'Réponse enregistrée',
  'cas.toast_ko_titre': 'Réponse non enregistrée',
  'cas.toast_ko_description': 'Impossible de joindre l\'API. Ton texte est conservé, réessaie.'
}
