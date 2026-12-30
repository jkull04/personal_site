// Shared by Lately and the two indexes. Imported titles and tags stay searchable.
((root) => {
  "use strict";
  const projects = new Map([
    ["shield-of-aeneas", {
      slug: "shield-of-aeneas",
      title: "The Shield of Aeneas",
      description: "An interactive shield from Book 8 of the Aeneid, checked line by line by over 100 AI agents.",
      topic: "Classics",
    }],
    ["d21b9e28-3d6e-4c2b-94f9-2e37eda666b6", {
      slug: "bandon",
      title: "Bandon Scoring",
      description: "A live scoreboard for a week of golf with my dad and his friends on the Oregon coast.",
      topic: "Golf",
    }],
    ["personal-website-project", {
      slug: "personal-website",
      title: "Personal Website",
      description: "Why I built this site and gave three dinosaurs a place to roam.",
      topic: "Web design",
    }],
  ]);
  const scenes = new Map([
    ["the-political-maneuvering-of-claudius", "rome"],
    ["ai-and-the-employee-firm-relationship", "office"],
    ["stars", "stars"],
    ["containerization", "harbor"],
    ["some-good-things-take-time", "snowbound"],
    ["augustus-caesar", "actium"],
    ["ovid-and-propertius", "elegy"],
  ]);

  function projectCard(project) {
    const view = projects.get(project.id);
    return {
      slug: view?.slug,
      title: view?.title || project.title,
      description: view?.description || project.problem || project.summary || project.output || "",
      topic: view?.topic,
    };
  }

  function latestEssay(writings) {
    let newest;
    for (const entry of writings) {
      if (entry.type !== "essay" || entry.published === false || !entry.href || !entry.date) continue;
      if (!newest || entry.date > newest.date) newest = entry;
    }
    return newest;
  }

  const api = { projectCard, latestEssay, writingScene: (id) => scenes.get(id) };
  root.IllustratedCatalog = api;
  if (typeof module !== "undefined") module.exports = api;
})(globalThis);
