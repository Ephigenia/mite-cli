'use strict';

const fs = require('fs');

/**
 * Returns the content piped into the process via stdin or undefined when
 * nothing was piped. A missing TTY alone (scripts, git hooks, CI, agents) does
 * not mean input was piped, as stdin then often is /dev/null or an empty pipe.
 *
 * @param {Object} [stdin] stream to check, defaults to process.stdin
 * @param {Function} [read] reads the whole stdin content synchronously
 * @returns {string|undefined}
 */
function readPipedInput(
  stdin = process.stdin,
  read = () => fs.readFileSync(0, 'utf-8')
) {
  if (stdin.isTTY) {
    return undefined;
  }
  let content;
  try {
    content = read();
  } catch (err) {
    return undefined;
  }
  if (typeof content !== 'string' || !content.trim()) {
    return undefined;
  }
  return content;
}

module.exports = { readPipedInput };
