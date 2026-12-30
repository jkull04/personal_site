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
