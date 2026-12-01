<template>
    <v-card>
        <v-card-title>
            <v-row>
                <v-col>
                    <span v-if="step.name">{{ step.name }}</span>
                    <span v-else>{{ $t('Step') }} {{ props.stepNumber }}</span>
                </v-col>
                <v-col class="text-right">
                    <v-btn-group density="compact" variant="tonal" class="d-print-none">
                        <v-btn size="small" color="info" v-if="step.time != undefined && step.time > 0" @click="timerRunning = true"><i
                            class="fas fa-stopwatch mr-1 fa-fw"></i> {{ displayDuration(step.time) }}
                        </v-btn>
                        <!-- fork: waiting time per step, tapping starts a timer for it -->
                        <v-btn size="small" color="secondary" v-if="step.waitingTime != undefined && step.waitingTime > 0" @click="waitingTimerRunning = true"
                               :aria-label="$t('WaitingTime') + ' ' + step.waitingTime"><i class="fas fa-hourglass-half mr-1 fa-fw"></i> {{ step.waitingTime }}
                        </v-btn>
                        <v-btn size="small" color="success" v-if="hasDetails" @click="stepChecked = !stepChecked"><i class="fas fa-fw"
                                                                                                                     :class="{'fa-check': !stepChecked, 'fa-times': stepChecked}"></i>
                        </v-btn>
                    </v-btn-group>
                </v-col>
            </v-row>
        </v-card-title>
        <template v-if="!stepChecked">
            <timer :seconds="step.time != undefined ? step.time*60 : 0" @stop="timerRunning = false" v-if="timerRunning"></timer>
            <timer :seconds="step.waitingTime != undefined ? step.waitingTime*60 : 0" @stop="waitingTimerRunning = false" v-if="waitingTimerRunning"></timer>
            <v-card-text v-if="step.ingredients.length > 0 || step.instruction != ''">
                <v-row>
                    <v-col :cols="(useUserPreferenceStore().isPrintMode) ? 6 : 12" md="6" v-if="step.ingredients.length > 0 && (step.showIngredientsTable || step.show_ingredients_table)">
                        <ingredients-table v-model="step.ingredients" :ingredient-factor="ingredientFactor"></ingredients-table>
                    </v-col>
                    <v-col :cols="(useUserPreferenceStore().isPrintMode) ? 6 : 12" md="6" class="markdown-body">
                        <instructions :instructions_html="step.instructionsMarkdown" :ingredient_factor="ingredientFactor"
                                      v-if="step.instructionsMarkdown != undefined"></instructions>
                        <!-- sub recipes dont have a correct schema, thus they use different variable naming -->
                        <instructions :instructions_html="step.instructions_markdown" :ingredient_factor="ingredientFactor" v-else></instructions>
                    </v-col>
                </v-row>
            </v-card-text>

            <template v-if="step.stepRecipe">
                <v-card class="ma-2 border-md">
                    <v-card-title>
                        <v-icon icon="$recipes"></v-icon>
                        {{ step.stepRecipeData.name }}
                        <v-btn icon="fa-solid fa-up-right-from-square" size="x-small" :to="{name: 'RecipeViewPage', params: {id: step.stepRecipeData.id}}" target="_blank" variant="plain"></v-btn>
                    </v-card-title>
                    <v-card-text class="mt-1" v-for="(subRecipeStep, subRecipeStepIndex) in step.stepRecipeData.steps" :key="subRecipeStep.id">
                        <step-view v-model="step.stepRecipeData.steps[subRecipeStepIndex]" :step-number="subRecipeStepIndex+1" :ingredientFactor="ingredientFactor"></step-view>
                    </v-card-text>
                </v-card>
            </template>
            <v-card-text v-if="stepVideos.length > 0" class="pt-0">
                <video-player v-for="v in stepVideos" :key="v" :url="v"></video-player>
            </v-card-text>
            <template v-if="step.file">
                <v-img :src="step.file.preview" v-if="step.file.preview"></v-img>
                <v-card-text v-else-if="fileVideoUrl" class="pt-0">
                    <video-player :url="fileVideoUrl" is-file :title="step.file.name"></video-player>
                </v-card-text>
                <a :href="step.file.fileDownload" v-else>{{ $t('Download') }}</a>
            </template>
        </template>

    </v-card>
</template>

<script setup lang="ts">
import {computed, defineComponent, PropType, ref} from 'vue'
import IngredientsTable from "@/components/display/IngredientsTable.vue";
import {Step} from "@/openapi";

import Instructions from "@/components/display/Instructions.vue";
import Timer from "@/components/display/Timer.vue";
import {useUserPreferenceStore} from "@/stores/UserPreferenceStore.ts";
import VideoPlayer from "@/components/display/VideoPlayer.vue";
import {findVideoUrls, parseVideoUrl} from "@/utils/video_utils";
import {useDurationDisplay} from "@/composables/useDurationDisplay.ts";

const displayDuration = useDurationDisplay()

const step = defineModel<Step>({required: true})

const props = defineProps({
    stepNumber: {
        type: Number,
        required: false,
        default: 1
    },
    ingredientFactor: {
        type: Number,
        required: true,
    },
})

const timerRunning = ref(false)
const waitingTimerRunning = ref(false)
const stepChecked = ref(false)

/**
 * videos of this step: the explicit video url of the step followed by video links found in the instruction text
 * (sub recipes dont have a correct schema, thus they use snake case variable naming)
 */
const stepVideos = computed(() => {
    const urls: string[] = []
    const seen = new Set<string>()
    const explicitUrl = step.value.videoUrl ?? (step.value as any).video_url
    const candidates = [parseVideoUrl(explicitUrl), ...findVideoUrls(step.value.instruction)]
    candidates.forEach(v => {
        if (v != null && !seen.has(v.embedUrl)) {
            seen.add(v.embedUrl)
            urls.push(v.url)
        }
    })
    return urls
})

/**
 * direct media url of the attached file if it is a video
 */
const fileVideoUrl = computed(() => {
    return step.value.file?.video ?? ''
})

const hasDetails = computed(() => {
    return step.value.ingredients.length > 0 || (step.value.instruction != undefined && step.value.instruction.length > 0) || step.value.stepRecipeData != undefined || step.value.file != undefined || stepVideos.value.length > 0
})

</script>

<style scoped>

</style>