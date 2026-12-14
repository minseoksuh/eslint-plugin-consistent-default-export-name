/**
 * @author Stefan Lau
 */

const {
    camelCase,
    upperFirst,
    kebabCase,
    snakeCase,
} = require('../common/caseTransforms');

var path = require('path'),
    parseFilename = require('../common/parseFilename'),
    isIgnoredFilename = require('../common/isIgnoredFilename'),
    getExportedName = require('../common/getExportedName'),
    isIndexFile = require('../common/isIndexFile'),
    transforms = {
        kebab: kebabCase,
        snake: snakeCase,
        camel: camelCase,
        pascal: function (name) {
            return upperFirst(camelCase(name));
        },
    },
    transformNames = Object.keys(transforms),
    transformSchema = { enum: transformNames.concat([null]) };

function getStringToCheckAgainstExport(parsed, replacePattern) {
    var dirArray = parsed.dir.split(path.sep);
    var lastDirectory = dirArray[dirArray.length - 1];

    if (isIndexFile(parsed)) {
        return lastDirectory;
    } else {
        return replacePattern
            ? parsed.name.replace(replacePattern, '')
            : parsed.name;
    }
}

function getTransformsFromOptions(option) {
    var usedTransforms = option && option.push ? option : [option];

    return usedTransforms.map(function (name) {
        return transforms[name];
    });
}

function transform(exportedName, transforms) {
    return transforms.map(function (t) {
        return t ? t(exportedName) : exportedName;
    });
}

function anyMatch(expectedExport, transformedNames) {
    return transformedNames.some(function (name) {
        return name === expectedExport;
    });
}

function getWhatToMatchMessage(transforms) {
    if (transforms.length === 1 && !transforms[0]) {
        return 'the exported name';
    }
    if (transforms.length > 1) {
        return 'any of the exported and transformed names';
    }
    return 'the exported and transformed name';
}

/**
 * Where the first statement starts. typescript-eslint starts an exported class
 * at `export`, after its decorators, but starts the program at the decorator.
 */
function getFirstStatementStart(programNode) {
    var statement = programNode.body[0],
        decorated = statement.declaration || statement,
        decorator = decorated.decorators && decorated.decorators[0],
        isBefore = function (a, b) {
            return (
                a.line < b.line || (a.line === b.line && a.column < b.column)
            );
        };

    if (
        decorator &&
        isBefore(decorator.loc.start, statement.loc.start) &&
        !isBefore(decorator.loc.start, programNode.loc.start)
    ) {
        return decorator.loc.start;
    }
    // vue-eslint-parser up to 8.0.0 puts `<script setup>` before the program
    return isBefore(statement.loc.start, programNode.loc.start)
        ? programNode.loc.start
        : statement.loc.start;
}

/**
 * Report the first line of the first statement instead of the whole file.
 *
 * Existing projects suppress this rule with a disable comment above the first
 * statement, so the report has to start exactly there. `Program` can not be used
 * for that: since ESLint 10 (and in recent typescript-eslint parsers) it also
 * covers the leading comments.
 */
function getReportLoc(programNode, context) {
    var sourceCode = context.sourceCode || context.getSourceCode(),
        start = getFirstStatementStart(programNode),
        end = programNode.body[0].loc.end;

    if (end.line === start.line) return { start: start, end: end };

    return {
        start: start,
        end: {
            line: start.line,
            column: sourceCode.lines[start.line - 1].length,
        },
    };
}

module.exports = {
    meta: {
        type: 'suggestion',
        docs: {
            description:
                'If node contains default export, the filename should match the name of the defualt export',
            category: 'Possible Errors',
            recommended: true,
        },

        fixable: 'code',

        schema: [
            {
                oneOf: [
                    transformSchema,
                    { type: 'array', items: transformSchema, minItems: 1 },
                ],
            },
            {
                type: ['string', 'null'],
            },
            {
                type: ['boolean', 'null'],
            },
        ], // no options
    },
    create: function (context) {
        return {
            Program: function (node) {
                var transforms = getTransformsFromOptions(context.options[0]),
                    replacePattern = context.options[1]
                        ? new RegExp(context.options[1])
                        : null,
                    filename = context.filename || context.getFilename(),
                    absoluteFilename = path.resolve(filename),
                    parsed = parseFilename(absoluteFilename),
                    shouldIgnore = isIgnoredFilename(filename),
                    exportedName = getExportedName(node, context.options),
                    isExporting = Boolean(exportedName),
                    expectedExport = getStringToCheckAgainstExport(
                        parsed,
                        replacePattern
                    ),
                    transformedNames = transform(exportedName, transforms),
                    everythingIsIndex =
                        exportedName === 'index' && parsed.name === 'index',
                    matchesExported =
                        anyMatch(expectedExport, transformedNames) ||
                        everythingIsIndex,
                    reportIf = function (
                        condition,
                        messageForNormalFile,
                        messageForIndexFile
                    ) {
                        var message =
                            !messageForIndexFile || !isIndexFile(parsed)
                                ? messageForNormalFile
                                : messageForIndexFile;

                        if (condition) {
                            context.report({
                                node: node,
                                loc: getReportLoc(node, context),
                                message: message,
                                data: {
                                    name: parsed.base,
                                    expectedExport: expectedExport,
                                    exportName: transformedNames.join("', '"),
                                    extension: parsed.ext,
                                    whatToMatch:
                                        getWhatToMatchMessage(transforms),
                                },
                            });
                        }
                    };

                if (shouldIgnore) return;

                reportIf(
                    isExporting && !matchesExported,
                    "Filename '{{expectedExport}}' must match {{whatToMatch}} '{{exportName}}'.",
                    "The directory '{{expectedExport}}' must be named '{{exportName}}', after the exported value of its index file."
                );
            },
        };
    },
};
