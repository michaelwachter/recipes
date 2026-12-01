<template>
    <!-- fork: crop and rotate a recipe photo before it is uploaded (idea from smilerz/recipes and Alex-Delaveau/recipes) -->
    <v-dialog v-model="dialog" max-width="700px" :fullscreen="mobile" @after-enter="startCropper()" @after-leave="destroyCropper()">
        <v-card>
            <v-closable-card-title v-model="dialog" :title="$t('CropImage')" icon="fa-solid fa-crop-simple"></v-closable-card-title>
            <v-card-text>
                <div class="image-crop-area">
                    <img ref="imgRef" :src="src" alt="" class="image-crop-source" crossorigin="anonymous">
                </div>
                <div class="d-flex flex-wrap ga-2 mt-3 align-center">
                    <v-btn-toggle v-model="aspect" density="comfortable" variant="outlined" divided mandatory @update:model-value="applyAspect()">
                        <v-btn :value="4/3">4:3</v-btn>
                        <v-btn :value="1">1:1</v-btn>
                        <v-btn :value="0">{{ $t('Free') }}</v-btn>
                    </v-btn-toggle>
                    <v-spacer></v-spacer>
                    <v-btn icon="fa-solid fa-rotate-right" variant="tonal" size="small" @click="rotate()" :aria-label="$t('Rotate')"></v-btn>
                </div>
            </v-card-text>
            <v-card-actions>
                <v-btn @click="skip()">{{ $t('UseUncropped') }}</v-btn>
                <v-spacer></v-spacer>
                <v-btn color="primary" variant="flat" prepend-icon="fa-solid fa-check" :loading="working" @click="apply()">{{ $t('Apply') }}</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>

<script setup lang="ts">
import {ref} from "vue";
import {useDisplay} from "vuetify";
import type CropperType from "cropperjs";
import VClosableCardTitle from "@/components/dialogs/VClosableCardTitle.vue";
import {cropOutputSize, croppedFileName} from "@/utils/image_crop";

const props = defineProps({
    /** object url or same origin url of the photo */
    src: {type: String, required: true},
    /** name of the original file, used for the cropped one */
    fileName: {type: String, default: 'image.jpg'},
})

const emit = defineEmits<{
    /** the cropped photo as a jpeg file */
    'cropped': [file: File],
    /** the user kept the photo as it is */
    'skip': [],
}>()

const dialog = defineModel<boolean>({default: false})
const {mobile} = useDisplay()

const imgRef = ref<HTMLImageElement | null>(null)
const aspect = ref(4 / 3)
const working = ref(false)
let cropper: CropperType | null = null

const TEMPLATE = `
<cropper-canvas background>
  <cropper-image rotatable scalable translatable></cropper-image>
  <cropper-shade hidden></cropper-shade>
  <cropper-handle action="select" plain></cropper-handle>
  <cropper-selection initial-coverage="0.9" movable resizable outlined>
    <cropper-grid role="grid" covered></cropper-grid>
    <cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle>
    <cropper-handle action="n-resize"></cropper-handle>
    <cropper-handle action="e-resize"></cropper-handle>
    <cropper-handle action="s-resize"></cropper-handle>
    <cropper-handle action="w-resize"></cropper-handle>
    <cropper-handle action="ne-resize"></cropper-handle>
    <cropper-handle action="nw-resize"></cropper-handle>
    <cropper-handle action="se-resize"></cropper-handle>
    <cropper-handle action="sw-resize"></cropper-handle>
  </cropper-selection>
</cropper-canvas>`

/**
 * load cropperjs only when a photo is cropped, it is not needed anywhere else
 */
async function startCropper() {
    destroyCropper()
    const Cropper = (await import("cropperjs")).default
    if (!imgRef.value) return
    cropper = new Cropper(imgRef.value, {template: TEMPLATE})
    cropper.getCropperImage()?.$ready().then(() => applyAspect())
}

function destroyCropper() {
    cropper?.destroy()
    cropper = null
}

function applyAspect() {
    const selection = cropper?.getCropperSelection()
    if (!selection) return
    selection.aspectRatio = aspect.value > 0 ? aspect.value : NaN
    selection.initialAspectRatio = aspect.value > 0 ? aspect.value : NaN
    selection.$reset()
}

function rotate() {
    cropper?.getCropperImage()?.$rotate('90deg')
    cropper?.getCropperImage()?.$center('contain')
    applyAspect()
}

function skip() {
    emit('skip')
    dialog.value = false
}

/**
 * render the selection at the photo's own resolution and hand it back as a jpeg file
 */
async function apply() {
    const selection = cropper?.getCropperSelection()
    const image = cropper?.getCropperImage()
    if (!selection || !image || !imgRef.value) return
    working.value = true
    try {
        const shownWidth = image.getBoundingClientRect().width
        const scale = shownWidth > 0 ? Math.max(imgRef.value.naturalWidth, imgRef.value.naturalHeight) / Math.max(shownWidth, image.getBoundingClientRect().height) : 1
        const size = cropOutputSize(selection.width, selection.height, scale)
        const canvas = await selection.$toCanvas(size)
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9))
        if (blob) {
            emit('cropped', new File([blob], croppedFileName(props.fileName), {type: 'image/jpeg'}))
            dialog.value = false
        }
    } finally {
        working.value = false
    }
}
</script>

<style scoped>
.image-crop-area {
    height: min(60vh, 480px);
}

.image-crop-area :deep(cropper-canvas) {
    height: 100%;
}

.image-crop-source {
    max-width: 100%;
    display: block;
}
</style>
