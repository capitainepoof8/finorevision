import type { H3Event } from 'h3'

export type Langue = 'fr' | 'en'

/** Lit le paramètre ?langue=fr|en (toute autre valeur donne le français). */
export function lireLangue(event: H3Event): Langue {
  return getQuery(event).langue === 'en' ? 'en' : 'fr'
}

/** Renvoie la version anglaise si elle est demandée et non vide, sinon la version française. */
export function traduire(fr: string, en: string | null | undefined, langue: Langue): string {
  return langue === 'en' && typeof en === 'string' && en.trim() !== '' ? en : fr
}

/** Variante pour un texte français pouvant être nul. */
export function traduireOuNul(fr: string | null, en: string | null | undefined, langue: Langue): string | null {
  return langue === 'en' && typeof en === 'string' && en.trim() !== '' ? en : fr
}
