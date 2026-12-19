<script setup lang="ts">
import { marked } from 'marked'

const props = defineProps<{
  contenu: string
}>()

const { t } = useLangue()
const modeCouleur = useColorMode()
const racine = ref<HTMLElement | null>(null)
const identifiant = useId().replace(/[^a-zA-Z0-9]/g, '')
let compteurSchemas = 0
let versionRendu = 0

const modalOuverte = ref(false)
const imageAgrandie = ref({ src: '', titre: '' })

// Préfixe les images dès le HTML (avant insertion) pour éviter une requête vers une URL sans baseURL.
const html = computed(() => (marked.parse(props.contenu ?? '', { async: false }) as string)
  .replace(/(<img[^>]*?\ssrc=")\/(?!\/)/g, `$1${baseApp}/`))

/** Marque comme légende la ligne en italique qui suit une figure ou un schéma. */
function marquerLegende(element: Element | null) {
  if (!element) return
  if (element.tagName === 'EM') {
    element.classList.add('legende')
    return
  }
  if (element.tagName === 'P' && element.children.length === 1 && element.firstElementChild?.tagName === 'EM'
    && element.textContent?.trim() === element.firstElementChild.textContent?.trim()) {
    element.classList.add('legende')
  }
}

// Les images du contenu commencent par « / » : on les préfixe du baseURL de l'application
// (par exemple /finorevision/ sur GitHub Pages).
const baseApp = useRuntimeConfig().app.baseURL.replace(/\/+$/, '')

function avecBaseApp(src: string): string {
  return src.startsWith('/') && !src.startsWith('//') ? baseApp + src : src
}

function preparerImages() {
  if (!racine.value) return
  racine.value.querySelectorAll('img').forEach((image) => {
    const srcOriginale = image.getAttribute('src') ?? ''
    if (!image.dataset.baseAppliquee && baseApp && !srcOriginale.startsWith(baseApp + '/')) {
      image.setAttribute('src', avecBaseApp(srcOriginale))
    }
    image.dataset.baseAppliquee = 'oui'
    image.loading = 'lazy'
    image.classList.add('figure-image')
    // Cas 1 : légende dans le même paragraphe (retour à la ligne simple).
    const suivant = image.nextElementSibling
    if (suivant?.tagName === 'EM') {
      suivant.classList.add('legende')
      return
    }
    // Cas 2 : image seule dans son paragraphe, légende dans le paragraphe suivant.
    const paragraphe = image.parentElement
    if (paragraphe?.tagName === 'P') marquerLegende(paragraphe.nextElementSibling)
  })
}

function afficherSecours(bloc: HTMLElement, code: string) {
  bloc.classList.add('schema-erreur')
  bloc.replaceChildren()
  const message = document.createElement('p')
  message.className = 'schema-message'
  message.textContent = t('markdown.schema_erreur')
  const pre = document.createElement('pre')
  const codeElement = document.createElement('code')
  codeElement.textContent = code
  pre.appendChild(codeElement)
  bloc.append(message, pre)
}

async function rendreSchemas(version: number) {
  if (!racine.value) return
  const blocs = Array.from(racine.value.querySelectorAll<HTMLElement>('.schema'))
  if (blocs.length === 0) return

  const { default: mermaid } = await import('mermaid')
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: modeCouleur.value === 'dark' ? 'dark' : 'default'
  })

  for (const bloc of blocs) {
    if (version !== versionRendu) return
    const code = bloc.dataset.code ?? ''
    const id = `mermaid-${identifiant}-${compteurSchemas++}`
    try {
      const { svg } = await mermaid.render(id, code)
      if (version !== versionRendu) return
      bloc.classList.remove('schema-erreur')
      bloc.innerHTML = svg
    } catch (erreur) {
      console.warn('Schéma Mermaid non affichable :', erreur)
      document.getElementById(`d${id}`)?.remove()
      afficherSecours(bloc, code)
    }
  }
}

async function traiterRendu() {
  await nextTick()
  if (!racine.value) return
  const version = ++versionRendu

  racine.value.querySelectorAll<HTMLElement>('pre > code.language-mermaid').forEach((codeElement) => {
    const pre = codeElement.parentElement as HTMLElement
    const bloc = document.createElement('div')
    bloc.className = 'schema'
    bloc.dataset.code = codeElement.textContent ?? ''
    pre.replaceWith(bloc)
    marquerLegende(bloc.nextElementSibling)
  })
  preparerImages()
  await rendreSchemas(version)
}

function cliquer(evenement: MouseEvent) {
  const cible = evenement.target as HTMLElement
  if (cible.tagName !== 'IMG') return
  const image = cible as HTMLImageElement
  imageAgrandie.value = { src: image.src, titre: image.alt || t('markdown.figure') }
  modalOuverte.value = true
}

onMounted(traiterRendu)
watch(html, traiterRendu, { flush: 'post' })
watch(() => modeCouleur.value, () => {
  const version = ++versionRendu
  rendreSchemas(version)
})
</script>

<template>
  <div>
    <!-- Contenu markdown issu de notre propre base de données. -->
    <div ref="racine" class="contenu-markdown" @click="cliquer" v-html="html" />

    <UModal
      v-model:open="modalOuverte"
      :title="imageAgrandie.titre"
      :description="t('markdown.image_agrandie')"
      :ui="{ content: 'max-w-5xl' }"
    >
      <template #body>
        <img :src="imageAgrandie.src" :alt="imageAgrandie.titre" class="image-agrandie">
      </template>
    </UModal>
  </div>
</template>

<style scoped>
.contenu-markdown {
  line-height: 1.7;
  overflow-wrap: anywhere;
}
.contenu-markdown :deep(h1),
.contenu-markdown :deep(h2),
.contenu-markdown :deep(h3),
.contenu-markdown :deep(h4) {
  font-weight: 600;
  color: var(--ui-text-highlighted);
  margin: 1.25rem 0 0.5rem;
}
.contenu-markdown :deep(h1) { font-size: 1.5rem; }
.contenu-markdown :deep(h2) { font-size: 1.25rem; }
.contenu-markdown :deep(h3) { font-size: 1.125rem; }
.contenu-markdown :deep(p) {
  margin: 0.5rem 0;
}
.contenu-markdown :deep(ul) {
  list-style: disc;
  padding-left: 1.5rem;
  margin: 0.5rem 0;
}
.contenu-markdown :deep(ol) {
  list-style: decimal;
  padding-left: 1.5rem;
  margin: 0.5rem 0;
}
.contenu-markdown :deep(li) {
  margin: 0.25rem 0;
}
.contenu-markdown :deep(strong) {
  font-weight: 700;
  color: var(--ui-text-highlighted);
}
.contenu-markdown :deep(code) {
  background: var(--ui-bg-elevated);
  border-radius: 0.25rem;
  padding: 0.1rem 0.35rem;
  font-size: 0.875em;
}
.contenu-markdown :deep(pre) {
  background: var(--ui-bg-elevated);
  border: 1px solid var(--ui-border);
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  margin: 0.75rem 0;
  overflow-x: auto;
}
.contenu-markdown :deep(pre code) {
  background: none;
  padding: 0;
}
.contenu-markdown :deep(table) {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  margin: 0.75rem 0;
}
.contenu-markdown :deep(th),
.contenu-markdown :deep(td) {
  border: 1px solid var(--ui-border);
  padding: 0.25rem 0.5rem;
  text-align: left;
  vertical-align: top;
}
.contenu-markdown :deep(th) {
  background: var(--ui-bg-elevated);
  font-weight: 600;
}
.contenu-markdown :deep(blockquote) {
  border-left: 3px solid var(--ui-border-accented);
  padding-left: 1rem;
  color: var(--ui-text-muted);
}
.contenu-markdown :deep(hr) {
  border-color: var(--ui-border);
  margin: 1rem 0;
}

/* Figures */
.contenu-markdown :deep(img.figure-image) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0.75rem auto 0.25rem;
  padding: 0.5rem;
  background: #fff;
  border: 1px solid var(--ui-border);
  border-radius: 0.5rem;
  cursor: zoom-in;
}

/* Schémas Mermaid */
.contenu-markdown :deep(.schema) {
  display: flex;
  justify-content: center;
  max-width: 100%;
  overflow-x: auto;
  margin: 0.75rem 0 0.25rem;
}
.contenu-markdown :deep(.schema svg) {
  max-width: 100%;
  height: auto;
}
.contenu-markdown :deep(.schema-erreur) {
  display: block;
}
.contenu-markdown :deep(.schema-message) {
  font-size: 0.75rem;
  color: var(--ui-text-dimmed);
  margin: 0;
}

/* Légendes (ligne en italique après une figure ou un schéma) */
.contenu-markdown :deep(.legende) {
  display: block;
  font-size: 0.8125rem;
  font-style: italic;
  text-align: center;
  color: var(--ui-text-muted);
  margin: 0.25rem 0 1rem;
}

.image-agrandie {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
  padding: 0.5rem;
  background: #fff;
  border-radius: 0.5rem;
}
</style>
