/**
 * helpers to detect video links (YouTube, Vimeo, direct video files) and turn them into embeddable player urls
 */

export type VideoProvider = 'youtube' | 'vimeo' | 'file'

export interface VideoSource {
    provider: VideoProvider
    /** human readable provider name, used in privacy hints */
    providerName: string
    /** the original url */
    url: string
    /** url that can be used as iframe src (youtube/vimeo) or video src (file) */
    embedUrl: string
    /** true for vertical videos (e.g. YouTube Shorts) */
    portrait: boolean
}

const VIDEO_FILE_EXTENSIONS = ['.mp4', '.webm', '.mov', '.m4v', '.ogv']
const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/

/**
 * parse a youtube timestamp (t=90, t=1m30s, start=90) into seconds
 */
function parseYoutubeTime(value: string | null): number {
    if (!value) {
        return 0
    }
    if (/^\d+$/.test(value)) {
        return parseInt(value)
    }
    const match = value.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
    if (!match) {
        return 0
    }
    return (parseInt(match[1] ?? '0') * 3600) + (parseInt(match[2] ?? '0') * 60) + parseInt(match[3] ?? '0')
}

/**
 * check if the given url points to a supported video and return information on how to embed it
 * @param rawUrl any url
 * @return VideoSource or null if the url is not a (supported) video
 */
export function parseVideoUrl(rawUrl: string | null | undefined): VideoSource | null {
    if (!rawUrl) {
        return null
    }

    let url: URL
    try {
        url = new URL(rawUrl.trim())
    } catch {
        return null
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        return null
    }

    const host = url.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, '')
    const path = url.pathname

    // --- YouTube ---
    if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'youtu.be') {
        let id: string | null = null
        let portrait = false
        if (host === 'youtu.be') {
            id = path.split('/')[1] ?? null
        } else if (path === '/watch') {
            id = url.searchParams.get('v')
        } else {
            const match = path.match(/^\/(embed|shorts|live|v)\/([^/?#]+)/)
            if (match) {
                id = match[2]
                portrait = match[1] === 'shorts'
            }
        }
        if (id && YOUTUBE_ID.test(id)) {
            const start = parseYoutubeTime(url.searchParams.get('t') ?? url.searchParams.get('start'))
            const params = new URLSearchParams({rel: '0', modestbranding: '1', playsinline: '1', autoplay: '1'})
            if (start > 0) {
                params.set('start', start.toString())
            }
            return {
                provider: 'youtube',
                providerName: 'YouTube',
                url: rawUrl,
                embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`,
                portrait: portrait,
            }
        }
        return null
    }

    // --- Vimeo ---
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
        const match = path.match(/(?:^|\/)(\d{6,})(?:\/([0-9a-f]{6,}))?/)
        if (match) {
            const params = new URLSearchParams({dnt: '1', autoplay: '1'})
            const hash = match[2] ?? url.searchParams.get('h')
            if (hash) {
                params.set('h', hash)
            }
            return {
                provider: 'vimeo',
                providerName: 'Vimeo',
                url: rawUrl,
                embedUrl: `https://player.vimeo.com/video/${match[1]}?${params.toString()}`,
                portrait: false,
            }
        }
        return null
    }

    // --- direct video files ---
    const lowerPath = path.toLowerCase()
    if (VIDEO_FILE_EXTENSIONS.some(ext => lowerPath.endsWith(ext))) {
        return {
            provider: 'file',
            providerName: url.hostname,
            url: rawUrl,
            embedUrl: url.toString(),
            portrait: false,
        }
    }

    return null
}

/**
 * find all supported video links in a (markdown) text
 * @param text markdown/plain text possibly containing links
 * @return list of unique video sources in order of appearance
 */
export function findVideoUrls(text: string | null | undefined): VideoSource[] {
    if (!text) {
        return []
    }
    const result: VideoSource[] = []
    const seen = new Set<string>()
    const matches = text.match(/https?:\/\/[^\s<>"'()\[\]]+/g) ?? []
    for (const match of matches) {
        // strip trailing punctuation that is likely part of the sentence, not the url
        const candidate = match.replace(/[.,;:!?]+$/, '')
        const video = parseVideoUrl(candidate)
        if (video && !seen.has(video.embedUrl)) {
            seen.add(video.embedUrl)
            result.push(video)
        }
    }
    return result
}
