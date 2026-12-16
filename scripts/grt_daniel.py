"""Daniel at Bloomingdale. Trace of the Region's spring 2024 orthophoto,
with the boarding slab continued around the return to the route 5 doors.
"""

import json
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import matched_edges, normal
from king_street import empty_tile, tile_origin
from street_rails import clip_way


def approaches(result):
    area = geo.box(6352, 1402, 6426, 1462)
    caps = {}
    for key in ("15_3", "16_3"):
        x, z = tile_origin(key, 400)
        tile = result.setdefault(key, empty_tile())
        for row in json.loads(Path(f"public/city/t/{key}.json").read_text())["r"]:
            kind = row[0]
            axis = geo.LineString(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
            if not area.intersects(axis):
                continue
            width = {2: 9, 4: 7, 7: 2.2}[kind]
            code = way_id(row)
            if area.covers(axis):
                tile["ways"].append([code, round(width * 100)])
                continue
            clip_way(tile, code, axis, area, x, z)
            # Keep the exact end section of the remaining streamed ribbon.
            tail = np.array(tile["tails"][code][0]).reshape(-1, 2) / 10 + (x, z)
            a, b = tail[:2] if area.covers(geo.Point(axis.coords[0])) else tail[::-1][:2]
            v = normal(b - a) * (width / 2) / np.linalg.norm(b - a)
            caps[key, kind] = sorted([a - v, a + v], key=lambda p: p[0 if kind == 4 else 1])
    return caps


def strip(points, width):
    return geo.LineString(points).buffer(width / 2, cap_style="flat", join_style="mitre")


def surfaces(caps):
    west, east = caps["15_3", 2], caps["16_3", 2]
    south, walk = caps["15_3", 4], caps["15_3", 7]
    north = [west[0], (6367, 1408.32), (6388, 1407.4), (6408, 1406.9), east[0]]
    platform = [
        east[1], (6412.4, 1416.42), (6406, 1416.68), (6402.9, 1416.93),
        (6401.39, 1417.22), (6400.34, 1417.67), (6399.78, 1418.18),
        (6399.49, 1418.88), (6399.44, 1419.5), (6399.75, 1425.85),
        (6399.98, 1431.3), (6400.14, 1437.82), (6399.86, 1448.6), south[1],
    ]
    corner = [
        south[0], (6390.21, 1444), (6389.99, 1430.56), (6389.82, 1426.94),
        (6389.31, 1424.1), (6388.47, 1422.06), (6387.39, 1420.54),
        (6385.9, 1419.33), (6384.27, 1418.66), (6382.22, 1418.36),
        (6367.51, 1418.82), west[1],
    ]
    bed = geo.Polygon(north + platform + corner)
    stop = geo.Polygon([
        (6398.69, 1416.45), (6405.2, 1416.45), (6404.75, 1431.83),
        (6403.49, 1431.79), (6403.28, 1438.12), (6398.69, 1437.92),
    ]).difference(geo.Polygon([
        (6402.02, 1421.33), (6403.47, 1419.39), (6403.28, 1427.94),
        (6401.67, 1427.88), (6401.77, 1423.8),
    ]))
    west_walk = geo.Polygon([
        walk[0], (6369.6, 1418.6), (6376.03, 1418.19), (6379.02, 1418.15),
        (6379.94, 1419.16), (6385.87, 1418.2), (6388.96, 1419.8),
        (6384.07, 1420.74), (6379.02, 1420.26), (6379.04, 1426.79),
        (6376.17, 1426.55), (6376.1, 1420.06), walk[1],
    ])
    concrete = stop.union(west_walk).difference(bed)
    edge = geo.union_all([geo.LineString(l) for l in (north, platform, corner)])
    gutter = edge.buffer(.42, cap_style="flat").intersection(bed)
    lowered = geo.union_all([geo.box(6398, 1417.2, 6405, 1426.98),
                             geo.box(6384, 1417, 6388, 1421)])
    lip = edge.difference(lowered).buffer(.087, cap_style="flat")
    white = [
        strip([(6354, 1410.46), (6371.6, 1409.65), (6396.5, 1408.93), (6424, 1408.18)], .119),
        strip([(6354, 1416.74), (6377, 1416.04)], .117),
        strip([(6401.21, 1415.26), (6424.41, 1414.54)], .117),
        strip([(6386.26, 1419.2), (6399.86, 1417.81)], .145),
        strip([(6384.81, 1415.8), (6400.17, 1415.29)], .124),
        strip([(6395.04, 1418.92), (6399.17, 1418.55)], .536),
    ]
    for i in range(3):
        white.append(strip([(6378.78 + i*2.25, 1415.98 - i*.07),
                            (6379.79 + i*2.25, 1415.95 - i*.07)], .12))
    yellow = [
        strip([(6354, 1413.55), (6371.36, 1412.91), (6384.41, 1412.61)], .116),
        strip([(6402.52, 1412.02), (6424.38, 1411.47)], .116),
        strip([(6395.09, 1419.27), (6395.28, 1438.01)], .108),
    ]
    ramps = geo.union_all([
        strip([(6385.39, 1419.55), (6386.15, 1419.93)], .55),
        strip([(6400.08, 1418.71), (6400.84, 1418.23)], .55),
    ]).intersection(concrete)
    approach = geo.Polygon([(6376.17, 1426.55), (6379.04, 1426.79), (6379.36, 1453.44),
                            (6375.1, 1453.22), (6375.1, 1449.18), (6376.38, 1448.57)])
    return {0: bed, 1: concrete, 2: gutter, 3: lip, 4: geo.union_all(white).intersection(bed),
            5: geo.union_all(yellow), 11: ramps, 12: approach}


def apply(result, encode):
    layers = surfaces(approaches(result))
    clear = geo.union_all([layers[i] for i in (0, 1, 12)]).buffer(2.33, quad_segs=4)
    step = np.arange(-1, 135) * 3 + 1.5
    for key in ("15_3", "16_3"):
        x, z = tile_origin(key, 400)
        cell = geo.box(x, z, x + 400, z + 400)
        tile = result[key]
        while len(tile["surfaces"]) <= 12:
            tile["surfaces"].append([])
        for i, shape in layers.items():
            write = matched_edges if i < 2 else encode
            tile["surfaces"][i].extend(write(shape.intersection(cell), x, z))
        busy = geo.intersects_xy(clear, x + step[None, :], z + step[:, None]).ravel()
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
