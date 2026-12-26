'use strict';

const expect = require('chai').expect;
const { filterByCustomer } = require('./projects');

describe('project customer filter', () => {
  const project = { customer_name: 'Acme [West]', customer_id: 12345 };

  it('matches customer names case-insensitively and partial IDs', () => {
    expect(filterByCustomer('ACME', project)).to.equal(true);
    expect(filterByCustomer('234', project)).to.equal(true);
    expect(filterByCustomer('other', project)).to.equal(false);
  });

  it('treats regular expression syntax as literal text', () => {
    expect(filterByCustomer('[West]', project)).to.equal(true);
    expect(filterByCustomer('^Acme', project)).to.equal(false);
    expect(filterByCustomer('(', project)).to.equal(false);
  });

  it('handles missing customer fields and an absent query', () => {
    expect(filterByCustomer('null', { customer_name: null, customer_id: null })).to.equal(false);
    expect(filterByCustomer(undefined, {})).to.equal(true);
  });
});
