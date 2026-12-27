#!/usr/bin/env python3
"""Validate a v1.6 camera move or multi-angle shot sequence against cinematography & continuity rules."""
import json
import sys
from pathlib import Path

def validate_move(data: dict) -> list[str]:
    errors = []
    if data.get("schema") != "threejs-camera-move/v1.6":
        errors.append(f"Expected schema 'threejs-camera-move/v1.6', got {data.get('schema')!r}")
    for req in ("id", "name", "tags", "cinematography", "environment", "kinematics", "tracks", "shake"):
        if req not in data:
            errors.append(f"Missing required top-level field: {req}")
    tags_str = " ".join(data.get("tags", []))
    cat = data.get("category", "")
    if data.get("shake", {}).get("enabled") and ("DRONE" in tags_str or "Drone" in cat):
        errors.append("Shake policy violation: Drone / aerial shots must have shake.enabled = false.")
    cine = data.get("cinematography", {})
    if cine.get("lighting_preset") not in ("rembrandt", "golden_hour", "split_drama", "cyber_practical"):
        errors.append(f"Invalid lighting_preset: {cine.get('lighting_preset')!r}")
    return errors

def validate_sequence(data: dict) -> list[str]:
    errors = []
    if data.get("schema") != "cinematography-shot-sequence/v1.6":
        errors.append(f"Expected schema 'cinematography-shot-sequence/v1.6', got {data.get('schema')!r}")
    shots = data.get("shots", [])
    if len(shots) < 2:
        errors.append("Sequence must contain at least 2 shots.")
    for i, s in enumerate(shots):
        az = s.get("azimuth_deg", -1)
        if not (0 < az < 180):
            errors.append(f"Shot {i+1} violates 180-degree rule: azimuth_deg={az} must be strictly between 0 and 180.")
        if i > 0:
            prev = shots[i - 1]
            delta = abs(az - prev.get("azimuth_deg", 0))
            if delta < 30:
                errors.append(f"Cut {i}->{i+1} violates 30-degree rule: azimuth shift is only {delta:.1f}° (< 30°).")
            if s.get("shot_size") == prev.get("shot_size"):
                errors.append(f"Cut {i}->{i+1} repeats identical shot_size '{s.get('shot_size')}' (jump-cut risk).")
    return errors

def main():
    if len(sys.argv) < 2:
        print("Usage: python3 validate_choreography.py <file1.json> [file2.json ...]")
        sys.exit(1)
    failed = False
    for arg in sys.argv[1:]:
        p = Path(arg)
        data = json.loads(p.read_text(encoding="utf-8"))
        schema = data.get("schema", "")
        if "shot-sequence" in schema:
            errs = validate_sequence(data)
        else:
            errs = validate_move(data)
        if errs:
            failed = True
            print(f"FAIL {p.name}:")
            for e in errs:
                print(f"  - {e}")
        else:
            print(f"PASS {p.name} ({schema})")
    sys.exit(1 if failed else 0)

if __name__ == "__main__":
    main()
