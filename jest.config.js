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
    // JUnit report for Codecov Test Analytics (uploaded in CI)
    reporters: [
        'default',
        ['jest-junit', { outputDirectory: './test-results', outputName: 'junit.xml' }]
    ],
    testURL: 'http://localhost/'
}
