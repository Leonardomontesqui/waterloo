"""Match OpenStreetMap building uses and CanElevation roof sections to city shells.

Run from the project root with local OSM XML extracts. --points accepts
64 m scene cells of float32 x, z, elevation, intensity, classification.
Only detached buildings with a good fit receive a measured roof.
"""
import argparse
from collections import Counter
from functools import lru_cache
import json
from math import floor, sqrt
from pathlib import Path
import subprocess
import xml.etree.ElementTree as xml

import numpy as np
import shapely as geo

RETAIL = {"bank", "restaurant", "cafe", "fast_food", "bar", "pub", "pharmacy"}
USES = {
    "house": "house", "bungalow": "house", "detached": "house", "semidetached_house": "house",
    "apartments": "flats", "dormitory": "flats", "terrace": "row",
    "garage": "garage", "garages": "garage", "carport": "garage", "shed": "shed",
    "shop": "shop", "retail": "shop", "supermarket": "shop", "kiosk": "shop",
    "commercial": "office", "office": "office", "university": "office",
    "industrial": "plant", "warehouse": "plant",
}


def shop(tags):
    return tags.get("amenity") in RETAIL or tags.get("shop", "no") not in {"no", "vacant"}


def project(node):
    x = (float(node.get("lon")) + 80.544) * 80930
    z = (43.471 - float(node.get("lat"))) * 111120
    return (2*x - z) / sqrt(5), (x + 2*z) / sqrt(5)


def tags(item):
    return {q.get("k"): q.get("v") for q in item.iterfind("tag")}


def records(files):
    nodes, buildings, shops, doors = {}, {}, [], []
    for path in files:
        root = xml.parse(path).getroot()
        for node in root.iterfind("node"):
            key = node.get("id")
            if key in nodes:
                continue
            nodes[key] = point = project(node)
            if len(node):
                info = tags(node)
                if shop(info):
                    shops.append(geo.Point(point))
                if info.get("entrance") in {"yes", "main", "shop", "home"}:
                    doors.append(geo.Point(point))
        for way in root.iterfind("way"):
            info = tags(way)
            if not info.get("building") or way.get("id") in buildings:
                continue
            points = [nodes.get(q.get("ref")) for q in way.iterfind("nd")]
            if len(points) < 4 or None in points or points[0] != points[-1]:
                continue
            shell = geo.Polygon(points)
            if shell.is_valid:
                buildings[way.get("id")] = (shell, info)
    shapes, attributes = zip(*buildings.values())
    return geo.STRtree(shapes), attributes, geo.STRtree(shops), geo.STRtree(doors)


def matched(data, plan, edges):
    shapes, attributes, shops, doors = data
    # Avoid attaching a demolished building's use to a newer footprint.
    overlap, best = .84, None
    for i in shapes.query(plan):
        q = shapes.geometries[i]
        ratio = q.intersection(plan).area / max(plan.area, q.area)
        if ratio > overlap:
            best, overlap = attributes[i], ratio
    if not best:
        return {}
    hints = {}
    use = USES.get(best["building"])
    if shop(best) or shops.query(plan, predicate="intersects").size:
        use = "shop"
    if use:
        hints["use"] = use
    levels = best.get("building:levels", "")
    if levels.isdigit() and 1 <= int(levels) <= 60:
        hints["floors"] = int(levels)
    if best.get("building:material") in {"brick", "stone", "glass", "wood", "concrete"}:
        hints["wall"] = best["building:material"]
    shape = best.get("roof:shape")
    if shape in {"flat", "hipped", "gabled", "pyramidal"}:
        hints["roof"] = "hipped" if shape == "pyramidal" else shape
    options = []
    for key in doors.query(plan.boundary, predicate="dwithin", distance=.45):
        entrance = doors.geometries[key]
        for i, edge in enumerate(edges):
            if edge.length < 1.55 or edge.distance(entrance) > .45:
                continue
            at = edge.project(entrance, normalized=True)
            if min(at, 1-at)*edge.length > .58:
                options.append((edge.distance(entrance), -edge.length, i, round(at, 3)))
    if options:
        hints["entry"] = list(min(options)[2:])
    return hints


@lru_cache(maxsize=20)
def cell(root, x, z):
    path = root / (str(x*100+z)+".bin")
    if path.is_file():
        return np.fromfile(path, "f4").reshape(-1, 5)


def measure(root, plan, edges, height, hints):
    if len(edges) != 4 or not 38 < plan.area < 1250 or height > 12:
        return
    if min(q.length for q in edges) < 4:
        return
    left, top, right, bottom = plan.bounds
    tiles = [cell(root, i, j)
             for i in range(floor((left-6)/64), floor((right+6)/64)+1)
             for j in range(floor((top-6)/64), floor((bottom+6)/64)+1)]
    nearby = [t for t in tiles if t is not None]
    if not nearby:
        return
    x, z, y, _, label = np.concatenate(nearby).T
    inside = geo.contains_xy(plan.buffer(-.28), x, z)
    ground = y[(label == 2) & geo.contains_xy(plan.buffer(5.5), x, z) & ~inside]
    if len(ground) < 50:
        return
    y = y - np.median(ground)
    roof = inside & (label != 2) & (y > 2.2)
    if roof.sum() < max(120, plan.area * 1.4):
        return
    p = np.column_stack((x[roof], z[roof]))
    y = y[roof]
    low, high = np.percentile(y, [15, 85])
    if not .53 < high / height < 1.44:
        return
    if high - low < .49:
        if hints.get("roof", "flat") == "flat":
            hints.update(roof="flat", peak=round(float(np.median(y)), 2))
        return
    # Compare the two possible ridge directions with a hip. The median
    # residual rejects dormers, chimneys, tree returns and mismatched plans.
    corners = np.array(plan.exterior.coords[:4])
    sides = np.roll(corners, -1, axis=0) - corners
    n = np.linalg.norm(sides, axis=1)
    distances = np.abs(
        (p[:, :1]-corners[:, 0]) * sides[:, 1] -
        (p[:, 1:]-corners[:, 1]) * sides[:, 0]) / n
    basis = [distances[:, i::2].min(axis=1) for i in [0, 1]]
    candidates = []
    for k, d in enumerate([*basis, np.minimum(*basis)]):
        design = np.column_stack((np.ones(len(d)), d))
        keep = np.ones(len(y), bool)
        for _ in range(3):
            eave, slope = np.linalg.lstsq(design[keep], y[keep], rcond=None)[0]
            residual = np.abs(eave + d * slope - y)
            keep = residual <= np.percentile(residual, 83)
        error = np.percentile(residual, 66)
        peak = eave + slope * (min(n) if k == 2 else n[1-k]) * .5
        if .17 < slope < 1.02 and 2.48 < eave and .72 < peak-eave < 4.6 and error < .31:
            candidates.append((error, k, eave, peak))
    if candidates:
        _, k, eave, peak = min(candidates)
        shape = "hipped" if k == 2 else "gabled"
        if hints.get("roof", shape) != shape:
            return
        hints.update(roof=shape, eave=round(float(eave), 2), peak=round(float(peak), 2))
        if k < 2:
            hints["ridge"] = k


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("extracts", type=Path, nargs="+")
    parser.add_argument("--points", type=Path)
    args = parser.parse_args()
    observations = records(args.extracts)
    source = json.loads(subprocess.check_output(["node", "scripts/street-source.mjs"]))
    results, counts = {}, Counter()
    for key in json.loads(Path("src/street-tiles.json").read_text()):
        rows = source["tiles"][key]
        origin = [int(n) * source["tileSize"] for n in key.split("_")]
        tile = {}
        for code, (h, *flat) in zip(rows["buildings"], rows["b"]):
            ring = np.array(flat).reshape(-1, 2)*.1 + origin
            plan = geo.Polygon(ring)
            if not plan.is_valid:
                continue
            edges = [geo.LineString([p, q]) for p, q in zip(ring, np.roll(ring,-1,axis=0))]
            hints = matched(observations, plan, edges)
            if args.points:
                measure(args.points, plan, edges, h, hints)
            if hints:
                tile[code] = hints
                counts.update(hints.keys())
        if tile:
            results[key] = tile
    print(sum(map(len, results.values())), "building profiles", counts)
    Path("src/city-profiles.json").write_text(json.dumps(results, separators=(",", ":"))+"\n")


if __name__ == "__main__":
    main()
