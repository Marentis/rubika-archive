# Rubika Archive

A lightweight, source-linked reference site for Anarchy Online. The site is framework-free and reads its archive from `data/archive.json`, so the reference data can be consumed independently by future profession, equipment, nano and implant planners.

## Run locally

From this directory, start a static web server:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000`. A local server is required because the page loads its JSON data with `fetch`.

## Data format

- `data/archive.json` is the canonical, versioned dataset.
- `data/schema.json` defines the current JSON Schema.
- Records have stable `id` values, a `type`, tags, and `sourceIds` linking to source metadata. The page links each record to its cited sources.
- Source entries link directly to the material used, name its publisher, distinguish primary sources from community/secondary references, and record when it was checked.
- Planner-grade data should use explicit fields for game version, quality level, slots, requirements and modifiers; avoid relying on prose summaries for calculations.
- Numeric mechanics are intentionally not included in this initial seed where community sources disagree or exact version applicability is uncertain.

Validate changes by parsing the JSON files and checking that record IDs are unique and every `sourceIds` value refers to a known source ID.

## Publishing

The site is static and can be served by any static host. For GitHub Pages, choose **Deploy from a branch** in the repository's Pages settings, select `main` and `/(root)`, and keep `data/archive.json` at its relative path. Configure a contribution channel and review source rights/attribution before accepting bulk data.

## Attribution and editorial scope

This is an unofficial reference index, not an official Funcom publication. It does not claim authorship or ownership of Anarchy Online, its lore, characters, names, artwork, mechanics or source data. Anarchy Online is a Funcom trademark; original material remains with its respective rights holders.

Descriptions are short paraphrases rather than copied source prose. Entries link to the sources they summarize; primary Funcom/game materials are preferred when available, while community references are labeled as secondary. Paraphrasing and citation do not by themselves establish permission to reuse copyrighted material, so do not import substantial text, images or data without checking the source's terms. This is a starting index, not an exhaustive or authoritative game manual. Verify version-sensitive details before using them in a planner.
