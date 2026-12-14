# eslint-plugin-consistent-default-export-name

Adds rules to help use consistent "default export" names throughout the project.

This plugin is basically a repackaging of two rules, each from two separate plugins:

1. __default-export-match-filename__: checks when filename does not match its default export name
    ![default-export-match-filename.png](https://raw.githubusercontent.com/minseoksuh/eslint-plugin-consistent-default-export-name/main/assets/default-export-match-filename.png)

2. __default-import-match-filename__: checks when default import name does not match its source filename
    ![default-import-match-filename.png](https://raw.githubusercontent.com/minseoksuh/eslint-plugin-consistent-default-export-name/main/assets/default-import-match-filename.png)

If both rules are activated, default names will be consistent overall.

## I DID NOT WRITE THE RULES

- Thanks to @selaux who wrote the rule (filenames/match-exported) and made `eslint-plugin-filenames`
- Thanks to @golopot who wrote the rule and made PR to `eslint-plugin-import`

## How To Use

### Flat config (`eslint.config.js`, ESLint 9 and later)

1. either use the config which enables both rules

    ```js
    const consistentDefaultExportName = require('eslint-plugin-consistent-default-export-name');

    module.exports = [
        consistentDefaultExportName.configs['flat/recommended'],
    ];
    ```

2. or set rules individually

    ```js
    const consistentDefaultExportName = require('eslint-plugin-consistent-default-export-name');

    module.exports = [
        {
            plugins: {
                'consistent-default-export-name': consistentDefaultExportName,
            },
            rules: {
                'consistent-default-export-name/default-export-match-filename': 'error',
            },
        },
    ];
    ```

In an ES module config, use `import consistentDefaultExportName from 'eslint-plugin-consistent-default-export-name';` instead of `require`.

### Legacy config (`.eslintrc`, ESLint 9 and earlier)

1. either extend config which enables both rules

    ```json
    {
        "extends": ["plugin:consistent-default-export-name/fixed"]
    }
    ```

2. or set rules individually

    ```json
    {
        "plugins": ["consistent-default-export-name"],
        "rules": {
            "consistent-default-export-name/default-export-match-filename": "error"
        }
    }
    ```

## Rule Option & Documentation

- [default-export-match-filename](./docs/rules/default-export-match-filename.md)
- [default-import-match-filename](./docs/rules/default-import-match-filename.md)

## Installation

```shell
npm install eslint-plugin-consistent-default-export-name --save-dev
```

```shell
yarn add -D eslint-plugin-consistent-default-export-name
```

Requires Node.js 10.12 or later and ESLint 4.19 or later (tested with ESLint 4 to 10).

## Upgrading from 0.0.15

- ESLint 10 and flat config are supported.
- `default-export-match-filename` now marks only the first line of the first statement, not the whole file. Disable comments above the first statement keep working.
- `default-import-match-filename` with `ignorePaths` now always uses the `eslint-import-resolver-node` version that comes with this plugin. To use the one installed in your project, set it by its full name:

    ```js
    settings: { 'import/resolver': { 'eslint-import-resolver-node': {} } }
    ```

## Supported Rules

- default-export-match-filename
- default-import-match-filename

## Github

[https://github.com/minseoksuh/eslint-plugin-consistent-default-export-name/blob/main/README.md](https://github.com/minseoksuh/eslint-plugin-consistent-default-export-name/blob/main/README.md)
