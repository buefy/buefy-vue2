'use strict'
const fs = require('fs')
const path = require('path')

const root = path.join(__dirname, '..')

// Sass sources that the theme customizer can import
const SOURCES = [
  'node_modules/bulma/bulma.sass',
  'node_modules/bulma/sass',
  'src/scss',
  'docs/assets/scss'
]

// Files that the customizer's worker loads with `importScripts`
const SCRIPTS = {
  'worker.js': 'docs/customizer/worker.js',
  'immutable.js': 'node_modules/immutable/dist/immutable.min.js',
  'sass.js': 'node_modules/sass/sass.dart.js'
}

function readSources (file, sources) {
  const absolute = path.join(root, file)
  if (fs.statSync(absolute).isDirectory()) {
    fs.readdirSync(absolute).forEach((name) => readSources(`${file}/${name}`, sources))
  } else if (/\.s[ac]ss$/.test(file)) {
    sources[file] = fs.readFileSync(absolute, 'utf8')
  }
  return sources
}

function asset (content) {
  return {
    source: () => content,
    size: () => Buffer.byteLength(content)
  }
}

/**
 * Emits what the docs' theme customizer needs to compile Sass in the browser:
 * the Sass compiler, a worker that runs it, and the Sass sources as JSON.
 * The page only downloads them once the customizer is used.
 */
module.exports = class CustomizerPlugin {
  constructor (directory) {
    this.directory = directory
    this.scripts = {}
  }

  apply (compiler) {
    compiler.plugin('emit', (compilation, callback) => {
      try {
        Object.keys(SCRIPTS).forEach((name) => {
          const file = path.join(root, SCRIPTS[name])
          // The compiler is 5 MB, do not read it again on every rebuild
          this.scripts[name] = this.scripts[name] || asset(fs.readFileSync(file, 'utf8'))
          compilation.assets[`${this.directory}/${name}`] = this.scripts[name]
        })
        const sources = SOURCES.reduce((all, file) => readSources(file, all), {})
        compilation.assets[`${this.directory}/sources.json`] = asset(JSON.stringify(sources))
        callback()
      } catch (error) {
        callback(error)
      }
    })
  }
}
