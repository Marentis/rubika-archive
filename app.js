const DATA_URL = "data/archive.json";
const TYPE_LABELS = {
  profession: "Profession",
  world: "World",
  system: "System"
};

const grid = document.querySelector("#record-grid");
const search = document.querySelector("#archive-search");
const emptyState = document.querySelector("#empty-state");
const tabs = [...document.querySelectorAll(".category-tab")];
let records = [];
let sources = [];
let sourcesById = new Map();
let selectedCategory = "all";

function renderRecord(record, index) {
  const article = document.createElement("article");
  article.className = "record-card";

  const meta = document.createElement("div");
  meta.className = "card-meta";
  const serial = document.createElement("span");
  serial.className = "card-index";
  serial.textContent = `ENTRY ${String(index + 1).padStart(2, "0")}`;
  const type = document.createElement("span");
  type.className = "card-type";
  type.textContent = (record.subtype ?? TYPE_LABELS[record.type] ?? record.type).replaceAll("-", " ");
  meta.append(serial, type);

  const title = document.createElement("h3");
  title.textContent = record.name;
  const summary = document.createElement("p");
  summary.textContent = record.summary;
  const footer = document.createElement("div");
  footer.className = "card-footer";
  const citations = document.createElement("div");
  citations.className = "card-citations";
  citations.setAttribute("aria-label", `Sources for ${record.name}`);
  const citationLabel = document.createElement("span");
  citationLabel.textContent = "REF";
  citations.append(citationLabel);
  record.sourceIds.forEach((sourceId) => {
    const source = sourcesById.get(sourceId);
    if (!source) throw new Error(`Unknown source ID "${sourceId}" on record "${record.id}"`);
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.title = `${source.publisher} · ${source.kind.replaceAll("-", " ")}`;
    link.textContent = source.shortTitle ?? source.title;
    citations.append(link);
  });
  const tags = document.createElement("span");
  tags.className = "card-tags";
  tags.textContent = record.tags.slice(0, 2).join(" · ").toUpperCase();
  footer.append(citations, tags);

  article.append(meta, title, summary, footer);
  return article;
}

function updateCounts() {
  document.querySelector("#record-count").textContent = String(records.length).padStart(2, "0");
  document.querySelector("#all-count").textContent = records.length;
  document.querySelector("#profession-count").textContent = records.filter((record) => record.type === "profession").length;
  document.querySelector("#world-count").textContent = records.filter((record) => record.type === "world").length;
  document.querySelector("#system-count").textContent = records.filter((record) => record.type === "system").length;
}

function renderRecords() {
  const query = search.value.trim().toLocaleLowerCase();
  const filtered = records.filter((record) => {
    const matchesCategory = selectedCategory === "all" || record.type === selectedCategory;
    const searchable = [record.name, record.summary, ...record.tags].join(" ").toLocaleLowerCase();
    return matchesCategory && searchable.includes(query);
  });
  grid.replaceChildren(...filtered.map(renderRecord));
  emptyState.hidden = filtered.length !== 0;
}

function renderSources(sources) {
  const list = document.querySelector("#source-list");
  list.replaceChildren(...sources.map((source) => {
    const article = document.createElement("article");
    article.className = "source-item";
    const kind = document.createElement("span");
    kind.className = "source-kind";
    kind.textContent = source.kind.replaceAll("-", " ");
    const title = document.createElement("h3");
    const titleLink = document.createElement("a");
    titleLink.className = "source-title";
    titleLink.href = source.url;
    titleLink.target = "_blank";
    titleLink.rel = "noopener noreferrer";
    titleLink.textContent = source.title;
    title.append(titleLink);
    const details = document.createElement("p");
    details.className = "source-meta";
    details.textContent = `${source.publisher}${source.accessedOn ? ` · checked ${source.accessedOn}` : ""}`;
    article.append(kind, title, details);
    return article;
  }));
}

async function loadArchive() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Archive request failed (${response.status})`);
    const archive = await response.json();
    if (archive.schemaVersion !== "1.0.0" || !Array.isArray(archive.records) || !Array.isArray(archive.sources)) {
      throw new Error("Archive data does not match the supported schema.");
    }
    const sourceIds = new Set(archive.sources.map((source) => source.id));
    const unresolvedReferences = archive.records.flatMap((record) => record.sourceIds.filter((sourceId) => !sourceIds.has(sourceId)));
    if (unresolvedReferences.length > 0) throw new Error(`Unknown source IDs: ${unresolvedReferences.join(", ")}`);
    records = archive.records;
    sources = archive.sources;
    sourcesById = new Map(sources.map((source) => [source.id, source]));
    updateCounts();
    renderRecords();
    renderSources(sources);
  } catch (error) {
    grid.textContent = "The archive could not be loaded. Open this site through a local web server and check data/archive.json.";
    console.error(error);
  }
}

search.addEventListener("input", renderRecords);
tabs.forEach((tab) => tab.addEventListener("click", () => {
  selectedCategory = tab.dataset.category;
  tabs.forEach((candidate) => {
    const selected = candidate === tab;
    candidate.classList.toggle("selected", selected);
    candidate.setAttribute("aria-selected", String(selected));
  });
  renderRecords();
}));
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== search && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    search.focus();
  }
});

loadArchive();
