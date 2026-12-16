"""GRT landings along University Avenue. Wider grass verges have a short
link from the front door to the sidewalk.
"""

import shapely as geo

from grt_lanes import way_id
from grt_market_pads import base_ribbons, matched_edges
from grt_pads import add_pads
from king_street import GRID, decode

# City orthophoto, University at Westmount. The eastbound stop occupies
# the island between the through lane and the channelled right turn.
island = [
    (-167.4, 793.92), (-166.42, 793.04), (-158.04, 785.46), (-157.68, 785.7),
    (-153, 786.64), (-150.86, 786.22), (-157.78, 789.26), (-160.72, 791.24),
    (-162.06, 792.28), (-163.62, 793.06), (-165.5, 794.12), (-166.46, 794.24),
    (-167.14, 794.06),
]

pads = [
    # Westmount
    [(-131.96, 732.5), (-140.94, 740.48), (-141.42, 739.92), (-132.44, 731.94)],
    island,
    # Sunview and Hemlock
    [(937.68, 185.2), (950.48, 185.2), (950.48, 189.36), (937.68, 189.76)],
    [(1133.5, 162.48), (1143.2, 162.6), (1143.2, 165.54), (1133.5, 165.54)],
    [(1138.96, 185.12), (1148.9, 185.06), (1148.9, 186.1), (1138.96, 186.12)],
    # Hazel and Wilfrid Laurier
    [(1360.32, 117.84), (1365.16, 117.84), (1366, 127.56), (1360.8, 127.56)],
    [(1348.78, 134.5), (1352.08, 134.5), (1351.76, 145.26), (1349.06, 145.26)],
    [(1372.58, 163.98), (1383.8, 164.12), (1383.8, 166), (1372.58, 166)],
]


def westmount(tile, encode):
    layers = tile["surfaces"]
    origin = (-400, 400)

    def revise(layer, region, edit, writer=encode):
        keep, touch = [], []
        for row in layers[layer]:
            (touch if region.intersects(decode([row], *origin)) else keep).append(row)
        patch = edit(decode(touch, *origin))
        layers[layer] = keep + list(writer(patch, *origin))

    # Claim the two short westbound footways so the round join at the
    # flag and the stop itself use a single surface.
    walk = [(-128.1, 725.3), (-142, 737.5), (-150, 740.3), (-149.3, 742.9)]
    for run in (walk[:3], walk[2:]):
        coords = [round(10 * (v - ref)) for p in run for v, ref in zip(p, origin)]
        tile["ways"].append([way_id([7, *coords]), 220])
    ribbon = base_ribbons("-1_1", tile)[1]
    seam = geo.Polygon([
        (-149, 740.8), (-141.8, 738.1), (-127.52, 725.58), (-126.76, 725.54),
        (-141.24, 738.84), (-147.62, 741.66), (-148.44, 741.62),
    ])
    seam = seam.union(geo.LineString(walk).buffer(1.1, quad_segs=2))

    def join(path):
        full = geo.set_precision(path, 0).union(seam)
        return full.difference(ribbon).simplify(.0001)

    revise(1, seam, join, matched_edges)

    apron = geo.set_precision(geo.Polygon(island), GRID)
    revise(0, apron, lambda road: road.difference(apron))
    revise(1, apron, lambda walk: apron)

    # At the tip, the raised track meets the road. Keep the existing
    # crossride beyond the island and the curb break for the zebra.
    for layer in (7, 8, 9):
        layers[layer] = [row for row in layers[layer]
                         if not apron.covers(decode([row], *origin).representative_point())]
    approach = geo.Polygon([(-171.94, 798.02), (-167.78, 794.26),
                            (-166.96, 796.06), (-171.32, 800), (-173.7, 800)])
    revise(7, approach, lambda track: approach)

    rim = geo.LineString(island[6:] + island[:2] + [(-164.1, 790.94)])
    old = geo.LineString([(-157.78, 789.26), (-162.88, 791.48)]).buffer(.54, cap_style="flat")
    curb = geo.set_precision(rim.buffer(.11, cap_style="flat", join_style="bevel"), GRID)
    gutter = geo.set_precision(rim.buffer(.43, cap_style="flat", join_style="bevel"), GRID)
    revise(2, old.union(gutter), lambda edge: edge.difference(old).union(gutter).difference(apron).difference(curb))
    revise(3, old.union(curb), lambda edge: edge.difference(old).union(curb))


def apply(result, encode):
    add_pads(result, encode, pads)
    westmount(result["-1_1"], encode)
