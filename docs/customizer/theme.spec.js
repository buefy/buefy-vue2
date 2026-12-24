import fs from 'fs'
import path from 'path'
import sass from 'sass'
import {
    sections,
    getChanges,
    getComponentSettings,
    getPreviewSass,
    getSass,
    getValue,
    getVariableAt,
    parseComponentValue
} from './theme'

const root = path.resolve(__dirname, '../..')

// Compiles like a project where Buefy is installed
const compile = (source) => sass.renderSync({
    data: source,
    logger: sass.Logger.silent,
    includePaths: [root],
    importer: (url) => {
        if (url[0] !== '~') return null
        const file = url.replace(/^~bulma$/, '~bulma/bulma')
            .replace(/^~(?!buefy)/, 'node_modules/')
            .replace(/^~buefy\//, '')
        return { file: path.join(root, file) }
    }
}).css.toString()

const rule = (css, selector) => {
    const start = css.indexOf(`\n${selector} {`)
    return start < 0 ? null : css.slice(start + 1, css.indexOf('}', start))
}

describe('Theme customizer', () => {
    it('keeps only valid values that differ from the default', () => {
        expect(getChanges({
            primary: '#7957d5',
            info: '#ABCDEF',
            danger: 'red; } body { display: none',
            radius: 12,
            sizeNormal: 99,
            speedSlow: '10',
            unknown: 1
        })).toEqual({ info: '#ABCDEF', radius: 12 })
        expect(getChanges(null)).toEqual({})
    })

    it('uses the primary color for links until the link color changes', () => {
        const link = sections[0].settings[1]
        expect(getValue(link, {})).toBe('#7957d5')
        expect(getValue(link, { primary: '#ff0066' })).toBe('#ff0066')
        expect(getValue(link, { primary: '#ff0066', link: '#008844' })).toBe('#008844')
    })

    it('always writes the primary and link colors, and else only changes', () => {
        expect(getSass({})).toBe(`// Buefy theme
$primary: #7957d5;
$link: $primary;

// Import Bulma and Buefy styles
@import "~bulma";
@import "~buefy/src/scss/buefy";
`)
        const sass = getSass({ link: '#008844', sizeNormal: 1.1, speedSlow: 0 })
        expect(sass).toContain('$link: #008844;\n$size-normal: 1.10rem;\n$speed-slow: 0ms;\n')
    })

    it('accepts a single Sass value for a component variable', () => {
        expect(parseComponentValue(' rgba($black, 0.2); ')).toBe('rgba($black, 0.2)')
        expect(parseComponentValue('')).toBe('')
        expect(parseComponentValue('1px; } a { color: red')).toBeNull()
        expect(getChanges({
            components: {
                '$slider-radius': '1px',
                '$rate-color': '',
                '$rate-spaced': 5,
                '$steps-active-color': 'red; }',
                'a { b': '1px'
            }
        })).toEqual({ components: { '$slider-radius': '1px' } })
        expect(getChanges({ components: { '$rate-color': '' } })).toEqual({})
    })

    it('finds the variable on a line of the Sass', () => {
        const sass = getPreviewSass({ components: { '$rate-color': '$oops' } })
        const line = sass.split('\n').indexOf('$rate-color: $oops;')
        expect(getVariableAt(sass, line)).toBe('$rate-color')
        expect(getVariableAt(sass, line - 1)).toBeNull()
    })

    it('offers component variables that exist, with their real default', () => {
        const scss = path.join(root, 'src/scss/components')
        const source = fs.readdirSync(scss)
            .map((file) => fs.readFileSync(path.join(scss, file), 'utf8'))
            .join('\n')
        const defaults = {}
        source.replace(/^(\$[\w-]+):\s*([^;]+?)\s*!default;/gm, (_, name, value) => {
            // Not documented: shared by the toast and snackbar shadows
            defaults[name] = value.replace('$notices-box-shadow', defaults['$notices-box-shadow'])
        })
        const pages = path.join(root, 'docs/pages/components')
        const documented = {}
        fs.readdirSync(pages).forEach((name) => {
            const file = path.join(pages, name, 'variables', `${name}.js`)
            if (!fs.existsSync(file)) return
            getComponentSettings(require(file).default).forEach((setting) => {
                documented[setting.variable] = setting.default
            })
        })
        expect(Object.keys(documented).length).toBeGreaterThan(90)
        Object.keys(documented).forEach((variable) => {
            expect(`${variable}: ${documented[variable]}`).toBe(`${variable}: ${defaults[variable]}`)
        })
    })

    it('gives the same component styles in the copied Sass and in the preview', () => {
        const changes = {
            primary: '#ffcc00',
            link: '#008844',
            info: '#112233',
            success: '#445566',
            warning: '#778899',
            danger: '#990000',
            radius: 13,
            sizeNormal: 1.2,
            speedSlow: 310,
            speedSlower: 420,
            components: {
                '$switch-active-background-color': 'darken($link, 7%)',
                '$rate-color': '$grey-dark',
                '$slider-thumb-radius': '3px 1px'
            }
        }
        const copied = compile(getSass(changes))
        const preview = compile(getPreviewSass(changes))
        const selectors = [
            '.button',
            'a',
            '.b-radio.radio input[type=radio] + .check',
            '.switch input[type=checkbox] + .check',
            '.switch input[type=checkbox]:checked + .check',
            '.rate .rate-item',
            '.b-slider .b-slider-thumb-wrapper .b-slider-thumb'
        ]
        ;['primary', 'link', 'info', 'success', 'warning', 'danger'].forEach((type) => {
            selectors.push(`.button.is-${type}`, `.button.is-${type}.is-light`, `.tag:not(body).is-${type}`)
        })
        selectors.forEach((selector) => {
            expect(`${selector}: ${Boolean(rule(copied, selector))}`).toBe(`${selector}: true`)
            expect(rule(preview, selector)).toBe(rule(copied, selector))
        })
        expect(copied).toContain('13px')
        expect(copied).toContain('border-radius: 3px 1px')
        expect(copied).toContain('310ms')
        expect(copied).toContain('420ms')
    })
})
