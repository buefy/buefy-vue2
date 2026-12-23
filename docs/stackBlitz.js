import indexHtml from '!!raw-loader!./templates/stackblitz/index.html'
import packageJson from '!!raw-loader!./templates/stackblitz/package.json'
import viteConfig from '!!raw-loader!./templates/stackblitz/vite.config.js'
import mainJs from '!!raw-loader!./templates/stackblitz/src/main.js'
import sampleData from '!!raw-loader!./data/sample.json'

// Added to the project only when the example's code contains `usedBy`
const OPTIONAL_PACKAGES = [
    { usedBy: 'this.$http', name: 'axios', version: '^1.6.0' },
    { usedBy: 'cleave.js', name: 'cleave.js', version: '^1.6.0' },
    { usedBy: 'lodash/', name: 'lodash', version: '^4.17.21' },
    { usedBy: 'lang="scss"', name: 'sass', version: '^1.69.5' },
    { usedBy: 'sortablejs', name: 'sortablejs', version: '^1.15.1' },
    { usedBy: 'vue-breakpoint-mixin', name: 'vue-breakpoint-mixin', version: '^1.5.0' },
    { usedBy: 'router-link', name: 'vue-router', version: '^3.6.5' }
]

function createMain(code) {
    let main = mainJs
    // What docs/main.js provides to the examples
    if (code.includes('this.$http')) {
        main = main
            .replace('import App from', "import axios from 'axios'\nimport App from")
            .replace('Vue.use(Buefy)\n', 'Vue.use(Buefy)\nVue.prototype.$http = axios\n')
    }
    if (code.includes('router-link')) {
        main = main
            .replace('import App from', "import VueRouter from 'vue-router'\nimport App from")
            .replace('Vue.use(Buefy)\n', 'Vue.use(Buefy)\nVue.use(VueRouter)\n')
            .replace('new Vue({\n', 'new Vue({\n    router: new VueRouter(),\n')
    }
    return main
}

/**
 * Files of a Vite project that runs an example of the documentation.
 */
export function createProjectFiles(code) {
    const pack = JSON.parse(packageJson)
    OPTIONAL_PACKAGES.forEach(({ usedBy, name, version }) => {
        if (code.includes(usedBy)) pack.dependencies[name] = version
    })

    const files = {
        'index.html': indexHtml,
        'package.json': JSON.stringify(pack, null, 2),
        'vite.config.js': viteConfig,
        'src/main.js': createMain(code),
        'src/App.vue': code.replace(/(["'(])\/static\//g, '$1https://v2.buefy.org/static/')
    }
    if (code.includes('@/data/sample.json')) files['src/data/sample.json'] = sampleData
    return files
}

/**
 * Open an example in a new StackBlitz tab.
 *
 * Submits the same form as `openProject` of @stackblitz/sdk, whose bundles
 * use syntax that webpack 3 can't parse.
 */
export function openStackBlitz(code, title) {
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = 'https://stackblitz.com/run?file=src%2FApp.vue'
    form.target = '_blank'
    form.setAttribute('rel', 'noopener')
    form.style.display = 'none'

    const addField = (name, value) => {
        const input = document.createElement('input')
        input.type = 'hidden'
        input.name = name
        input.value = value
        form.appendChild(input)
    }
    addField('project[title]', title)
    addField('project[description]', 'Buefy for Vue 2 example')
    addField('project[template]', 'node')
    const files = createProjectFiles(code)
    Object.keys(files).forEach((path) => addField(`project[files][${path}]`, files[path]))

    document.body.appendChild(form)
    form.submit()
    document.body.removeChild(form)
}
