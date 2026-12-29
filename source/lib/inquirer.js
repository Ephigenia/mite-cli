'use strict';

// inquirer >= 9 is published as an ES module. When it is loaded with
// require(), Node returns the module namespace object, where the prompt
// function is exposed as `default` instead of on the object itself.
const inquirer = require('inquirer');

module.exports = typeof inquirer.prompt === 'function' ? inquirer : inquirer.default;
