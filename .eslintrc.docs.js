// Correctness-only checks for docs/pages, which `npm run lint` ignores
// (see .eslintignore) because of pre-existing style issues.
// Run with `npm run lint:docs`: catches syntax errors, broken templates
// and duplicate keys in the docs API tables and examples, but no style.

module.exports = {
    root: true,
    parser: 'vue-eslint-parser',
    parserOptions: {
        parser: 'babel-eslint',
        ecmaVersion: 2018,
        sourceType: 'module'
    },
    plugins: ['vue'],
    rules: {
        'vue/no-parsing-error': 'error',
        'vue/valid-template-root': 'error',
        'no-dupe-keys': 'error',
        'no-dupe-args': 'error',
        'no-unreachable': 'error'
    }
}
