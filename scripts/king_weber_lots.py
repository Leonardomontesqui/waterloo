"""Clip city service roads at the surveyed properties between Columbia and Blue Springs."""
from functools import cache
import json
from pathlib import Path
import subprocess

import shapely as geo

ROOT = Path(__file__).resolve().parents[1]


@cache
def mask():
    rings = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        'import { lots, walks, slopes } from "./src/king-weber-grade.js";'
        'console.log(JSON.stringify([...Object.values(lots), ...Object.values(walks),'
        'slopes.map(q => q[0])]))',
    ], cwd=ROOT))
    area = geo.union_all([geo.Polygon(ring) for ring in rings], grid_size=.02)
    return geo.set_precision(area.buffer(.18, quad_segs=2, join_style="bevel").simplify(.07), .02)
