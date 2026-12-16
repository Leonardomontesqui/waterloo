"""Boarding pads on the King North and Weber approaches to St. Jacobs."""
import json
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market import market
from grt_pads import add_pads
from king_street import GRID, decode, empty_tile, tile_origin


def normal(t):
    return np.array([-t[1], t[0]])


def boarding_areas(route):
    # Distance from the bus centre to the existing walk or gravel verge.
    depth = {
        2353: 7, 2354: 8, 2355: 7, 3807: 5.1, 3834: 9.2, 2810: 8.1, 1212: 6,
        2089: 4.7, 3848: 4, 2090: 5.1, 2095: 4, 3847: 5.8,
        3727: 4.12, 3728: 4.1,
    }
    rows = market(route)
    for i, row in enumerate(rows):
        if len(row) != 3 or row[2] not in depth:
            continue
        x, z, sid = row
        t = np.subtract(rows[i + 1], rows[i - 1])
        t /= np.linalg.norm(t)
        d = depth[sid]
        curb = 1.53 if sid == 3727 else 1.36
        end = {2354: 6.44, 2095: 9.4}.get(sid, 7.4)
        yield [(x, z) + t*s + normal(t)*r for s, r in
               [(-3, curb), (end, curb), (end, d), (-3, d)]]


def base_ribbons(key, tile=None):
    # OSM tiles beyond the surveyed city use flat-ended ribbons. Trim
    # the new paving against those same edges, retaining every OSM way.
    origin = tile_origin(key, 400)
    road, walk = [], []

    def visible():
        widths = dict(tile["ways"]) if tile else {}
        tails = {int(k): v for k, v in tile.get("tails", {}).items()} if tile else {}
        for row in json.loads(Path(f"public/city/t/{key}.json").read_text())["r"]:
            way = way_id(row)
            if row[0] != 9 and not widths.get(way):
                for line in tails.get(way, [row[1:]]):
                    yield row[0], line

    for cls, line in visible():
        half = (14, 11, 9, 8, 7, 4.5, 5, 2.2, 3)[cls] / 2
        points = np.array(line).reshape(-1, 2) * .1 + origin
        layer = road if cls < 6 else walk
        for a, b in zip(points, points[1:]):
            length = np.linalg.norm(b - a)
            if length >= .01:
                v = normal(b - a) * half / length
                layer.append(geo.Polygon([a + v, b + v, b - v, a - v]))
        layer.extend(geo.Point(p).buffer(half, quad_segs=2) for p in points[1:-1])

    def mesh(polygon):
        return geo.transform(polygon, lambda xy: xy.astype(np.float32).astype(float))

    return [geo.union_all([mesh(p) for p in layer]) for layer in (road, walk)]


def market_bays():
    t = np.array([1, .512])
    t /= np.linalg.norm(t)
    r = normal(t)

    def local(s, v):
        return (1078, -4300) + s*t + v*r

    bed, walk, white, yellow = [], [], [], []
    for sign in (-1, 1):
        def point(s, y):
            return local(s, sign*y + .026*(s + 12) if s >= -12 else sign*y - .043*(s + 12))

        def strip(a, b, c, d):
            return geo.Polygon([point(s, v) for s, v in [(a, c), (a, d), (b, d), (b, c)]])

        outer = [(-64, 3.75), (-56, 6.97), (-12, 7.31), (0, 7.06), (12, 6.82), (24, 4.02)]
        bed.append(geo.Polygon([point(s, v) for s, v in outer]
                               + [point(s, 2.5) for s, _ in reversed(outer)]))
        walk.append(geo.Polygon([point(s, v) for s, v in outer[1:-1]]
                                + [point(s, 11.76) for s, _ in reversed(outer[1:-1])]))
        for a, b in [(-56, -14), (3, 11)]:
            yellow.append(strip(a, b, 3.94, 4.05))
            for k in range(a, b - 2, 2):
                yellow.append(geo.LineString([point(k, 4.06), point(k+2, 6.74)]).buffer(.062, cap_style="flat"))
        for s in (-13.1, -7.4, -1.7):
            white.append(strip(s, s + 2.45, 3.94, 4.05))
    yellow.append(geo.LineString([local(-57, 1.94), local(-12, 0), local(22, .884)]).buffer(.053))
    return [geo.union_all(parts, grid_size=GRID) for parts in (bed, walk, white, yellow)]


def matched_edges(area, x, z, minimum=.005):
    # The uncompiled neighbours use the exact ribbon normals. Retain the
    # fractional part of a 2 cm cell so neither sheet covers the other.
    def ring(loop):
        points = np.array(loop.coords[:-1])
        return np.round((points - (x, z)) / GRID, 4).ravel().tolist()

    for p in geo.get_parts(area):
        if p.area < minimum:
            continue
        outer = ring(p.exterior)
        yield [outer, *(ring(h) for h in p.interiors)] if p.interiors else outer


def apply(result, encode):
    # Close the surveyed ribbon at the two skewed joins on the King overpass.
    overpass = result["4_-11"]
    collar = geo.union_all([geo.Point(x, z).buffer(4.5, quad_segs=2) for x, z in
                            [(1956.4, -4031), (1944.56, -4021.86)]])
    road = decode(overpass["surfaces"][0], 1600, -4400)
    patch = collar.difference(base_ribbons("4_-11", overpass)[0]).difference(road)
    overpass["surfaces"][0].extend(matched_edges(patch, 1600, -4400))

    pads = [geo.Polygon(p) for route in (19, 21) for p in boarding_areas(route)]

    def trim(area, x, z):
        # Two walks along Kraus are still OSM ribbons. Other pads meet
        # a compiled sidewalk, whose edges run at an angle to the grid.
        existing = decode(result[f"{x // 400}_{z // 400}"]["surfaces"][1], x, z)
        if (x, z) == (2400, -2800):
            existing = geo.set_precision(existing, 0).union(base_ribbons("6_-7")[1])
        return matched_edges(geo.set_precision(area, 0).difference(existing), x, z)

    add_pads(result, trim, [list(p.exterior.coords) for p in pads if p.bounds[0] > 1900])
    bed, walk, white, yellow = market_bays()
    # Close the tiny wedges where two flat OSM end caps meet at a bend.
    bed = geo.union_all([bed] + [geo.Point(x, z).buffer(4, quad_segs=2) for x, z in
                        [(1140.1, -4267.3), (1424.6, -4077.6), (1445.9, -4081.3), (1602.4, -4141.8)]],
                        grid_size=GRID)
    walk = geo.union_all([walk] + [p for p in pads if p.bounds[0] < 1900], grid_size=GRID)
    keys = ("2_-9", "2_-11", "3_-11", "4_-11")
    original = [base_ribbons(key) for key in (*keys, "2_-10")]
    road, path = [geo.union_all(layer) for layer in zip(*original)]
    platform = geo.set_precision(walk, 0).difference(road).difference(path).difference(bed)
    lanes = geo.set_precision(bed, 0).difference(road)
    for key in keys:
        x, z = tile_origin(key, 400)
        layers = result.setdefault(key, empty_tile())["surfaces"]
        cell = geo.box(x, z, x + 400, z + 400)
        for i, area in enumerate((lanes, platform)):
            layers[i].extend(matched_edges(area.intersection(cell), x, z))
        for i, area in ((4, white), (5, yellow)):
            layers[i].extend(encode(area.intersection(cell), x, z))
