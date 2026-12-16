"""Northfield Drive, Parkside and Kumpf boarding areas and road returns."""

import numpy as np
import shapely as geo

from grt_market_pads import base_ribbons, matched_edges, normal
from grt_northfield import northfield
from grt_pads import add_pads
from king_street import decode, empty_tile, tile_origin


def boarding_areas():
    # Perpendicular distance from the bus centre to the nearest sidewalk.
    # Kraus has shared landings with the Market services.
    depth = {
        1195: 7.5, 1196: 3.7, 1197: 9.6, 1198: 6.4, 1200: 10.3,
        1257: 7.3, 1201: 4.8, 1202: 4, 1131: 6.9, 1132: 3.8,
        1256: 3.1, 1135: 10.7, 1136: 7.7, 1137: 8, 1138: 2.9, 1139: 5.8,
        3777: 6.6, 3324: 3.5, 2365: 6.1, 2574: 5, 3323: 4,
    }
    for route, direction in ((9, 0), (9, 1), (19, 0), (19, 1), ("19B", 1)):
        rows = northfield(route, direction)
        for i, row in enumerate(rows):
            if len(row) != 3 or row[2] not in depth:
                continue
            x, z, sid = row
            d = depth.pop(sid)
            t = np.subtract(rows[i + 1], rows[i - 1])
            t /= np.linalg.norm(t)
            # Retain the planted strip behind the pad on wider boulevards.
            span = [(7.8, d), (-3.1, d)] if d < 6 else [
                (7.8, 4.3), (6.1, 4.3), (6.1, d), (3.7, d), (3.7, 4.3), (-3.1, 4.3)]
            yield [(x, z) + s*t + w*normal(t) for s, w in [(-3.1, 1.3), (7.8, 1.3), *span]]


def returns():
    # Flat ends of adjacent OSM ribbons leave narrow wedges at bends.
    patches = [geo.Point(x, z).buffer(r, quad_segs=4) for x, z, r in [
        (251.3, -2776.9, 4), (490.3, -2675, 4.5), (610.3, -2674, 4.5),
        (960.7, -2669.1, 4.5), (1035.6, -2667.3, 4.5), (1147.1, -2590.2, 4),
        (1150.6, -2715.1, 4), (1153.3, -2778.5, 4), (1161.7, -2674.9, 4.5),
        (1245.2, -2660.4, 4.5), (1331, -2658.4, 4.5), (1422.9, -2710.7, 4),
        (1437.9, -2709.3, 4), (1441, -2673.5, 4.5), (1511.5, -2655.4, 4.5),
        (1856.7, -2655.2, 4.5),
    ]]
    # Kumpf, the two Skylark turns and the northbound Parkside stop.
    patches.extend(geo.Polygon(p) for p in [
        [(1416.2, -2714.39), (1418.54, -2714.95), (1421.4, -2714.84), (1423, -2714.29),
         (1421.19, -2713.9), (1417.2, -2714.02)],
        [(252, -2806), (256.4, -2798.7), (257.49, -2795.7), (257.55, -2792.2),
         (256.41, -2788.4), (252.3, -2781.3), (261, -2786.8), (265.12, -2794.6)],
        [(252, -2806), (259.7, -2809.4), (268.97, -2798.48), (271.8, -2791.2),
         (262.4, -2779.8), (254.7, -2773.65), (248, -2773.9), (265.2, -2793.2)],
        [(215.8, -2699), (218.77, -2696.7), (219.28, -2693.65), (221.12, -2690.82),
         (224.3, -2688.97), (229.83, -2686.67), (228.1, -2683.8), (215.8, -2683.9)],
        [(1157.3, -2794.7), (1157.84, -2790.4), (1157.82, -2787),
         (1157.55, -2783), (1157.15, -2781.1)],
    ])
    return geo.union_all(patches)


def kraus(layers, encode):
    # Ease the southwest radius and flare the median before the crosswalk
    # so the tail of a turning bus stays out of the raised curb.
    road, gutter, curb = [decode(layers[i], 2400, -2800) for i in (0, 2, 3)]
    corners = [
        (geo.box(2481.64, -2654.5, 2490.3, -2649.64),
         [(2481.66, -2653.5), (2483.56, -2653.54), (2485.37, -2653.28),
          (2486.84, -2652.68), (2488.06, -2651.84), (2488.93, -2650.79),
          (2489.42, -2649.64)],
         [(2490.3, -2649.64), (2490.3, -2654.5), (2481.66, -2654.5)]),
        (geo.box(2474.64, -2661.6, 2479.38, -2660.08),
         [(2474.64, -2660.84), (2476.54, -2661.15), (2478.26, -2661.34),
          (2479.36, -2661.36)],
         [(2479.54, -2661.1), (2479.54, -2660.38), (2474.64, -2660.38)]),
    ]
    for cut, edge, ends in corners:
        road = road.union(geo.Polygon(edge + ends))
        lip = geo.LineString(edge)
        curb = curb.difference(cut).union(lip.buffer(.115, cap_style="flat"))
        drain = road.intersection(lip.buffer(.43, cap_style="flat")).difference(curb.buffer(.02))
        gutter = gutter.difference(cut).union(drain)
    for i, area in ((0, road), (2, gutter), (3, curb)):
        layers[i] = encode(area, 2400, -2800)


def apply(result, encode):
    kraus(result["6_-7"]["surfaces"], encode)
    keys = ("0_-8", "0_-7", "1_-7", "2_-7", "3_-7", "4_-7", "5_-7")
    for key in keys:
        result.setdefault(key, empty_tile())
    original = [base_ribbons(key, result[key]) for key in keys]
    original.append(base_ribbons("2_-8"))  # Parkside crosses the cell boundary.
    road, walk = [geo.union_all(layer) for layer in zip(*original)]
    uncompiled = road.union(walk)
    bed = returns().difference(uncompiled)
    # Step one float inward so shared edges stay disjoint on the GPU.
    inset = float(np.spacing(np.float32(2800)))

    def trim(area, x, z):
        layers = result[f"{x // 400}_{z // 400}"]["surfaces"]
        patch = geo.set_precision(area, 0).difference(uncompiled).difference(bed)
        for layer in layers[:2]:
            patch = patch.difference(geo.set_precision(decode(layer, x, z), 0))
        return matched_edges(patch.buffer(-inset, join_style="mitre"), x, z)

    add_pads(result, trim, boarding_areas())
    for key in keys:
        x, z = tile_origin(key, 400)
        cell = geo.box(x, z, x+400, z+400)
        patch = bed.intersection(cell).buffer(-inset, join_style="mitre")
        result[key]["surfaces"][0].extend(matched_edges(patch, x, z, .0003))
