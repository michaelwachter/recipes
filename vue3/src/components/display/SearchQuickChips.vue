<template>
    <!-- fork: one scrollable row of quick filters above the results (idea from DSchreyer/recipes) -->
    <div class="search-quick-chips">
        <v-chip v-for="chip in timeChips" :key="chip.minutes" :variant="workingTimeLte == chip.minutes ? 'flat' : 'outlined'"
                :color="workingTimeLte == chip.minutes ? 'primary' : undefined" :closable="workingTimeLte == chip.minutes"
                prepend-icon="far fa-clock" @click="toggleTime(chip.minutes)" @click:close="toggleTime(chip.minutes)"
                :aria-label="workingTimeLte == chip.minutes ? $t('QuickFilterActive', {filter: chip.label}) : chip.label">
            {{ chip.label }}
        </v-chip>
        <v-chip :variant="ratingGte == 4 ? 'flat' : 'outlined'" :color="ratingGte == 4 ? 'primary' : undefined" :closable="ratingGte == 4"
                prepend-icon="fa-solid fa-star" @click="toggleRating()" @click:close="toggleRating()">
            4+
        </v-chip>
        <v-chip v-for="k in keywords" :key="k.id" :variant="isKeywordActive(k.id!) ? 'flat' : 'outlined'"
                :color="isKeywordActive(k.id!) ? 'primary' : undefined" :closable="isKeywordActive(k.id!)"
                @click="toggleKeyword(k.id!)" @click:close="toggleKeyword(k.id!)">
            {{ k.label ?? k.name }}
        </v-chip>
    </div>
</template>

<script setup lang="ts">
import {computed, onMounted, ref} from "vue";
import {useI18n} from "vue-i18n";
import {ApiApi, Keyword} from "@/openapi";

const {t} = useI18n()

/** maximum working time in minutes, undefined when the filter is off */
const workingTimeLte = defineModel<number | undefined>('workingTimeLte')
/** minimum rating, undefined when the filter is off */
const ratingGte = defineModel<number | undefined>('ratingGte')
/** keyword ids of which a recipe needs at least one */
const keywordIds = defineModel<number[]>('keywords', {default: []})

const emit = defineEmits(['change'])

const timeChips = computed(() => [20, 30, 45].map(minutes => ({minutes, label: t('UpToMinutes', {minutes})})))

const keywords = ref<Keyword[]>([])

onMounted(() => {
    // the space's keywords, the ones used most first, so the row starts with what matters
    new ApiApi().apiKeywordList({pageSize: 100}).then(r => {
        keywords.value = (r.results ?? [])
            .filter(k => (k.numchild ?? 0) == 0)
            .sort((a, b) => ((b as any).numrecipe ?? 0) - ((a as any).numrecipe ?? 0) || (a.name ?? '').localeCompare(b.name ?? ''))
            .slice(0, 12)
    }).catch(() => keywords.value = [])
})

function toggleTime(minutes: number) {
    workingTimeLte.value = workingTimeLte.value == minutes ? undefined : minutes
    emit('change')
}

function toggleRating() {
    ratingGte.value = ratingGte.value == 4 ? undefined : 4
    emit('change')
}

function isKeywordActive(id: number) {
    return keywordIds.value.includes(id)
}

function toggleKeyword(id: number) {
    keywordIds.value = isKeywordActive(id) ? keywordIds.value.filter(k => k != id) : [...keywordIds.value, id]
    emit('change')
}
</script>

<style scoped>
.search-quick-chips {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-block: 4px;
    scrollbar-width: none;
}

.search-quick-chips::-webkit-scrollbar {
    display: none;
}

.search-quick-chips > * {
    flex: 0 0 auto;
}
</style>
