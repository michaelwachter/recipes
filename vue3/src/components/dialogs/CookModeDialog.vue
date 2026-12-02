<template>
    <!-- fork: cook mode, one step per page in full screen, swipe or use the buttons to move on -->
    <v-dialog v-model="dialog" fullscreen transition="dialog-bottom-transition" class="cook-mode">
        <v-card class="d-flex flex-column h-100 cook-mode__card" rounded="0" flat>
            <v-toolbar density="comfortable" color="surface" flat class="cook-mode__toolbar">
                <v-btn icon="$close" @click="dialog = false" :aria-label="$t('Close')"></v-btn>
                <v-toolbar-title class="text-body-1">
                    <span class="font-weight-bold">{{ recipe.name }}</span>
                    <span class="text-medium-emphasis ms-2">{{ pageLabel }}</span>
                </v-toolbar-title>
            </v-toolbar>
            <v-progress-linear :model-value="progress" color="primary" height="4"></v-progress-linear>

            <!-- running timers stay visible on every page -->
            <div v-if="timers.length" class="cook-mode__timers">
                <div v-for="timer in timers" :key="timer.key">
                    <div class="text-caption px-4 pt-1">{{ timer.label }}</div>
                    <timer :seconds="timer.seconds" @stop="removeTimer(timer.key)"></timer>
                </div>
            </div>

            <v-window v-model="page" class="flex-grow-1 cook-mode__window" :touch="true">
                <!-- ingredients first -->
                <v-window-item :value="0" class="cook-mode__page">
                    <h2 class="text-h5 mb-1">{{ $t('Ingredients') }}</h2>
                    <p class="text-medium-emphasis mb-3">{{ servingsLabel }}</p>
                    <ingredients-table v-model="ingredients" :ingredient-factor="ingredientFactor" class="cook-mode__ingredients"></ingredients-table>
                </v-window-item>

                <v-window-item v-for="(step, index) in recipe.steps" :key="step.id ?? index" :value="index + 1" class="cook-mode__page">
                    <h2 class="text-h5 mb-3">
                        {{ step.name || `${$t('Step')} ${index + 1}` }}
                    </h2>

                    <div class="d-flex flex-wrap ga-2 mb-4" v-if="(step.time ?? 0) > 0 || (step.waitingTime ?? 0) > 0">
                        <v-btn v-if="(step.time ?? 0) > 0" color="info" variant="tonal" size="large" prepend-icon="fas fa-stopwatch"
                               @click="startTimer(index, 'work', step.time!)">{{ displayDuration(step.time!) }}
                        </v-btn>
                        <v-btn v-if="(step.waitingTime ?? 0) > 0" color="secondary" variant="tonal" size="large" prepend-icon="fas fa-hourglass-half"
                               @click="startTimer(index, 'wait', step.waitingTime!)">{{ displayDuration(step.waitingTime!) }}
                        </v-btn>
                    </div>

                    <ingredients-table v-if="step.ingredients.length > 0" v-model="step.ingredients" :ingredient-factor="ingredientFactor"
                                       class="cook-mode__ingredients mb-4"></ingredients-table>

                    <div class="cook-mode__instructions markdown-body">
                        <instructions v-if="step.instructionsMarkdown" :instructions_html="step.instructionsMarkdown" :ingredient_factor="ingredientFactor"></instructions>
                    </div>
                </v-window-item>

                <!-- finish -->
                <v-window-item :value="pageCount - 1" class="cook-mode__page text-center">
                    <v-icon icon="fa-solid fa-utensils" size="64" color="primary" class="mt-8 mb-4"></v-icon>
                    <h2 class="text-h5 mb-6">{{ $t('EnjoyYourMeal') }}</h2>
                    <v-btn color="success" size="large" prepend-icon="fa-solid fa-circle-check" :loading="savingLog" :disabled="logged" @click="logCooked()">
                        {{ logged ? $t('CookedToday') : $t('MarkAsCooked') }}
                    </v-btn>
                    <div class="mt-4">
                        <v-btn variant="text" @click="dialog = false">{{ $t('Close') }}</v-btn>
                    </div>
                </v-window-item>
            </v-window>

            <div class="d-flex ga-2 pa-3 cook-mode__nav">
                <v-btn size="x-large" variant="tonal" class="flex-grow-1" prepend-icon="fa-solid fa-chevron-left" :disabled="page == 0" @click="go(-1)">
                    {{ $t('Back') }}
                </v-btn>
                <v-btn size="x-large" color="primary" variant="flat" class="flex-grow-1" append-icon="fa-solid fa-chevron-right" :disabled="page >= pageCount - 1"
                       @click="go(1)">
                    {{ $t('Next') }}
                </v-btn>
            </div>
        </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import {computed, onBeforeUnmount, PropType, ref, watch} from "vue";
import {useI18n} from "vue-i18n";
import {useWakeLock} from "@vueuse/core";
import {ApiApi, CookLog, Recipe} from "@/openapi";
import IngredientsTable from "@/components/display/IngredientsTable.vue";
import Instructions from "@/components/display/Instructions.vue";
import Timer from "@/components/display/Timer.vue";
import {useDurationDisplay} from "@/composables/useDurationDisplay";
import {ErrorMessageType, useMessageStore} from "@/stores/MessageStore";
import {addTimer, allIngredients, clampPage, cookPageCount, CookTimer} from "@/utils/cook_mode";

const props = defineProps({
    recipe: {type: Object as PropType<Recipe>, required: true},
    servings: {type: Number, required: true},
    ingredientFactor: {type: Number, required: true},
})

const dialog = defineModel<boolean>({default: false})

const {t} = useI18n()
const displayDuration = useDurationDisplay()
const {request, release} = useWakeLock()

const page = ref(0)
const timers = ref<CookTimer[]>([])
const savingLog = ref(false)
const logged = ref(false)

const pageCount = computed(() => cookPageCount(props.recipe.steps))
const progress = computed(() => pageCount.value > 1 ? page.value / (pageCount.value - 1) * 100 : 100)
const ingredients = computed(() => allIngredients(props.recipe.steps))
const servingsLabel = computed(() => `${props.servings} ${props.recipe.servingsText || t('Servings')}`)

const pageLabel = computed(() => {
    if (page.value == 0) return t('Ingredients')
    if (page.value >= pageCount.value - 1) return t('Done')
    return `${t('Step')} ${page.value} / ${pageCount.value - 2}`
})

watch(dialog, (open) => {
    if (open) {
        page.value = 0
        request('screen').catch(() => {
            // screen wake lock not available (e.g. no permission), cooking works without it
        })
        window.addEventListener('keydown', onKey)
    } else {
        window.removeEventListener('keydown', onKey)
    }
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKey)
    release()
})

function go(delta: number) {
    page.value = clampPage(page.value + delta, pageCount.value)
}

function onKey(e: KeyboardEvent) {
    if (e.key == 'ArrowRight') go(1)
    if (e.key == 'ArrowLeft') go(-1)
}

function startTimer(stepIndex: number, kind: 'work' | 'wait', minutes: number) {
    const label = `${t('Step')} ${stepIndex + 1} · ${kind == 'work' ? t('WorkingTime') : t('WaitingTime')}`
    timers.value = addTimer(timers.value, {key: `${stepIndex}-${kind}`, label, seconds: minutes * 60})
}

function removeTimer(key: string) {
    timers.value = timers.value.filter(t => t.key != key)
}

/**
 * log the recipe as cooked now with the servings shown in the cook mode
 */
function logCooked() {
    savingLog.value = true
    new ApiApi().apiCookLogCreate({cookLog: {recipe: props.recipe.id!, servings: props.servings, createdAt: new Date()} as CookLog}).then(() => {
        logged.value = true
    }).catch(err => {
        useMessageStore().addError(ErrorMessageType.CREATE_ERROR, err)
    }).finally(() => {
        savingLog.value = false
    })
}
</script>

<style scoped>
.cook-mode__card {
    border: none !important;
    padding-top: env(safe-area-inset-top);
}

.cook-mode__window {
    overflow-y: auto;
}

.cook-mode__page {
    padding: 16px 20px 24px;
    width: 100%;
    max-width: 820px;
    box-sizing: border-box;
    margin: 0 auto;
}

.cook-mode__instructions {
    font-size: 1.25rem;
    line-height: 1.6;
}

.cook-mode__ingredients :deep(td) {
    font-size: 1.1rem;
    height: 44px;
}

.cook-mode__timers {
    max-height: 30vh;
    overflow-y: auto;
}

.cook-mode__nav {
    padding-bottom: calc(12px + env(safe-area-inset-bottom)) !important;
    border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
