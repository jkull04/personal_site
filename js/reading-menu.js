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

  const links = [...document.querySelectorAll(".references a")];
  if (links.length) {
    const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
    let current;
    function showSection() {
      const index = sections.findLastIndex(
        (section) => section.getBoundingClientRect().top <= innerHeight * 0.34,
      );
      const next = links[Math.max(index, 0)];
      if (next !== current) {
        current?.removeAttribute("aria-current");
        next.setAttribute("aria-current", "location");
        current = next;
      }
    }
    window.addEventListener("scroll", showSection, { passive: true });
    window.addEventListener("resize", showSection);
    showSection();
  }
})();
