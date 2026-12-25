import Vue from 'vue'

const STORAGE_KEY = 'ad-consent'

// Increase this when the ad network or what it stores changes, so that everyone is asked again
const CONSENT_VERSION = 1

// Cookies of Carbon Ads on this domain, which limit how often an ad is shown
const AD_COOKIES = ['_bsap_daycap', '_bsap_lifecap']

const readConsent = () => {
    try {
        const { version, value } = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}
        const isValid = version === CONSENT_VERSION && ['granted', 'denied'].includes(value)
        return isValid ? value : null
    } catch (e) {
        // Blocked by the browser, or not ours
        return null
    }
}

// Shared by the sidebar and the privacy page. Also keeps the choice until a reload when
// storage is blocked.
const state = Vue.observable({ consent: readConsent() })

export default {
    data() {
        return {
            // Vue expects the first render to match the saved HTML of a page, which is the
            // same for everyone. So the choice only counts from the moment of mounting.
            isAdConsentReady: false
        }
    },
    computed: {
        /** https://www.w3.org/TR/gpc/ */
        isGpcEnabled() {
            return this.isAdConsentReady && navigator.globalPrivacyControl === true
        },
        /**
         * 'granted', 'denied', or null when the visitor has not chosen yet. No ad code may load
         * unless it is 'granted'. Global Privacy Control always wins.
         */
        adConsent() {
            if (!this.isAdConsentReady) return null
            return this.isGpcEnabled ? 'denied' : state.consent
        }
    },
    methods: {
        setAdConsent(value) {
            state.consent = value
            try {
                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify({ version: CONSENT_VERSION, value })
                )
            } catch (e) {
                // Blocked or full: remembered until the page is reloaded
            }
            if (value === 'denied') {
                AD_COOKIES.forEach((name) => {
                    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`
                })
            }
        }
    },
    mounted() {
        // Keeps ads and the question out of the saved HTML
        this.isAdConsentReady = !window.__PRERENDER_INJECTED
    }
}
