<template>
    <div id="app">
        <a
            class="skip-link button is-primary"
            href="#content"
            @click.prevent="skipToContent">
            Skip to content
        </a>
        <!-- Tells screen readers about the new page, which loads without a page change -->
        <p class="is-sr-only" role="status">{{ announcement }}</p>

        <vue-progress-bar/>

        <router-view/>

        <TheCustomizer/>
    </div>
</template>

<script>
import Clipboard from 'clipboard'
import TheCustomizer from '@/components/TheCustomizer'

export default {
    name: 'Buefy',
    components: {
        TheCustomizer
    },
    data() {
        return {
            clipboard: null,
            announcement: ''
        }
    },
    methods: {
        skipToContent() {
            document.getElementById('content').focus()
        },
        setupClipboardControls() {
            // Destroy clipboard instance if there's any
            this.clipboard && this.clipboard.destroy()

            this.clipboard = new Clipboard('.copy-code', {
                target: (trigger) => trigger.parentElement.parentElement.querySelector('code')
            })

            this.clipboard.on('success', (e) => {
                this.$buefy.toast.open('Copied to clipboard!')
            })

            this.clipboard.on('error', (e) => {
                this.$buefy.toast.open({
                    message: 'Error while copying to clipboard :(',
                    type: 'is-danger'
                })
            })
        }
    },
    created() {
        this.$Progress.start()
        this.$router.beforeEach((to, from, next) => {
            this.$Progress.start()
            next()
        })
        this.$router.afterEach((to, from) => {
            this.$Progress.finish()
            if (from.name && to.path !== from.path) this.announcement = to.meta.title
        })

        this.setupClipboardControls()
    },
    mounted() {
        this.$Progress.finish()
    },
    beforeDestroy() {
        // Destroy clipboard instance if there's any
        this.clipboard && this.clipboard.destroy()
    },
    beforeRouteUpdate(to, from, next) {
        this.setupClipboardControls()

        next()
    }
}
</script>

<style lang="scss">
    @import "./assets/scss/main.scss";
</style>
