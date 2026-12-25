<template>
    <div class="box">
        <p role="status">
            <template v-if="isGpcEnabled">
                Your browser sends a Global Privacy Control signal, so ads are <strong>off</strong>.
            </template>
            <template v-else-if="adConsent === 'granted'">
                You have <strong>allowed</strong> ads.
            </template>
            <template v-else-if="adConsent === 'denied'">
                You have <strong>turned ads off</strong>.
            </template>
            <template v-else>
                You have not chosen yet, so ads are <strong>off</strong>.
            </template>
        </p>
        <div v-if="!isGpcEnabled" class="buttons">
            <button
                type="button"
                class="button"
                :aria-pressed="String(adConsent === 'granted')"
                @click="setAdConsent('granted')">
                Allow ads
            </button>
            <button
                type="button"
                class="button"
                :aria-pressed="String(adConsent === 'denied')"
                @click="setAdConsent('denied')">
                No ads
            </button>
        </div>
    </div>
</template>

<script>
import AdConsentMixin from '../adConsent'

export default {
    name: 'AdChoices',
    mixins: [AdConsentMixin]
}
</script>
