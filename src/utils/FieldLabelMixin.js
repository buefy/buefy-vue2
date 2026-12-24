/**
 * Names controls that a <label> element cannot be linked to: uses the
 * `aria-label` prop, or else the label of the closest Field that has one.
 */
export default {
    inject: {
        closestField: {
            from: 'BField',
            default: false
        }
    },
    computed: {
        accessibleLabel() {
            if (this.ariaLabel) return this.ariaLabel

            let field = this.closestField
            while (field && !field.label) {
                field = field.parent
            }
            return field ? field.label : undefined
        }
    }
}
