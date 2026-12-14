'use strict';

// Installs the packed plugin next to every supported ESLint major version and
// checks the reported problems. Needs network: npm run test:versions
const assert = require('assert');
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const NAME = 'eslint-plugin-consistent-default-export-name';
const PREFIX = 'consistent-default-export-name';
const VERSIONS = ['4.19', '5', '6', '7', '8', '9', '10'];
const root = path.join(__dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `${NAME}-`));
const npm = (args, cwd) => execFileSync('npm', args, { cwd, encoding: 'utf8' });

const rules = {
    [`${PREFIX}/default-export-match-filename`]: 'error',
    [`${PREFIX}/default-import-match-filename`]: [
        'error',
        { ignorePaths: ['**/ignored/*.js'] },
    ],
};
const files = {
    'src/wrong.js': '// comment\nconst a = 1;\n\nexport default a;\n',
    'src/right.js': 'export default function right() {}\n',
    'src/suppressed.js': `// eslint-disable-next-line ${PREFIX}/default-export-match-filename\nconst b = 1;\n\nexport default b;\n`,
    'src/ignored/any.js': 'export const c = 1;\n',
    'src/user.js':
        "import bad from './right';\nimport whatever from './ignored/any.js';\nexport default function user() { return [bad, whatever]; }\n",
    '.eslintrc.json': JSON.stringify({
        root: true,
        parserOptions: { ecmaVersion: 2018, sourceType: 'module' },
        extends: [`plugin:${PREFIX}/fixed`],
        rules,
    }),
    'eslint.config.js': `const plugin = require('${NAME}');\nmodule.exports = [plugin.configs['flat/recommended'], { rules: ${JSON.stringify(rules)} }];\n`,
    'package.json': '{ "private": true }',
};
const expected = [
    `src/user.js 1:8 ${PREFIX}/default-import-match-filename`,
    `src/wrong.js 2:1 ${PREFIX}/default-export-match-filename`,
];

function lint(dir, flat) {
    const result = spawnSync(
        process.execPath,
        ['node_modules/eslint/bin/eslint.js', 'src', '-f', 'json'],
        {
            cwd: dir,
            encoding: 'utf8',
            env: Object.assign({}, process.env, {
                ESLINT_USE_FLAT_CONFIG: String(flat),
            }),
        }
    );
    assert.strictEqual(result.status, 1, result.stderr || result.stdout);
    return JSON.parse(result.stdout)
        .reduce(
            (all, file) =>
                all.concat(
                    file.messages.map(
                        (m) =>
                            `${path.relative(fs.realpathSync(dir), file.filePath)} ${m.line}:${m.column} ${m.ruleId}`
                    )
                ),
            []
        )
        .sort();
}

try {
    npm(['pack', '--silent', '--pack-destination', tmp], root);
    const tarball = path.join(
        tmp,
        fs.readdirSync(tmp).find((f) => f.endsWith('.tgz'))
    );
    VERSIONS.forEach((version) => {
        const dir = path.join(tmp, `eslint-${version}`);
        Object.keys(files).forEach((file) => {
            fs.mkdirSync(path.dirname(path.join(dir, file)), {
                recursive: true,
            });
            fs.writeFileSync(path.join(dir, file), files[file]);
        });
        npm(
            [
                'install',
                '--ignore-scripts',
                '--no-audit',
                '--no-fund',
                '--silent',
                `eslint@${version}`,
                tarball,
            ],
            dir
        );
        const major = parseInt(version, 10);
        if (major <= 9) assert.deepStrictEqual(lint(dir, false), expected);
        if (major >= 9) assert.deepStrictEqual(lint(dir, true), expected);
        console.log(`ESLint ${version}: ok`);
    });
} finally {
    fs.rmSync(tmp, { recursive: true, force: true });
}
