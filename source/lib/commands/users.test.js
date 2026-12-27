'use strict';

const expect = require('chai').expect;
const { filterByQuery } = require('./users');

describe('user search filter', () => {
  const user = { name: 'Marc [West]', email: 'marc@example.com', note: 'Project Alpha' };

  it('matches name, email and note case-insensitively', () => {
    expect(filterByQuery('MARC', user)).to.equal(true);
    expect(filterByQuery('EXAMPLE.COM', user)).to.equal(true);
    expect(filterByQuery('project alpha', user)).to.equal(true);
    expect(filterByQuery('other', user)).to.equal(false);
  });

  it('treats regular expression syntax as literal text', () => {
    expect(filterByQuery('[West]', user)).to.equal(true);
    expect(filterByQuery('^Marc$', user)).to.equal(false);
    expect(filterByQuery('(', user)).to.equal(false);
  });

  it('handles missing fields and an absent query', () => {
    expect(filterByQuery('marc', {})).to.equal(false);
    expect(filterByQuery(undefined, {})).to.equal(true);
  });
});
