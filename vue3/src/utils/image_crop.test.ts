import {describe, expect, it} from 'vitest'
import {cropOutputSize, croppedFileName} from '@/utils/image_crop'

describe('cropOutputSize', () => {
    it('scales the selection to photo pixels', () => {
        expect(cropOutputSize(200, 150, 4)).toEqual({width: 800, height: 600})
    })

    it('keeps the longer side within the maximum and the aspect ratio intact', () => {
        expect(cropOutputSize(300, 150, 10, 2000)).toEqual({width: 2000, height: 1000})
    })
})

describe('croppedFileName', () => {
    it('replaces the extension with .jpg', () => {
        expect(croppedFileName('Linsen-Dal.final.PNG')).toBe('Linsen-Dal.final.jpg')
        expect(croppedFileName(undefined)).toBe('image.jpg')
    })
})
