module.exports = {
    roots: [
        '<rootDir>/src',
        '<rootDir>/docs/components',
        '<rootDir>/docs/customizer'
    ],
    moduleFileExtensions: [
        'js',
        'vue'
    ],
    transform: {
        '^.+\\.js$': '<rootDir>/node_modules/babel-jest',
        '.*\\.(vue)$': '<rootDir>/node_modules/vue-jest'
    },
    moduleNameMapper: {
        '^@components/(.*)$': '<rootDir>/src/components/$1',
        '^@utils/(.*)$': '<rootDir>/src/utils/$1'
    },
    snapshotSerializers: [
        '<rootDir>/node_modules/jest-serializer-vue'
    ],
    coverageDirectory: './coverage/',
    collectCoverage: true,
    // Also count the files that no test loads. Jest cannot load src/index.js: Babel 6 leaves
    // `import` in its CommonJS output (transform-runtime together with `export *`).
    collectCoverageFrom: [
        'src/**/*.{js,vue}',
        '!src/**/*.spec.js',
        '!src/index.js'
    ],
    // JUnit report for Codecov Test Analytics (uploaded in CI)
    reporters: [
        'default',
        ['jest-junit', { outputDirectory: './test-results', outputName: 'junit.xml' }]
    ],
    testURL: 'http://localhost/'
}
