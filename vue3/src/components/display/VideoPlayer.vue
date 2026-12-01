<template>
    <div class="tandoor-video d-print-none" :class="{'tandoor-video--portrait': video.portrait}" v-if="video">
        <div class="tandoor-video__frame">
            <!-- uploaded / direct video files are played with the native player -->
            <video v-if="video.provider == 'file'" :src="video.embedUrl" controls playsinline preload="metadata"></video>

            <!-- external providers are only loaded after a click so no data is sent to third parties before the user decides to watch -->
            <iframe v-else-if="loaded" :src="video.embedUrl" :title="title ?? $t('Video')"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

            <button v-else type="button" class="tandoor-video__consent" @click="loaded = true" :aria-label="$t('LoadVideo')">
                <span class="tandoor-video__play"><v-icon icon="fa-solid fa-play" size="small"></v-icon></span>
                <span class="tandoor-video__label">{{ $t('LoadVideo') }}</span>
                <span class="tandoor-video__hint">{{ $t('VideoPrivacyHint', {provider: video.providerName}) }}</span>
            </button>
        </div>
        <div class="tandoor-video__meta" v-if="video.provider != 'file'">
            <a :href="video.url" target="_blank" rel="noopener noreferrer">
                <v-icon icon="fa-solid fa-up-right-from-square" size="x-small" class="me-1"></v-icon>
                {{ $t('OpenVideoExternally', {provider: video.providerName}) }}
            </a>
        </div>
    </div>
</template>

<script setup lang="ts">
import {computed, ref, watch} from 'vue'
import {parseVideoUrl} from "@/utils/video_utils";

const props = defineProps({
    /** any supported video url (YouTube, Vimeo, link to a video file) */
    url: {type: String, required: true},
    /** set to true if the url is known to be a video file (e.g. uploaded file) even if the extension is missing */
    isFile: {type: Boolean, default: false},
    title: {type: String, required: false},
})

const loaded = ref(false)

const video = computed(() => {
    if (props.isFile) {
        return {provider: 'file', providerName: '', url: props.url, embedUrl: props.url, portrait: false}
    }
    return parseVideoUrl(props.url)
})

watch(() => props.url, () => {
    loaded.value = false
})
</script>

<style scoped>
.tandoor-video {
    width: 100%;
    margin: 8px 0;
}

.tandoor-video__frame {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border-radius: 12px;
    overflow: hidden;
    background: #111;
}

.tandoor-video--portrait .tandoor-video__frame {
    aspect-ratio: 9 / 16;
    max-width: min(100%, 360px, calc(70vh * 9 / 16));
    margin: 0 auto;
}

.tandoor-video__frame iframe,
.tandoor-video__frame video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
    background: #000;
}

.tandoor-video__consent {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 16px;
    width: 100%;
    color: #fff;
    text-align: center;
    cursor: pointer;
    background: radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.12), rgba(0, 0, 0, 0) 60%), linear-gradient(135deg, #1f2a30, #0d1114);
    transition: filter 0.2s ease;
}

.tandoor-video__consent:hover,
.tandoor-video__consent:focus-visible {
    filter: brightness(1.15);
}

.tandoor-video__play {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.92);
    color: #111;
    padding-left: 3px;
    transition: transform 0.2s ease;
}

.tandoor-video__consent:hover .tandoor-video__play {
    transform: scale(1.08);
}

.tandoor-video__label {
    font-weight: 600;
}

.tandoor-video__hint {
    font-size: 0.75rem;
    opacity: 0.75;
    max-width: 320px;
}

.tandoor-video__meta {
    margin-top: 4px;
    font-size: 0.8rem;
    text-align: right;
}

.tandoor-video__meta a {
    color: inherit;
    opacity: 0.75;
    text-decoration: none;
}

.tandoor-video__meta a:hover {
    opacity: 1;
    text-decoration: underline;
}

@media (prefers-reduced-motion: reduce) {
    .tandoor-video__consent,
    .tandoor-video__play {
        transition: none;
    }
}
</style>
