<template>
    <div class="customizer">
        <button
            v-show="!isOpen"
            ref="toggle"
            type="button"
            class="customizer-toggle"
            title="Customize theme"
            aria-label="Customize theme"
            @click="open">
            <b-icon icon="palette"/>
        </button>

        <transition name="customizer-slide">
            <div
                v-if="isOpen"
                class="customizer-panel"
                role="dialog"
                aria-label="Theme customizer"
                @keydown.esc="close">
                <div class="customizer-header">
                    <span class="customizer-title">Customize</span>
                    <span class="customizer-status" role="status">{{ status }}</span>
                    <button
                        ref="close"
                        type="button"
                        class="delete"
                        aria-label="Close customizer"
                        @click="close"/>
                </div>

                <div class="customizer-body">
                    <div
                        v-if="error"
                        class="customizer-error"
                        role="alert">
                        <p>The preview could not be updated: {{ error }}</p>
                        <button
                            v-if="!isInvalid"
                            type="button"
                            class="button is-small"
                            @click="retry">
                            Try again
                        </button>
                    </div>

                    <div
                        v-for="section in sections"
                        :key="section.title"
                        class="customizer-section">
                        <h4 class="customizer-section-title">{{ section.title }}</h4>
                        <div
                            v-for="setting in section.settings"
                            :key="setting.key"
                            class="customizer-setting"
                            :class="`is-${section.type}`">
                            <label :for="`customizer-${setting.key}`">{{ setting.label }}</label>
                            <span class="customizer-value">
                                {{ setting.format(valueOf(setting)) }}
                            </span>
                            <input
                                v-if="section.type === 'color'"
                                :id="`customizer-${setting.key}`"
                                type="color"
                                :value="valueOf(setting)"
                                @input="change(setting, $event.target.value)">
                            <input
                                v-else
                                :id="`customizer-${setting.key}`"
                                type="range"
                                :min="setting.min"
                                :max="setting.max"
                                :step="setting.step"
                                :value="valueOf(setting)"
                                @input="change(setting, Number($event.target.value))">
                        </div>
                    </div>

                    <div class="customizer-section">
                        <h4 class="customizer-section-title">Component variables</h4>
                        <b-select
                            v-model="component"
                            placeholder="Select a component"
                            aria-label="Component"
                            size="is-small"
                            expanded>
                            <option
                                v-for="{ name, label, settings } in components"
                                :key="name"
                                :value="name">
                                {{ label }}{{ settings.some(isChanged) ? ' (changed)' : '' }}
                            </option>
                        </b-select>

                        <div
                            v-for="setting in componentSettings"
                            :key="setting.variable"
                            class="customizer-variable">
                            <label :for="`customizer-${setting.variable}`">
                                {{ setting.variable }}
                            </label>
                            <p v-if="setting.description">{{ setting.description }}</p>
                            <input
                                :id="`customizer-${setting.variable}`"
                                type="text"
                                class="input is-small"
                                :class="{ 'is-danger': setting.variable in rejected }"
                                autocomplete="off"
                                autocapitalize="off"
                                spellcheck="false"
                                :placeholder="setting.default"
                                :value="componentValueOf(setting)"
                                @change="changeComponent(setting, $event.target.value)">
                            <p v-if="setting.variable in rejected" class="help is-danger">
                                Enter a single Sass value, without braces or semicolons.
                            </p>
                        </div>
                    </div>
                </div>

                <div class="customizer-footer">
                    <button
                        type="button"
                        class="button is-light"
                        :disabled="!hasChanges"
                        @click="reset">
                        Reset
                    </button>
                    <button
                        type="button"
                        class="button is-primary"
                        :disabled="isInvalid"
                        @click="copy">
                        Copy Sass
                    </button>
                </div>
            </div>
        </transition>
    </div>
</template>

<script>
import components from '@/customizer/components'
import {
    sections,
    getChanges,
    getValue,
    getSass,
    getPreviewSass,
    getVariableAt,
    parseComponentValue
} from '@/customizer/theme'

const STORAGE_KEY = 'buefy-vue2-customizer'
const WORKER_URL = '/static/customizer/worker.js'
const PREVIEW_DELAY = 250

export default {
    name: 'TheCustomizer',
    data() {
        return {
            sections,
            components,
            component: null,
            isOpen: false,
            changes: {},
            // Text of component settings that cannot be used, by variable
            rejected: {},
            isUpdating: false,
            error: null,
            // Whether the error is in the theme itself
            isInvalid: false
        }
    },
    computed: {
        hasChanges() {
            return Object.keys(this.changes).length > 0
        },
        status() {
            return this.isUpdating && !this.error ? 'Updating…' : ''
        },
        componentSettings() {
            const component = components.find(({ name }) => name === this.component)
            return component ? component.settings : []
        }
    },
    watch: {
        '$route.path': {
            handler: 'selectComponent',
            immediate: true
        }
    },
    methods: {
        open() {
            this.isOpen = true
            // Download the compiler now, so that the first change shows up sooner
            this.startWorker()
            this.$nextTick(() => this.$refs.close.focus())
        },
        close() {
            this.isOpen = false
            this.$nextTick(() => this.$refs.toggle.focus())
        },
        valueOf(setting) {
            return getValue(setting, this.changes)
        },
        change(setting, value) {
            this.changes = getChanges({ ...this.changes, [setting.key]: value })
            this.save()
            this.schedulePreview()
        },
        // Preselects the component of the current page
        selectComponent(path) {
            const page = path.replace(/\/$/, '').split('/').pop()
            if (components.some(({ name }) => name === page)) this.component = page
        },
        isChanged({ variable }) {
            return variable in (this.changes.components || {})
        },
        componentValueOf({ variable }) {
            if (variable in this.rejected) return this.rejected[variable]
            return (this.changes.components || {})[variable] || ''
        },
        changeComponent({ variable }, text) {
            const value = parseComponentValue(text)
            this.$delete(this.rejected, variable)
            if (value === null) {
                this.$set(this.rejected, variable, text)
                return
            }
            // An empty value goes back to the default
            this.changes = getChanges({
                ...this.changes,
                components: { ...this.changes.components, [variable]: value }
            })
            this.save()
            this.updatePreview()
        },
        reset() {
            this.changes = {}
            this.rejected = {}
            this.save()
            this.updatePreview()
        },
        copy() {
            // `navigator.clipboard` is missing on insecure origins
            Promise.resolve()
                .then(() => navigator.clipboard.writeText(getSass(this.changes)))
                .then(() => this.$buefy.toast.open('Copied to clipboard!'))
                .catch(() => this.$buefy.toast.open({
                    message: 'Error while copying to clipboard :(',
                    type: 'is-danger'
                }))
        },

        // The theme is not saved when the browser blocks the storage
        load() {
            try {
                this.changes = getChanges(JSON.parse(localStorage.getItem(STORAGE_KEY)))
            } catch (e) {
                this.changes = {}
            }
        },
        save() {
            try {
                if (this.hasChanges) {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.changes))
                } else {
                    localStorage.removeItem(STORAGE_KEY)
                }
            } catch (e) {}
        },

        schedulePreview() {
            clearTimeout(this.previewTimer)
            this.previewTimer = setTimeout(this.updatePreview, PREVIEW_DELAY)
        },
        updatePreview() {
            clearTimeout(this.previewTimer)
            this.error = null
            this.isInvalid = false
            if (!this.hasChanges) {
                this.requested = null
                this.applyStyles('')
                if (!this.compiling) this.isUpdating = false
                return
            }
            this.requested = getPreviewSass(this.changes)
            this.isUpdating = true
            this.compile()
        },
        // One theme at a time: while the worker is busy, only the latest
        // requested theme is kept
        compile() {
            if (this.compiling || !this.requested) return
            this.startWorker()
            if (!this.worker) return
            this.compiling = this.requested
            this.worker.postMessage(this.compiling)
        },
        onCompiled({ css, error, line, file }) {
            const source = this.compiling
            const isLatest = source === this.requested
            this.compiling = null
            if (!isLatest && this.requested) {
                this.compile()
                return
            }
            this.isUpdating = false
            // Without a requested theme, the customizer was reset meanwhile
            if (!this.requested) return
            if (error) {
                const place = line === null ? file : getVariableAt(source, line)
                this.error = place ? `${place}: ${error}` : error
                this.isInvalid = true
            } else {
                this.applyStyles(css)
            }
        },
        retry() {
            this.stopWorker()
            this.updatePreview()
        },
        startWorker() {
            if (this.worker) return
            try {
                this.worker = new Worker(WORKER_URL)
            } catch (e) {
                this.onWorkerError()
                return
            }
            this.worker.onmessage = ({ data }) => this.onCompiled(data)
            this.worker.onerror = this.onWorkerError
        },
        stopWorker() {
            if (this.worker) this.worker.terminate()
            this.worker = null
            this.compiling = null
        },
        onWorkerError() {
            this.stopWorker()
            this.isUpdating = false
            this.error = 'the Sass compiler could not be loaded.'
        },
        applyStyles(css) {
            if (!this.styles) {
                this.styles = document.createElement('style')
            }
            this.styles.textContent = css
            // Last in the head, to override the default styles
            document.head.appendChild(this.styles)
        }
    },
    created() {
        // Not reactive on purpose
        this.worker = null
        this.compiling = null
        this.requested = null
        this.styles = null
        this.previewTimer = null
    },
    mounted() {
        this.$eventHub.$on('customize', this.open)
        this.load()
        if (this.hasChanges) this.updatePreview()
    },
    beforeDestroy() {
        this.$eventHub.$off('customize', this.open)
        clearTimeout(this.previewTimer)
        this.stopWorker()
        if (this.styles) this.styles.remove()
    }
}
</script>
