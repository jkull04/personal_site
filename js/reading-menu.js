(() => {
  const trigger = document.getElementById("menu");
  const nav = document.getElementById("primary-list");
  const mobile = matchMedia("(max-width: 800px)");
  function toggle(open) {
    trigger.hidden = !mobile.matches;
    trigger.setAttribute("aria-expanded", String(open));
    nav.hidden = mobile.matches && !open;
  }
  trigger.addEventListener("click", () => toggle(nav.hidden));
  mobile.addEventListener("change", () => toggle(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !nav.hidden && mobile.matches) {
      toggle(false);
      trigger.focus();
    }
  });
  nav.addEventListener("click", () => toggle(false));
  toggle(false);
})();

(() => {
  const nav = document.querySelector(".reading .references");
  if (!nav) return;
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  if (!links.length || sections.some(section => !section)) return;
  const compact = matchMedia("(max-width: 1040px)");
  const contents = document.createElement("button");
  contents.type = "button";
  contents.className = "chapter-toggle";
  contents.textContent = "Contents";
  contents.setAttribute("aria-controls", "chapters");
  const chapters = document.createElement("div");
  chapters.id = "chapters";
  chapters.append(...links);
  const topLink = document.createElement("a");
  topLink.href = "#top";
  topLink.className = "reading-top";
  topLink.textContent = "Top";
  const track = document.createElement("span");
  track.className = "reading-track";
  track.setAttribute("aria-hidden", "true");
  nav.replaceChildren(contents, chapters, topLink, track);
  nav.classList.add("with-progress");

  function expand(open) {
    contents.hidden = !compact.matches;
    contents.setAttribute("aria-expanded", String(open));
    chapters.hidden = compact.matches && !open;
  }
  expand(false);
  compact.addEventListener("change", () => expand(false));
  contents.addEventListener("click", () => expand(chapters.hidden));
  nav.addEventListener("click", event => {
    if (event.target.closest("a")) expand(false);
  });
  document.addEventListener("pointerdown", event => {
    if (compact.matches && !nav.contains(event.target)) expand(false);
  });
  nav.addEventListener("focusout", event => {
    if (compact.matches && event.relatedTarget && !nav.contains(event.relatedTarget)) expand(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && compact.matches && !chapters.hidden) {
      expand(false);
      contents.focus();
    }
  });

  let current, frame;
  function update() {
    frame = 0;
    const atEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const index = atEnd ? links.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .34);
    const next = links[Math.max(index, 0)];
    if (next !== current) {
      current?.removeAttribute("aria-current");
      next.setAttribute("aria-current", "location");
      current = next;
    }
    const start = sections[0].getBoundingClientRect().top + scrollY - 90;
    const range = Math.max(1, document.documentElement.scrollHeight - innerHeight - start);
    const ratio = Math.min(1, Math.max(0, (scrollY - start) / range));
    track.style.setProperty("--read", ratio * 100 + "%");
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", schedule, {passive:true});
  window.addEventListener("resize", schedule);
  new ResizeObserver(schedule).observe(document.querySelector(".text"));
  update();
})();

// Preserve the list a reader came from, keeping article URLs clean for sharing.
(() => {
  const backLinks = document.querySelectorAll('main a[href^="/writings/#catalog"], main a[href^="/projects/#work-"]');
  if (!backLinks.length) return;
  const source = history.state?.catalog || document.referrer;
  if (!source) return;
  const from = new URL(source, location.origin);
  if (from.origin !== location.origin || from.pathname !== backLinks[0].pathname) return;
  const writings = from.pathname === "/writings/";
  const slug = location.pathname.split("/").filter(Boolean).at(-1);
  const target = new URL(from.pathname, location.origin);
  for (const key of ["q", "topic", "sort"]) {
    if (from.searchParams.has(key)) target.searchParams.set(key, from.searchParams.get(key));
  }
  target.hash = writings ? "work-" + slug : backLinks[0].hash;
  history.replaceState({...history.state, catalog: target.href}, "");
  // The mobile menu may be the nearest route back to a filtered list.
  const section = document.querySelector('#primary-list a[aria-current="page"]');
  if (target.search && section?.pathname === target.pathname) section.href = target.href;
  for (const link of backLinks) {
    link.href = target.href;
    for (const node of link.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) node.data = node.data.replace(/All (projects|writings)/i, "Back to $1");
    }
  }
})();
