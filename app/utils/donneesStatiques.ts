// Mode statique (GitHub Pages) : même contrat que l'API serveur (server/api/), mais les données
// viennent des JSON de contenu/ et la progression est enregistrée dans le localStorage du navigateur.
import type {
  CasPratique,
  Chapitre,
  Flashcard,
  NouveauResultat,
  PartieCas,
  Question,
  Quiz,
  ResumeCasPratique,
  ResumeChapitre,
  StatutFlashcard
} from '~/types'

type Langue = 'fr' | 'en'

// ---------- Formes des fichiers JSON de contenu ----------

interface ContenuChapitre {
  numero: number
  titre: string
  description: string
  fiches: { titre: string, contenu: string }[]
  flashcards: { question: string, reponse: string }[]
  questions: { enonce: string, reponses: string[], indexBonneReponse: number, explication: string }[]
}

interface ContenuQuestionCas {
  numero: string
  enonce: string
  points: number | null
  corrige: string
  chapitres: number[]
}

interface ContenuPartieCas {
  titre: string
  points: number | null
  contexte: string | null
  questions: ContenuQuestionCas[]
}

interface ContenuCas {
  slug: string
  titre: string
  type: 'examen' | 'devoir'
  source: string
  ordre: number
  contexte: string
  annexes: { titre: string, contenu: string }[]
  parties: ContenuPartieCas[]
}

interface Paire<T> {
  fr: T
  en: T | null
}

interface Contenu {
  chapitres: Paire<ContenuChapitre>[]
  cas: Paire<ContenuCas>[]
}

// ---------- Chargement paresseux des JSON ----------

const fichiersJson = import.meta.glob('../../contenu/**/*.json', { import: 'default' }) as Record<string, () => Promise<unknown>>

let chargement: Promise<Contenu> | null = null

function chargerContenu(): Promise<Contenu> {
  chargement ??= (async () => {
    const chapitresFr = new Map<string, ContenuChapitre>()
    const chapitresEn = new Map<string, ContenuChapitre>()
    const casFr = new Map<string, ContenuCas>()
    const casEn = new Map<string, ContenuCas>()

    for (const [chemin, charger] of Object.entries(fichiersJson)) {
      const correspondance = /contenu\/(en\/)?(chapitre-\d+|cas\/[^/]+)\.json$/.exec(chemin)
      if (!correspondance) continue
      const [, anglais, nom] = correspondance
      const donnees = await charger()
      if (nom!.startsWith('chapitre-')) (anglais ? chapitresEn : chapitresFr).set(nom!, donnees as ContenuChapitre)
      else (anglais ? casEn : casFr).set(nom!, donnees as ContenuCas)
    }

    return {
      chapitres: [...chapitresFr.entries()]
        .map(([nom, fr]) => ({ fr, en: chapitresEn.get(nom) ?? null }))
        .sort((a, b) => a.fr.numero - b.fr.numero),
      cas: [...casFr.entries()]
        .map(([nom, fr]) => ({ fr, en: casEn.get(nom) ?? null }))
        .sort((a, b) => a.fr.ordre - b.fr.ordre)
    }
  })()
  return chargement
}

// ---------- Utilitaires ----------

/** Version anglaise si elle est demandée et non vide, sinon version française. */
function traduire(langue: Langue, fr: string, en: string | null | undefined): string {
  return langue === 'en' && typeof en === 'string' && en.trim() !== '' ? en : fr
}

function traduireOuNul(langue: Langue, fr: string | null, en: string | null | undefined): string | null {
  return langue === 'en' && typeof en === 'string' && en.trim() !== '' ? en : fr
}

function melanger<T>(liste: T[]): T[] {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j]!, copie[i]!]
  }
  return copie
}

/** Erreur comparable à celle de $fetch (statusCode, statusMessage). */
function creerErreur(statusCode: number, statusMessage: string) {
  return Object.assign(new Error(statusMessage), { statusCode, statusMessage, status: statusCode })
}

// ---------- Progression dans le localStorage ----------

interface ResultatEnregistre {
  id: number
  chapitreId: number | null
  type: 'quiz' | 'revision_rapide'
  score: number
  total: number
  creeLe: string
}

interface Progression {
  statutsFlashcards: Record<string, StatutFlashcard>
  resultats: ResultatEnregistre[]
  reponsesCas: Record<string, string>
}

const CLE_PROGRESSION = 'finorevision:progression'
const STATUTS: StatutFlashcard[] = ['nouvelle', 'je_sais', 'a_revoir']
const LONGUEUR_MAX_REPONSE = 20000

function lireProgression(): Progression {
  const vide: Progression = { statutsFlashcards: {}, resultats: [], reponsesCas: {} }
  if (typeof localStorage === 'undefined') return vide
  try {
    const brut = localStorage.getItem(CLE_PROGRESSION)
    if (!brut) return vide
    const lue = JSON.parse(brut) as Partial<Progression>
    return {
      statutsFlashcards: lue.statutsFlashcards ?? {},
      resultats: Array.isArray(lue.resultats) ? lue.resultats : [],
      reponsesCas: lue.reponsesCas ?? {}
    }
  } catch {
    return vide
  }
}

function ecrireProgression(progression: Progression) {
  localStorage.setItem(CLE_PROGRESSION, JSON.stringify(progression))
}

// ---------- Identifiants déterministes ----------

const idFiche = (numero: number, rang: number) => numero * 100 + rang
const idFlashcard = (numero: number, rang: number) => numero * 100 + rang
const idQuestion = (numero: number, rang: number) => numero * 100 + rang
const idReponse = (questionId: number, rang: number) => questionId * 10 + rang
const idQuestionCas = (casId: number, rang: number) => casId * 100 + rang

function construireQuestions(chapitre: Paire<ContenuChapitre>, langue: Langue) {
  const numero = chapitre.fr.numero
  return chapitre.fr.questions.map((q, i) => {
    const id = idQuestion(numero, i + 1)
    const en = chapitre.en?.questions[i]
    return {
      id,
      enonce: traduire(langue, q.enonce, en?.enonce),
      explication: traduire(langue, q.explication, en?.explication),
      reponses: q.reponses.map((texte, j) => ({
        id: idReponse(id, j + 1),
        texte: traduire(langue, texte, en?.reponses[j]),
        estCorrecte: j === q.indexBonneReponse
      }))
    }
  })
}

// ---------- API statique ----------

/** Mêmes fonctions, signatures et formes de retour que useApi (mode serveur). */
export function creerApiStatique(langueCourante: () => Langue) {
  return {
    async listerChapitres(): Promise<ResumeChapitre[]> {
      const langue = langueCourante()
      const { chapitres } = await chargerContenu()
      const progression = lireProgression()

      return chapitres.map(({ fr, en }) => {
        const numero = fr.numero
        const nombreFlashcards = fr.flashcards.length
        const nombreFlashcardsSues = fr.flashcards
          .filter((_, i) => progression.statutsFlashcards[idFlashcard(numero, i + 1)] === 'je_sais').length

        const pourcentages = progression.resultats
          .filter(r => r.type === 'quiz' && r.chapitreId === numero)
          .map(r => Math.round((r.score / r.total) * 100))
        const meilleurScore = pourcentages.length > 0 ? Math.max(...pourcentages) : null

        const partFlashcards = nombreFlashcards > 0 ? (nombreFlashcardsSues / nombreFlashcards) * 100 : 0
        return {
          id: numero,
          numero,
          titre: traduire(langue, fr.titre, en?.titre),
          description: traduire(langue, fr.description, en?.description),
          nombreFlashcards,
          nombreFlashcardsSues,
          nombreQuestions: fr.questions.length,
          meilleurScore,
          progression: Math.round((partFlashcards + (meilleurScore ?? 0)) / 2)
        }
      })
    },

    async recupererChapitre(id: number | string): Promise<Chapitre> {
      const langue = langueCourante()
      const { chapitres } = await chargerContenu()
      const chapitre = chapitres.find(c => c.fr.numero === Number(id))
      if (!chapitre) throw creerErreur(404, 'Chapitre introuvable')
      const { fr, en } = chapitre
      const progression = lireProgression()

      return {
        id: fr.numero,
        numero: fr.numero,
        titre: traduire(langue, fr.titre, en?.titre),
        description: traduire(langue, fr.description, en?.description),
        fiches: fr.fiches.map((f, i) => ({
          id: idFiche(fr.numero, i + 1),
          titre: traduire(langue, f.titre, en?.fiches[i]?.titre),
          contenu: traduire(langue, f.contenu, en?.fiches[i]?.contenu),
          ordre: i + 1
        })),
        flashcards: fr.flashcards.map((f, i) => {
          const idCarte = idFlashcard(fr.numero, i + 1)
          return {
            id: idCarte,
            question: traduire(langue, f.question, en?.flashcards[i]?.question),
            reponse: traduire(langue, f.reponse, en?.flashcards[i]?.reponse),
            statut: progression.statutsFlashcards[idCarte] ?? 'nouvelle'
          }
        })
      }
    },

    async recupererQuiz(id: number | string): Promise<Quiz> {
      const langue = langueCourante()
      const { chapitres } = await chargerContenu()
      const chapitre = chapitres.find(c => c.fr.numero === Number(id))
      if (!chapitre) throw creerErreur(404, 'Chapitre introuvable')

      return {
        chapitre: {
          id: chapitre.fr.numero,
          numero: chapitre.fr.numero,
          titre: traduire(langue, chapitre.fr.titre, chapitre.en?.titre)
        },
        questions: construireQuestions(chapitre, langue)
      }
    },

    async recupererRevisionRapide(nombre = 10): Promise<{ questions: Question[] }> {
      const langue = langueCourante()
      const { chapitres } = await chargerContenu()
      const demande = Number.isNaN(Number(nombre)) ? 10 : Math.trunc(Number(nombre))
      const borne = Math.min(50, Math.max(1, demande))

      const toutes = chapitres.flatMap(chapitre =>
        construireQuestions(chapitre, langue).map(q => ({
          ...q,
          chapitreId: chapitre.fr.numero,
          chapitreTitre: traduire(langue, chapitre.fr.titre, chapitre.en?.titre)
        }))
      )

      return {
        questions: melanger(toutes)
          .slice(0, borne)
          .map(q => ({ ...q, reponses: melanger(q.reponses) }))
      }
    },

    async enregistrerResultat(resultat: NouveauResultat): Promise<ResultatEnregistre> {
      const { chapitreId, type, score, total } = resultat as unknown as Record<string, unknown>
      const erreur = (message: string) => creerErreur(400, message)

      if (type !== 'quiz' && type !== 'revision_rapide') {
        throw erreur('Le type doit être « quiz » ou « revision_rapide »')
      }
      if (chapitreId !== null && !(typeof chapitreId === 'number' && Number.isInteger(chapitreId))) {
        throw erreur('chapitreId doit être un entier ou null')
      }
      if (typeof score !== 'number' || !Number.isInteger(score) || score < 0) {
        throw erreur('Le score doit être un entier supérieur ou égal à 0')
      }
      if (typeof total !== 'number' || !Number.isInteger(total) || total < 1) {
        throw erreur('Le total doit être un entier supérieur ou égal à 1')
      }
      if (score > total) throw erreur('Le score ne peut pas dépasser le total')

      if (chapitreId !== null) {
        const { chapitres } = await chargerContenu()
        if (!chapitres.some(c => c.fr.numero === chapitreId)) throw erreur('Chapitre introuvable')
      }

      const progression = lireProgression()
      const nouveau: ResultatEnregistre = {
        id: progression.resultats.reduce((max, r) => Math.max(max, r.id), 0) + 1,
        chapitreId: chapitreId as number | null,
        type,
        score,
        total,
        creeLe: new Date().toISOString()
      }
      progression.resultats.push(nouveau)
      ecrireProgression(progression)
      return nouveau
    },

    async listerResultats(): Promise<ResultatEnregistre[]> {
      return [...lireProgression().resultats].sort((a, b) => b.id - a.id).slice(0, 20)
    },

    async changerStatutFlashcard(id: number, statut: StatutFlashcard): Promise<Flashcard> {
      if (!STATUTS.includes(statut)) {
        throw creerErreur(400, 'Le statut doit être « nouvelle », « je_sais » ou « a_revoir »')
      }
      const { chapitres } = await chargerContenu()
      for (const { fr } of chapitres) {
        const rang = fr.flashcards.findIndex((_, i) => idFlashcard(fr.numero, i + 1) === id)
        if (rang === -1) continue
        const progression = lireProgression()
        progression.statutsFlashcards[id] = statut
        ecrireProgression(progression)
        const carte = fr.flashcards[rang]!
        return { id, question: carte.question, reponse: carte.reponse, statut }
      }
      throw creerErreur(404, 'Flashcard introuvable')
    },

    async listerCasPratiques(): Promise<ResumeCasPratique[]> {
      const langue = langueCourante()
      const { cas } = await chargerContenu()
      const progression = lireProgression()

      return cas.map(({ fr, en }) => {
        const nombreQuestions = fr.parties.reduce((n, p) => n + p.questions.length, 0)
        let nombreRepondues = 0
        for (let rang = 1; rang <= nombreQuestions; rang++) {
          if ((progression.reponsesCas[idQuestionCas(fr.ordre, rang)] ?? '').trim() !== '') nombreRepondues++
        }
        return {
          id: fr.ordre,
          slug: fr.slug,
          titre: traduire(langue, fr.titre, en?.titre),
          type: fr.type,
          source: traduire(langue, fr.source, en?.source),
          nombreQuestions,
          nombreRepondues
        }
      })
    },

    async recupererCasPratique(id: number | string): Promise<CasPratique> {
      const langue = langueCourante()
      const { cas, chapitres } = await chargerContenu()
      const numeroCas = Number(id)
      if (!Number.isInteger(numeroCas) || numeroCas <= 0) throw creerErreur(400, 'Identifiant invalide')
      const trouve = cas.find(c => c.fr.ordre === numeroCas)
      if (!trouve) throw creerErreur(404, 'Cas pratique introuvable')
      const { fr, en } = trouve
      const progression = lireProgression()

      let rangGlobal = 0
      const parties: PartieCas[] = fr.parties.map((partie, indexPartie) => {
        const partieEn = en?.parties[indexPartie]
        return {
          titre: traduire(langue, partie.titre, partieEn?.titre),
          points: partie.points,
          contexte: traduireOuNul(langue, partie.contexte, partieEn?.contexte),
          questions: partie.questions.map((question, indexQuestion) => {
            const questionEn = partieEn?.questions[indexQuestion]
            const idQuestionCourante = idQuestionCas(fr.ordre, ++rangGlobal)
            return {
              id: idQuestionCourante,
              numero: question.numero,
              enonce: traduire(langue, question.enonce, questionEn?.enonce),
              points: question.points,
              corrige: traduire(langue, question.corrige, questionEn?.corrige),
              reponsePersonnelle: progression.reponsesCas[idQuestionCourante] ?? null,
              chapitres: question.chapitres
                .map(numero => chapitres.find(c => c.fr.numero === numero))
                .filter((c): c is Paire<ContenuChapitre> => c !== undefined)
                .map(c => ({
                  id: c.fr.numero,
                  numero: c.fr.numero,
                  titre: traduire(langue, c.fr.titre, c.en?.titre)
                }))
            }
          })
        }
      })

      const annexesEn = langue === 'en' && en && en.annexes.length > 0 ? en.annexes : null

      return {
        id: fr.ordre,
        slug: fr.slug,
        titre: traduire(langue, fr.titre, en?.titre),
        type: fr.type,
        source: traduire(langue, fr.source, en?.source),
        contexte: traduire(langue, fr.contexte, en?.contexte),
        annexes: annexesEn ?? fr.annexes,
        parties
      }
    },

    async enregistrerReponseCas(id: number, reponsePersonnelle: string): Promise<{ id: number, reponsePersonnelle: string }> {
      if (!Number.isInteger(id) || id <= 0) throw creerErreur(400, 'Identifiant invalide')
      if (typeof reponsePersonnelle !== 'string') throw creerErreur(400, 'reponsePersonnelle doit être une chaîne')
      if (reponsePersonnelle.length > LONGUEUR_MAX_REPONSE) {
        throw creerErreur(400, `reponsePersonnelle ne doit pas dépasser ${LONGUEUR_MAX_REPONSE} caractères`)
      }

      const { cas } = await chargerContenu()
      const existe = cas.some((c) => {
        const nombreQuestions = c.fr.parties.reduce((n, p) => n + p.questions.length, 0)
        return Math.floor(id / 100) === c.fr.ordre && id % 100 >= 1 && id % 100 <= nombreQuestions
      })
      if (!existe) throw creerErreur(404, 'Question introuvable')

      const progression = lireProgression()
      if (reponsePersonnelle.trim() === '') delete progression.reponsesCas[id]
      else progression.reponsesCas[id] = reponsePersonnelle
      ecrireProgression(progression)
      return { id, reponsePersonnelle }
    }
  }
}
