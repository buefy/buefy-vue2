import Vue from 'vue'

import announcement from './data/announcement.json'

// The announcement above the navigation and its footer link. To announce something else,
// replace the values in data/announcement.json:
// - `id` must be new every time, because dismissals are remembered under it.
// - `startsAt` is the first moment it is shown and `endsAt` the first moment it no longer is.
// - `enabled: false` hides both early.
// The script in the head of index.html reads the same file and storage key.
const STORAGE_KEY = `buefy:announcement:${announcement.id}:dismissed`

// Browsers fire timers longer than about 24.8 days at once, so long waits are split up
const MAX_WAIT = 24 * 60 * 60 * 1000

const startsAt = Date.parse(announcement.startsAt)
const endsAt = Date.parse(announcement.endsAt)

// localStorage throws when the browser blocks site data
const readDismissed = () => {
    try {
        return localStorage.getItem(STORAGE_KEY) === 'true'
    } catch (e) {
        return false
    }
}

// Shared by every page. Also keeps the choice until a reload when storage is blocked.
const state = Vue.observable({ isDismissed: readDismissed() })

export default {
    data() {
        return {
            announcement,
            now: Date.now()
        }
    },
    computed: {
        /** The announcement is running, whether or not the visitor dismissed it. */
        isAnnouncementActive() {
            return announcement.enabled && this.now >= startsAt && this.now < endsAt
        },
        isAnnouncementVisible() {
            // The saved HTML also has an announcement that starts later. The script in
            // index.html hides it until then.
            if (window.__PRERENDER_INJECTED) return announcement.enabled && this.now < endsAt

            return this.isAnnouncementActive && !state.isDismissed
        }
    },
    methods: {
        dismissAnnouncement() {
            state.isDismissed = true
            try {
                localStorage.setItem(STORAGE_KEY, 'true')
            } catch (e) {
                // Blocked or full: dismissed until the page is reloaded
            }
        },
        updateAnnouncement() {
            clearTimeout(this.announcementTimer)
            this.now = Date.now()
            const next = [startsAt, endsAt].find((time) => time > this.now)
            if (announcement.enabled && next !== undefined) {
                this.announcementTimer = setTimeout(
                    this.updateAnnouncement,
                    Math.min(next - this.now, MAX_WAIT)
                )
            }
        }
    },
    mounted() {
        this.updateAnnouncement()
        // Timers stop while a computer sleeps
        document.addEventListener('visibilitychange', this.updateAnnouncement)
    },
    beforeDestroy() {
        clearTimeout(this.announcementTimer)
        document.removeEventListener('visibilitychange', this.updateAnnouncement)
    }
}
