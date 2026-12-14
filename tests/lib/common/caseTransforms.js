const assert = require('assert');
const lodash = require('lodash');
const caseTransforms = require('../../../lib/common/caseTransforms');

const names = ['camelCase', 'kebabCase', 'snakeCase', 'upperFirst'];

function assertSameAsLodash(value) {
    names.forEach((name) =>
        assert.strictEqual(
            caseTransforms[name](value),
            lodash[name](value),
            `${name}(${JSON.stringify(value)})`
        )
    );
}

describe('lib/common/caseTransforms', function () {
    it('matches lodash for typical names', function () {
        [
            undefined,
            null,
            '',
            'foo',
            'fooBar',
            'FooBar',
            'foo_bar',
            '__foo__',
            '$foo',
            'XMLHttpRequest',
            'useOAuth2Token',
            'h1Title',
            'the1stItem',
            "it'sMine",
            'éclairÀLaCarte',
            'straßeName',
            '한글이름',
            '変数名',
            'ábc',
            '👨‍👩‍👧Family',
        ].forEach(assertSameAsLodash);
    });

    it('matches lodash for every character', function () {
        for (let code = 0; code <= 0xffff; code++) {
            const char = String.fromCharCode(code);
            assertSameAsLodash(char);
            assertSameAsLodash(`a${char}B1`);
        }
    }).timeout(30000);
});
