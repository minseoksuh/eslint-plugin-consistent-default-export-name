'use strict';

const js = require('@eslint/js');
const globals = require('globals');
const importX = require('eslint-plugin-import-x');
const prettierRecommended = require('eslint-plugin-prettier/recommended');

module.exports = [
    { ignores: ['node_modules/', 'tests/files/'] },
    js.configs.recommended,
    importX.flatConfigs.recommended,
    {
        files: ['**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'commonjs',
            globals: { ...globals.node, ...globals.es2021, ...globals.mocha },
        },
        rules: {
            'import-x/no-unresolved': [2, { commonjs: true }],
        },
    },
    prettierRecommended,
];
