/**
 * @jest-environment node
 */
import path from 'path'
import sass from 'sass'

// jsdom does not compute CSS, so check the compiled selectors instead
describe('dropdown styles', () => {
    let css

    beforeAll(() => {
        css = sass.compile(path.resolve(__dirname, '../buefy-build.scss'), {
            loadPaths: [path.resolve(__dirname, '..')],
            quietDeps: true,
            logger: sass.Logger.silent
        }).css
    }, 60000)

    // declarations of the first rule whose selector list contains `selector`
    const declarationsOf = (selector) => {
        const rules = css.split('}')
        for (let i = 0; i < rules.length; i++) {
            const [selectors, body] = rules[i].split('{')
            if (body && selectors.split(',').map((s) => s.trim()).indexOf(selector) >= 0) {
                return body.replace(/\s+/g, ' ').trim()
            }
        }
        return null
    }

    it('does not apply position styles to nested dropdown menus', () => {
        // e.g. a datepicker (its own dropdown) inside a positioned dropdown
        const leaking = css.match(/\.dropdown\.is-(top|bottom)-(left|right) \.dropdown-menu/g)
        expect(leaking).toBeNull()
    })

    it('applies position styles to the direct dropdown menu', () => {
        expect(declarationsOf('.dropdown.is-top-right > .dropdown-menu'))
            .toBe('top: auto; bottom: 100%;')
        expect(declarationsOf('.dropdown.is-top-left > .dropdown-menu'))
            .toBe('top: auto; bottom: 100%; right: 0; left: auto;')
        expect(declarationsOf('.dropdown.is-bottom-left > .dropdown-menu'))
            .toBe('right: 0; left: auto;')
    })
})
