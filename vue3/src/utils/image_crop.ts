/**
 * fork: helpers for cropping a recipe photo in the browser before it is uploaded
 */

/** longest side of a cropped photo in pixels, larger photos only cost storage */
export const MAX_CROP_SIZE = 2000

/**
 * output size of a crop in the photo's own pixels, scaled down so the longer side stays within `max`
 * @param selectionWidth width of the selection on screen
 * @param selectionHeight height of the selection on screen
 * @param scale photo pixels per screen pixel (natural width / shown width)
 * @param max longest side of the result
 */
export function cropOutputSize(selectionWidth: number, selectionHeight: number, scale: number, max: number = MAX_CROP_SIZE) {
    let width = selectionWidth * scale
    let height = selectionHeight * scale
    const longest = Math.max(width, height)
    if (longest > max) {
        width = width * max / longest
        height = height * max / longest
    }
    return {width: Math.max(1, Math.round(width)), height: Math.max(1, Math.round(height))}
}

/**
 * file name for the cropped photo, keeping the original name but with a .jpg ending
 * @param name original file name
 */
export function croppedFileName(name: string | undefined) {
    const base = (name ?? '').replace(/\.[^./]+$/, '') || 'image'
    return `${base}.jpg`
}
