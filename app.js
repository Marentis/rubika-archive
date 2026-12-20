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
  const sourceCount = document.createElement("span");
  sourceCount.textContent = `${record.sourceIds.length} ${record.sourceIds.length === 1 ? "SOURCE" : "SOURCES"}`;
  const tags = document.createElement("span");
  tags.className = "card-tags";
  tags.textContent = record.tags.slice(0, 2).join(" · ").toUpperCase();
  footer.append(sourceCount, tags);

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
    title.textContent = source.title;
    const link = document.createElement("a");
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = source.publisher;
    article.append(kind, title, link);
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
    records = archive.records;
    updateCounts();
    renderRecords();
    renderSources(archive.sources);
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
