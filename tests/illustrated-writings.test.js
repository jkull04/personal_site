const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const writing = require('../js/writing-data');
const editions = require('../data/writings-illustrated.json');

test('illustrated editions have a unique, stable local page with all figures and references', () => {
  const studio = require('../data/writings-local.json');
  const remote = require('../data/writings.json');
  const rows = writing.listing([...editions, ...studio], remote);
  for (const edition of editions) {
    const matches = rows.filter(entry => entry.id === edition.id);
    assert.equal(matches.length, 1);
    const [row] = matches;
    assert.equal(row.href, '/writings/posts/' + edition.id + '/');
    const dir = join(__dirname, '..', row.href);
    const html = readFileSync(join(dir, 'index.html'), 'utf8');
    assert.ok(html.includes('rel="canonical" href="https://www.jameskull.com' + row.href + '"'));
    assert.doesNotMatch(html, /noindex|localhost|127\.0\.0\.1/);
    const ids = new Set(Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1]));
    for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(target), target);
    for (const [, file] of html.matchAll(/(?:src|href)="(figures\/[^"]+)"/g)) {
      assert.ok(existsSync(join(dir, file)), file);
    }
  }
});

function editionPage(slug) {
  return readFileSync(join(__dirname, '..', 'writings', 'posts', slug, 'index.html'), 'utf8');
}

test('the Substack archive is readable locally with a link to each original', () => {
  const feed = require('../data/writings.json');
  const listings = writing.listing(editions, feed);
  for (const post of feed.filter(item => editions.some(edition => edition.id === item.id))) {
    const matches = listings.filter(item => item.id === post.id);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].href, '/writings/posts/' + post.id + '/');
    const page = editionPage(post.id);
    assert.ok(page.includes('href="' + post.href + '"'));
    assert.doesNotMatch(page, /<(?:iframe|script|img)[^>]+src="https?:/i);
  }
  const ai = editionPage('ai-and-the-employee-firm-relationship');
  assert.match(ai, /<p>For firms, the incentive for adopting AI is clear\./);
  assert.doesNotMatch(ai, /This is just something I have been thinking about/);
  const stars = editionPage('stars');
  assert.match(stars, /Pliny, A Natural History/);
  assert.match(stars, /will stick with me for a long time/);
  assert.ok(existsSync(join(__dirname, '..', 'writings', 'posts', 'stars', 'lake-tekapo.webp')));
});

test('each Claudius citation can be followed and returned to, including repeated references', () => {
  const page = editionPage('the-political-maneuvering-of-claudius');
  const links = [...page.matchAll(/id="(ref-(\d+)-\d+)" href="#note-(\d+)"/g)];
  assert.equal(links.length, 42);
  assert.equal(new Set(links.map(m => m[2])).size, 40);
  for (const [, id, number, target] of links) {
    assert.equal(number, target);
    assert.ok(page.includes('href="#' + id + '" role="doc-backlink"'));
  }
  assert.ok(page.includes('id="works-cited"'));
});
