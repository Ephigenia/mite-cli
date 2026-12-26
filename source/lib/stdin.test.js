'use strict';

const expect = require('chai').expect;
const { PassThrough, Readable } = require('stream');

const { readPipedInput } = require('./stdin');

describe('readPipedInput', () => {
  it('does not read from a TTY', async () => {
    expect(await readPipedInput({ isTTY: true })).to.be.undefined;
  });

  it('returns undefined for empty or whitespace-only input', async () => {
    expect(await readPipedInput(Readable.from([]))).to.be.undefined;
    expect(await readPipedInput(Readable.from([' \n']))).to.be.undefined;
  });

  it('waits for delayed chunks and EOF, preserving UTF-8 and whitespace', async () => {
    const stdin = new PassThrough();
    const result = readPipedInput(stdin);
    const bytes = Buffer.from('piped café\n');
    stdin.write(bytes.subarray(0, bytes.length - 2));
    await new Promise(resolve => setImmediate(resolve));
    stdin.end(bytes.subarray(bytes.length - 2));
    expect(await result).to.equal('piped café\n');
  });

  it('propagates stream errors', async () => {
    const stdin = new PassThrough();
    const result = readPipedInput(stdin);
    const error = new Error('stdin failed');
    stdin.destroy(error);
    try {
      await result;
      throw new Error('expected stdin error');
    } catch (err) {
      expect(err).to.equal(error);
    }
  });
});
