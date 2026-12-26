'use strict';

const expect = require('chai').expect;

const { readPipedInput } = require('./stdin');

describe('readPipedInput', () => {
  it('returns undefined when stdin is a TTY without reading it', () => {
    const read = () => { throw new Error('must not read'); };
    expect(readPipedInput({ isTTY: true }, read)).to.be.undefined;
  });
  it('returns undefined when stdin is not a TTY but empty', () => {
    expect(readPipedInput({}, () => '')).to.be.undefined;
    expect(readPipedInput({}, () => ' \n')).to.be.undefined;
  });
  it('returns undefined when reading stdin fails', () => {
    const read = () => { throw new Error('EAGAIN'); };
    expect(readPipedInput({}, read)).to.be.undefined;
  });
  it('returns the piped content', () => {
    expect(readPipedInput({}, () => 'piped note\n')).to.equal('piped note\n');
  });
});
