<template>
  <div class="mx-auto max-w-2xl space-y-6 p-4 sm:p-6">
    <div class="flex items-center justify-between gap-4">
      <h1 class="text-2xl font-bold">{{ t('revision.titre') }}</h1>
      <UButton to="/" variant="ghost" color="neutral">{{ t('commun.retour_accueil') }}</UButton>
    </div>

    <UAlert
      v-if="erreur"
      color="error"
      variant="subtle"
      :title="t('revision.erreur_titre')"
      :description="t('erreur.api_titre') + ' ' + t('erreur.api_description')"
    >
      <template #actions>
        <UButton size="sm" color="error" variant="outline" :loading="chargement" @click="tirer">
          {{ t('commun.reessayer') }}
        </UButton>
      </template>
    </UAlert>

    <div v-else-if="chargement" class="flex justify-center py-12">
      <UIcon name="i-lucide-loader-circle" class="size-8 animate-spin text-muted" />
      <span class="sr-only">{{ t('revision.chargement') }}</span>
    </div>

    <QuizInteractif
      v-else-if="etape === 'quiz'"
      :key="tirage"
      :questions="questions"
      :chapitre-id="null"
      type="revision_rapide"
      @recommencer="tirer"
    />

    <UCard v-else>
      <div class="space-y-6">
        <p class="text-muted">
          {{ t('revision.intro') }}
        </p>

        <div class="space-y-2">
          <p class="text-sm font-medium">{{ t('revision.nombre') }}</p>
          <div class="flex flex-wrap gap-2" role="group" :aria-label="t('revision.nombre')">
            <UButton
              v-for="choix in nombresDisponibles"
              :key="choix"
              :variant="nombre === choix ? 'solid' : 'outline'"
              :color="nombre === choix ? 'primary' : 'neutral'"
              :aria-pressed="nombre === choix"
              @click="nombre = choix"
            >
              {{ choix }}
            </UButton>
          </div>
        </div>

        <UButton block size="lg" @click="tirer">{{ t('revision.commencer') }}</UButton>
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import type { Question } from '~/types'

const api = useApi()
const { langue, t } = useLangue()

const nombresDisponibles = [5, 10, 20]
const nombre = ref(10)
const etape = ref<'depart' | 'quiz'>('depart')
const questions = ref<Question[]>([])
const chargement = ref(false)
const erreur = ref(false)
// Incrémenté à chaque tirage pour réinitialiser le quiz.
const tirage = ref(0)

async function tirer() {
  chargement.value = true
  erreur.value = false
  try {
    const reponse = await api.recupererRevisionRapide(nombre.value)
    questions.value = reponse.questions
    tirage.value++
    etape.value = 'quiz'
  } catch {
    erreur.value = true
  } finally {
    chargement.value = false
  }
}

// Changement de langue pendant un quiz : nouveau tirage dans la nouvelle langue.
watch(langue, () => {
  if (etape.value === 'quiz') tirer()
})

useHead(() => ({ title: t('revision.titre') }))
</script>
