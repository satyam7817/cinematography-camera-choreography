---
name: cinematography-camera-choreography
description: Design physically grounded camera movements, multi-angle shot sequences, lighting setups, and Three.js / JSON choreography plans using 94 verified v1.6 camera presets, 180°/30° continuity rules, and motivated movement principles.
---

# Cinematography & Camera Choreography Skill (v1.6)

Use this skill whenever designing camera choreography, storyboarding multi-shot sequences, selecting lenses and rigs, lighting 3D/live-action scenes, or generating Three.js-compatible camera movement JSON (`threejs-camera-move/v1.6`).

## 1. Core Choreography Principles

1. **Every Camera Move Must Be Motivated**: Never move the camera randomly. Tie every pan, dolly, track, or crane to an in-frame trigger (character motion, doorway reveal, prop handoff, or emotional beat).
2. **Match Stability to Emotion (Strict Shake Policy)**:
   - **Zero Shake (`shake.enabled = false`)**: All drone/aerial/FPV-drone shots, gimbal/Steadicam glides, cranes, dollies, rigid car mounts, and tripod lock-offs.
   - **Physical / Motivated Shake (`shake.enabled = true`)**: Only when physically justified—first-person running (`pov_first_person_sprint`), Snorricam chest-mounts (`snorricam_body_mount`), knockback tumbles (`pov_falling_tumble`), intentional handheld/brawl (`handheld_subtle_dialogue`, `handheld_chaotic_combat`), impact hit-stops (`impact_shake_hit`), and chaotic warzone sprints (`oner_battlefield_extraction_15s`, `oner_battlefield_weave`).
   - Drive shake from **playback/simulation time** (`simTime`), never wall-clock time, so paused frames stay 100% locked.
3. **Physical Movement Over Optical Zoom**: Prefer physical dolly push-ins and pull-outs over FOV zooms unless explicitly evoking mockumentary, surveillance, or *Bourne*-style tension.
4. **Foreground Parallax Depth**: Place foreground architectural or environmental elements (pillars, doorframes, foliage, railings) between the lens and subject on lateral tracks and reveals so viewers immediately perceive 3D speed and depth.
5. **Preserve Screen & Orbit Direction**: Maintain consistent left-to-right or clockwise/counter-clockwise motion across consecutive cuts unless intentionally signaling a reversal or return journey.
6. **Shoot for the Edit**: Plan in-camera whip-pan exit/entry vectors (`move_whip_pan_transition_pair`) and tripod-locked before/after match cuts (`move_tripod_match_cut_before_after`) before generating trajectories.

## 2. The 12 Core Camera Angles & Continuity Rules

| Shot / Angle | Focal Length (FF) | Purpose & Emotional Effect |
| :--- | :--- | :--- |
| **Wide / Establishing** | 16–24mm | Establishes geography, scale, isolation, or detachment |
| **Long (Full Body)** | 35–50mm | Full-body blocking with environmental context |
| **Medium** | 35–50mm | Waist-up natural conversational framing |
| **Cowboy** | 35–50mm | Mid-thigh up; highlights stance, posture, or hip props |
| **Tight / Close-Up** | 50–85mm | Head & shoulders; intimacy, high-stakes dialogue, emotion |
| **Detail / ECU** | 85–100mm+ | Isolates plot-critical details (never shoot irrelevant details) |
| **Low Angle** | 24–35mm | Power, dominance, heroism, or architectural majesty |
| **High Angle** | 24–50mm | Vulnerability, weakness, or spatial overview |
| **Dutch Angle** | 24–50mm | Horizon roll (`roll_deg != 0`); unease or disorientation |
| **Over-the-Shoulder (OTS)** | 50–85mm | Foreground shoulder depth for two-person dialogue |
| **POV / Subjective** | 16–28mm | Places viewer inside the character's eyes or body rig |
| **Cutaway** | 35–85mm | Bridges edits, hides dialogue stumbles, or shows parallel action |

### Mandatory Multi-Shot Continuity Rules
- **180° Rule**: Keep all camera azimuths strictly on one side of the subject interaction axis (`0° < azimuth_deg < 180°`). Only cross the line during a single continuous camera move (orbit/oner) or to intentionally signal a dramatic power shift.
- **30° Rule**: Every cut on the same subject must shift camera azimuth by at least **`30°`** (`|az_i - az_{i-1}| >= 30`) **and** change shot size or focal length.
- **3–5 Shot Mini-Sequences**: Avoid isolated single clips. Sequence action across **Wide (`24mm, 25°`) → Medium (`35mm, 68°`) → OTS (`50mm, 148°`) → Tight (`70mm, 98°`) → ECU (`100mm, 42°`)**.

## 3. Cinematic Lighting & Visual Depth

- **Shoot the Shadow (Short) Side**: Position the camera on the opposite side of the subject from the key light for instant 3D facial/body modeling.
- **Key-Light Patterns**: `rembrandt` (45° side + slightly above, lit cheek triangle — default dramatic workhorse), `golden_hour` (low warm backlit sun + warm rim halo), `split_drama` (90° side key splitting subject half-light/half-shadow), `cyber_practical` (high-contrast motivated practicals).
- **Separation & Depth**: Pair warm key light with a cool complementary rim/backlight (or checkerboard background lighting: bright background behind the shadowed side, dark behind the lit side), keep eye catch-lights visible, and enable subtle atmospheric haze (`FogExp2`) so light depth reads clearly.

## 4. Technical Camera Standards

- **Coordinate System**: Three.js right-handed, `Y`-up, units in **meters**, uniform arc-length parameterization (`CatmullRomCurve3.getPointAt(u)`).
- **Focal Length Formula (Full-Frame 24mm vertical sensor)**: `lens_mm = round(24 / (2 * tan(vFOV_rad / 2)))`.
- **Motion & Exposure Reference**: 180° shutter rule (`shutter = 1 / (2 * fps)`), shallow depth of field (`f/2.8` + ND outdoors), locked white balance (`5600K` daylight / `3200K` night), Log capture → Rec.709 LUT, and audio mix hierarchy (Vocals `-9` to `-12 dB` > ducked Music > diegetic SFX).

## 5. Workflow & Bundled Resources

1. **Search the Catalog**: Inspect `references/tag_taxonomy.json` or `references/move_catalog_index.json` (94 verified v1.6 moves) to pick exact preset IDs matching the scene's tags, rig, speed, and duration.
2. **Author or Adapt Choreography**: Output JSON conforming to `schemas/camera_move.schema.json` (single move) or `schemas/shot_sequence.schema.json` (multi-angle sequence). See `examples/` for valid templates.
3. **Validate Before Delivery**: Run `python3 scripts/validate_choreography.py <path.json>` to automatically check schema fields, 180° axis compliance, `>= 30°` cut deltas, and the zero-shake-on-drones policy.
4. **Preview in 3D**: Open `threejs_library/index.html` via a local HTTP server (`python3 -m http.server 8080`) to preview any of the 94 moves, toggle `5-Shot Seq`, switch Lighting Modes, toggle `Haze` / `Guides` / `Shake`, and export `.json`.
