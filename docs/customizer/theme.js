const isColor = (value) => /^#[0-9a-f]{6}$/i.test(value)

const color = (key, label, defaultValue) => ({
    key,
    label,
    variable: `$${key}`,
    default: defaultValue,
    isValid: isColor,
    format: (value) => value.toLowerCase()
})

const range = (key, label, variable, unit, { min, max, step, initial, digits = 0 }) => ({
    key,
    label,
    variable,
    min,
    max,
    step,
    default: initial,
    isValid: (value) => typeof value === 'number' && value >= min && value <= max,
    format: (value) => `${value.toFixed(digits)}${unit}`
})

// `default` is the value that the docs use. The link color has none: like in
// Buefy itself, it follows the primary color until it is changed.
export const sections = [
    {
        title: 'Colors',
        type: 'color',
        settings: [
            color('primary', 'Primary', '#7957d5'),
            color('link', 'Link'),
            color('info', 'Info', '#3e8ed0'),
            color('success', 'Success', '#48c78e'),
            color('warning', 'Warning', '#ffe08a'),
            color('danger', 'Danger', '#f14668')
        ]
    },
    {
        title: 'Shape',
        type: 'range',
        settings: [
            range('radius', 'Border radius', '$radius', 'px', { min: 0, max: 20, step: 1, initial: 4 })
        ]
    },
    {
        title: 'Typography',
        type: 'range',
        settings: [
            range('sizeNormal', 'Base font size', '$size-normal', 'rem', { min: 0.75, max: 1.25, step: 0.05, digits: 2, initial: 1 })
        ]
    },
    {
        title: 'Animations',
        type: 'range',
        settings: [
            range('speedSlow', 'Speed slow', '$speed-slow', 'ms', { min: 0, max: 500, step: 10, initial: 150 }),
            range('speedSlower', 'Speed slower', '$speed-slower', 'ms', { min: 0, max: 500, step: 10, initial: 250 })
        ]
    }
]

const settings = sections.reduce((all, section) => all.concat(section.settings), [])

/**
 * Keep only valid settings that differ from the default.
 * What is left can safely be written to Sass.
 */
export function getChanges(values) {
    const changes = {}
    settings.forEach((setting) => {
        const value = values && values[setting.key]
        if (setting.isValid(value) && value !== setting.default) {
            changes[setting.key] = value
        }
    })
    return changes
}

export function getValue(setting, changes) {
    if (setting.key in changes) return changes[setting.key]
    return setting.key === 'link'
        ? getValue(settings[0], changes)
        : setting.default
}

/**
 * Sass variables of a theme. Primary and link are always there: without them
 * Bulma would use its own turquoise and blue instead of Buefy's colors.
 */
function getVariables(changes) {
    return settings
        .filter(({ key }) => key === 'primary' || key === 'link' || key in changes)
        .map((setting) => {
            const value = setting.key === 'link' && !('link' in changes)
                ? '$primary'
                : setting.format(getValue(setting, changes))
            return `${setting.variable}: ${value};`
        })
        .join('\n')
}

/** Sass for the user's own project */
export function getSass(changes) {
    return `// Buefy theme
${getVariables(changes)}

// Import Bulma and Buefy styles
@import "~bulma";
@import "~buefy/src/scss/buefy";
`
}

/** Sass of this site with the theme applied, for the worker */
export function getPreviewSass(changes) {
    return `${getVariables(changes)}
$docs-primary: $primary;
$docs-link: $link;
@import "docs/assets/scss/site";
`
}
