module.exports = {
  env: {
    browser: true,
    es2021: true,
    node: true,
    jest: true
  },
  extends: [
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    'indent': ['error', 2],
    'linebreak-style': ['error', 'unix'],
    'quotes': ['error', 'single'],
    'semi': ['error', 'always'],
    'no-unused-vars': ['warn'],
    'no-console': ['warn'],
    'prefer-const': ['error'],
    'no-var': ['error'],
    'arrow-spacing': ['error'],
    'comma-dangle': ['error', 'never'],
    'space-before-blocks': ['error'],
    'keyword-spacing': ['error'],
    'object-curly-spacing': ['error', 'always'],
    'array-bracket-spacing': ['error', 'never'],
    'no-trailing-spaces': ['error'],
    'eol-last': ['error'],
    'no-multiple-empty-lines': ['error', { max: 2 }],
    'space-in-parens': ['error', 'never'],
    'comma-spacing': ['error', { before: false, after: true }],
    'key-spacing': ['error', { beforeColon: false, afterColon: true }],
    'brace-style': ['error', '1tbs'],
    'curly': ['error'],
    'no-duplicate-imports': ['error'],
    'prefer-arrow-callback': ['error'],
    'arrow-parens': ['error', 'as-needed']
  },
  ignorePatterns: [
    'node_modules/',
    'dist/',
    'build/',
    'coverage/',
    'logs/',
    '*.min.js'
  ]
};