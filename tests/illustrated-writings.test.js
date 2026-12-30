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
  for (const id of ['personal-website-project', 'd21b9e28-3d6e-4c2b-94f9-2e37eda666b6', 'shield-of-aeneas']) {
    const { slug, title, description } = catalog.projectCard({ id });
    const page = readFileSync(join(__dirname, '..', 'projects', slug, 'index.html'), 'utf8');
    assert.ok(page.includes('<h1>' + title + '</h1>'));
    assert.ok(page.includes('<meta name="description" content="' + description + '">'));
  }
  const plain = catalog.projectCard({ title: 'New project', problem: 'A new problem' });
  assert.equal(plain.title, 'New project');
  assert.equal(plain.description, 'A new problem');
});

function checkFootnotes(page, count) {
  const refs = [...page.matchAll(/id="ref-(\d+)" href="#note-(\d+)" role="doc-noteref"/g)];
  assert.equal(refs.length, count);
  refs.forEach(([, from, to], index) => {
    assert.equal(from, String(index + 1));
    assert.equal(from, to);
    assert.ok(page.includes('href="#ref-' + from + '" role="doc-backlink"'));
  });
}

test('the Ovid essay keeps its full title and all 15 two-way footnotes', () => {
  const entry = editions.find(e => e.id === 'ovid-and-propertius');
  const page = editionPage(entry.id);
  assert.equal(entry.date, '2026-12-10');
  assert.ok(page.includes('datetime="' + entry.date + '"'));
  assert.ok(page.includes('<title>' + entry.title + ' | James Kull</title>'));
  assert.equal(catalog.writingScene(entry.id), 'elegy');
  checkFootnotes(page, 15);
});

test('the winter note includes the source, finished diagram and original sketch', () => {
  const entry = editions.find(e => e.id === 'some-good-things-take-time');
  const page = editionPage(entry.id);
  assert.equal(entry.type, 'blog');
  assert.equal(catalog.writingScene(entry.id), 'snowbound');
  assert.ok(page.includes('href="https://www.pewresearch.org/short-reads/2026/03/12/'));
  assert.ok(page.includes('<summary>Original sketch</summary>'));
  for (const file of ['obfuscation-layer.png', 'sketch.png']) {
    assert.ok(page.includes('href="' + file + '"'));
    assert.ok(page.includes('src="' + file + '"'));
    assert.ok(existsSync(join(__dirname, '..', 'writings', 'posts', entry.id, file)));
  }
});

test('the Augustus essay keeps both appendices and all 19 two-way footnotes', () => {
  const entry = editions.find(e => e.id === 'augustus-caesar');
  const port = editions.find(e => e.id === 'containerization');
  assert.equal(Date.parse(port.date) - Date.parse(entry.date), 2 * 86400000);
  const page = editionPage(entry.id);
  assert.ok(page.includes('datetime="' + entry.date + '"'));
  assert.equal(catalog.writingScene(entry.id), 'actium');
  checkFootnotes(page, 19);
  assert.match(page, /class="verse" lang="la"/);
  assert.match(page, /antony-hercules\.png/);
  assert.match(page, /The Trustees of the British Museum/);
  assert.match(page, /creativecommons\.org\/licenses\/by-nc-sa\/4\.0\//);
});

test('the shield project and the first Augustus note share the public reader', () => {
  const id = 'shield-of-aeneas';
  const studio = require('../data/writings-local.json');
  const display = require('../data/showcase.json').find(item => item.projectId === id && item.demoUrl);
  const entry = writing.projects(studio, []).find(e => e.id === id);
  const project = readFileSync(join(__dirname, '..', 'projects', id, 'index.html'), 'utf8');
  assert.equal(catalog.projectCard(entry).slug, id);
  assert.ok(writing.markdown(entry.body).split('\n').every(p => project.includes(p)));
  assert.ok(project.includes('href="' + display.demoUrl + '"'));
  assert.ok(project.includes('src="' + display.imageSrc + '"'));
  assert.ok(editionPage('augustus-caesar').includes('href="' + display.demoUrl.replace(/\/$/, '') + '"'));
  assert.ok(editionPage(id).includes('url=/projects/' + id + '/'));
});
