<template>
    <section class="home">
        <SiteAnnouncement/>
        <TheNavbar light/>
        <main id="content" tabindex="-1">
            <div class="hero is-fullheight is-primary">
                <div class="hero-body is-block">
                    <div class="container has-text-centered">
                        <h1 class="logo-rounded home-hero">
                            <img src="../assets/buefy.png" alt="Buefy">
                        </h1>
                        <p class="subtitle home-hero">
                            <strong>Lightweight</strong> UI components for <strong><a href="https://vuejs.org/" target="_blank">Vue.js</a></strong>
                            based on <strong><a href="http://bulma.io/" target="_blank">Bulma</a></strong>
                        </p>
                        <div class="home-hero">
                            <p><strong>Vue 2</strong></p>
                            <pre class="npm"><code><span class="is-unselectable">$ </span>npm install buefy@{{ version }}</code></pre>
                        </div>
                        <div class="home-hero">
                            <p>
                                Looking for <strong>Vue 3</strong>?
                                (<a href="https://buefy.org" target="_blank">
                                    buefy vue3 docs
                                    <b-icon icon="github-circle" size="is-small" />
                                </a>)
                            </p>
                        </div>

                        <div class="github-button home-hero">
                            <a
                                class="button is-small"
                                href="https://github.com/buefy/buefy"
                                target="_blank">
                                <b-icon icon="star" size="is-small"/>
                                <span>Star on GitHub</span>
                            </a>
                            <a
                                class="button is-small"
                                href="https://github.com/buefy/buefy/fork"
                                target="_blank">
                                <b-icon icon="source-fork" size="is-small"/>
                                <span>Fork</span>
                            </a>
                        </div>

                        <div class="buttons">
                            <router-link
                                class="button is-medium home-hero"
                                to="/documentation/start">
                                Get started
                            </router-link>
                            <a class="button is-medium is-primary home-hero"
                               href="https://github.com/buefy/buefy/releases"
                               target="_blank">
                                Changelog
                            </a>
                        </div>
                        <small class="home-hero">v{{ version }}</small>
                    </div>
                </div>
            </div>

            <section class="hero">
                <div class="hero-body">
                    <div class="container">
                        <div class="columns">
                            <div class="column has-text-centered features">
                                <b-icon icon="github-circle" size="is-large"/>
                                <p class="title is-4"><strong>Free</strong></p>
                                <p class="subtitle">Open source on <strong><a href="https://github.com/buefy/buefy" target="_blank">GitHub</a></strong></p>
                            </div>
                            <div class="column has-text-centered features">
                                <b-icon icon="cellphone-link" size="is-large"/>
                                <p class="title is-4"><strong>Responsive</strong></p>
                                <p class="subtitle"><b>Every</b> component is responsive</p>
                            </div>
                            <div class="column has-text-centered features">
                                <b-icon icon="alert-decagram" size="is-large"/>
                                <p class="title is-4"><strong>Modern</strong></p>
                                <p class="subtitle">
                                    Built with <strong><a href="https://vuejs.org/" target="_blank">Vue.js</a></strong>
                                    and <strong><a href="http://bulma.io/" target="_blank">Bulma</a></strong>
                                </p>
                            </div>
                            <div class="column has-text-centered features">
                                <b-icon pack="far" icon="paper-plane" size="is-large"/>
                                <p class="title is-4"><strong>Lightweight</strong></p>
                                <p class="subtitle">No other internal dependency</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="hero is-light">
                <div class="hero-body">
                    <div class="container" v-if="sponsors && sponsors.length">
                        <p class="content is-size-5 has-text-left">
                            Sponsors
                        </p>
                        <div class="columns">
                            <div
                                v-for="item in sponsors"
                                :key="item.title"
                                class="column has-text-centered is-one-quarter">

                                <a
                                    :href="item.url"
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    <img class="image-has-shadow" :src="getSponsorImg(item.img)" :alt="item.title">
                                </a>

                                <p>
                                    <a
                                        class="has-text-weight-semibold"
                                        :href="item.url"
                                        target="_blank"
                                        rel="noopener noreferrer">
                                        {{ item.title }}
                                    </a> <br>
                                </p>
                            </div>
                        </div>
                    </div>
                    <div class="container expo">
                        <p class="content is-size-5 has-text-centered">
                            Websites and apps
                            <a role="button" tabindex="0" @click="tweet" @keydown.enter="tweet"><strong class="has-text-link">#MadeWithBuefy</strong></a>
                            from the <router-link to="/expo"><strong class="has-text-link">Expo page</strong></router-link>
                        </p>
                        <div class="columns">
                            <div
                                v-for="item in expo"
                                :key="item.title"
                                class="column has-text-centered is-one-quarter">

                                <a
                                    :href="item.url"
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    <img class="image-has-shadow" :src="getExpoImg(item.img)" :alt="item.title">
                                </a>

                                <p>
                                    <a
                                        class="has-text-weight-semibold"
                                        :href="item.url"
                                        target="_blank"
                                        rel="noopener noreferrer">
                                        {{ item.title }}
                                    </a> <br>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </main>

        <TheFooter/>
    </section>
</template>

<script>
    import ScrollReveal from 'scrollreveal'
    import SiteAnnouncement from '../components/SiteAnnouncement'
    import TheNavbar from '../components/TheNavbar'
    import TheFooter from '../components/TheFooter'
    import Package from '../../package.json'
    import expoData from '@/data/expo'
    import sponsorsData from '@/data/sponsors'
    import { prefersReducedMotion } from '@/utils'

    export default {
        name: 'App',
        components: {
            SiteAnnouncement,
            TheNavbar,
            TheFooter
        },
        data() {
            return {
                version: Package.version,
                expo: expoData.filter((item) => {
                    return item.featured
                }),
                sponsors: sponsorsData
            }
        },
        methods: {
            tweet() {
                const width = 575
                const height = 400
                const left = (window.screen.width - width) / 2
                const top = (window.screen.height - height) / 2
                const url = `https://twitter.com/share?url=${encodeURIComponent(document.location.protocol + '//' + document.location.host)}&text=My website made with Buefy!&hashtags=madewithbuefy`
                const opts = `status=1,width=${width},height=${height},top=${top},left=${left}`

                window.open(url, '', opts)
            },
            getExpoImg(img) {
                return require(`@/assets/expo/${img}`)
            },
            getSponsorImg(img) {
                return require(`@/assets/sponsors/${img}`)
            }
        },
        mounted() {
            if (prefersReducedMotion()) {
                // The prerendered page contains the hidden start of the animation
                this.$el.querySelectorAll('.home-hero, .features')
                    .forEach((el) => el.removeAttribute('style'))
                return
            }
            const sr = ScrollReveal({
                duration: 400,
                delay: 200
            })
            sr.reveal('.home-hero', { delay: 0, origin: 'top' }, 200)
            sr.reveal('.features', 200)
        }
    }
</script>
