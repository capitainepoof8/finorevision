export interface ResumeChapitre {
  id: number
  numero: number
  titre: string
  description: string
  nombreFlashcards: number
  nombreFlashcardsSues: number
  nombreQuestions: number
  meilleurScore: number | null
  progression: number
}

export interface Fiche {
  id: number
  titre: string
  contenu: string
  ordre: number
}

export type StatutFlashcard = 'nouvelle' | 'je_sais' | 'a_revoir'

export interface Flashcard {
  id: number
  question: string
  reponse: string
  statut: StatutFlashcard
}

export interface Chapitre {
  id: number
  numero: number
  titre: string
  description: string
  fiches: Fiche[]
  flashcards: Flashcard[]
}

export interface Reponse {
  id: number
  texte: string
  estCorrecte: boolean
}

export interface Question {
  id: number
  enonce: string
  explication: string
  chapitreId?: number
  chapitreTitre?: string
  reponses: Reponse[]
}

export interface Quiz {
  chapitre: { id: number; numero: number; titre: string }
  questions: Question[]
}

export interface NouveauResultat {
  chapitreId: number | null
  type: 'quiz' | 'revision_rapide'
  score: number
  total: number
}

export interface ResumeCasPratique {
  id: number
  slug: string
  titre: string
  type: 'examen' | 'devoir'
  source: string
  nombreQuestions: number
  nombreRepondues: number
}

export interface AnnexeCas {
  titre: string
  contenu: string
}

export interface ChapitreLie {
  id: number
  numero: number
  titre: string
}

export interface QuestionCas {
  id: number
  numero: string
  enonce: string
  points: number | null
  corrige: string
  reponsePersonnelle: string | null
  chapitres: ChapitreLie[]
}

export interface PartieCas {
  titre: string
  points: number | null
  contexte: string | null
  questions: QuestionCas[]
}

export interface CasPratique {
  id: number
  slug: string
  titre: string
  type: 'examen' | 'devoir'
  source: string
  contexte: string
  annexes: AnnexeCas[]
  parties: PartieCas[]
}
