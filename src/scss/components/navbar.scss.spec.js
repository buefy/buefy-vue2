/**
 * @jest-environment node
 */
import path from 'path'
import sass from 'sass'

const compile = (source) => sass.compileString(source, {
    loadPaths: [path.resolve(__dirname, '..')],
    url: new URL(`file://${path.resolve(__dirname, '../test.scss')}`),
    quietDeps: true,
    logger: sass.Logger.silent
}).css

// jsdom does not compute CSS, so check the compiled selectors instead
describe('navbar styles', () => {
    // Rules about the visibility of dropdowns, as [media query, selectors, visibility]
    const getRules = (css) => {
        const rules = []
        let media = ''
        css.replace(/([^{}]+)\{|\}/g, (match, prelude, offset) => {
            if (!prelude) return
            const text = prelude.trim()
            if (text[0] === '@') {
                media = text
                return
            }
            const start = offset + match.length
            const body = css.slice(start, css.indexOf('}', start))
            const visibility = /visibility: (\w+)/.exec(body)
            if (visibility && text.indexOf('.navbar-dropdown') >= 0) {
                rules.push([media, text.split(',').map((s) => s.trim()), visibility[1]])
            }
            // The rule is the last one of its media query
            if (/^\s*\}/.test(css.slice(css.indexOf('}', start) + 1))) media = ''
        })
        return rules
    }

    const getExpected = (media) => [
        [media, [
            '.navbar.is-spaced .navbar-dropdown',
            '.navbar .navbar-dropdown.is-boxed'
        ], 'hidden'],
        [media, [
            '.navbar .navbar-item.has-dropdown.is-active .navbar-dropdown',
            '.navbar .navbar-item.has-dropdown.is-hoverable:focus .navbar-dropdown',
            '.navbar .navbar-item.has-dropdown.is-hoverable:focus-within .navbar-dropdown',
            '.navbar .navbar-item.has-dropdown.is-hoverable:hover .navbar-dropdown'
        ], 'visible']
    ]

    it('hides closed boxed and spaced dropdowns on desktop only, and shows them on focus', () => {
        expect(getRules(compile('@import "buefy-build";')))
            .toEqual(getExpected('@media screen and (min-width: 1024px)'))
    }, 60000)

    it('follows the navbar breakpoint of Bulma', () => {
        expect(getRules(compile('$navbar-breakpoint: 769px; @import "buefy-build";')))
            .toEqual(getExpected('@media screen and (min-width: 769px)'))
    }, 60000)
})
