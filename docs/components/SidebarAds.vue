<template>
    <section
        v-if="isAdConsentReady && adConsent !== 'denied'"
        class="sidebar-ads"
        aria-label="Advertising"
        tabindex="-1">
        <div
            v-if="adConsent === 'granted'"
            key="ad"
            ref="ad"/>
        <div
            v-else
            key="question"
            class="sidebar-ads-question">
            <p>
                Allow ads here? Carbon Ads and its advertisers may set cookies.
                <router-link to="/privacy#ad-choices">Learn more</router-link>
            </p>
            <div class="sidebar-ads-actions">
                <button
                    type="button"
                    class="button is-small"
                    @click="choose('granted')">
                    Allow ads
                </button>
                <button
                    type="button"
                    class="button is-small"
                    @click="choose('denied')">
                    No ads
                </button>
            </div>
        </div>
    </section>
</template>

<script>
import AdConsentMixin from '../adConsent'

const SCRIPT_URL = 'https://cdn.carbonads.com/carbon.js?serve=CWYITK77&placement=buefyorg'

export default {
    name: 'SidebarAds',
    mixins: [AdConsentMixin],
    watch: {
        // The ad script must never be requested before the visitor allows it
        adConsent(value) {
            if (value === 'granted') this.$nextTick(this.loadAd)
        }
    },
    methods: {
        choose(value) {
            // The buttons are about to disappear, so move keyboard focus to the ad or to
            // what follows it
            const target = value === 'granted' ? this.$el : this.$el.nextElementSibling
            this.setAdConsent(value)
            target && target.focus({ preventScroll: true })
        },
        loadAd() {
            if (!this.$refs.ad) return
            const script = document.createElement('script')
            script.async = true
            script.src = SCRIPT_URL
            // Carbon Ads finds its settings and the place for the ad through this ID
            script.id = '_carbonads_js'
            this.$refs.ad.appendChild(script)
        }
    }
}
</script>
