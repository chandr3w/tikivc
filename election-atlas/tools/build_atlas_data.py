#!/usr/bin/env python3
"""Apply reviewed election-source corrections to an upstream atlas-data.json.

This is an offline, deterministic build. The upstream dataset is never modified.
The correction manifest records preconditions for each changed field, so a
source refresh cannot silently apply stale corrections.
"""

from __future__ import annotations

import argparse
import copy
import gzip
import json
from pathlib import Path
from typing import Any


def read_json(path: Path) -> Any:
    if path.suffix == ".gz":
        with gzip.open(path, "rt", encoding="utf-8") as handle:
            return json.load(handle)
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def write_json(path: Path, data: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


def resolve_path(root: Any, dotted: str) -> tuple[Any, str | int]:
    parts = dotted.split(".")
    cursor = root
    for part in parts[:-1]:
        cursor = cursor[int(part)] if isinstance(cursor, list) else cursor[part]
    leaf: str | int = int(parts[-1]) if isinstance(cursor, list) else parts[-1]
    return cursor, leaf


def get_path(root: Any, dotted: str) -> Any:
    parent, leaf = resolve_path(root, dotted)
    return parent[leaf]


def set_path(root: Any, dotted: str, value: Any) -> None:
    parent, leaf = resolve_path(root, dotted)
    parent[leaf] = value


def find_state(data: dict[str, Any], abbreviation: str) -> dict[str, Any]:
    matches = [state for state in data["states"] if state["state"] == abbreviation]
    if len(matches) != 1:
        raise ValueError(f"Expected one state {abbreviation}, found {len(matches)}")
    return matches[0]


def validate_manifest(data: dict[str, Any], manifest: dict[str, Any]) -> None:
    if manifest.get("schema_version") != 1:
        raise ValueError("Unsupported corrections schema_version")
    if not isinstance(data.get("states"), list) or len(data["states"]) != 50:
        raise ValueError("Input atlas data must contain exactly 50 states")
    seen: set[str] = set()
    for correction in manifest["corrections"]:
        cid = correction["id"]
        if cid in seen:
            raise ValueError(f"Duplicate correction id: {cid}")
        seen.add(cid)
        state = find_state(data, correction["state"])
        for patch in correction.get("set", []):
            actual = get_path(state, patch["path"])
            if actual != patch["expected"]:
                raise ValueError(
                    f"{cid}: precondition failed at {patch['path']}: "
                    f"expected {patch['expected']!r}, found {actual!r}"
                )


def apply(data: dict[str, Any], manifest: dict[str, Any], inventory: dict[str, Any]) -> dict[str, Any]:
    result = copy.deepcopy(data)
    validate_manifest(result, manifest)
    global_sources = result.setdefault("sources", [])
    existing_ids = {source.get("id") for source in global_sources}

    for correction in manifest["corrections"]:
        state = find_state(result, correction["state"])
        for patch in correction.get("set", []):
            set_path(state, patch["path"], patch["value"])
        for attachment in correction.get("attach_sources", []):
            path = attachment["path"]
            values = get_path(state, path)
            for source_id in attachment["source_ids"]:
                source = inventory["sources_by_id"][source_id]
                citation = {key: source[key] for key in ("title", "url")}
                matching_url = next((item for item in values if item.get("url") == source["url"]), None)
                if matching_url is not None:
                    matching_url.setdefault("evidence_id", source_id)
                elif source_id not in [item.get("evidence_id") for item in values]:
                    citation["evidence_id"] = source_id
                    values.append(citation)

    for source_id, source in inventory["sources_by_id"].items():
        if source_id not in existing_ids:
            global_sources.append({
                "id": source_id,
                **{key: source[key] for key in ("title", "url", "as_of", "accessed", "kind", "scope")},
            })
            existing_ids.add(source_id)

    result["evidence_inventory"] = {
        "as_of": inventory["as_of"],
        "manifest": "evidence/corrections.json",
        "inventory": "evidence/source_inventory.json",
        "correction_ids": [item["id"] for item in manifest["corrections"]],
    }
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path, help="Upstream atlas-data.json")
    parser.add_argument("--output", required=True, type=Path, help="Generated atlas-data.json")
    parser.add_argument(
        "--workdir", type=Path, default=Path(__file__).resolve().parents[1],
        help="Evidence work directory (defaults to parent of tools/)",
    )
    args = parser.parse_args()
    manifest = read_json(args.workdir / "evidence" / "corrections.json")
    inventory = read_json(args.workdir / "evidence" / "source_inventory.json")
    output = apply(read_json(args.input), manifest, inventory)
    write_json(args.output, output)
    print(f"Wrote {args.output} with {len(manifest['corrections'])} reviewed corrections")


if __name__ == "__main__":
    main()
