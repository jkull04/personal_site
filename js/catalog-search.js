// Match familiar spellings without changing the titles on the page.
((root) => {
  const normalize = value => String(value ?? "").toLowerCase()
    .normalize("NFD").replace(/\p{M}/gu, "")
    .replaceAll("æ", "ae").replaceAll("œ", "oe")
    .replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim().replace(/\bvirgil/g, "vergil").replace(/\bcuzco\b/g, "cusco");

  function matches(query, fields) {
    const words = normalize(query).split(" ").filter(Boolean);
    if (!words.length) return true;
    const text = normalize(fields.join(" "));
    // Two-letter topics such as AI must stand alone, even in a longer query.
    return words.every(word => word.length === 2
      ? (" " + text + " ").includes(" " + word + " ")
      : text.includes(word));
  }

  root.CatalogSearch = { matches };
  if (typeof module !== "undefined") module.exports = root.CatalogSearch;
})(globalThis);
