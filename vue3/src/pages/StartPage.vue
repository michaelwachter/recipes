<template>
    <v-container>
        <horizontal-meal-plan-window v-if="useUserPreferenceStore().deviceSettings.start_showMealPlan"></horizontal-meal-plan-window>
        <week-plan-shelf></week-plan-shelf>

        <v-card v-if="totalRecipes == 0" class="mt-5 mb-5">
            <v-card-title class="text-center"><i class="fa-solid fa-eye-slash"></i> {{ $t('search_no_recipes') }}</v-card-title>
            <v-card-text>
                <v-card
                    :title="$t('Create Recipe')"
                    variant="outlined"
                    :to="{name: 'ModelEditPage', params: {model: 'Recipe'}}"
                    prepend-icon="$recipes"
                    append-icon="fa-solid fa-arrow-right"
                    class="mb-4">
                    <template #subtitle>
                        <p class="text-wrap">
                            {{ $t('CreateFirstRecipe') }}
                        </p>
                    </template>
                </v-card>

                <v-card
                    :title="$t('Import')"
                    variant="outlined"
                    :to="{name: 'RecipeImportPage', params: {}}"
                    prepend-icon="$import"
                    append-icon="fa-solid fa-arrow-right">
                    <template #subtitle>
                        <p class="text-wrap">
                            {{ $t('ImportFirstRecipe') }}
                        </p>
                    </template>
                </v-card>
            </v-card-text>
        </v-card>
        <template v-if="totalRecipes > 0">
            <!-- fork: quick questions that open the search with fitting filters (idea from DSchreyer/recipes) -->
            <div class="text-subtitle-1 mt-2 mb-1">{{ $t('WhatToCook') }}</div>
            <div class="start-quick-questions mb-2">
                <v-chip v-for="q in quickQuestions" :key="q.label" :prepend-icon="q.icon" variant="tonal" color="primary"
                        :to="{name: 'SearchPage', query: q.query}">{{ q.label }}</v-chip>
            </div>
            <horizontal-recipe-scroller :skeletons="4" mode="recent" v-if="totalRecipes > 10"></horizontal-recipe-scroller>
            <horizontal-recipe-scroller :skeletons="4" mode="new" v-if="totalRecipes > 10"></horizontal-recipe-scroller>
            <horizontal-recipe-scroller :skeletons="4" mode="keyword" v-if="totalRecipes > 10"></horizontal-recipe-scroller>
            <horizontal-recipe-scroller :skeletons="4" mode="random" v-if="totalRecipes > 0"></horizontal-recipe-scroller>
            <horizontal-recipe-scroller :skeletons="4" mode="created_by" v-if="totalRecipes > 10"></horizontal-recipe-scroller>
            <horizontal-recipe-scroller :skeletons="2" mode="rating" v-if="totalRecipes > 10"></horizontal-recipe-scroller>
            <!-- fork: shelves from the cook log instead of a second keyword and random shelf -->
            <horizontal-recipe-scroller :skeletons="4" mode="cooked" v-if="totalRecipes > 0"></horizontal-recipe-scroller>
            <horizontal-recipe-scroller :skeletons="4" mode="forgotten" v-if="totalRecipes > 0"></horizontal-recipe-scroller>

            <v-row>
                <v-col class="text-center">
                    <v-btn size="x-large" rounded="xl" prepend-icon="$search" variant="tonal" :to="{name: 'SearchPage', params: {query: ''}}">{{ $t('View_Recipes') }}</v-btn>
                </v-col>
            </v-row>

        </template>


    </v-container>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from "vue"
import {useI18n} from "vue-i18n"
import {ApiApi} from "@/openapi"
import HorizontalRecipeScroller from "@/components/display/HorizontalRecipeWindow.vue"
import HorizontalMealPlanWindow from "@/components/display/HorizontalMealPlanWindow.vue"
import WeekPlanShelf from "@/components/display/WeekPlanShelf.vue"
import SearchPage from "@/pages/SearchPage.vue";
import {useUserPreferenceStore} from "@/stores/UserPreferenceStore";
import {useRouter} from "vue-router";

const {t} = useI18n()

const totalRecipes = ref(-1)

const quickQuestions = computed(() => [
    {label: t('UpToMinutes', {minutes: 20}), icon: 'far fa-clock', query: {workingTimeLte: '20'}},
    {label: t('UpToMinutes', {minutes: 30}), icon: 'far fa-clock', query: {workingTimeLte: '30'}},
    {label: t('QuickAndGood'), icon: 'fa-solid fa-star', query: {workingTimeLte: '30', ratingGte: '4'}},
    {label: t('NotCookedInAWhile'), icon: 'fa-solid fa-clock-rotate-left', query: {sortOrder: 'lastcooked'}},
    {label: t('SurpriseMe'), icon: 'fa-solid fa-dice', query: {sortOrder: 'random'}},
])

onMounted(() => {
    const api = new ApiApi()

    api.apiRecipeList({pageSize: 1}).then((r) => {
        totalRecipes.value = r.count
    })
})
</script>

<style scoped>
.start-quick-questions {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-block: 4px;
    scrollbar-width: none;
}

.start-quick-questions::-webkit-scrollbar {
    display: none;
}

.start-quick-questions > * {
    flex: 0 0 auto;
}
</style>
