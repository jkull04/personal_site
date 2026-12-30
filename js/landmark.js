(() => {
  const button = document.querySelector(".place-toggle");
  if (!button) return;
  const plaque = document.getElementById(button.getAttribute("aria-controls"));
  let pinned = false;

  function show(visible) {
    plaque.hidden = !visible;
    button.setAttribute("aria-expanded", String(visible));
    if (!visible) pinned = false;
  }

  // Preview on hover or keyboard focus. A tap or click keeps the label open.
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch" && !event.buttons) show(true);
  });
  function leave(event) {
    if (button.contains(event.relatedTarget) || plaque.contains(event.relatedTarget)) return;
    if (!pinned && !button.matches(":focus-visible")) show(false);
  }
  button.addEventListener("pointerleave", leave);
  plaque.addEventListener("pointerleave", leave);
  button.addEventListener("focus", () => {
    if (button.matches(":focus-visible")) show(true);
  });
  button.addEventListener("blur", () => show(false));
  button.addEventListener("click", () => {
    pinned = !pinned;
    show(pinned);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!button.contains(event.target)) show(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") show(false);
  });
  button.hidden = false;
})();
