const assert = require('node:assert/strict');
const { test } = require('node:test');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const writing = require('../js/writing-data');
const catalog = require('../js/illustrated-catalog');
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
  assert.doesNotMatch(page, /class="preface"|feel free to check that out/);
  const links = [...page.matchAll(/id="(ref-(\d+)-\d+)" href="#note-(\d+)"/g)];
  assert.equal(links.length, 42);
  assert.equal(new Set(links.map(m => m[2])).size, 40);
  for (const [, id, number, target] of links) {
    assert.equal(number, target);
    assert.ok(page.includes('href="#' + id + '" role="doc-backlink"'));
  }
  assert.ok(page.includes('id="works-cited"'));
});

test('Lately follows the publication date of essays and prefers a local edition to its feed copy', () => {
  const href = 'https://jameskull.substack.com/p/new-essay';
  const upcoming = { id: 'new-essay', date: '2027-01-04', type: 'essay', substackUrl: href };
  const drafts = [
    { id: 'private', date: '2027-02-03', type: 'essay', published: false },
    { id: 'note', date: '2027-02-02', type: 'blog' },
    { id: 'work', date: '2027-02-01', type: 'project' },
  ];
  const older = { id: 'containerization', date: '2026-12-30', type: 'essay' };
  const feed = [{ type: 'essay', href, date: '2027-01-04' }];
  const rows = writing.listing([...drafts, upcoming, older], feed);
  assert.equal(catalog.latestEssay(rows).href, '/writings/posts/new-essay/');
  assert.equal(catalog.latestEssay(writing.listing([older], feed)).href, href);
  assert.equal(catalog.latestEssay(writing.listing(drafts, [])), undefined);
  assert.equal(catalog.writingScene(upcoming.id), undefined);
  assert.equal(catalog.writingScene(older.id), 'harbor');
});

test('the project detail headings and descriptions match their shared cards', () => {
  for (const id of ['personal-website-project', 'd21b9e28-3d6e-4c2b-94f9-2e37eda666b6']) {
    const { slug, title, description } = catalog.projectCard({ id });
    const page = readFileSync(join(__dirname, '..', 'projects', slug, 'index.html'), 'utf8');
    assert.ok(page.includes('<h1>' + title + '</h1>'));
    assert.ok(page.includes('<meta name="description" content="' + description + '">'));
  }
  const plain = catalog.projectCard({ title: 'New project', problem: 'A new problem' });
  assert.equal(plain.title, 'New project');
  assert.equal(plain.description, 'A new problem');
});
