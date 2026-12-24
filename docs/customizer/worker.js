/* eslint-env worker */
/* global Immutable */

// Compiles Sass in the background for the theme customizer.
// `build/customizer-plugin.js` serves this file as is (no webpack, no Babel),
// next to the compiler and the Sass sources.
importScripts('immutable.js', 'sass.js')

// `self` is needed: sass.js also declares a `_cliPkgExports` of its own
const sass = {}
self._cliPkgExports.pop().load({ immutable: Immutable }, sass)

const sources = fetch('sources.json').then((response) => {
    if (!response.ok) throw new Error('Could not download the Sass sources')
    return response.json()
})
// Reported when a theme is compiled
sources.catch(() => {})

// Finds the source of an import, like Sass does for files:
// with or without the leading underscore and the extension
function resolve(files, path) {
    const slash = path.lastIndexOf('/') + 1
    const directory = path.slice(0, slash)
    const name = path.slice(slash)
    for (const base of [name, `_${name}`]) {
        for (const extension of ['', '.scss', '.sass']) {
            const file = directory + base + extension
            if (typeof files[file] === 'string') return file
        }
    }
    return null
}

function createImporter(files) {
    return {
        canonicalize(url) {
            const path = url
                .replace(/^src:\//, '')
                .replace(/^~bulma$/, 'node_modules/bulma/bulma')
                .replace(/^~/, 'node_modules/')
            const file = resolve(files, path)
            return file && new URL(`src:/${file}`)
        },
        load(url) {
            const file = decodeURIComponent(url.pathname.slice(1))
            return {
                contents: files[file],
                syntax: /\.sass$/.test(file) ? 'indented' : 'scss'
            }
        }
    }
}

onmessage = ({ data }) => {
    sources.then((files) => {
        const { css } = sass.compileString(data, {
            importers: [createImporter(files)],
            logger: sass.Logger.silent,
            style: 'compressed',
            charset: false
        })
        postMessage({ css })
    }).catch((error) => {
        const { span } = error
        postMessage({
            error: error.sassMessage || error.message || String(error),
            // Where it went wrong: a line of the theme, or a file that uses it
            line: span && !span.url ? span.start.line : null,
            file: span && span.url ? span.url.pathname.split('/').pop() : null
        })
    })
}
