const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {matches} = require('../js/catalog-search.js');
const writings = require('../data/writings-illustrated.json');

test('book and photo searches match spelling variants across fields', () => {
  assert.ok(matches('Virgil Aeneid', ['The Æneid', 'Vergil']));
  assert.ok(matches('Æneid', ['Aeneid VIII']));
  assert.ok(matches('Cuzco', ['Cusco, Peru']));
  assert.ok(matches('sao', ['São Paulo']));
  assert.ok(matches('  ', []));
});

test('a short topic is a whole word, including in a longer search', () => {
  assert.equal(matches('AI', ['Impacts of Containerization']), false);
  assert.ok(matches('AI', ['AI-enabled learning']));
  assert.ok(matches('employee AI', ['The Employee-Firm Relationship', 'AI']));
  assert.equal(matches('AI ports', ['container ports']), false);
  assert.ok(matches('contai', ['Containerization']));
});

test('illustrated detail pages have a large, local share image', () => {
  const pages = writings.map(w => 'writings/posts/' + w.id)
    .concat(['projects/personal-website', 'projects/shield-of-aeneas', 'projects/bandon']);
  for (const page of pages) {
    const html = readFileSync(resolve(__dirname, '..', page, 'index.html'), 'utf8');
    const src = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    const asset = 'assets/share/' + page.split('/').pop() + '.png';
    assert.equal(src, 'https://www.jameskull.com/' + asset, page);
    assert.match(html, /property="og:image:alt" content="[^"]+"/);
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    const png = readFileSync(resolve(__dirname, '..', asset));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200,630], page);
  }
});
