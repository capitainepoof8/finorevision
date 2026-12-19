// Dictionnaire de l'interface en anglais (mêmes clés que fr.ts).
import type fr from './fr'

const en: Record<keyof typeof fr, string> = {
  // Header
  'site.titre': 'FHH revision – IS management',
  'nav.revision_rapide': 'Quick review',
  'nav.cas_pratiques': 'Case studies',
  'nav.theme_aria': 'Toggle light/dark theme',
  'nav.langue_aria': 'Interface language',
  'langue.passer_fr': 'Switch to French',
  'langue.passer_en': 'Switch to English',

  // Static mode (GitHub Pages)
  'statique.progression_navigateur': 'Your progress is saved in this browser (it is not shared between devices).',

  // Common
  'commun.retour_accueil': 'Back to home',
  'commun.retour_chapitres': 'Back to chapters',
  'commun.retour_cas': 'Back to case studies',
  'commun.reessayer': 'Try again',
  'erreur.api_titre': 'Unable to reach the API.',
  'erreur.api_description': 'The server is not responding or the request failed.',

  // Home
  'accueil.titre': 'Management of information systems',
  'accueil.sous_titre': 'Revise the course chapter by chapter: summary sheets, flashcards and quizzes.',
  'accueil.progression_globale': 'Overall progress',
  'accueil.chargement': 'Loading chapters',
  'accueil.vide': 'No chapters yet.',
  'accueil.chapitre': 'Chapter {numero}',
  'accueil.progression': 'Progress',
  'accueil.flashcards_sues': '{sues}/{total} flashcards known',
  'accueil.quiz_aucun': 'Quiz not taken yet',
  'accueil.quiz_meilleur': 'Best quiz score: {score}%',

  // Quick review
  'revision.titre': 'Quick review',
  'revision.intro': 'Questions drawn at random from all chapters, for a quick review before an exam.',
  'revision.nombre': 'Number of questions',
  'revision.commencer': 'Start',
  'revision.chargement': 'Loading questions…',
  'revision.erreur_titre': 'Error',

  // Chapter page
  'chapitre.titre_onglet': 'Chapter',
  'chapitre.entete': 'Chapter {numero} – {titre}',
  'chapitre.introuvable_titre': 'Chapter not found',
  'chapitre.introuvable_description': 'This chapter does not exist.',
  'chapitre.onglet_fiche': 'Summary sheet',
  'chapitre.onglet_flashcards': 'Flashcards',
  'chapitre.onglet_quiz': 'Quiz',
  'chapitre.quiz_erreur': 'The quiz could not be loaded.',

  // Markdown rendering
  'markdown.schema_erreur': 'Diagram cannot be displayed',
  'markdown.image_agrandie': 'Enlarged image',
  'markdown.figure': 'Figure',

  // Summary sheets
  'fiche.aucune': 'No summary sheet for this chapter.',

  // Flashcards
  'flashcards.aucune': 'No flashcards for this chapter.',
  'flashcards.filtre_aria': 'Flashcard filter',
  'flashcards.filtre_toutes': 'All',
  'flashcards.filtre_a_revoir': 'To review',
  'flashcards.filtre_non_sues': 'Not known',
  'flashcards.sues': '{sues} known / {total}',
  'flashcards.aucune_filtre': 'No cards in this filter',
  'flashcards.carte': 'Card {i} / {n}',
  'flashcards.statut_nouvelle': 'New',
  'flashcards.statut_je_sais': 'I know it',
  'flashcards.statut_a_revoir': 'To review',
  'flashcards.question': 'Question',
  'flashcards.reponse': 'Answer',
  'flashcards.cacher_reponse': 'Hide the answer',
  'flashcards.afficher_reponse': 'Show the answer',
  'flashcards.retourner': 'Flip',
  'flashcards.je_sais': 'I know it',
  'flashcards.a_revoir': 'To review',
  'flashcards.precedente': 'Previous',
  'flashcards.suivante': 'Next',
  'flashcards.toast_titre': 'Status not saved',
  'flashcards.toast_description': 'Unable to reach the API. Please try again in a moment.',

  // Quiz
  'quiz.aucune_question': 'No questions available',
  'quiz.resultat': 'Result',
  'quiz.recapitulatif': 'Summary',
  'quiz.correct': 'Correct',
  'quiz.incorrect': 'Incorrect',
  'quiz.ta_reponse': 'Your answer: ',
  'quiz.bonne_reponse': 'Correct answer: ',
  'quiz.recommencer': 'Start over',
  'quiz.question': 'Question {i} / {n}',
  'quiz.bien': 'Correct answer!',
  'quiz.mal': 'Wrong answer',
  'quiz.voir_resultat': 'See the result',
  'quiz.question_suivante': 'Next question',
  'quiz.message_100': 'Perfect! You have mastered this topic.',
  'quiz.message_70': 'Very good, keep it up!',
  'quiz.message_50': 'Not bad, a little more revision needed.',
  'quiz.message_0': 'This chapter needs more work, keep going!',
  'quiz.toast_titre': 'Result not saved',
  'quiz.toast_description': 'Unable to save your score. Check that the server is running.',

  // Case studies
  'cas.titre': 'Case studies',
  'cas.titre_onglet_detail': 'Case study',
  'cas.intro': 'Exam papers and assignments (statements in English): write your answer, it is saved, then compare it with the proposed answer.',
  'cas.chargement': 'Loading case studies',
  'cas.vide': 'No case studies yet.',
  'cas.type_examen': 'Exam',
  'cas.type_devoir': 'Assignment',
  'cas.reponses_redigees': 'Answers written',
  'cas.introuvable_titre': 'Case study not found',
  'cas.introuvable_description': 'This case study does not exist.',
  'cas.avertissement': 'The answers are proposed from the notions of the FHH course; they are not official.',
  'cas.annexes': 'Appendices',
  'cas.question': 'Question {numero}',
  'cas.point': '{n} pt',
  'cas.points': '{n} pts',
  'cas.placeholder': 'Write your answer here…',
  'cas.aria_reponse': 'My answer to question {numero}',
  'cas.enregistrer': 'Save my answer',
  'cas.enregistree': 'Answer saved',
  'cas.masquer': 'Hide',
  'cas.afficher_corrige': 'Show the proposed answer',
  'cas.corrige_titre': 'Proposed answer (unofficial)',
  'cas.chapitre_lie': 'Ch. {numero} – {titre}',
  'cas.toast_ok': 'Answer saved',
  'cas.toast_ko_titre': 'Answer not saved',
  'cas.toast_ko_description': 'Unable to reach the API. Your text is kept, please try again.'
}

export default en
