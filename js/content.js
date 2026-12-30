(() => {
  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function formatDate(isoDate) {
    const date = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    });
  }

  function parseDateValue(value) {
    const parsed = new Date(`${value}T00:00:00`).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  }

  function panelState(title, message) {
    return `
      <article class="empty-state panel">
        <h2>${escapeHtml(title)}</h2>
        <p class="meta-line">${escapeHtml(message)}</p>
      </article>
    `;
  }

  async function readJson(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`Failed to load ${path}`);
    return response.json();
  }

  function renderSiteContent(site) {
    if (!site) return;

    document.querySelectorAll("[data-site-name]").forEach((node) => {
      node.textContent = site.name || node.textContent;
    });

    document.querySelectorAll("[data-site-tagline]").forEach((node) => {
      node.textContent = site.tagline || node.textContent;
    });

    for (const field of ["intro", "interests"]) {
      document.querySelectorAll(`[data-site-${field}]`).forEach((node) => {
        node.textContent = site[field] || node.textContent;
      });
    }
  }

  function resolveProjectDate(project) {
    const date = String(project?.date || "").trim();
    if (date) return date;
    const year = String(project?.year || "").trim();
    if (/^\d{4}$/.test(year)) return `${year}-01-01`;
    return "";
  }

  // Both indexes show the same controls and order entries by publication date.
  function catalog(items, kind, card, matches, date) {
    const list = document.getElementById(kind === "projects" ? "works-list" : "writings-list");
    const search = document.getElementById(kind + "-search");
    const topics = document.getElementById(kind + "-topic");
    const order = document.getElementById(kind + "-sort");
    if (!Array.isArray(items)) {
      list.innerHTML = panelState("Unable to load " + kind, "Refresh the page to try again.");
      for (const field of [search, topics, order]) if (field) field.disabled = true;
      return;
    }
    const tags = new Set(items.flatMap((item) => item.tags || []));
    if (topics) for (const tag of [...tags].sort()) topics.add(new Option(tag, tag));
    const address = window.location && new URL(window.location.href);
    if (address) {
      if (search) search.value = address.searchParams.get("q") || "";
      const topic = address.searchParams.get("topic");
      if (topics) topics.value = tags.has(topic) ? topic : "";
      if (order) order.value = address.searchParams.get("sort") === "oldest" ? "oldest" : "newest";
    }
    function rememberFilters() {
      if (!address) return;
      for (const [key, value] of [
        ["q", search?.value.trim()], ["topic", topics?.value],
        ["sort", order?.value === "oldest" ? "oldest" : ""],
      ]) {
        if (value) address.searchParams.set(key, value);
        else address.searchParams.delete(key);
      }
      if (address.hash.startsWith("#work-")) address.hash = "#catalog";
      history.replaceState(history.state, "", address);
    }
    let limit = 12;
    function render() {
      const q = (search?.value || "").trim().toLowerCase();
      const direction = order?.value === "oldest" ? 1 : -1;
      const filtered = items
        .filter((item) => {
          if (topics?.value && !item.tags?.includes(topics.value)) return false;
          return !q || CatalogSearch.matches(q, [item.title, ...matches(item), ...(item.tags || [])]);
        })
        .sort((a, b) => direction * (parseDateValue(date(a)) - parseDateValue(date(b))));
      const target = filtered.findIndex((item) => "#work-" + item.id === window.location?.hash);
      if (target >= limit) limit = target + 1;
      list.innerHTML = filtered.length
        ? filtered.slice(0, limit).map(card).join("")
        : panelState("No " + kind + " found", "Try a different search or choose All topics.");
      if (filtered.length > limit) {
        const more = document.createElement("button");
        more.className = "listing-more";
        more.textContent = "Show more " + kind + " (" + (filtered.length - limit) + ")";
        more.addEventListener("click", () => {
          const previous = limit;
          limit += 12;
          render();
          list.querySelectorAll(".card-cta")[previous]?.focus({ preventScroll: true });
        });
        list.append(more);
      }
      document.dispatchEvent?.(new Event(kind === "projects" ? "projectdraw" : "writingcovers"));
    }
    for (const field of [search, topics, order]) {
      field?.addEventListener(field === search ? "input" : "change", () => {
        limit = 12;
        rememberFilters();
        render();
      });
    }
    render();
    if (window.location?.hash.startsWith("#work-")) {
      const row = document.getElementById(location.hash.slice(1));
      row?.scrollIntoView({block: "center"});
      row?.querySelector(".card-cta")?.focus({preventScroll: true});
    }
  }

  function renderProjects(projects) {
    // Keep imported tags searchable without using publishing labels as filters.
    const entries = projects?.map((project) => {
      const view = IllustratedCatalog.projectCard(project);
      const keywords = project.tags || [];
      const tags = view.topic ? [view.topic] : keywords
        .filter((tag) => !/^projects?$/i.test(tag))
        .map((tag) => /^(ui|ux|ui\/ux)$/i.test(tag) ? "Web design" : tag);
      return { ...project, view, tags, keywords };
    });
    const card = (project) => {
      const { slug: view, title, description } = project.view;
      const source = project.demoUrl || project.links?.find((link) => ShowcaseData.linkURL(link.href))?.href;
      const href = view ? "/projects/" + view + "/" : ShowcaseData.linkURL(source);
      return `<article class="project-card writing-row" data-theme="${view || "plain"}" id="work-${escapeHtml(project.id)}">
        <div class="row-main">
          <h2><a class="card-cta" href="${escapeHtml(href)}">${escapeHtml(title)}</a></h2>
          <p class="summary">${escapeHtml(description || "")}</p>
          ${!view ? '<p class="origin">' + (project.source === "studio" ? "Published here" : "Published on Substack") + "</p>" : ""}
          <span class="read-link" aria-hidden="true">View project</span>
        </div>
        ${view ? '<canvas class="folio" data-view="' + view + '" aria-hidden="true"></canvas>' : ""}
      </article>`;
    };
    catalog(
      entries,
      "projects",
      card,
      (p) => [
        p.summary,
        p.problem,
        p.approach,
        p.output,
        p.tools,
        p.outcome,
        p.metadata?.stack,
        p.view.title,
        p.view.description,
        ...p.keywords,
      ],
      resolveProjectDate,
    );
  }

  function renderWritings(writings) {
    const card = (entry) => {
      const scene = IllustratedCatalog.writingScene(entry.id);
      const local = entry.source === "studio";
      const kind = entry.type === "blog" ? "Note" : "Essay";
      const title = escapeHtml(entry.cardTitle || entry.title).replace("Employee-Firm", "<span>Employee-Firm</span>");
      return `<article class="writing-row" data-theme="${scene || "plain"}" id="work-${escapeHtml(entry.id)}">
        <div class="row-main">
          <h2><a class="card-cta" href="${escapeHtml(entry.href)}">${title}${local ? "" : '<span class="sr-only"> on Substack</span>'}</a></h2>
          <p class="card-meta">${kind} &nbsp;·&nbsp; ${escapeHtml(formatDate(entry.date))}</p>
        </div>
        ${scene ? '<canvas class="cover" data-scene="' + scene + '" aria-hidden="true"></canvas>' : ""}
      </article>`;
    };
    catalog(
      writings,
      "writings",
      card,
      (e) => [e.cardTitle, e.abstract, e.type === "blog" ? "note" : "essay"],
      (e) => e.date,
    );
  }

  function initializeBackToTopFab() {
    const shouldRender =
      document.getElementById("works-list") !== null || document.getElementById("writings-list") !== null;
    if (!shouldRender) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "back-to-top-fab";
    button.setAttribute("aria-label", "Back to top");
    button.innerHTML = `
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M8 12V4"/>
        <path d="M5.3 6.7 8 4l2.7 2.7"/>
      </svg>
    `;
    const footer = document.querySelector(".footer");
    const baseOffset = 14;
    const footerClearance = 12;
    const listContainers = [
      document.getElementById("works-list"),
      document.getElementById("writings-list"),
    ].filter(Boolean);

    const hasListScroll = () =>
      listContainers.some((node) => {
        if (!node) return false;
        const canScroll = node.scrollHeight > node.clientHeight + 2;
        return canScroll && node.scrollTop > 64;
      });

    const updateVisibility = () => {
      const visibleFromPage = window.scrollY > 180;
      const visibleFromList = hasListScroll();
      button.classList.toggle("is-visible", visibleFromPage || visibleFromList);

      let offset = baseOffset;
      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        const overlap = Math.max(0, window.innerHeight - footerRect.top);
        if (overlap > 0) {
          offset = baseOffset + overlap + footerClearance;
        }
      }

      const maxOffset = Math.max(baseOffset, window.innerHeight - 56);
      const clampedOffset = Math.min(offset, maxOffset);
      button.style.setProperty("--fab-offset", `${Math.round(clampedOffset)}px`);
    };

    button.addEventListener("click", () => {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior = reduceMotion ? "auto" : "smooth";
      window.scrollTo({ top: 0, behavior });
      listContainers.forEach((node) => {
        if (!node) return;
        node.scrollTo({ top: 0, behavior });
      });
    });

    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility, { passive: true });
    listContainers.forEach((node) => {
      node.addEventListener("scroll", updateVisibility, { passive: true });
    });
    document.body.appendChild(button);
    updateVisibility();
  }

  async function hydrateContent() {
    const needsSiteContent =
      document.querySelector("[data-site-name]") !== null ||
      document.querySelector("[data-site-tagline]") !== null;
    const needsProjectsContent = document.getElementById("works-list") !== null;
    const needsWritingsContent = document.getElementById("writings-list") !== null;

    const [site, projects, writings, localWritings, showcase, illustrated] = await Promise.all([
      needsSiteContent ? readJson("/data/site.json").catch(() => null) : Promise.resolve(null),
      needsProjectsContent ? readJson("/data/works-substack.json").catch(() => null) : Promise.resolve(null),
      needsWritingsContent ? readJson("/data/writings.json").catch(() => null) : Promise.resolve(null),
      needsWritingsContent || needsProjectsContent
        ? readJson("/data/writings-local.json").catch(() => null)
        : Promise.resolve(null),
      needsProjectsContent ? readJson("/data/showcase.json").catch(() => []) : Promise.resolve([]),
      // Static editions have custom layouts and live outside both publishing feeds.
      needsWritingsContent
        ? readJson("/data/writings-illustrated.json").catch(() => [])
        : Promise.resolve([]),
    ]);

    if (needsSiteContent) renderSiteContent(site);
    if (needsProjectsContent)
      renderProjects(
        Array.isArray(projects) || Array.isArray(localWritings)
          ? WritingData.projects(localWritings, projects).map((p) => ShowcaseData.project(p, showcase))
          : null,
      );
    if (needsWritingsContent) {
      const editions = Array.isArray(illustrated) ? illustrated : [];
      const local = [...editions, ...(localWritings || [])];
      const available = editions.length || Array.isArray(writings) || Array.isArray(localWritings);
      renderWritings(available ? WritingData.listing(local, writings) : null);
    }
    initializeBackToTopFab();

    if (typeof window.initializeDinoInteractions === "function") {
      window.initializeDinoInteractions();
    }
  }

  document.addEventListener("DOMContentLoaded", hydrateContent);
})();
