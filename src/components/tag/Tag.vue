<template>
    <div v-if="attached && closable" class="tags has-addons inline-tags">
        <span
            class="tag"
            :class="[type, size, { 'is-rounded': rounded }]">
            <b-icon
                v-if="icon"
                :icon="icon"
                :size="size"
                :type="iconType"
                :pack="iconPack" />
            <span :class="{ 'has-ellipsis': ellipsis }" @click="click">
                <slot/>
            </span>
        </span>
        <a
            class="tag"
            role="button"
            :aria-label="ariaCloseLabel"
            :tabindex="tabstop ? 0 : false"
            :disabled="disabled"
            :class="[size,
                     closeType,
                     {'is-rounded': rounded},
                     closeIcon ? 'has-delete-icon' : 'is-delete']"
            @click="close"
            @keydown.enter.space.prevent="closeOnKeydown"
            @keyup.delete.prevent="close">
            <b-icon
                custom-class=""
                v-if="closeIcon"
                :icon="closeIcon"
                :size="size"
                :type="closeIconType"
                :pack="closeIconPack"
            />
        </a>
    </div>
    <span
        v-else
        class="tag"
        :class="[type, size, { 'is-rounded': rounded }]">
        <b-icon
            v-if="icon"
            :icon="icon"
            :size="size"
            :type="iconType"
            :pack="iconPack" />
        <span :class="{ 'has-ellipsis': ellipsis }" @click="click">
            <slot/>
        </span>

        <a
            v-if="closable"
            role="button"
            :aria-label="ariaCloseLabel"
            class="delete is-small"
            :class="closeType"
            :disabled="disabled"
            :tabindex="tabstop ? 0 : false"
            @click="close"
            @keydown.enter.space.prevent="closeOnKeydown"
            @keyup.delete.prevent="close"
        />
    </span>
</template>

<script>
import Icon from '../icon/Icon.vue'

export default {
    name: 'BTag',
    components: {
        [Icon.name]: Icon
    },
    props: {
        attached: Boolean,
        closable: Boolean,
        type: [String, Object],
        size: String,
        rounded: Boolean,
        disabled: Boolean,
        ellipsis: Boolean,
        tabstop: {
            type: Boolean,
            default: true
        },
        ariaCloseLabel: {
            type: String,
            default: 'Remove'
        },
        icon: String,
        iconType: String,
        iconPack: String,
        closeType: String,
        closeIcon: String,
        closeIconPack: String,
        closeIconType: String
    },
    methods: {
        /**
        * Emit close event when delete button is clicked
        * or enter, space or delete key is pressed.
        */
        close(event) {
            if (this.disabled) return

            this.$emit('close', event)
        },
        /**
        * Close once per key press: a held key must not go on to close the
        * next tag when a list reuses the focused element.
        */
        closeOnKeydown(event) {
            if (event.repeat) return

            this.close(event)
        },
        /**
        * Emit click event when tag is clicked.
        */
        click(event) {
            if (this.disabled) return

            this.$emit('click', event)
        }
    }
}
</script>
