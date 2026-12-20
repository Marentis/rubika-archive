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
- Records have stable `id` values, a `type`, tags, and `sourceIds` linking to source metadata.
- Planner-grade data should use explicit fields for game version, quality level, slots, requirements and modifiers; avoid relying on prose summaries for calculations.
- Numeric mechanics are intentionally not included in this initial seed where community sources disagree or exact version applicability is uncertain.

Validate changes by parsing the JSON files and checking that record IDs are unique and every `sourceIds` value refers to a known source ID.

## Publishing

The site is static and can be served by any static host. For GitHub Pages, choose **Deploy from a branch** in the repository's Pages settings, select `main` and `/(root)`, and keep `data/archive.json` at its relative path. Configure a contribution channel and review source rights/attribution before accepting bulk data.

## Attribution and scope

Rubika Archive is an independent community project and is not affiliated with Funcom. Anarchy Online and related names belong to their respective rights holders. Referenced material remains with its original publishers; archive entries are concise summaries linked to their sources. This initial dataset is a curated starting point, not an exhaustive or authoritative game manual. Version-sensitive details should be verified before powering a planner.
