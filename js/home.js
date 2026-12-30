(() => {
  "use strict";
  const section = document.getElementById("home-selections"),
    list = document.getElementById("selected-things");
  const esc = WritingData.esc;
  const read = (path) =>
    fetch("/data/" + path + ".json")
      .then((r) => r.json())
      .then((d) => (Array.isArray(d) ? d : []))
      .catch(() => []);
  function feature(title, summary, url, label, theme, art) {
    const target = ShowcaseData.linkURL(url);
    if (!target) return "";
    return `<article class="writing-row" data-theme="${theme}">
      <div class="row-main">
        <h3><a class="card-cta" href="${esc(target)}">${esc(title)}</a></h3>
        <p class="summary">${esc(summary)}</p>
        <span class="read-link" aria-hidden="true">${label}</span>
      </div>${art}</article>`;
  }
  Promise.all(
    ["showcase", "works-substack", "books", "writings-local", "photography", "writings-illustrated"].map(
      read,
    ),
  ).then(([settings, projects, books, local, photos, writings]) => {
    const latest = ShowcaseData.latest(
      books,
      WritingData.projects(local, projects).map((p) => ShowcaseData.project(p, settings)),
      photos,
    );
    const cards = [],
      essay = writings.find((w) => w.id === "containerization");
    if (essay)
      cards.push(
        feature(
          essay.title,
          essay.abstract,
          "/writings/posts/containerization/",
          "Read essay",
          "harbor",
          '<canvas class="cover" data-scene="harbor" aria-hidden="true"></canvas>',
        ),
      );
    if (latest.project) {
      const p = latest.project,
        view = {
          "d21b9e28-3d6e-4c2b-94f9-2e37eda666b6": "bandon",
          "personal-website-project": "personal-website",
        }[p.id];
      cards.push(
        feature(
          p.title,
          p.summary || p.output || "",
          view ? "/projects/" + view + "/" : "/projects/#work-" + p.id,
          "View project",
          view || "plain",
          view ? '<canvas class="folio" data-view="' + view + '" aria-hidden="true"></canvas>' : "",
        ),
      );
    }
    if (latest.book) {
      const b = latest.book,
        src = BookData.imageURL(b, "L");
      cards.push(
        feature(
          b.title,
          b.author || "",
          "/books/#book-" + encodeURIComponent(b.id),
          "View book",
          "rome",
          src ? '<div class="home-book"><img src="' + esc(src) + '" alt="" loading="lazy"></div>' : "",
        ),
      );
    }
    if (latest.photos.length) {
      const picks = PhotoData.preview(latest.photos).slice(0, 4);
      const film = picks
        .map(
          (p) =>
            '<img alt="" loading="lazy" src="' +
            esc(ShowcaseData.imageURL(p.thumb) || ShowcaseData.imageURL(p.src)) +
            '">',
        )
        .join("");
      cards.push(
        feature(
          latest.album,
          latest.photos.length + " photographs",
          "/photography/" + PhotoData.link(latest.photos, latest.album),
          "View album",
          "photo",
          '<div class="home-film">' + film + "</div>",
        ),
      );
    }
    list.innerHTML = cards.join("");
    section.hidden = !cards.length;
    document.dispatchEvent(new Event("writingcovers"));
    document.dispatchEvent(new Event("projectdraw"));
    list.querySelectorAll("img").forEach((img) =>
      img.addEventListener("error", () => {
        img.hidden = true;
      }),
    );
  });
})();
