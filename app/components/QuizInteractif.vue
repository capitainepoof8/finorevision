<script setup lang="ts">
import type { Question, Reponse } from '~/types'

const props = defineProps<{
  questions: Question[]
  chapitreId: number | null
  type: 'quiz' | 'revision_rapide'
}>()

const emit = defineEmits<{
  termine: [resultat: { score: number; total: number }]
  recommencer: []
}>()

const api = useApi()
const toast = useToast()
const { t } = useLangue()

const indexCourant = ref(0)
// Identifiant de la réponse choisie pour chaque question (même index que questions).
const choix = ref<(number | null)[]>([])
const termine = ref(false)

function reinitialiser() {
  indexCourant.value = 0
  choix.value = props.questions.map(() => null)
  termine.value = false
}

watch(() => props.questions, reinitialiser, { immediate: true })

const total = computed(() => props.questions.length)
const questionCourante = computed<Question | undefined>(() => props.questions[indexCourant.value])
const choixCourant = computed(() => choix.value[indexCourant.value] ?? null)
const aRepondu = computed(() => choixCourant.value !== null)
const estDerniere = computed(() => indexCourant.value === total.value - 1)

function reponseChoisie(question: Question, index: number): Reponse | undefined {
  return question.reponses.find(r => r.id === choix.value[index])
}

function bonneReponse(question: Question): Reponse | undefined {
  return question.reponses.find(r => r.estCorrecte)
}

const score = computed(() =>
  props.questions.filter((q, i) => reponseChoisie(q, i)?.estCorrecte).length
)

const pourcentage = computed(() =>
  total.value === 0 ? 0 : Math.round((score.value / total.value) * 100)
)

const message = computed(() => {
  if (pourcentage.value === 100) return t('quiz.message_100')
  if (pourcentage.value >= 70) return t('quiz.message_70')
  if (pourcentage.value >= 50) return t('quiz.message_50')
  return t('quiz.message_0')
})

function couleurReponse(reponse: Reponse) {
  if (!aRepondu.value) return 'neutral' as const
  if (reponse.estCorrecte) return 'success' as const
  if (reponse.id === choixCourant.value) return 'error' as const
  return 'neutral' as const
}

function varianteReponse(reponse: Reponse) {
  if (!aRepondu.value) return 'outline' as const
  if (reponse.estCorrecte || reponse.id === choixCourant.value) return 'solid' as const
  return 'outline' as const
}

function repondre(reponse: Reponse) {
  if (aRepondu.value) return
  choix.value[indexCourant.value] = reponse.id
}

async function enregistrer() {
  try {
    await api.enregistrerResultat({
      chapitreId: props.chapitreId,
      type: props.type,
      score: score.value,
      total: total.value
    })
  } catch {
    toast.add({
      title: t('quiz.toast_titre'),
      description: t('quiz.toast_description'),
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  }
}

function suivante() {
  if (!aRepondu.value) return
  if (!estDerniere.value) {
    indexCourant.value++
    return
  }
  termine.value = true
  emit('termine', { score: score.value, total: total.value })
  enregistrer()
}

function recommencer() {
  reinitialiser()
  emit('recommencer')
}
</script>

<template>
  <UAlert
    v-if="total === 0"
    color="neutral"
    variant="subtle"
    icon="i-lucide-info"
    :title="t('quiz.aucune_question')"
  />

  <UCard v-else-if="termine">
    <div class="space-y-6">
      <div class="space-y-2 text-center">
        <h2 class="text-xl font-semibold">{{ t('quiz.resultat') }}</h2>
        <p class="text-4xl font-bold text-primary">{{ score }} / {{ total }}</p>
        <p class="text-lg text-muted">{{ pourcentage }} %</p>
        <p>{{ message }}</p>
      </div>

      <div class="space-y-4">
        <h3 class="font-semibold">{{ t('quiz.recapitulatif') }}</h3>
        <div
          v-for="(question, i) in questions"
          :key="question.id"
          class="space-y-2 rounded-lg border border-default p-4"
        >
          <div class="flex flex-wrap items-center gap-2">
            <UBadge
              :color="reponseChoisie(question, i)?.estCorrecte ? 'success' : 'error'"
              variant="subtle"
            >
              {{ reponseChoisie(question, i)?.estCorrecte ? t('quiz.correct') : t('quiz.incorrect') }}
            </UBadge>
            <UBadge v-if="question.chapitreTitre" color="neutral" variant="outline">
              {{ question.chapitreTitre }}
            </UBadge>
          </div>
          <p class="font-medium">{{ i + 1 }}. {{ question.enonce }}</p>
          <p class="text-sm">
            <span class="text-muted">{{ t('quiz.ta_reponse') }}</span>
            <span :class="reponseChoisie(question, i)?.estCorrecte ? 'text-success' : 'text-error'">
              {{ reponseChoisie(question, i)?.texte ?? '—' }}
            </span>
          </p>
          <p class="text-sm">
            <span class="text-muted">{{ t('quiz.bonne_reponse') }}</span>
            <span class="text-success">{{ bonneReponse(question)?.texte }}</span>
          </p>
          <p class="text-sm text-muted">{{ question.explication }}</p>
        </div>
      </div>

      <UButton block size="lg" icon="i-lucide-rotate-ccw" @click="recommencer">
        {{ t('quiz.recommencer') }}
      </UButton>
    </div>
  </UCard>

  <UCard v-else-if="questionCourante">
    <div class="space-y-6">
      <div class="space-y-2">
        <div class="flex items-center justify-between text-sm">
          <span class="font-medium">{{ t('quiz.question', { i: indexCourant + 1, n: total }) }}</span>
          <UBadge v-if="questionCourante.chapitreTitre" color="neutral" variant="outline">
            {{ questionCourante.chapitreTitre }}
          </UBadge>
        </div>
        <UProgress :model-value="indexCourant + (aRepondu ? 1 : 0)" :max="total" />
      </div>

      <h2 class="text-lg font-semibold">{{ questionCourante.enonce }}</h2>

      <div class="space-y-3">
        <UButton
          v-for="reponse in questionCourante.reponses"
          :key="reponse.id"
          block
          size="lg"
          class="h-auto justify-start whitespace-normal text-left"
          :color="couleurReponse(reponse)"
          :variant="varianteReponse(reponse)"
          :disabled="aRepondu && !reponse.estCorrecte && reponse.id !== choixCourant"
          :aria-disabled="aRepondu"
          @click="repondre(reponse)"
        >
          {{ reponse.texte }}
        </UButton>
      </div>

      <UAlert
        v-if="aRepondu"
        :color="reponseChoisie(questionCourante, indexCourant)?.estCorrecte ? 'success' : 'error'"
        variant="subtle"
        :icon="reponseChoisie(questionCourante, indexCourant)?.estCorrecte ? 'i-lucide-circle-check' : 'i-lucide-circle-x'"
        :title="reponseChoisie(questionCourante, indexCourant)?.estCorrecte ? t('quiz.bien') : t('quiz.mal')"
        :description="questionCourante.explication"
      />

      <UButton v-if="aRepondu" block size="lg" @click="suivante">
        {{ estDerniere ? t('quiz.voir_resultat') : t('quiz.question_suivante') }}
      </UButton>
    </div>
  </UCard>
</template>
