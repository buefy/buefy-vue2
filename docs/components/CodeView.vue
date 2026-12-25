<template>
    <div class="codeview">
        <div v-if="title" class="codeview-title">{{ title }}</div>
        <figure class="highlight" :class="figureClasses">
            <div class="button-container">
                <b-button
                    type="is-text"
                    size="is-small"
                    class="copy-code"
                    label="Copy" />
                <b-button
                    v-if="isExpanded"
                    type="is-text"
                    size="is-small"
                    label="Hide"
                    @click="toggle(false)" />
            </div>
            <pre v-highlight><code
                ref="code"
                :class="lang"
                :tabindex="isExpanded || expanded ? 0 : null"
                role="group"
                aria-label="Code">{{ code }}</code></pre>
            <button
                v-if="!isExpanded && !expanded"
                ref="show"
                type="button"
                class="codeview-showcode"
                @click="toggle(true)">
                <b-icon
                    icon="code-tags"
                    size="is-small"
                    custom-class="mdi-18px"
                />
                <span>Show code</span>
            </button>
            <button
                v-if="isExpanded"
                type="button"
                class="codeview-hidecode"
                @click="toggle(false)">
                <b-icon
                    icon="eye-off-outline"
                    size="is-small"
                    custom-class="mdi-18px"
                />
                <span>Hide code</span>
            </button>
        </figure>
    </div>
</template>

<script>
export default {
    props: {
        lang: {
            type: String,
            default: 'html'
        },
        bordered: Boolean,
        code: String,
        expanded: Boolean,
        title: String
    },
    data() {
        return {
            isExpanded: false
        }
    },
    computed: {
        figureClasses() {
            return {
                'is-collapsed': !this.bordered && !this.expanded,
                'is-expanded': this.isExpanded || this.expanded
            }
        }
    },
    methods: {
        // The clicked button disappears, so keep the keyboard focus nearby
        toggle(isExpanded) {
            this.isExpanded = isExpanded
            this.$nextTick(() => {
                this.$refs[isExpanded ? 'code' : 'show'].focus({ preventScroll: isExpanded })
            })
        }
    }
}
</script>
