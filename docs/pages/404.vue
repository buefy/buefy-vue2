<template>
    <section>
        <SiteAnnouncement/>
        <TheNavbar/>

        <main id="content" class="hero is-medium is-light" tabindex="-1">
            <div class="hero-body">
                <div class="container has-text-centered">
                    <b-icon icon="emoticon-sad" size="is-large" type="is-primary"/>
                    <h1 class="title">
                        {{ $route.meta.title }}
                    </h1>
                    <p class="subtitle">
                        {{ $route.meta.subtitle }}
                    </p>
                    <b-button tag="router-link" to="/" type="is-primary">
                        Go to Homepage
                    </b-button>
                </div>
            </div>
        </main>

        <TheFooter/>
    </section>
</template>

<script>
import SiteAnnouncement from '../components/SiteAnnouncement'
import TheNavbar from '../components/TheNavbar'
import TheFooter from '../components/TheFooter'

export default {
    name: 'App',
    components: {
        SiteAnnouncement,
        TheNavbar,
        TheFooter
    }
}
</script>
