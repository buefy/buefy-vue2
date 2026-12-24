<template>
    <section class="example-section">
        <component
            :is="title ? 'h2' : 'p'"
            :id="slugifiedTitle"
            class="title is-4">
            <router-link
                v-if="title"
                :to="`#${slugifiedTitle}`"
                :aria-label="`Link to ${title}`">#</router-link>
            {{ title }}
        </component>
        <div class="content">
            <slot/>
        </div>

        <div
            v-if="code && component"
            class="example"
            :class="{ 'is-stacked': stacked, 'is-wide': wide }">
            <div class="example-header">
                <span class="example-label">Example</span>
                <StackBlitzEdit
                    v-if="!hideStackBlitz"
                    :code="code"
                    :title="title"/>
            </div>
            <div class="example-body">
                <div class="example-component" :class="{ 'is-paddingless': paddingless }">
                    <component :is="component"/>
                </div>
                <CodeView
                    :code="code"
                    bordered
                />
            </div>
        </div>
        <hr class="is-medium">
    </section>
</template>

<script>
import StackBlitzEdit from './StackBlitzEdit'

export default {
    components: {
        StackBlitzEdit
    },
    props: {
        component: [Object, Function],
        code: String,
        title: String,
        paddingless: Boolean,
        // For examples that need more than their own code to run
        hideStackBlitz: Boolean,
        // The code is beside the example on big screens and below it on smaller ones.
        // `wide`: only beside it on the biggest screens; `stacked`: always below it
        wide: Boolean,
        stacked: Boolean
    },
    computed: {
        slugifiedTitle() {
            if (!this.title) return ''
            return this.title.toLowerCase()
                .replace(/\s+/g, '-') // Replace spaces with -
                .replace(/[^\w-]+/g, '') // Remove all non-word chars
                .replace(/--+/g, '-') // Replace multiple - with single -
                .replace(/^-+/, '') // Trim - from start of text
                .replace(/-+$/, '') // Trim - from end of text
        }
    }
}
</script>
