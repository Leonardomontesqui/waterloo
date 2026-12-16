"""Clip city service roads to the surveyed King North parking and building outlines."""
from functools import cache
import json
from pathlib import Path
import subprocess

import shapely as geo

ROOT = Path(__file__).resolve().parents[1]


@cache
def mask():
    lots = json.loads((ROOT / "src/king-north-paving.json").read_text())
    sites = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        'import {northSites} from "./src/king-north-sites.js";console.log(JSON.stringify(northSites))',
    ], cwd=ROOT))
    polygons = [geo.Polygon(ring) for tile in lots.values()
                for layer in ("asphalt", "concrete") for ring in tile[layer]]
    polygons.extend(geo.Polygon(ring) for tile in sites.values() for _, _, _, ring in tile)
    shape = geo.union_all(polygons, grid_size=.02)
    return geo.set_precision(shape.buffer(.18, quad_segs=2, join_style="bevel").simplify(.07), .02)


if __name__ == "__main__":
    out = ROOT / ".refs/geo/parking-mask.geojson"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(geo.to_geojson(mask()) + "\n")
