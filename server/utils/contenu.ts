import { asc, eq } from 'drizzle-orm'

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
  type: string
  source: string
  ordre: number
  contexte: string
  annexes: { titre: string, contenu: string }[]
  parties: ContenuPartieCas[]
}

interface Bilan {
  ajoutes: number
  misAJour: number
  supprimes: number
}

type Transaction = Parameters<Parameters<ReturnType<typeof utiliserBase>['transaction']>[0]>[0]

/** Texte non vide, sinon null (colonnes anglaises nullables). */
function ouNul(valeur: string | null | undefined): string | null {
  return typeof valeur === 'string' && valeur.trim() !== '' ? valeur : null
}

/** Lit un fichier JSON du dossier contenu/ (server assets), ou null s'il n'existe pas. */
async function lireJson<T>(cle: string): Promise<T | null> {
  const brut: unknown = await useStorage('assets:contenu').getItem(cle)
  if (brut === null || brut === undefined) return null
  if (typeof brut === 'string') return JSON.parse(brut) as T
  if (Buffer.isBuffer(brut)) return JSON.parse(brut.toString('utf-8')) as T
  return brut as T
}

/**
 * Synchronise la base avec les fichiers JSON du dossier contenu/ (français et anglais).
 * - base vide : tout est inséré ;
 * - sinon : les textes sont mis à jour, sans jamais toucher aux statuts de flashcards,
 *   aux résultats ni aux réponses personnelles des cas pratiques.
 */
export async function synchroniserContenu() {
  const stockage = useStorage('assets:contenu')
  // Les clés sont normalisées avec « : » comme séparateur de dossier.
  const cles = (await stockage.getKeys()).map(cle => ({ brute: cle, normale: cle.replace(/\//g, ':') }))
  const clesChapitres = cles.filter(cle => /^chapitre-\d+\.json$/.test(cle.normale)).sort((a, b) => a.normale.localeCompare(b.normale))
  const clesCas = cles.filter(cle => /^cas:[^:]+\.json$/.test(cle.normale)).sort((a, b) => a.normale.localeCompare(b.normale))
  const cleExiste = (normale: string) => cles.find(cle => cle.normale === normale)?.brute ?? null

  const chapitres: { fr: ContenuChapitre, en: ContenuChapitre | null }[] = []
  for (const cle of clesChapitres) {
    const fr = await lireJson<ContenuChapitre>(cle.brute)
    if (!fr) continue
    const cleEn = cleExiste(`en:${cle.normale}`)
    chapitres.push({ fr, en: cleEn ? await lireJson<ContenuChapitre>(cleEn) : null })
  }
  chapitres.sort((a, b) => a.fr.numero - b.fr.numero)

  const casPratiques: { fr: ContenuCas, en: ContenuCas | null }[] = []
  for (const cle of clesCas) {
    const fr = await lireJson<ContenuCas>(cle.brute)
    if (!fr) continue
    const cleEn = cleExiste(`en:${cle.normale}`)
    casPratiques.push({ fr, en: cleEn ? await lireJson<ContenuCas>(cleEn) : null })
  }

  const bilan: Record<string, Bilan> = {
    chapitres: { ajoutes: 0, misAJour: 0, supprimes: 0 },
    fiches: { ajoutes: 0, misAJour: 0, supprimes: 0 },
    flashcards: { ajoutes: 0, misAJour: 0, supprimes: 0 },
    questions: { ajoutes: 0, misAJour: 0, supprimes: 0 },
    reponses: { ajoutes: 0, misAJour: 0, supprimes: 0 },
    casPratiques: { ajoutes: 0, misAJour: 0, supprimes: 0 },
    questionsCas: { ajoutes: 0, misAJour: 0, supprimes: 0 }
  }

  utiliserBase().transaction((tx) => {
    for (const { fr, en } of chapitres) {
      synchroniserChapitre(tx, fr, en, bilan)
    }
    for (const { fr, en } of casPratiques) {
      synchroniserCas(tx, fr, en, bilan)
    }
  })

  const resume = Object.entries(bilan)
    .map(([nom, b]) => `${nom} +${b.ajoutes} ~${b.misAJour} -${b.supprimes}`)
    .join(', ')
  console.info(`[base] Contenu synchronisé (${chapitres.length} chapitres, ${casPratiques.length} cas) : ${resume}`)
}

function synchroniserChapitre(tx: Transaction, fr: ContenuChapitre, en: ContenuChapitre | null, bilan: Record<string, Bilan>) {
  const valeurs = {
    titre: fr.titre,
    description: fr.description,
    titreEn: ouNul(en?.titre),
    descriptionEn: ouNul(en?.description)
  }

  const existant = tx.select().from(schema.chapitres).where(eq(schema.chapitres.numero, fr.numero)).get()
  let chapitreId: number
  if (existant) {
    chapitreId = existant.id
    tx.update(schema.chapitres).set(valeurs).where(eq(schema.chapitres.id, chapitreId)).run()
    bilan.chapitres!.misAJour++
  } else {
    chapitreId = tx.insert(schema.chapitres).values({ numero: fr.numero, ...valeurs }).returning({ id: schema.chapitres.id }).get().id
    bilan.chapitres!.ajoutes++
  }

  // Fiches : correspondance par ordre.
  const fiches = tx.select().from(schema.fiches).where(eq(schema.fiches.chapitreId, chapitreId)).orderBy(asc(schema.fiches.ordre)).all()
  fr.fiches.forEach((fiche, index) => {
    const valeursFiche = {
      titre: fiche.titre,
      contenu: fiche.contenu,
      ordre: index + 1,
      titreEn: ouNul(en?.fiches[index]?.titre),
      contenuEn: ouNul(en?.fiches[index]?.contenu)
    }
    const ligne = fiches[index]
    if (ligne) {
      tx.update(schema.fiches).set(valeursFiche).where(eq(schema.fiches.id, ligne.id)).run()
      bilan.fiches!.misAJour++
    } else {
      tx.insert(schema.fiches).values({ chapitreId, ...valeursFiche }).run()
      bilan.fiches!.ajoutes++
    }
  })
  for (const ligne of fiches.slice(fr.fiches.length)) {
    tx.delete(schema.fiches).where(eq(schema.fiches.id, ligne.id)).run()
    bilan.fiches!.supprimes++
  }

  // Flashcards : correspondance par ordre d'id ; le statut n'est jamais modifié.
  const flashcards = tx.select().from(schema.flashcards).where(eq(schema.flashcards.chapitreId, chapitreId)).orderBy(asc(schema.flashcards.id)).all()
  fr.flashcards.forEach((carte, index) => {
    const textes = {
      question: carte.question,
      reponse: carte.reponse,
      questionEn: ouNul(en?.flashcards[index]?.question),
      reponseEn: ouNul(en?.flashcards[index]?.reponse)
    }
    const ligne = flashcards[index]
    if (ligne) {
      tx.update(schema.flashcards).set(textes).where(eq(schema.flashcards.id, ligne.id)).run()
      bilan.flashcards!.misAJour++
    } else {
      tx.insert(schema.flashcards).values({ chapitreId, statut: 'nouvelle', ...textes }).run()
      bilan.flashcards!.ajoutes++
    }
  })
  for (const ligne of flashcards.slice(fr.flashcards.length)) {
    tx.delete(schema.flashcards).where(eq(schema.flashcards.id, ligne.id)).run()
    bilan.flashcards!.supprimes++
  }

  // Questions : correspondance par ordre ; réponses par ordre d'id dans la question.
  const questions = tx.select().from(schema.questions).where(eq(schema.questions.chapitreId, chapitreId)).orderBy(asc(schema.questions.ordre)).all()
  fr.questions.forEach((question, index) => {
    const questionEn = en?.questions[index]
    const valeursQuestion = {
      enonce: question.enonce,
      explication: question.explication,
      ordre: index + 1,
      enonceEn: ouNul(questionEn?.enonce),
      explicationEn: ouNul(questionEn?.explication)
    }
    const ligne = questions[index]
    let questionId: number
    if (ligne) {
      questionId = ligne.id
      tx.update(schema.questions).set(valeursQuestion).where(eq(schema.questions.id, questionId)).run()
      bilan.questions!.misAJour++
    } else {
      questionId = tx.insert(schema.questions).values({ chapitreId, ...valeursQuestion }).returning({ id: schema.questions.id }).get().id
      bilan.questions!.ajoutes++
    }

    const reponses = ligne
      ? tx.select().from(schema.reponses).where(eq(schema.reponses.questionId, questionId)).orderBy(asc(schema.reponses.id)).all()
      : []
    question.reponses.forEach((texte, position) => {
      const valeursReponse = {
        texte,
        estCorrecte: position === question.indexBonneReponse,
        texteEn: ouNul(questionEn?.reponses[position])
      }
      const ligneReponse = reponses[position]
      if (ligneReponse) {
        tx.update(schema.reponses).set(valeursReponse).where(eq(schema.reponses.id, ligneReponse.id)).run()
        bilan.reponses!.misAJour++
      } else {
        tx.insert(schema.reponses).values({ questionId, ...valeursReponse }).run()
        bilan.reponses!.ajoutes++
      }
    })
    for (const ligneReponse of reponses.slice(question.reponses.length)) {
      tx.delete(schema.reponses).where(eq(schema.reponses.id, ligneReponse.id)).run()
      bilan.reponses!.supprimes++
    }
  })
  for (const ligne of questions.slice(fr.questions.length)) {
    tx.delete(schema.questions).where(eq(schema.questions.id, ligne.id)).run()
    bilan.questions!.supprimes++
  }
}

function synchroniserCas(tx: Transaction, fr: ContenuCas, en: ContenuCas | null, bilan: Record<string, Bilan>) {
  const valeurs = {
    titre: fr.titre,
    type: fr.type,
    source: fr.source,
    contexte: fr.contexte,
    annexes: JSON.stringify(fr.annexes),
    ordre: fr.ordre,
    titreEn: ouNul(en?.titre),
    sourceEn: ouNul(en?.source),
    contexteEn: ouNul(en?.contexte),
    annexesEn: en?.annexes ? JSON.stringify(en.annexes) : null
  }

  const existant = tx.select().from(schema.casPratiques).where(eq(schema.casPratiques.slug, fr.slug)).get()
  let casId: number
  if (existant) {
    casId = existant.id
    tx.update(schema.casPratiques).set(valeurs).where(eq(schema.casPratiques.id, casId)).run()
    bilan.casPratiques!.misAJour++
  } else {
    casId = tx.insert(schema.casPratiques).values({ slug: fr.slug, ...valeurs }).returning({ id: schema.casPratiques.id }).get().id
    bilan.casPratiques!.ajoutes++
  }

  // Questions : correspondance par (partie_ordre, ordre) ; reponse_personnelle n'est jamais modifiée.
  const lignes = tx.select().from(schema.questionsCas).where(eq(schema.questionsCas.casPratiqueId, casId)).all()
  const lignesParCle = new Map(lignes.map(ligne => [`${ligne.partieOrdre}-${ligne.ordre}`, ligne]))
  const clesConservees = new Set<string>()

  fr.parties.forEach((partie, indexPartie) => {
    partie.questions.forEach((question, indexQuestion) => {
      const partieEn = en?.parties[indexPartie]
      const questionEn = partieEn?.questions[indexQuestion]
      const cle = `${indexPartie + 1}-${indexQuestion + 1}`
      clesConservees.add(cle)

      const valeursQuestion = {
        partieTitre: partie.titre,
        partiePoints: partie.points,
        partieContexte: partie.contexte || null,
        partieOrdre: indexPartie + 1,
        numero: question.numero,
        enonce: question.enonce,
        points: question.points,
        corrige: question.corrige,
        chapitres: JSON.stringify(question.chapitres),
        ordre: indexQuestion + 1,
        partieTitreEn: ouNul(partieEn?.titre),
        partieContexteEn: ouNul(partieEn?.contexte),
        enonceEn: ouNul(questionEn?.enonce),
        corrigeEn: ouNul(questionEn?.corrige)
      }
      const ligne = lignesParCle.get(cle)
      if (ligne) {
        tx.update(schema.questionsCas).set(valeursQuestion).where(eq(schema.questionsCas.id, ligne.id)).run()
        bilan.questionsCas!.misAJour++
      } else {
        tx.insert(schema.questionsCas).values({ casPratiqueId: casId, ...valeursQuestion }).run()
        bilan.questionsCas!.ajoutes++
      }
    })
  })

  for (const [cle, ligne] of lignesParCle) {
    if (!clesConservees.has(cle)) {
      tx.delete(schema.questionsCas).where(eq(schema.questionsCas.id, ligne.id)).run()
      bilan.questionsCas!.supprimes++
    }
  }
}
