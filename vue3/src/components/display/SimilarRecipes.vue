<template>
    <!-- fork: "Passt dazu", recipes sharing the most keywords with this one (idea from DSchreyer/recipes) -->
    <v-card v-if="picks.length" variant="flat" class="similar-recipes">
        <v-card-title class="text-h6">{{ $t('GoesWellWith') }}</v-card-title>
        <v-card-subtitle v-if="reason">{{ reason }}</v-card-subtitle>
        <v-card-text>
            <v-row dense>
                <v-col cols="6" md="3" v-for="pick in picks" :key="pick.id" class="pa-0 pb-2">
                    <recipe-card :recipe="pick" :show-keywords="false" :show-menu="false" height="12vh"></recipe-card>
                </v-col>
            </v-row>
        </v-card-text>
    </v-card>
</template>

<script setup lang="ts">
import {onMounted, ref, watch} from "vue";
import {ApiApi, Recipe, RecipeOverview} from "@/openapi";
import RecipeCard from "@/components/display/RecipeCard.vue";
import {rankBySharedKeywords} from "@/utils/similar_recipes";

const props = defineProps({
    recipe: {type: Object as () => Recipe, required: true},
    count: {type: Number, default: 4},
})

const picks = ref<RecipeOverview[]>([])
const reason = ref('')

/**
 * load candidates that share at least one keyword and keep the ones with the largest overlap
 */
function load() {
    picks.value = []
    reason.value = ''
    const keywordIds = (props.recipe.keywords ?? []).map(k => k.id as number).filter(id => id != undefined)
    if (!props.recipe.id || keywordIds.length == 0) return

    new ApiApi().apiRecipeList({keywords: keywordIds, pageSize: 40}).then(response => {
        const ranked = rankBySharedKeywords(props.recipe, response.results ?? []).slice(0, props.count)
        picks.value = ranked.map(r => r.recipe)
        // name the keywords the best match shares, so the list explains itself
        reason.value = ranked.length ? ranked[0].shared.slice(0, 3).join(' · ') : ''
    }).catch(() => {
        picks.value = []
    })
}

onMounted(load)
watch(() => props.recipe.id, load)
</script>
