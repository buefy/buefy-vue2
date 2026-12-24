import fs from 'fs'
import path from 'path'
import Vue from 'vue'

// Every component can be installed on its own, so it has to register the components in its
// template itself.
const files = fs.readdirSync(__dirname)
    .filter((name) => fs.statSync(path.join(__dirname, name)).isDirectory())
    .reduce((result, name) => result.concat(
        fs.readdirSync(path.join(__dirname, name))
            .filter((file) => file.endsWith('.vue'))
            .map((file) => `${name}/${file}`)
    ), [])

const getMissing = (file) => {
    const [template] = fs.readFileSync(path.join(__dirname, file), 'utf8').split('<script>')
    const tags = (template.match(/<b-[a-z-]+/g) || []).map((tag) => tag.slice(1))
    const component = require(`./${file}`).default
    const names = []
    // Not Object.keys, because the components of mixins are on the prototype
    for (const name in Vue.extend(component).options.components) {
        names.push(name.toLowerCase())
    }
    return tags.filter((tag, index) => {
        return tags.indexOf(tag) === index && !names.includes(tag.replace(/-/g, ''))
    })
}

describe('Component registration', () => {
    it.each(files)('%s registers the components in its template', (file) => {
        expect(getMissing(file)).toEqual([])
    })
})
