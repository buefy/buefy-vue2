<template>
    <footer class="footer">
        <div class="container">
            <div class="content">
                <div class="columns is-multiline">
                    <div class="column is-4-desktop is-full-tablet">
                        <p>
                            <small>
                                Buefy's source code is licensed under
                                <a href="http://opensource.org/licenses/mit-license.php" target="_blank">MIT</a>.
                            </small>
                        </p>

                        <b-field>
                            <p class="control">
                                <a
                                    class="button"
                                    href="https://github.com/buefy/buefy-vue2"
                                    target="_blank">
                                    <b-icon icon="github-circle"/>
                                    <span>GitHub</span>
                                </a>
                            </p>
                            <p class="control">
                                <a
                                    class="button is-discord"
                                    href="https://discord.buefy.org"
                                    target="_blank"
                                >
                                    <b-icon icon="discord" />
                                    <span>Discord</span>
                                </a>
                            </p>
                            <p class="control">
                                <a
                                    class="button is-twitter"
                                    href="https://twitter.com/buefycss"
                                    target="_blank"
                                    aria-label="X (Twitter)"
                                >
                                    <b-icon
                                        pack="fa"
                                        custom-class="fa-brands"
                                        icon="x-twitter"
                                    />
                                </a>
                            </p>
                        </b-field>
                        <small>
                            This site is powered by <a href="https://www.netlify.com">Netlify</a>
                        </small>
                    </div>

                    <nav
                        v-for="group in groups"
                        :key="group.title"
                        class="column footer-links"
                        :aria-label="group.title">
                        <h2 class="footer-label">{{ group.title }}</h2>
                        <ul>
                            <li v-for="link in group.links" :key="link.label">
                                <router-link
                                    v-if="link.to"
                                    :to="link.to"
                                    exact>
                                    {{ link.label }}
                                </router-link>
                                <a
                                    v-else
                                    :href="link.href"
                                    target="_blank"
                                    :rel="link.rel || 'noopener'">
                                    {{ link.label }}
                                </a>
                            </li>
                        </ul>
                    </nav>
                </div>
            </div>
        </div>
    </footer>
</template>

<script>
import AnnouncementMixin from '../announcement'

const REPOSITORY = 'https://github.com/buefy/buefy-vue2'

// Same groups as the footer of the Vue 3 documentation
const groups = [
    {
        title: 'Resources',
        links: [
            { label: 'Home', to: '/' },
            { label: 'Documentation', to: '/documentation' },
            { label: 'Changelog', href: `${REPOSITORY}/blob/main/CHANGELOG.md` },
            { label: 'Extensions', to: '/extensions' },
            {
                label: 'StackBlitz template',
                href: 'https://stackblitz.com/github/buefy/buefy-vue2/tree/main/docs/templates/stackblitz?file=src/App.vue'
            },
            { label: 'Expo', to: '/expo' }
        ]
    },
    {
        title: 'Community',
        links: [
            { label: 'Open Collective', href: 'https://opencollective.com/buefy' },
            { label: 'Contribute', href: `${REPOSITORY}/blob/main/.github/CONTRIBUTING.md` },
            { label: 'GitHub Discussions', href: `${REPOSITORY}/discussions` },
            { label: 'Report a bug', href: `${REPOSITORY}/issues/new?template=BUG_REPORT.md` }
        ]
    },
    {
        title: 'Partners',
        links: [
            { label: 'Sponsors', href: 'https://buefy.org/sponsors' },
            { label: 'Get support', href: 'https://buefy.org/support' },
            { label: 'Enterprise', href: 'https://buefy.org/enterprise' }
        ]
    },
    {
        title: 'Legal',
        links: [
            { label: 'MIT License', href: `${REPOSITORY}/blob/main/LICENSE` },
            { label: 'Licenses and credits', to: '/licenses' },
            { label: 'Privacy policy', to: '/privacy' }
        ]
    }
]

export default {
    mixins: [AnnouncementMixin],
    computed: {
        groups() {
            if (!this.isAnnouncementActive) return groups

            const announcementLink = {
                label: this.announcement.footerLabel,
                href: this.announcement.url,
                rel: 'noopener noreferrer'
            }
            return groups.map(({ title, links }) => ({
                title,
                links: links.reduce((result, link) => result.concat(
                    link.label === 'GitHub Discussions' ? [link, announcementLink] : link
                ), [])
            }))
        }
    }
}
</script>
