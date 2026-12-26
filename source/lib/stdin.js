'use strict';

/**
 * Returns the content piped into the process via stdin or undefined when
 * nothing was piped. A missing TTY alone (scripts, git hooks, CI, agents) does
 * not mean input was piped, as stdin then often is /dev/null or an empty pipe.
 *
 * @param {Object} [stdin] stream to check, defaults to process.stdin
 * @returns {Promise<string|undefined>}
 */
async function readPipedInput(stdin = process.stdin) {
  if (stdin.isTTY) {
    return undefined;
  }
  stdin.setEncoding('utf-8');
  let content = '';
  for await (const chunk of stdin) {
    content += chunk;
  }
  if (!content.trim()) {
    return undefined;
  }
  return content;
}

module.exports = { readPipedInput };
