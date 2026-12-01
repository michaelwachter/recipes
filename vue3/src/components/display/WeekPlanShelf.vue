<template>
    <!-- fork: "Diese Woche", the planned recipes of the next seven days as one scrollable shelf -->
    <v-row justify="space-between" align="center">
        <v-col>
            <h4 class="cursor-pointer" @click="router.push({name: 'MealPlanPage'})">
                <i class="fa-solid fa-calendar-week fa-fw"></i> {{ $t('ThisWeek') }}
                <span class="ms-2 text-body-2">{{ $t('More') }} <i class="fa-solid fa-chevron-right"></i></span>
            </h4>
        </v-col>
        <v-col cols="auto">
            <v-btn size="small" variant="tonal" color="primary" prepend-icon="fa-solid fa-dice">
                {{ $t('RecipeRaffle') }}
                <recipe-raffle-dialog></recipe-raffle-dialog>
            </v-btn>
        </v-col>
    </v-row>
    <template v-if="days.length > 0">
        <div class="week-plan-shelf mt-2 mb-4">
            <template v-for="day in days" :key="day.date.toISODate()">
                <div v-for="entry in day.entries" :key="`${day.date.toISODate()}-${entry.id}`" class="week-plan-shelf__item">
                    <div class="text-caption text-medium-emphasis mb-1">
                        {{ day.date.toLocaleString({weekday: 'short', day: 'numeric', month: 'numeric'}) }} · {{ entry.mealType?.name }}
                    </div>
                    <recipe-card v-if="entry.recipe" :recipe="entry.recipe" :show-keywords="false" :show-menu="false" :servings="entry.servings"
                                 height="13vh"></recipe-card>
                    <v-card v-else variant="tonal" class="pa-3 week-plan-shelf__note">
                        <i class="fa-solid fa-note-sticky me-1"></i> {{ entry.title }}
                    </v-card>
                </div>
            </template>
        </div>
    </template>
</template>

<script setup lang="ts">
import {computed, onMounted} from "vue";
import {useUserPreferenceStore} from "@/stores/UserPreferenceStore";
import {DateTime} from "luxon";
import {useRouter} from "vue-router";
import RecipeCard from "@/components/display/RecipeCard.vue";
import RecipeRaffleDialog from "@/components/dialogs/RecipeRaffleDialog.vue";
import {useMealPlanStore} from "@/stores/MealPlanStore";
import {groupPlansByDay} from "@/utils/week_plan";

const router = useRouter()

onMounted(() => {
    // the meal plan window on the start page loads the next days into the store, only load them here when it is hidden
    if (!useUserPreferenceStore().deviceSettings.start_showMealPlan) {
        useMealPlanStore().refreshFromAPI(DateTime.now().toJSDate(), DateTime.now().plus({days: 7}).toJSDate())
    }
})

const days = computed(() => groupPlansByDay(useMealPlanStore().planList, DateTime.now(), 7))
</script>

<style scoped>
.week-plan-shelf {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
}

.week-plan-shelf::-webkit-scrollbar {
    display: none;
}

.week-plan-shelf__item {
    flex: 0 0 44%;
    max-width: 220px;
    scroll-snap-align: start;
}

.week-plan-shelf__note {
    min-height: 13vh;
}
</style>
