<template>
    <section
        v-if="isShown"
        class="site-announcement"
        aria-label="Announcement">
        <div class="container">
            <div class="site-announcement-content">
                <p>
                    <strong>{{ announcement.title }}</strong> {{ announcement.description }}
                </p>
                <a
                    class="button is-small is-primary"
                    :href="announcement.url"
                    target="_blank"
                    rel="noopener noreferrer">
                    <span>
                        {{ announcement.actionLabel }}
                        <span class="is-sr-only">(opens in a new tab)</span>
                    </span>
                    <b-icon icon="open-in-new" size="is-small"/>
                </a>
            </div>
            <button
                type="button"
                class="site-announcement-dismiss"
                :aria-label="announcement.dismissLabel"
                @click="onDismiss">
                <b-icon icon="close"/>
            </button>
        </div>
    </section>
</template>

<script>
import AnnouncementMixin from '../announcement'

export default {
    name: 'SiteAnnouncement',
    mixins: [AnnouncementMixin],
    data() {
        return {
            isMounted: false,
            isSaved: !!document.querySelector('.site-announcement')
        }
    },
    computed: {
        // Vue keeps the saved HTML of a page and expects the first render to match it, so start
        // with what is there. Otherwise, a dismissed announcement would stay visible.
        isShown() {
            return this.isMounted ? this.isAnnouncementVisible : this.isSaved
        }
    },
    methods: {
        onDismiss() {
            this.dismissAnnouncement()
            // The button is about to disappear, so move keyboard focus to what follows it
            const link = document.querySelector('.docs-navbar a')
            link && link.focus({ preventScroll: true })
        }
    },
    mounted() {
        this.isMounted = true
        // From here on, this component hides the announcement instead of the script in index.html
        this.$nextTick(() => {
            document.documentElement.classList.remove('is-announcement-hidden')
        })
    }
}
</script>
