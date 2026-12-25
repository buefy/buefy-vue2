<template>
    <aside class="sidebar">
        <div class="sidebar-menu">
            <sidebar-search />
            <template v-for="(items, i) in data">
                <p class="sidebar-label" :key="items.category">
                    <span
                        v-if="items.categoryIcon"
                        class="sidebar-category-icon"
                        :class="`is-${items.categoryColor}`"
                        aria-hidden="true">
                        <b-icon :icon="items.categoryIcon" size="is-small"/>
                    </span>
                    {{ items.category }}
                </p>
                <ul :key="i">
                    <li v-for="item in normalizedData(items.pages)" :key="item.title">
                        <router-link v-if="item.title" :to="item.path">
                            <span class="sidebar-menu-text">{{ item.title }}</span>
                            <b-tag v-if="item.isNew" type="is-success is-light">New!</b-tag>
                            <b-tag v-if="item.isUpdated" type="is-info is-light">
                                Updated
                            </b-tag>
                        </router-link>

                        <!-- submenu -->
                        <template v-else>
                            <p>{{ item.category }}</p>
                            <ul>
                                <li
                                    v-for="subItem in normalizedData(item.pages)"
                                    :key="subItem.title">
                                    <router-link :to="subItem.path">
                                        <span class="sidebar-menu-text">{{ subItem.title }}</span>
                                        <b-tag v-if="subItem.isNew" type="is-success is-light">
                                            New!
                                        </b-tag>
                                        <b-tag v-if="subItem.isUpdated" type="is-info is-light">
                                            Updated
                                        </b-tag>
                                    </router-link>
                                </li>
                            </ul>
                        </template>
                    </li>
                </ul>
            </template>
        </div>

        <SidebarAds/>

        <button
            type="button"
            class="sidebar-btt"
            @click="backToTop">
            <b-icon icon="arrow-expand-up" size="is-small"/>
            <span>Back to top</span>
        </button>
    </aside>
</template>

<script>
import routes from '@/data/routes'
import { prefersReducedMotion } from '@/utils'
import SidebarAds from './SidebarAds.vue'
import SidebarSearch from './SidebarSearch.vue'

export default {
    components: {
        SidebarAds,
        SidebarSearch
    },
    props: {
        data: Array
    },
    methods: {
        normalizedData(items) {
            return items.map((item) => {
                return typeof item === 'string'
                    ? routes[item]
                    : item
            })
        },
        backToTop() {
            window.scroll({
                top: 0,
                behavior: prefersReducedMotion() ? 'auto' : 'smooth'
            })
        }
    }
}
</script>
