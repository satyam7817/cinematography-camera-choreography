# Cinematography & Camera Choreography Skill (`v1.6`)

A self-contained, GitHub-ready AI Agent Skill and Three.js 3D Camera Movement Library (`94` moves across `11` categories, `10` procedural PBR environments, and a 5-Shot Multi-Angle Continuity Previewer).

## Contents
- `SKILL.md` — Core agent instruction manual (12 angles, 180° & 30° continuity rules, Rembrandt/Golden-Hour/Split lighting, motivated movement, and strict shake policy).
- `schemas/` — JSON Schemas for single camera moves (`camera_move.schema.json`) and multi-shot sequences (`shot_sequence.schema.json`).
- `references/` — Machine-readable `tag_taxonomy.json`, `move_catalog_index.json` (all 94 moves), and `cinematography_rules.md`.
- `examples/` — Validated 5-shot sequence and 18s highway pursuit oner JSON examples.
- `scripts/validate_choreography.py` — Automated continuity & shake-policy validator.
- `threejs_library/` — Zero-build interactive Three.js PBR previewer (`index.html`), ES module loader (`threejs_loader.js`), `catalog.json`, and all `94` individual `moves/*.json` files.

## Quickstart Preview
```bash
cd threejs_library
python3 -m http.server 8080
# Open http://localhost:8080
```

## Validate Choreography JSON
```bash
python3 scripts/validate_choreography.py examples/five_shot_continuity_sequence.json examples/epic_highway_pursuit_oner.json
```
