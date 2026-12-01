import {nextTick} from "vue";
import type {Router} from "vue-router";
import vuetify from "@/vuetify";

/**
 * Optional "modern" design.
 *
 * Purely visual: it swaps theme colors, a few component defaults (density/variant/rounding) and adds the
 * `tandoor-modern` class to <html> so the styles in `assets/modern_design.css` apply. Nothing about the
 * behaviour of the application changes. The setting is stored per device (see DeviceSettings.general_modernDesign).
 *
 * Theme names stay `light` and `dark` so all existing `.v-theme--dark` / `.v-theme--light` styles keep working.
 */

export const MODERN_DESIGN_CLASS = 'tandoor-modern'

const MODERN_THEME_COLORS: Record<string, Record<string, string>> = {
    light: {
        background: '#f7f5f2',
        surface: '#ffffff',
        'surface-bright': '#ffffff',
        'surface-light': '#efebe6',
        'surface-variant': '#3a332d',
        'on-surface-variant': '#efebe6',
        tandoor: '#ddbf86',
        primary: '#a65d36',
        secondary: '#a24b3d',
        success: '#4f8a5d',
        info: '#3d6a94',
        warning: '#d9961a',
        error: '#b3261e',

        save: '#4f8a5d',
        create: '#4f8a5d',
        edit: '#3d6a94',
        delete: '#b3261e',
        cancel: '#d9961a',

        recipeImagePlaceholderBg: '#efebe6',
    },
    dark: {
        background: '#121110',
        surface: '#1c1a18',
        'surface-bright': '#2a2724',
        'surface-light': '#2a2724',
        'surface-variant': '#d9d3cc',
        'on-surface-variant': '#2a2724',
        tandoor: '#ddbf86',
        primary: '#d9956a',
        secondary: '#cf7a68',
        success: '#7fb68b',
        info: '#7ea7d1',
        warning: '#e8b04a',
        error: '#ef8a80',

        save: '#7fb68b',
        create: '#7fb68b',
        edit: '#7ea7d1',
        delete: '#ef8a80',
        cancel: '#e8b04a',

        recipeImagePlaceholderBg: '#2a2724',
    },
}

const MODERN_THEME_VARIABLES: Record<string, Record<string, string | number>> = {
    light: {'border-color': '#2b2219', 'border-opacity': 0.1, 'hover-opacity': 0.05},
    dark: {'border-color': '#ffffff', 'border-opacity': 0.1, 'hover-opacity': 0.06},
}

const INPUT_DEFAULTS = {variant: 'outlined', density: 'comfortable', rounded: 'lg'}

/**
 * component defaults merged on top of the regular defaults while the modern design is active
 * (only applied when a component does not set the prop explicitly)
 */
const MODERN_DEFAULTS: Record<string, Record<string, any>> = {
    VTextField: INPUT_DEFAULTS,
    VTextarea: INPUT_DEFAULTS,
    VSelect: INPUT_DEFAULTS,
    VAutocomplete: INPUT_DEFAULTS,
    VCombobox: INPUT_DEFAULTS,
    VNumberInput: INPUT_DEFAULTS,
    VDateInput: INPUT_DEFAULTS,
    VFileInput: INPUT_DEFAULTS,
    VAlert: {rounded: 'lg'},
    VSkeletonLoader: {elevation: 0},
}

let classicSnapshot: { colors: Record<string, Record<string, any>>, variables: Record<string, Record<string, any>>, defaults: Record<string, any> } | null = null
let modernActive = false

function clone<T>(o: T): T {
    return JSON.parse(JSON.stringify(o))
}

/**
 * enable or disable the modern design, safe to call repeatedly
 */
export function applyModernDesign(enabled: boolean) {
    if (enabled == modernActive) {
        return
    }

    // plain records are fine here, the theme colors are re-computed by vuetify on assignment
    const themes = vuetify.theme.themes.value as Record<string, { colors: Record<string, any>, variables: Record<string, any> }>

    if (classicSnapshot == null) {
        classicSnapshot = {colors: {}, variables: {}, defaults: clone(vuetify.defaults.value ?? {})}
        for (const name of Object.keys(MODERN_THEME_COLORS)) {
            classicSnapshot.colors[name] = clone(themes[name].colors)
            classicSnapshot.variables[name] = clone(themes[name].variables)
        }
    }

    for (const name of Object.keys(MODERN_THEME_COLORS)) {
        if (enabled) {
            themes[name].colors = {...classicSnapshot.colors[name], ...MODERN_THEME_COLORS[name]}
            themes[name].variables = {...classicSnapshot.variables[name], ...MODERN_THEME_VARIABLES[name]}
        } else {
            themes[name].colors = clone(classicSnapshot.colors[name])
            themes[name].variables = clone(classicSnapshot.variables[name])
        }
    }

    if (enabled) {
        const merged = clone(classicSnapshot.defaults)
        for (const [component, props] of Object.entries(MODERN_DEFAULTS)) {
            merged[component] = {...(merged[component] ?? {}), ...props}
        }
        vuetify.defaults.value = merged
    } else {
        vuetify.defaults.value = clone(classicSnapshot.defaults)
    }

    document.documentElement.classList.toggle(MODERN_DESIGN_CLASS, enabled)
    modernActive = enabled
}

let classicMeta: { viewport: string | null, themeColor: string | null } | null = null

/**
 * mobile browser integration while the modern design is active:
 * - viewport-fit=cover so env(safe-area-inset-*) works (notch / home indicator in landscape and standalone mode)
 * - theme-color follows the app background so Android Chrome's address bar blends into the glass top bar
 *   (iOS 26 Safari ignores theme-color and tints from the body background, which the modern CSS sets accordingly)
 * restores the original meta values when the modern design is turned off
 */
export function updateBrowserChrome(backgroundColor: string | undefined) {
    const viewport = document.querySelector('meta[name="viewport"]')
    const themeColor = document.querySelector('meta[name="theme-color"]')

    if (classicMeta == null) {
        classicMeta = {viewport: viewport?.getAttribute('content') ?? null, themeColor: themeColor?.getAttribute('content') ?? null}
    }

    if (modernActive) {
        if (viewport && classicMeta.viewport != null && !classicMeta.viewport.includes('viewport-fit')) {
            viewport.setAttribute('content', `${classicMeta.viewport}, viewport-fit=cover`)
        }
        if (themeColor && backgroundColor) {
            themeColor.setAttribute('content', backgroundColor)
        }
    } else {
        if (viewport && classicMeta.viewport != null) {
            viewport.setAttribute('content', classicMeta.viewport)
        }
        if (themeColor && classicMeta.themeColor != null) {
            themeColor.setAttribute('content', classicMeta.themeColor)
        }
    }
}

export function isModernDesignActive() {
    return modernActive
}

/**
 * smooth page transitions using the View Transitions API while the modern design is active
 * browsers without support (or with reduced motion enabled) simply navigate as before
 */
export function setupModernPageTransitions(router: Router) {
    router.beforeResolve((to, from) => {
        if (!modernActive || !('startViewTransition' in document)) {
            return
        }
        // initial load, query only changes (e.g. search filters) and hash changes should not animate
        if (from.matched.length == 0 || to.path == from.path) {
            return
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return
        }

        return new Promise<void>(resolveNavigation => {
            (document as any).startViewTransition(() => new Promise<void>(resolveUpdate => {
                let finished = false
                const finish = () => {
                    if (!finished) {
                        finished = true
                        removeHook()
                        nextTick(() => resolveUpdate())
                    }
                }
                const removeHook = router.afterEach(() => finish())
                // never block the screen for long, even if something goes wrong with the navigation
                setTimeout(finish, 600)
                resolveNavigation()
            }))
        })
    })
}
