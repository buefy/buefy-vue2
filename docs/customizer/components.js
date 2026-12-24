import { getComponentSettings } from './theme'

const files = require.context('@/pages/components', true, /\/variables\/\w+\.js$/)

/** Components with Sass variables of their own: `{ name, label, settings }` */
export default files.keys()
    .map((file) => {
        const name = file.split('/')[1]
        return {
            name,
            label: name.charAt(0).toUpperCase() + name.slice(1),
            settings: getComponentSettings(files(file).default)
        }
    })
    .filter(({ settings }) => settings.length)
