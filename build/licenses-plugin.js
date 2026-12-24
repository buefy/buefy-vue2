'use strict'
const fs = require('fs')
const path = require('path')

const nodeModules = path.join(__dirname, '../node_modules')

// Published with the docs, but not as modules of the JavaScript bundles:
// styles, fonts and the scripts of the theme customizer
const EXTRA_PACKAGES = [
  '@fortawesome/fontawesome-free',
  '@mdi/font',
  'bulma',
  'highlight.js',
  'immutable',
  'sass'
]

// Folder of the package that a file belongs to, e.g. `node_modules/@mdi/font`
function packageOf (file) {
  const match = /^.*[\\/]node_modules[\\/](@[^\\/]+[\\/])?[^\\/]+/.exec(file)
  return match && match[0]
}

function notice (directory) {
  const pack = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'))
  const file = fs.readdirSync(directory).find((name) => /^licen[cs]e/i.test(name))
  const author = pack.author && (pack.author.name || pack.author)
  const details = [
    `${pack.name} ${pack.version}`,
    pack.license && `License: ${pack.license.type || pack.license}`,
    author && `Author: ${author}`,
    pack.homepage
  ]
  const text = file && fs.readFileSync(path.join(directory, file), 'utf8').trim()
  return details.filter(Boolean).join('\n') + (text ? `\n\n${text}` : '')
}

/**
 * Emits a text file with the licenses of the third-party packages that the
 * docs distribute, because the minified bundles do not keep all the notices.
 */
module.exports = class LicensesPlugin {
  constructor (filename) {
    this.filename = filename
  }

  apply (compiler) {
    compiler.plugin('emit', (compilation, callback) => {
      try {
        const directories = new Set(EXTRA_PACKAGES.map((name) => path.join(nodeModules, name)))
        compilation.modules.forEach(({ resource }) => {
          const directory = resource && packageOf(resource)
          if (directory) directories.add(directory)
        })
        const content = [...new Set([...directories].map(notice))]
          .sort((a, b) => a.localeCompare(b, 'en'))
          .join(`\n\n${'-'.repeat(80)}\n\n`) + '\n'
        compilation.assets[this.filename] = {
          source: () => content,
          size: () => Buffer.byteLength(content)
        }
        callback()
      } catch (error) {
        callback(error)
      }
    })
  }
}
