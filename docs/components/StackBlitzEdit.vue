<template>
    <b-button
        label="StackBlitz"
        type="is-text"
        size="is-small"
        icon-right="open-in-new"
        @click="open"/>
</template>

<script>
import { openStackBlitz } from '../stackBlitz'

export default {
    props: {
        code: {
            type: String,
            required: true
        },
        title: String
    },
    methods: {
        open() {
            const page = this.$route.meta.title
            openStackBlitz(this.code, `${page}${this.title ? ` ${this.title.toLowerCase()}` : ''} - Buefy example`)
        }
    }
}
</script>
