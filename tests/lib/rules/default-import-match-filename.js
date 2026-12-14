/**
 * @author Chiawen Chen (github: @golopot)
 */

const { RuleTester } = require('eslint');

const rule = require('../../../lib/rules/default-import-match-filename');

const path = require('path');

function testFilePath(relativePath) {
    return path.join(process.cwd(), './tests/files', relativePath);
}

const languageOptions = {
    ecmaVersion: 6,
    sourceType: 'module',
};

const ruleTester = new RuleTester({ languageOptions });

function getMessage(filename) {
    return `Default import name does not match filename "${filename}".`;
}

/**
 * @param {string} code
 * @param {string} expectedFilename
 * @param {string} [filename]
 */
function fail(code, expectedFilename, filename) {
    return {
        code,
        errors: [
            {
                message: getMessage(expectedFilename),
            },
        ],
        ...(filename && { filename }),
    };
}

ruleTester.run('default-import-name', rule, {
    valid: [
        'import Cat from "./cat"',
        'import cat from "./cat"',
        'import cat from "./Cat"',
        'import Cat from "./Cat"',
        'import cat from "./cat.js"',
        'import cat from "./cat.ts"',
        'import cat from "./cat.jpeg"',
        'import cat from ".cat"',
        'import cat_ from "./cat"',
        'import cat from "./cat/index"',
        'import cat from "./cat/index.js"',
        'import cat from "./cat/index.css"',
        'import cat from "../cat/index.js"',
        'import merge from "lodash/merge"',
        'import cat from "/cat.js"', // absolute path
        'import cat from "C:\\cat.js"',
        'import cat from "C:/cat.js"',
        'import loudCat from "./loud-cat"',
        'import LOUDCAT from "./loud-cat"',
        'import loud_cat from "./loud-cat"',
        'import loudcat from "./loud_cat"',
        'import loud_cat from "./loud_cat"',
        'import loudCat from "./loud_cat"',
        'import catModel from "./cat.model"',
        'import catModel from "./cat.model.js"',
        'import doge from "cat"',
        'import doge from "loud-cat"',
        'import doge from ".cat"',
        'import doge from ""',
        'import whatever from "@foo/bar"',
        'import {doge} from "./cat"',
        'import cat, {doge} from "./cat"',
        'const cat = require("./cat")',
        'const cat = require("../cat")',
        'const cat = require("./cat/index")',
        'const cat = require("./cat/index.js")',
        'const doge = require("cat")',
        'const {f, g} = require("./cat")',
        {
            code: `import whatever from './ignored/foo.js'`,
            filename: testFilePath('default-import-match-filename/main.js'),
            options: [{ ignorePaths: ['**/ignored/*.js'] }],
        },
        {
            code: `import whatever from '../ignored/foo.js'`,
            filename: testFilePath(
                'default-import-match-filename/some-directory/a.js'
            ),
            options: [{ ignorePaths: ['**/ignored/*.js'] }],
        },
        {
            code: `import whatever from './ignored/foo.js'`,
            filename: testFilePath('default-import-match-filename/main.js'),
            options: [{ ignorePaths: ['**/foo.js'] }],
        },
        {
            code: `import whatever from './some-directory/a.js'`,
            filename: testFilePath('default-import-match-filename/main.js'),
            // This test should be ran with project root as process.cwd().
            options: [
                {
                    ignorePaths: [
                        'tests/files/default-import-match-filename/some-directory/a.js',
                    ],
                },
            ],
        },
        {
            code: `
            import someDirectory from ".";
            import someDirectory_ from "./";
            const someDirectory__ = require('.');
          `,
            filename: testFilePath(
                'default-import-match-filename/some-directory/a.js'
            ),
        },
        {
            code: `
            import packageName from "..";
            import packageName_ from "../";
            import packageName__ from "./..";
            import packageName___ from "./../";
            const packageName____ = require('..');
          `,
            filename: testFilePath(
                'default-import-match-filename/some-directory/a.js'
            ),
        },
        {
            code: 'import doge from "../index.js"',
            filename: 'doge/a/a.js',
        },
        {
            code: 'import JordanHarband from "./JordanHarband";',
        },
        {
            code: 'import JordanHarband from "./JordanHarband.js";',
        },
        {
            code: 'import JordanHarband from "./JordanHarband.jsx";',
        },
        {
            code: 'import JordanHarband from "/some/path/to/JordanHarband.js";',
        },
        {
            code: 'import JordanHarband from "/another/path/to/JordanHarband.js";',
        },
        {
            code: 'import JordanHarband from "/another/path/to/jordanHarband.js";',
        },
        {
            code: 'import JordanHarband from "/another/path/to/jordanHarband.jsx";',
        },
        {
            code: 'import JordanHarband from "./JordanHarband/index.js";',
        },
        {
            code: 'import JordanHarband from "./JordanHarband/index.jsx";',
        },
        {
            code: 'import TaeKim from "./TaeKim.ts";',
            settings: {
                'import/extensions': ['.ts'],
            },
        },
        {
            code: 'import TaeKim from "./TaeKim.tsx";',
            settings: {
                'import/extensions': ['.ts'],
            },
        },
        {
            code: 'import TaeKim from "./TaeKim.js";',
            settings: {
                'import/extensions': ['.js', '.jsx', '.ts', '.tsx'],
            },
        },
        {
            code: 'import TaeKim from "./TaeKim.jsx";',
            settings: {
                'import/extensions': ['.js', '.jsx', '.ts', '.tsx'],
            },
        },
        {
            code: 'import TaeKim from "./TaeKim.ts";',
            settings: {
                'import/extensions': ['.js', '.jsx', '.ts', '.tsx'],
            },
        },
        {
            code: 'import TaeKim from "./TaeKim.tsx";',
            settings: {
                'import/extensions': ['.js', '.jsx', '.ts', '.tsx'],
            },
        },
        {
            code: 'import JordanHarband from "path/to/something/JoRdAnHaRbAnD.jsx";',
        },
    ],
    invalid: [
        fail('import cat0 from "./cat"', 'cat'),
        fail('import catfish from "./cat"', 'cat'),
        fail('import catfish, {cat} from "./cat"', 'cat'),
        fail('import catModel from "./models/cat"', 'cat'),
        fail('import cat from "./cat.model.js"', 'cat.model.js'),
        fail('import doge from "./cat/index"', 'cat/'),
        fail('import doge from "./cat/index.js"', 'cat/'),
        fail('import doge from "../cat/index.js"', 'cat/'),
        fail('import doge from "../cat/index.css"', 'cat/'),
        fail('import doge from "lodash/merge"', 'merge'),
        fail('import doge from "lodash/a/b/c"', 'c'),
        fail('import doge from "@foo/bar/a"', 'a'),
        fail('import doge from "/cat"', 'cat'),
        fail('import cat7 from "./cat8"', 'cat8'),
        fail('const catfish = require("./cat")', 'cat'),
        fail('const doge = require("./cat/index")', 'cat/'),
        fail('const doge = require("./cat/index.js")', 'cat/'),
        fail('const doge = require("../models/cat")', 'cat'),
        fail(
            'import nope from "."',
            'some-directory',
            testFilePath('default-import-match-filename/some-directory/a.js')
        ),
        fail(
            'import nope from ".."',
            'package-name',
            testFilePath('default-import-match-filename/some-directory/a.js')
        ),
        fail(
            'import nope from "../../index.js"',
            'package-name',
            testFilePath(
                'default-import-match-filename/some-directory/foo/a.js'
            )
        ),
        {
            code: `import wrongName from './some-directory/a.js';`,
            filename: testFilePath('default-import-match-filename/main.js'),
            options: [{ ignorePaths: ['**/b.js', 'a.js', './a.js'] }],
            errors: [{ message: getMessage('a.js') }],
        },
        {
            code: 'import JordanHarband from "./NotJordanHarband.js";',
            errors: [
                {
                    message: getMessage('NotJordanHarband.js'),
                },
            ],
        },
        {
            code: 'import JordanHarband from "./NotJordanHarband.jsx";',
            errors: [
                {
                    message: getMessage('NotJordanHarband.jsx'),
                },
            ],
        },
        {
            code: 'import JordanHarband from "./NotJordanHarband/index.js";',
            errors: [
                {
                    message: getMessage('NotJordanHarband/'),
                },
            ],
        },
        {
            code: 'import JordanHarband from "./JordanHarband/foobar.js";',
            errors: [
                {
                    message: getMessage('foobar.js'),
                },
            ],
        },
        {
            code: 'import JordanHarband from "/path/to/JordanHarbandReducer.js";',
            errors: [
                {
                    message: getMessage('JordanHarbandReducer.js'),
                },
            ],
        },
    ],
});
