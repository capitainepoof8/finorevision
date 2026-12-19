<script setup lang="ts">
import type { CasPratique, QuestionCas } from '~/types'

const route = useRoute()
const api = useApi()
const toast = useToast()
const { langue, t } = useLangue()

const id = computed(() => Number(route.params.id))

const { data: cas, status, error, refresh } = await useAsyncData<CasPratique>(
  () => `cas-pratique-${id.value}-${langue.value}`,
  () => api.recupererCasPratique(id.value),
  { watch: [id, langue] }
)

const enChargement = computed(() => status.value === 'pending')
const introuvable = computed(() => error.value?.statusCode === 404)

// État local par question (clé = id de la question).
const brouillons = ref<Record<number, string>>({})
const enregistrees = ref<Record<number, string>>({})
const enEnregistrement = ref<Record<number, boolean>>({})
const corrigesAffiches = ref<Record<number, boolean>>({})

watch(cas, (valeur) => {
  brouillons.value = {}
  enregistrees.value = {}
  corrigesAffiches.value = {}
  for (const partie of valeur?.parties ?? []) {
    for (const question of partie.questions) {
      brouillons.value[question.id] = question.reponsePersonnelle ?? ''
      enregistrees.value[question.id] = question.reponsePersonnelle ?? ''
    }
  }
}, { immediate: true })

const annexes = computed(() =>
  (cas.value?.annexes ?? []).map((annexe, index) => ({
    label: annexe.titre,
    value: String(index),
    contenu: annexe.contenu
  }))
)

function estEnregistree(question: QuestionCas): boolean {
  const texte = brouillons.value[question.id] ?? ''
  return texte.trim() !== '' && texte === enregistrees.value[question.id]
}

function aModification(question: QuestionCas): boolean {
  return (brouillons.value[question.id] ?? '') !== (enregistrees.value[question.id] ?? '')
}

async function enregistrer(question: QuestionCas) {
  const texte = brouillons.value[question.id] ?? ''
  enEnregistrement.value[question.id] = true
  try {
    await api.enregistrerReponseCas(question.id, texte)
    enregistrees.value[question.id] = texte
    toast.add({ title: t('cas.toast_ok'), color: 'success', icon: 'i-lucide-circle-check' })
  } catch {
    toast.add({
      title: t('cas.toast_ko_titre'),
      description: t('cas.toast_ko_description'),
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  } finally {
    enEnregistrement.value[question.id] = false
  }
}

function basculerCorrige(question: QuestionCas) {
  corrigesAffiches.value[question.id] = !corrigesAffiches.value[question.id]
}

function libellePoints(points: number | null): string {
  if (points === null) return ''
  return t(points > 1 ? 'cas.points' : 'cas.point', { n: points })
}

useHead(() => ({ title: cas.value?.titre ?? t('cas.titre_onglet_detail') }))
</script>

<template>
  <div class="mx-auto w-full max-w-4xl space-y-8 px-4 py-8">
    <UButton to="/cas-pratiques" variant="link" color="neutral" icon="i-lucide-arrow-left" class="px-0">
      {{ t('commun.retour_cas') }}
    </UButton>

    <UAlert
      v-if="error"
      color="error"
      variant="subtle"
      icon="i-lucide-circle-alert"
      :title="introuvable ? t('cas.introuvable_titre') : t('erreur.api_titre')"
      :description="introuvable ? t('cas.introuvable_description') : t('erreur.api_description')"
    >
      <template v-if="!introuvable" #actions>
        <UButton size="sm" color="error" variant="outline" @click="refresh()">
          {{ t('commun.reessayer') }}
        </UButton>
      </template>
    </UAlert>

    <div v-else-if="enChargement || !cas" class="space-y-4" aria-busy="true">
      <USkeleton class="h-8 w-2/3" />
      <USkeleton class="h-4 w-1/2" />
      <USkeleton class="h-64 w-full" />
    </div>

    <template v-else>
      <header class="space-y-2">
        <UBadge :color="cas.type === 'examen' ? 'primary' : 'neutral'" variant="subtle">
          {{ cas.type === 'examen' ? t('cas.type_examen') : t('cas.type_devoir') }}
        </UBadge>
        <h1 class="text-2xl font-bold sm:text-3xl">{{ cas.titre }}</h1>
        <p class="text-muted">{{ cas.source }}</p>
      </header>

      <UAlert
        color="warning"
        variant="subtle"
        icon="i-lucide-triangle-alert"
        :title="t('cas.avertissement')"
      />

      <UCard>
        <ContenuMarkdown :contenu="cas.contexte" />
      </UCard>

      <section v-if="annexes.length > 0" class="space-y-3">
        <h2 class="text-xl font-semibold">{{ t('cas.annexes') }}</h2>
        <UAccordion :items="annexes" type="multiple">
          <template #body="{ item }">
            <ContenuMarkdown :contenu="(item as { contenu: string }).contenu" />
          </template>
        </UAccordion>
      </section>

      <section v-for="(partie, indexPartie) in cas.parties" :key="indexPartie" class="space-y-4">
        <div class="space-y-2">
          <h2 class="text-xl font-semibold">
            {{ partie.titre }}
            <span v-if="partie.points !== null" class="text-base font-normal text-muted">
              – {{ libellePoints(partie.points) }}
            </span>
          </h2>
          <ContenuMarkdown v-if="partie.contexte" :contenu="partie.contexte" />
        </div>

        <UCard v-for="question in partie.questions" :key="question.id">
          <div class="space-y-4">
            <div class="flex flex-wrap items-center gap-2">
              <UBadge color="neutral" variant="outline">{{ t('cas.question', { numero: question.numero }) }}</UBadge>
              <UBadge v-if="question.points !== null" color="neutral" variant="subtle">
                {{ libellePoints(question.points) }}
              </UBadge>
            </div>

            <ContenuMarkdown :contenu="question.enonce" />

            <UTextarea
              v-model="brouillons[question.id]"
              autoresize
              :rows="4"
              :maxrows="20"
              class="w-full"
              :placeholder="t('cas.placeholder')"
              :aria-label="t('cas.aria_reponse', { numero: question.numero })"
            />

            <div class="flex flex-wrap items-center gap-3">
              <UButton
                icon="i-lucide-save"
                :loading="enEnregistrement[question.id]"
                :disabled="!aModification(question)"
                @click="enregistrer(question)"
              >
                {{ t('cas.enregistrer') }}
              </UButton>
              <span v-if="estEnregistree(question)" class="flex items-center gap-1 text-sm text-success">
                <UIcon name="i-lucide-circle-check" />
                {{ t('cas.enregistree') }}
              </span>
              <UButton
                variant="outline"
                color="neutral"
                :icon="corrigesAffiches[question.id] ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                :aria-expanded="!!corrigesAffiches[question.id]"
                @click="basculerCorrige(question)"
              >
                {{ corrigesAffiches[question.id] ? t('cas.masquer') : t('cas.afficher_corrige') }}
              </UButton>
            </div>

            <div
              v-if="corrigesAffiches[question.id]"
              class="rounded-lg border border-default bg-elevated p-4"
            >
              <p class="mb-2 text-sm font-medium text-muted">{{ t('cas.corrige_titre') }}</p>
              <ContenuMarkdown :contenu="question.corrige" />
            </div>

            <div v-if="question.chapitres.length > 0" class="flex flex-wrap gap-2">
              <NuxtLink v-for="chapitre in question.chapitres" :key="chapitre.id" :to="`/chapitres/${chapitre.id}`">
                <UBadge color="primary" variant="subtle" class="cursor-pointer hover:opacity-80">
                  {{ t('cas.chapitre_lie', { numero: chapitre.numero, titre: chapitre.titre }) }}
                </UBadge>
              </NuxtLink>
            </div>
          </div>
        </UCard>
      </section>
    </template>
  </div>
</template>
