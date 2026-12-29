'use strict';

const fs = require('fs');
const path = require('path');
const { expect } = require('chai');

// inquirer >= 9 is ESM-only. require() returns the module namespace, so
// `prompt` lives on `.default` and calling it on the namespace throws
// "inquirer.prompt is not a function" (see issue #260).
describe('inquirer compatibility', () => {
  it('require("inquirer") itself has no prompt()', () => {
    const raw = require('inquirer');
    expect(raw.prompt).to.equal(undefined);
  });

  ['mite-new.js', 'mite-amend.js'].forEach((file) => {
    it(file + ' obtains an inquirer object with a prompt() function', () => {
      const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
      const match = source.match(/const inquirer = require\(['"]([^'"]+)['"]\)/);
      expect(match, 'inquirer require').to.not.equal(null);
      const loaded = require(require.resolve(match[1], { paths: [path.join(__dirname, '..')] }));
      expect(loaded.prompt).to.be.a('function');
    });
  });
});
