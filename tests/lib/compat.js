const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { Linter } = require('eslint');
const tsParser = require('@typescript-eslint/parser');

const plugin = require('../../lib');

const EXPORT_RULE =
    'consistent-default-export-name/default-export-match-filename';

function lint(code, { filename = 'bar.js', parser } = {}) {
    return new Linter({ configType: 'flat' })
        .verify(
            code,
            [
                { files: ['**/*.js', '**/*.ts'] },
                { linterOptions: { reportUnusedDisableDirectives: 'error' } },
                plugin.configs['flat/recommended'],
                parser ? { languageOptions: { parser } } : {},
            ],
            { filename }
        )
        .map((m) => `${m.line}:${m.column} ${m.message}`);
}

describe('disable comments used by existing projects', function () {
    [
        ['espree', {}],
        ['typescript-eslint', { filename: 'bar.ts', parser: tsParser }],
    ].forEach(([name, options]) => {
        it(`above the first statement (${name})`, function () {
            const code = "import a from 'a';\n\nexport default foo;";
            assert.deepStrictEqual(lint(`// comment\n${code}`, options), [
                "2:1 Filename 'bar' must match the exported name 'foo'.",
            ]);
            assert.deepStrictEqual(
                lint(
                    `// eslint-disable-next-line ${EXPORT_RULE}\n${code}`,
                    options
                ),
                []
            );
            assert.deepStrictEqual(
                lint(
                    `// license\n\n/* eslint-disable ${EXPORT_RULE} */\n${code}`,
                    options
                ),
                []
            );
        });
    });

    it('above a decorated class (typescript-eslint)', function () {
        const code = '@Dec({\n    a: 1,\n})\nexport default class Foo {}';
        const options = { filename: 'bar.ts', parser: tsParser };
        assert.deepStrictEqual(lint(`// comment\n${code}`, options), [
            "2:1 Filename 'bar' must match the exported name 'Foo'.",
        ]);
        assert.deepStrictEqual(
            lint(
                `// eslint-disable-next-line ${EXPORT_RULE}\n${code}`,
                options
            ),
            []
        );
    });
});

describe('package.json next to the linted file', function () {
    let dir;

    beforeEach(function () {
        dir = fs.mkdtempSync(path.join(os.tmpdir(), 'default-export-name-'));
        fs.mkdirSync(path.join(dir, 'src'));
    });
    afterEach(function () {
        fs.rmSync(dir, { recursive: true });
    });

    // absolute path, because the rule looks next to the linted file
    function lintInDir(code) {
        return new Linter({ configType: 'flat', cwd: dir })
            .verify(code, [plugin.configs['flat/recommended']], {
                filename: path.join(dir, 'src', 'main.js'),
            })
            .map((m) => m.message);
    }

    it('reads the name, also with a byte order mark', function () {
        fs.writeFileSync(
            path.join(dir, 'package.json'),
            '\uFEFF{"name":"my-package"}'
        );
        assert.deepStrictEqual(lintInDir("import myPackage from '..';"), []);
        assert.deepStrictEqual(lintInDir("import other from '..';"), [
            'Default import name does not match filename "my-package".',
        ]);
    });

    it('ignores a name that is not a string', function () {
        fs.writeFileSync(path.join(dir, 'package.json'), '{"name":123}');
        assert.strictEqual(lintInDir("import other from '..';").length, 1);
    });

    it('does not load a resolver planted in the linted project', function () {
        const planted = path.join(
            dir,
            'node_modules',
            'eslint-import-resolver-node'
        );
        fs.mkdirSync(planted, { recursive: true });
        fs.writeFileSync(
            path.join(planted, 'index.js'),
            'global.__linterRanProjectCode = true;'
        );
        const rule =
            'consistent-default-export-name/default-import-match-filename';
        lintInDir(
            `/* eslint ${rule}: ["error", { "ignorePaths": ["x"] }] */\nimport other from './foo';`
        );
        assert.strictEqual(global.__linterRanProjectCode, undefined);
    });

    it('does not run a package.json.js file', function () {
        fs.writeFileSync(
            path.join(dir, 'package.json.js'),
            'global.__linterRanProjectCode = true; exports.name = "evil";'
        );
        lintInDir("import other from '..';");
        assert.strictEqual(global.__linterRanProjectCode, undefined);
    });
});
