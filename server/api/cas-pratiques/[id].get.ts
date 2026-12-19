import { asc, eq, inArray } from 'drizzle-orm'

interface ChapitreReference {
  id: number
  numero: number
  titre: string
  titreEn: string | null
}

/** Détail d'un cas pratique : annexes, parties et questions, avec les chapitres liés résolus. */
export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  const langue = lireLangue(event)
  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Identifiant invalide' })
  }

  const base = utiliserBase()

  const cas = base
    .select()
    .from(schema.casPratiques)
    .where(eq(schema.casPratiques.id, id))
    .get()

  if (!cas) {
    throw createError({ statusCode: 404, statusMessage: 'Cas pratique introuvable' })
  }

  const questions = base
    .select()
    .from(schema.questionsCas)
    .where(eq(schema.questionsCas.casPratiqueId, id))
    .orderBy(asc(schema.questionsCas.partieOrdre), asc(schema.questionsCas.ordre))
    .all()

  // Résout en une seule requête tous les numéros de chapitres référencés par les questions.
  const numerosReferences = new Set<number>()
  for (const question of questions) {
    for (const numero of lireTableauJson<number>(question.chapitres)) {
      numerosReferences.add(numero)
    }
  }

  const chapitresParNumero = new Map<number, ChapitreReference>()
  if (numerosReferences.size > 0) {
    const chapitres = base
      .select({
        id: schema.chapitres.id,
        numero: schema.chapitres.numero,
        titre: schema.chapitres.titre,
        titreEn: schema.chapitres.titreEn
      })
      .from(schema.chapitres)
      .where(inArray(schema.chapitres.numero, [...numerosReferences]))
      .all()
    for (const chapitre of chapitres) {
      chapitresParNumero.set(chapitre.numero, chapitre)
    }
  }

  // Regroupe les questions par partie, en conservant l'ordre de partieOrdre.
  const parties = new Map<number, {
    titre: string
    points: number | null
    contexte: string | null
    questions: unknown[]
  }>()

  for (const question of questions) {
    let partie = parties.get(question.partieOrdre)
    if (!partie) {
      partie = {
        titre: traduire(question.partieTitre, question.partieTitreEn, langue),
        points: question.partiePoints,
        contexte: traduireOuNul(question.partieContexte, question.partieContexteEn, langue),
        questions: []
      }
      parties.set(question.partieOrdre, partie)
    }

    const chapitres = lireTableauJson<number>(question.chapitres)
      .map((numero) => chapitresParNumero.get(numero))
      .filter((chapitre): chapitre is ChapitreReference => chapitre !== undefined)
      .map((chapitre) => ({
        id: chapitre.id,
        numero: chapitre.numero,
        titre: traduire(chapitre.titre, chapitre.titreEn, langue)
      }))

    partie.questions.push({
      id: question.id,
      numero: question.numero,
      enonce: traduire(question.enonce, question.enonceEn, langue),
      points: question.points,
      corrige: traduire(question.corrige, question.corrigeEn, langue),
      reponsePersonnelle: question.reponsePersonnelle,
      chapitres
    })
  }

  return {
    id: cas.id,
    slug: cas.slug,
    titre: traduire(cas.titre, cas.titreEn, langue),
    type: cas.type,
    source: traduire(cas.source, cas.sourceEn, langue),
    contexte: traduire(cas.contexte, cas.contexteEn, langue),
    annexes: choisirAnnexes(cas.annexes, cas.annexesEn, langue),
    parties: [...parties.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, partie]) => partie)
  }
})

/** Annexes dans la langue demandée, avec repli sur le français si la version anglaise est vide. */
function choisirAnnexes(fr: string, en: string | null, langue: Langue) {
  if (langue === 'en' && en) {
    const annexesEn = lireTableauJson<{ titre: string, contenu: string }>(en)
    if (annexesEn.length > 0) return annexesEn
  }
  return lireTableauJson<{ titre: string, contenu: string }>(fr)
}

/** Désérialise un texte JSON attendu sous forme de tableau. */
function lireTableauJson<T>(texte: string): T[] {
  const valeur = JSON.parse(texte)
  return Array.isArray(valeur) ? valeur as T[] : []
}
