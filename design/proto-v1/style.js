// Picks the visual direction before first paint: ?style=glass, otherwise antique.
document.documentElement.dataset.style = new URLSearchParams(location.search).get("style") === "glass" ? "glass" : "antique";
