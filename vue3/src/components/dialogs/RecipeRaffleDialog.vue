<template>
    <!-- fork: draw random recipes, swap single ones, then put them into the meal plan (idea from Alex-Delaveau/recipes) -->
    <v-dialog max-width="600px" :activator="props.activator" v-model="dialog" :fullscreen="mobile" scrollable>
        <v-card :loading="loading">
            <v-closable-card-title v-model="dialog" :title="$t('RecipeRaffle')" icon="fa-solid fa-dice"></v-closable-card-title>

            <v-card-text>
                <v-row dense>
                    <v-col cols="6">
                        <v-number-input :label="$t('Recipes')" v-model="count" :min="1" :max="14" control-variant="split" hide-details></v-number-input>
                    </v-col>
                    <v-col cols="6">
                        <v-number-input :label="$t('Servings')" v-model="servings" :min="1" control-variant="split" hide-details></v-number-input>
                    </v-col>
                    <v-col cols="12">
                        <v-model-select model="Keyword" v-model="keywordIds" multiple chips :return-object="false" hide-details></v-model-select>
                    </v-col>
                    <v-col cols="12">
                        <v-checkbox v-model="onlyGood" :label="$t('OnlyWellRated')" hide-details density="compact"></v-checkbox>
                    </v-col>
                </v-row>

                <v-btn block color="primary" variant="tonal" prepend-icon="fa-solid fa-dice" class="mt-2" @click="draw()" :loading="loading">
                    {{ pool.picks.length ? $t('DrawAgain') : $t('Draw') }}
                </v-btn>

                <v-list v-if="pool.picks.length" class="mt-2" density="comfortable">
                    <v-list-item v-for="(recipe, i) in pool.picks" :key="`${i}-${recipe.id}`" :title="recipe.name" :subtitle="dayLabel(i)">
                        <template #prepend>
                            <v-avatar :image="recipe.image ?? undefined" color="surface-variant">
                                <v-icon v-if="!recipe.image" icon="fa-solid fa-utensils" size="small"></v-icon>
                            </v-avatar>
                        </template>
                        <template #append>
                            <v-btn icon="fa-solid fa-rotate" variant="plain" :disabled="pool.rest.length == 0" @click="pool = redraw(pool, i)"
                                   :aria-label="$t('Redraw') + ' ' + recipe.name"></v-btn>
                            <v-btn icon="$delete" variant="plain" @click="removePick(i)" :aria-label="$t('Delete') + ' ' + recipe.name"></v-btn>
                        </template>
                    </v-list-item>
                </v-list>
                <p v-else-if="drawn && !loading" class="text-medium-emphasis mt-2">{{ $t('search_no_recipes') }}</p>

                <template v-if="pool.picks.length">
                    <v-divider class="mb-3"></v-divider>
                    <v-model-select model="MealType" v-model="mealType" :label="$t('Meal_Type')"></v-model-select>
                    <v-date-input :label="$t('Start')" v-model="startDate" prepend-icon="" prepend-inner-icon="$calendar"
                                  :first-day-of-week="useUserPreferenceStore().deviceSettings.mealplan_startingDayOfWeek"></v-date-input>
                    <v-checkbox v-model="addShopping" :label="$t('AddToShopping')" hide-details density="compact"></v-checkbox>
                </template>
            </v-card-text>
            <v-card-actions>
                <v-btn v-if="!mobile" @click="dialog = false">{{ $t('Cancel') }}</v-btn>
                <v-btn color="create" variant="flat" prepend-icon="$create" :block="mobile" :disabled="pool.picks.length == 0 || mealType == null"
                       :loading="saving" @click="savePlan()">
                    {{ $t('ToMealPlan') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import {onMounted, ref} from "vue";
import {useDisplay} from "vuetify";
import {VDateInput} from 'vuetify/labs/VDateInput'
import {DateTime} from "luxon";
import {ApiApi, MealPlan, MealType, RecipeOverview} from "@/openapi";
import VClosableCardTitle from "@/components/dialogs/VClosableCardTitle.vue";
import VModelSelect from "@/components/inputs/VModelSelect.vue";
import {useUserPreferenceStore} from "@/stores/UserPreferenceStore";
import {useMealPlanStore} from "@/stores/MealPlanStore";
import {ErrorMessageType, PreparedMessage, useMessageStore} from "@/stores/MessageStore";
import {drawRecipes, RafflePool, redraw} from "@/utils/recipe_raffle";

const props = defineProps({
    activator: {type: String, default: 'parent'},
})

const {mobile} = useDisplay()

const dialog = defineModel<boolean>({default: false})
const loading = ref(false)
const saving = ref(false)
const drawn = ref(false)

const count = ref(5)
const servings = ref(2)
const keywordIds = ref([] as number[])
const onlyGood = ref(false)

const pool = ref<RafflePool<RecipeOverview>>({picks: [], rest: []})

const mealType = ref<MealType | null>(null)
const startDate = ref<Date>(DateTime.now().plus({days: 1}).startOf('day').toJSDate())
const addShopping = ref<boolean>(useUserPreferenceStore().userSettings.mealplanAutoaddShopping ?? false)

onMounted(() => {
    // preselect the last meal of the day (usually dinner), the one cooked fresh
    new ApiApi().apiMealTypeList({pageSize: 100}).then(r => {
        const types = [...(r.results ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        if (mealType.value == null && types.length) mealType.value = types[types.length - 1]
    }).catch(() => {
    })
})

/**
 * day the pick at the given position is planned for
 */
function dayLabel(index: number) {
    return DateTime.fromJSDate(startDate.value).plus({days: index}).toLocaleString({weekday: 'long', day: 'numeric', month: 'numeric'})
}

/**
 * load a random selection, three times as many as needed so single picks can be swapped
 */
function draw() {
    loading.value = true
    new ApiApi().apiRecipeList({
        random: 'true',
        pageSize: count.value * 3,
        keywords: keywordIds.value.length ? keywordIds.value : undefined,
        rating: onlyGood.value ? 4 : undefined,
    }).then(r => {
        pool.value = drawRecipes(r.results ?? [], count.value)
    }).catch(err => {
        useMessageStore().addError(ErrorMessageType.FETCH_ERROR, err)
    }).finally(() => {
        drawn.value = true
        loading.value = false
    })
}

function removePick(index: number) {
    pool.value = {picks: pool.value.picks.filter((_, i) => i != index), rest: pool.value.rest}
}

/**
 * one meal plan entry per pick on consecutive days, starting at the chosen date
 */
function savePlan() {
    if (mealType.value == null) return
    saving.value = true
    const api = new ApiApi()
    const requests = pool.value.picks.map((recipe, i) => {
        const day = DateTime.fromJSDate(startDate.value).plus({days: i}).toJSDate()
        return api.apiMealPlanCreate({
            mealPlan: {
                recipe: recipe, servings: servings.value, fromDate: day, toDate: day, mealType: mealType.value!, addshopping: addShopping.value,
            } as MealPlan
        })
    })
    Promise.all(requests).then(() => {
        useMessageStore().addPreparedMessage(PreparedMessage.CREATE_SUCCESS)
        useMealPlanStore().refreshLastUpdatedPeriod()
        pool.value = {picks: [], rest: []}
        drawn.value = false
        dialog.value = false
    }).catch(err => {
        useMessageStore().addError(ErrorMessageType.CREATE_ERROR, err)
    }).finally(() => {
        saving.value = false
    })
}
</script>
