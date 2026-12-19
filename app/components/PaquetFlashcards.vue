<script setup lang="ts">
import type { Flashcard, StatutFlashcard } from '~/types'

const props = defineProps<{
  flashcards: Flashcard[]
}>()

const emit = defineEmits<{
  'statut-change': [id: number, statut: StatutFlashcard]
}>()

const api = useApi()
const toast = useToast()
const { t } = useLangue()

type Filtre = 'toutes' | 'a_revoir' | 'non_sues'

const filtres = computed(() => [
  { label: t('flashcards.filtre_toutes'), value: 'toutes' },
  { label: t('flashcards.filtre_a_revoir'), value: 'a_revoir' },
  { label: t('flashcards.filtre_non_sues'), value: 'non_sues' }
])

// Copie locale pour mettre à jour les statuts immédiatement.
const cartes = ref<Flashcard[]>([])
const filtre = ref<Filtre>('toutes')
const index = ref(0)
const retournee = ref(false)
const enCours = ref(false)

// Déclaré après index et retournee : le watcher immédiat s'exécute tout de suite.
watch(() => props.flashcards, (liste) => {
  cartes.value = liste.map(c => ({ ...c }))
  index.value = 0
  retournee.value = false
}, { immediate: true })

const cartesFiltrees = computed(() => {
  if (filtre.value === 'a_revoir') return cartes.value.filter(c => c.statut === 'a_revoir')
  if (filtre.value === 'non_sues') return cartes.value.filter(c => c.statut !== 'je_sais')
  return cartes.value
})

watch(filtre, () => {
  index.value = 0
  retournee.value = false
})

const carteCourante = computed<Flashcard | undefined>(() => cartesFiltrees.value[index.value])
const nombreSues = computed(() => cartes.value.filter(c => c.statut === 'je_sais').length)

const libellesStatut = computed<Record<StatutFlashcard, string>>(() => ({
  nouvelle: t('flashcards.statut_nouvelle'),
  je_sais: t('flashcards.statut_je_sais'),
  a_revoir: t('flashcards.statut_a_revoir')
}))
const couleursStatut: Record<StatutFlashcard, 'neutral' | 'success' | 'warning'> = {
  nouvelle: 'neutral',
  je_sais: 'success',
  a_revoir: 'warning'
}

function retourner() {
  retournee.value = !retournee.value
}

function aller(delta: number) {
  const total = cartesFiltrees.value.length
  if (total === 0) return
  index.value = (index.value + delta + total) % total
  retournee.value = false
}

async function marquer(statut: 'je_sais' | 'a_revoir') {
  const carte = carteCourante.value
  if (!carte || enCours.value) return
  enCours.value = true
  try {
    await api.changerStatutFlashcard(carte.id, statut)
    carte.statut = statut
    emit('statut-change', carte.id, statut)
    // La liste filtrée peut se raccourcir : on reste à l'index courant, borné.
    const total = cartesFiltrees.value.length
    if (total === 0) {
      index.value = 0
    } else if (filtre.value === 'toutes') {
      index.value = (index.value + 1) % total
    } else if (index.value >= total) {
      index.value = 0
    }
    retournee.value = false
  } catch {
    toast.add({
      title: t('flashcards.toast_titre'),
      description: t('flashcards.toast_description'),
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  } finally {
    enCours.value = false
  }
}
</script>

<template>
  <p v-if="cartes.length === 0" class="text-muted">{{ t('flashcards.aucune') }}</p>

  <div v-else class="space-y-6">
    <div class="space-y-2">
      <div class="flex items-center justify-between text-sm">
        <span class="font-medium">{{ t('flashcards.sues', { sues: nombreSues, total: cartes.length }) }}</span>
      </div>
      <UProgress :model-value="nombreSues" :max="cartes.length" />
    </div>

    <div class="flex flex-wrap gap-2" role="group" :aria-label="t('flashcards.filtre_aria')">
      <UButton
        v-for="f in filtres"
        :key="f.value"
        size="sm"
        :variant="filtre === f.value ? 'solid' : 'outline'"
        :color="filtre === f.value ? 'primary' : 'neutral'"
        :aria-pressed="filtre === f.value"
        @click="filtre = f.value as Filtre"
      >
        {{ f.label }}
      </UButton>
    </div>

    <UAlert
      v-if="!carteCourante"
      color="neutral"
      variant="subtle"
      icon="i-lucide-info"
      :title="t('flashcards.aucune_filtre')"
    />

    <template v-else>
      <div class="flex items-center justify-between text-sm">
        <span class="font-medium">{{ t('flashcards.carte', { i: index + 1, n: cartesFiltrees.length }) }}</span>
        <UBadge :color="couleursStatut[carteCourante.statut]" variant="subtle">
          {{ libellesStatut[carteCourante.statut] }}
        </UBadge>
      </div>

      <div class="scene">
        <div
          class="carte"
          :class="{ retournee }"
          role="button"
          tabindex="0"
          :aria-label="retournee ? t('flashcards.cacher_reponse') : t('flashcards.afficher_reponse')"
          @click="retourner"
          @keydown.enter.prevent="retourner"
          @keydown.space.prevent="retourner"
        >
          <div class="face face-avant rounded-lg border border-default bg-default p-6">
            <p class="text-xs uppercase tracking-wide text-muted">{{ t('flashcards.question') }}</p>
            <p class="mt-2 text-lg font-semibold">{{ carteCourante.question }}</p>
          </div>
          <div class="face face-arriere rounded-lg border border-primary bg-elevated p-6">
            <p class="text-xs uppercase tracking-wide text-muted">{{ t('flashcards.reponse') }}</p>
            <p class="mt-2 text-lg">{{ carteCourante.reponse }}</p>
          </div>
        </div>
      </div>

      <div class="flex justify-center">
        <UButton variant="outline" color="neutral" icon="i-lucide-refresh-cw" @click="retourner">
          {{ t('flashcards.retourner') }}
        </UButton>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <UButton color="success" size="lg" block :loading="enCours" @click="marquer('je_sais')">
          {{ t('flashcards.je_sais') }}
        </UButton>
        <UButton color="warning" size="lg" block :loading="enCours" @click="marquer('a_revoir')">
          {{ t('flashcards.a_revoir') }}
        </UButton>
      </div>

      <div class="flex items-center justify-between">
        <UButton variant="ghost" color="neutral" icon="i-lucide-chevron-left" @click="aller(-1)">
          {{ t('flashcards.precedente') }}
        </UButton>
        <UButton variant="ghost" color="neutral" trailing-icon="i-lucide-chevron-right" @click="aller(1)">
          {{ t('flashcards.suivante') }}
        </UButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.scene {
  perspective: 1000px;
}
.carte {
  position: relative;
  min-height: 14rem;
  cursor: pointer;
  transform-style: preserve-3d;
  transition: transform 0.5s;
}
.carte.retournee {
  transform: rotateY(180deg);
}
.face {
  position: absolute;
  inset: 0;
  overflow-y: auto;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.face-arriere {
  transform: rotateY(180deg);
}
@media (prefers-reduced-motion: reduce) {
  .carte {
    transition: none;
  }
}
</style>
