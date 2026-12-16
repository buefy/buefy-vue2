import Icon from '../components/icon/Icon.vue'

const TYPE_ICONS = {
    'is-info': 'information',
    'is-success': 'check-circle',
    'is-warning': 'alert',
    'is-danger': 'alert-circle'
}

export default {
    components: {
        [Icon.name]: Icon
    },
    // deprecated, to replace with default 'value' in the next breaking change
    model: {
        prop: 'active',
        event: 'update:active'
    },
    props: {
        active: {
            type: Boolean,
            default: true
        },
        title: String,
        closable: {
            type: Boolean,
            default: true
        },
        message: String,
        type: String,
        hasIcon: Boolean,
        size: String,
        icon: String,
        iconPack: String,
        iconSize: String,
        autoClose: {
            type: Boolean,
            default: false
        },
        duration: {
            type: Number,
            default: 2000
        },
        progressBar: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            isActive: this.active,
            remainingTime: this.duration / 1000, // in seconds
            newIconSize: this.iconSize || this.size || 'is-large'
        }
    },
    watch: {
        active(value) {
            this.isActive = value
        },
        isActive(value) {
            if (value) {
                this.setAutoClose()
                this.setDurationProgress()
            } else {
                if (this.timer) {
                    clearTimeout(this.timer)
                }
            }
        }
    },
    computed: {
        /**
         * Icon name (MDI) based on type.
         */
        computedIcon() {
            if (this.icon) {
                return this.icon
            }
            if (!this.type) {
                return null
            }
            // type may be compound, e.g. 'is-danger is-light':
            // the first color class with a known icon wins
            const classes = this.type.split(' ')
            for (let i = 0; i < classes.length; i++) {
                if (TYPE_ICONS.hasOwnProperty(classes[i])) {
                    return TYPE_ICONS[classes[i]]
                }
            }
            return null
        }
    },
    methods: {
        /**
         * Close the Message and emit events.
         */
        close() {
            this.isActive = false
            this.resetDurationProgress()
            this.$emit('close')
            this.$emit('update:active', false)
        },
        click() {
            this.$emit('click')
        },
        /**
         * Set timer to auto close message
         */
        setAutoClose() {
            if (this.autoClose) {
                this.timer = setTimeout(() => {
                    if (this.isActive) {
                        this.close()
                    }
                }, this.duration)
            }
        },
        setDurationProgress() {
            if (this.progressBar) {
                /**
                 * Runs every one second to set the duration passed before
                 * the alert will auto close to show it in the progress bar (Remaining Time)
                 */
                this.clearDurationProgress()
                // Kept per instance: a shared id would be overwritten by other notices
                this.progressInterval = setInterval(() => {
                    if (this.remainingTime > 0) {
                        this.remainingTime -= 1
                    } else {
                        this.resetDurationProgress()
                    }
                }, 1000)
            }
        },
        clearDurationProgress() {
            clearInterval(this.progressInterval)
            this.progressInterval = null
        },
        resetDurationProgress() {
            /**
             * Wait until the component get closed and then reset
             **/
            setTimeout(() => {
                this.remainingTime = this.duration / 1000
                this.clearDurationProgress()
            }, 100)
        }
    },
    mounted() {
        this.setAutoClose()
    },
    beforeDestroy() {
        clearTimeout(this.timer)
        this.clearDurationProgress()
    }
}
