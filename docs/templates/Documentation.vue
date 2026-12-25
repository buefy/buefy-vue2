<template>
    <div>
        <SiteAnnouncement/>
        <TheNavbar/>

        <section class="documentation">
            <div v-if="!meta.hideSidebar" class="sidebar-bg"/>

            <div class="container is-fullhd docs-template-horizontal">
                <TheSidebar v-if="!meta.hideSidebar" :data="menu"/>
                <main
                    id="content"
                    class="docs-main"
                    tabindex="-1">
                    <div class="docs-main-container">
                        <TheHeader v-bind="meta"/>

                        <router-view/>

                        <template v-if="meta.githubPath">
                            <ImproveThis v-bind="meta"/>
                        </template>
                    </div>
                </main>
            </div>
        </section>

        <TheFooter/>
    </div>
</template>

<script>
import SiteAnnouncement from '@/components/SiteAnnouncement'
import TheHeader from '@/components/TheHeader'
import TheNavbar from '@/components/TheNavbar'
import TheFooter from '@/components/TheFooter'
import TheSidebar from '@/components/TheSidebar'
import ImproveThis from '@/components/ImproveThis'
import menuData from '@/data/menu'

export default {
    components: {
        SiteAnnouncement,
        TheHeader,
        TheNavbar,
        TheFooter,
        TheSidebar,
        ImproveThis
    },
    data() {
        // Same as the prerendered page, or it cannot be hydrated
        const { meta } = this.$route
        return {
            menu: menuData[meta.menu],
            meta
        }
    },
    methods: {
        setMeta(meta) {
            this.meta = meta
            this.menu = menuData[this.meta.menu]
        },
        scrollTo(hash) {
            location.href = hash
        }
    },
    mounted() {
        this.$eventHub.$on('navigate', this.setMeta)
        this.setMeta(this.$router.currentRoute.meta)
        if (this.$route.hash) {
            this.$nextTick(() => this.scrollTo(this.$route.hash))
        }
    },

    beforeDestroy() {
        this.$eventHub.$off('navigate', this.setMeta)
    }
}
</script>
