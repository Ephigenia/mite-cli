'use strict';

const expect = require('chai').expect;
const { spawn } = require('child_process');
const path = require('path');

const bootstrap = `
const Module = require('module');
const originalLoad = Module._load;
const [script, ...args] = process.argv.slice(1);
Module._load = function(request, parent, isMain) {
  if (parent && parent.filename === script) {
    if (request === './config') return { get: () => ({}) };
    if (request === './lib/mite-tracker') return () => ({ get: async () => 123 });
    if (request === './lib/stdin') {
      const original = originalLoad.call(this, request, parent, isMain);
      return { readPipedInput: (...args) => {
        process.stderr.write('ready\\n');
        return original.readPipedInput(...args);
      } };
    }
    if (request === './lib/mite-api') return () => ({
      getProjects: async () => [{ id: 10, name: 'project' }],
      getServices: async () => [{ id: 20, name: 'service' }],
      addTimeEntry: async entry => {
        console.log(JSON.stringify(entry));
        return { time_entry: { id: 123 } };
      },
      mite: {
        getTimeEntry: (id, callback) => callback(null, {
          time_entry: { id: Number(id), note: 'original', minutes: 30 }
        }),
        updateTimeEntry: (id, entry, callback) => {
          console.log(JSON.stringify(entry));
          callback(null, {});
        }
      }
    });
  }
  return originalLoad.call(this, request, parent, isMain);
};
process.argv = [process.execPath, script, ...args];
// Match a direct script invocation so Commander does not parse as node -e.
process.execArgv = [];
require(script);
`;

function runCommand(script, args, chunks) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['-e', bootstrap, path.join(__dirname, script), ...args]);
    let stdout = '';
    let stderr = '';
    let started = false;
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', data => { stdout += data; });
    child.stderr.on('data', data => {
      stderr += data;
      if (!started && stderr.includes('ready\n')) {
        started = true;
        if (chunks.length) child.stdin.write(chunks[0]);
        setTimeout(() => child.stdin.end(chunks.slice(1).join('')), 20);
      }
    });
    child.on('error', reject);
    child.on('close', code => {
      if (code !== 0) return reject(new Error(`exit ${code}: ${stderr}`));
      try {
        resolve(JSON.parse(stdout.split('\n')[0]));
      } catch (error) {
        reject(error);
      }
    });
  });
}

describe('commands reading piped notes', () => {
  it('amends duration without replacing the note when stdin is empty', async () => {
    const entry = await runCommand('mite-amend.js', ['123', '--duration', '+5'], []);
    expect(entry.minutes).to.equal(35);
    expect(entry).not.to.have.property('note');
  });

  it('amends with the complete delayed piped note', async () => {
    const entry = await runCommand('mite-amend.js', ['123', '--duration', '+5'], ['piped ', 'note']);
    expect(entry.minutes).to.equal(35);
    expect(entry.note).to.equal('piped note');
  });

  it('preserves positional arguments when stdin is empty', async () => {
    const entry = await runCommand('mite-new.js', ['note', 'project', 'service', '30'], []);
    expect(entry).to.include({ note: 'note', project_id: 10, service_id: 20, minutes: '30' });
  });

  it('shifts positional arguments after reading a delayed piped note', async () => {
    const entry = await runCommand('mite-new.js', ['project', 'service', '30'], ['piped ', 'note']);
    expect(entry).to.include({ note: 'piped note', project_id: 10, service_id: 20, minutes: '30' });
  });
});
