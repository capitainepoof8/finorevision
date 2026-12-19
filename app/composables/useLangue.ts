import fr from '~/locales/fr'
import en from '~/locales/en'

export type Langue = 'fr' | 'en'

const dictionnaires: Record<Langue, Record<string, string>> = { fr, en }

export function useLangue() {
  const cookie = useCookie<Langue>('langue', { default: () => 'fr', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const langue = useState<Langue>('langue', () => (cookie.value === 'en' ? 'en' : 'fr'))

  useHead(() => ({ htmlAttrs: { lang: langue.value } }))

  function changerLangue(nouvelle: Langue) {
    langue.value = nouvelle
    cookie.value = nouvelle
  }

  /** Traduit une clé ; les variables {nom} sont remplacées par leur valeur. */
  function t(cle: string, variables?: Record<string, string | number>): string {
    const texte = dictionnaires[langue.value][cle] ?? cle
    if (!variables) return texte
    return texte.replace(/\{(\w+)\}/g, (brut, nom: string) => String(variables[nom] ?? brut))
  }

  return { langue, changerLangue, t }
}
