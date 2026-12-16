"""King at Northfield, in the local frames of the surveyed shopfronts."""
from functools import cache
from math import cos, sin
from pathlib import Path
import json

import shapely as geo
from shapely.affinity import affine_transform

SRC = Path(__file__).resolve().parents[1] / "src"
LOT = json.loads((SRC / "northfield-lot.json").read_text())
NORTHLAND = json.loads((SRC / "northland-lot.json").read_text())


def combine(items):
    return geo.union_all(list(items), grid_size=.02)


def mark(points, width=.119):
    return geo.LineString(points).buffer(width / 2, cap_style="flat", join_style="mitre")


def place(item):
    x, z, angle = LOT["frame"]
    c, s = cos(angle), sin(angle)
    return geo.set_precision(affine_transform(item, [c, s, -s, c, x, z]), .02)


def rounded(x, z, right, bottom, radius):
    return geo.box(x, z, right, bottom).buffer(-radius).buffer(radius, quad_segs=4)


def paint():
    depth = LOT["depth"]
    for u, near, far, count, side in LOT["rows"]:
        left, right = (u if side > 0 else u-depth), (u if side < 0 else u+depth)
        if side == 0:
            yield mark([(u, near), (u, far)])
        for j in range(count + 1):
            v = near + j * (far-near) / count
            yield mark([(left, v), (right, v)])
    # The two diagonal passenger lanes lead to the covered pro exit and garden gates.
    for u, shift in [(46, 3.4), (95, 5.8)]:
        for dx in [-1.16, 1.16]:
            yield mark([(u+dx, -18.72), (u+shift+dx, -8.08)], .155)
        for i in range(8):
            q = u + (.5 + i) * shift / 8
            v = -18.72 + (.5 + i) * 1.33
            yield mark([(q-1.16, v), (q+1.16, v)], .178)
    for u in (11, 103):
        yield mark([(u-2.5, -98), (u+2.5, -98)], .36)
    yield mark([(18.5, -135.89), (18.5, -140.8)], .38)
    yield mark([(43.2, -163), (43.2, -166.5)], .34)


@cache
def depot():
    # King north survey station 2584.7, skew .028, east arm at offset 37.
    edge = [(2271.9299, -2928.491), (2269.4217, -2939.5091)]
    throat = geo.Polygon([*edge, *[place(geo.Point(p)).coords[0]
                                  for p in [(18, -146.6), (27, -147.6), (28, -135.3), (18, -135.3)]]])
    yard = geo.Polygon([
        (0, -19), (0, -100), (3.5, -100), (3.5, -124.5), (6.1, -124.5),
        (6.1, -131.1), (20.5, -131.1), (21.1, -154.1), (0, -155.9),
        (0, -170.3), (6.1, -170.3), (6.1, -176.4), (30.5, -176.4),
        (30.5, -170.3), (37.8, -170.3), (37.8, -155.9), (39.5, -154.2),
        (46.9, -157.7), (47.8, -164.4), (64.6, -176.4), (100.2, -176.4),
        (106.6, -168.1), (106.7, -126.3), (106.2, -124.8), (86.1, -124.8),
        (85.9, -118.1), (105, -106.2), (106.7, -102), (107, -59),
        (105.5, -52.9), (106.8, -22.1), (113.3, -9.6), (121.6, -4),
        (121.6, 3), (101.1, 3), (101.1, .1), (.1, .1), (-.2, -3.6),
    ])
    leaves = [
        [(39.55, -155), (43.4, -161), (43.5, -185.7)],
        [(84, -112.8), (103.7, -112.8), (116.25, -113.5)],
    ]
    drives = combine(mark(p, w) for p, w in zip(leaves, [8.12, 12]))
    parking = combine([yard, drives]).buffer(1.3, quad_segs=4).buffer(-1.3, quad_segs=4)
    apron = geo.Polygon([
        (-.3, 0), (-.3, -2), (6.6, -2), (6.6, -19.65), (30.4, -19.65),
        (42.4, -8.2), (101.8, -8.2), (113.3, -4.7), (124.2, 1), (0, .48),
    ]).union(mark([(-8, -.58), (7.88, -.58)], 1.96))
    garden = geo.Polygon([(112, 0), (126.9, 0), (140.1, 14.6), (156.8, 25.7),
                          (156.8, 46.6), (153.6, 51.2), (112, 51.2)])
    back = geo.Polygon([(0, 92), (112, 92), (111.4, 113.2), (102.8, 113.2),
                        (84.9, 110.4), (74.6, 124.6), (48.9, 118.4), (26, 114),
                        (13.5, 108.6), (4.8, 99.8), (0, 98)])
    east = geo.Polygon([(111.7, 51), (155.1, 51), (160.4, 48.3), (169, 29.7),
                        (183, 33.5), (174.5, 89.6), (120.1, 77.3), (111.7, 77.3)])
    entry = mark([(105, 107), (103.5, 124), (101, 147)], 8.29)
    # Trim the canopy footprint flush with the sales floor. The open carriage
    # shelter in the north court and the outdoor nursery are paved through.
    blocks = combine([geo.box(.04, -.12, 112.35, 92.15), geo.box(10.08, -18.1, 30, 0),
                      geo.box(6.4, -115.9, 21, -106.35)])
    islands = combine([
        rounded(48, -76.6, 58.9, -73.05, 1.58),
        rounded(30.6, -139.5, 40.6, -134.5, 1.96),
        rounded(67.7, -158.1, 76.5, -154, 1.96),
        rounded(83.5, -163.4, 94.8, -161.1, 1.01),
        geo.Polygon([(47.3, -144), (48.4, -147.5), (57.7, -152), (59, -146),
                     (52.9, -146), (51.7, -142.2)]).buffer(.19),
        geo.box(5.3, -131.7, 20.9, -125.3),
    ])
    kerbs = combine([islands.boundary.buffer(.091), mark([(0, -20.4), (0, -80)], .156),
                     mark([(41.2, -8.24), (101.64, -8.24)], .157)])
    asphalt = combine([parking, back, east, entry]).difference(combine([blocks, islands, apron]))
    pavement = combine([apron, garden]).difference(blocks)
    occupied = combine([asphalt, pavement, islands, blocks])
    road = combine([place(asphalt), throat])
    path = place(pavement).difference(road)
    lip = place(kerbs).intersection(road.union(path))
    white = place(combine(paint())).intersection(road).difference(lip)
    yellow = place(combine([mark([(42, -8.48), (101, -8.48)], .18),
                            mark([(15.49, -141), (27.9, -141), (37.7, -144.9)], .146)]))
    yellow = yellow.intersection(road).difference(lip.union(white).buffer(.043))
    mask = combine([place(occupied), road, path])
    return mask, {0: road.difference(combine([lip, white, yellow])), 1: path.difference(lip),
                  3: lip, 4: white, 5: yellow}


def northland_lines():
    for x, z, u, v, count, side in NORTHLAND["stalls"]:
        dx, dz = (u-x)/count, (v-z)/count
        depth = NORTHLAND["depth"] * side
        for i in range(count + 1):
            a, b = x+i*dx, z+i*dz
            yield mark([(a, b), (a + (depth if dz else 0), b + (depth if dx else 0))])
    for z in [-293.7, -289.2]:
        yield mark([(27.9, z), (39.3, z)])
        for i in range(7):
            yield mark([(27.9+1.65*i, z), (29.3+1.65*i, z+1)])
    for x, z, width, length in [(13.3, -294.1, 1.98, 5.4), (21.34, -207.37, 1.86, 5.4)]:
        yield mark([(x, z), (x, z+length), (x+width, z+length), (x+width, z)])
        for i in range(5):
            yield mark([(x, z+i), (x+width, z+i+1)])
    for x, z in [(19.31, -230.54), (48.12, -283.8), (48.12, -226.86)]:
        for i in range(5):
            yield mark([(x+i, z), (x+i+.7, z+1.2)])
    yield mark([(40.8, -333.22), (44.98, -333.22)], .35)
    yield mark([(-6.61, -249.24), (-6.61, -252.94)], .35)
    for x in [17.96, 19.89, 21.82]:
        yield mark([(x, -213.82), (x, -218.53)], .32)


@cache
def northland():
    blocks = combine(geo.Polygon(NORTHLAND[key]) for key in ("staples", "king622", "king624", "king628"))
    yard = geo.Polygon([
        (3.9, -329.09), (35.09, -329.09), (39.94, -324.83), (40.1, -339.5),
        (38.35, -341.55), (51.89, -341.55), (50.15, -339.5), (50.15, -325.72),
        (98.23, -325.65), (102.3, -318.95),
        (105.75, -318.52), (105.75, -266.1), (103.06, -263.57), (103.06, -198.1),
        (109.12, -192.63), (109.12, -185), (103.06, -185.08), (103.06, -180.03),
        (54.92, -180.03), (49.33, -184.83), (37.91, -184.83), (33.78, -181.06),
        (4.09, -181.06), (-.51, -184.85), (-.51, -218.74), (-1.3, -224.6),
        (-1.3, -243.27), (-4.98, -248.07), (-5.49, -288.58), (.07, -292.23),
        (-.27, -316.93), (3.9, -322.66),
    ])
    # King at station 2694 and the two public sidewalk spurs. Carry the
    # sidewalk material across the driveway throat to the edge of both flares.
    king = geo.Polygon([(-11.5, -253.11), (-7.64, -253.11), (-2.63, -256.53),
                        (10.41, -258.68), (11.1, -253.14), (4.17, -252.86),
                        (-4.1, -249.04), (-7.64, -245.09), (-11.5, -245.09)])
    islands = combine([
        rounded(5.22, -189.26, 38.3, -185.06, 1.98),
        rounded(36.82, -207.78, 39.91, -201.61, 1.48),
        rounded(37.02, -194.58, 39.91, -188.76, 1.34),
        rounded(33.49, -266.16, 38.76, -260.16, 2.37),
        rounded(49.29, -307.93, 73.61, -305.96, .93),
        geo.Polygon([(27.13, -281.9), (30, -281.9), (37.7, -278.7),
                     (39, -277.73), (27.13, -277.73)]).buffer(.43),
        geo.Polygon([(76.6, -304.51), (87.5, -304.5), (92.3, -307.3),
                     (92.3, -311.18), (89.61, -311.18), (89.61, -308.3),
                     (86.81, -307.71), (75.67, -307.71)]).buffer(.43),
        rounded(39.32, -328.08, 41.15, -294.7, .87),
    ])
    drives = [mark([(43.52, -185.95), (43.49, -184.2)], 8.14),
              mark([(99.37, -188.96), (116.42, -189.02)], 7.78),
              mark([(98.6, -298.21), (116.13, -298.21)], 9.61),
              mark([(98.6, -281.22), (116.13, -281.22)], 9.93)]
    court = combine([yard, *drives]).buffer(2.21, quad_segs=5).buffer(-2.21, quad_segs=5)
    promenade = geo.Polygon([
        (48.85, -302.01), (55.83, -302.01), (56.13, -300.82), (60.86, -300.64),
        (60.53, -262.22), (55.68, -262.22), (55.68, -258.22), (58.04, -257.69),
        (58.04, -201.86), (102.1, -201.86), (102.1, -198.96), (53.7, -198.96),
        (53.7, -279.39), (53.9, -289.06), (48.85, -289.06),
    ])
    walks = combine([
        promenade, geo.box(53.7, -262.31, 78.51, -258.04),
        geo.box(-9.52, -253.34, -7.32, -244.87),
        mark([(-8.46, -292.35), (-1.48, -292.35), (6.37, -294.93)], 2.08),
        mark([(-8.45, -208.14), (26.91, -208.14)], 1.89),
        mark([(1.44, -208.14), (1.44, -218.86), (2.95, -221.4)], 2.17),
        geo.box(3.03, -297.58, 27.74, -294.21),
        geo.box(3.03, -306.13, 4.82, -296.82),
        geo.box(27.43, -314.52, 29.32, -297.26),
        geo.box(15.42, -249.21, 17.75, -218.15),
        geo.box(2.69, -219.24, 38.6, -216.93),
        geo.box(15.61, -222.3, 25.1, -218.52),
        geo.box(16.04, -214.67, 36.76, -209.24),
        geo.box(17.6, -252.73, 39.48, -249.29),
        mark([(39.2, -251.79), (53.96, -251.79)], 2.12),
        mark([(35.4, -220.73), (53.9, -222.26)], 2.03),
        mark([(37.97, -334.78), (54.18, -334.78)], 1.91),
        *[mark([(109, z-6.8), (109, z+6.8)], 1.86) for z in (-298.21, -281.22, -189.02)],
    ])
    path = walks.difference(blocks)
    road = combine([court, king]).difference(combine([blocks, islands, path]))
    curb = combine([islands.boundary.buffer(.124), mark([(53.66, -286.73), (53.66, -200.83)], .15),
                    mark([(17.73, -248.96), (17.73, -222.36)], .15)])
    yellow = combine([mark([(44.97, -339.5), (44.97, -326.56)], .151),
                      mark([(16.07, -252.9), (39.1, -252.9)], .184),
                      mark([(49.06, -302.59), (85.12, -302.59), (94.53, -305.72), (94.53, -313.83)], .16)])
    mask = place(combine([court, king, walks, blocks]))
    path = place(path)
    road = place(road).difference(path)
    lip = place(curb).intersection(road)
    white = place(combine(northland_lines())).intersection(road).difference(lip)
    yellow = place(yellow).intersection(road).difference(lip.union(white).buffer(.038))
    return mask, {0: road.difference(combine([lip, white, yellow])), 1: path,
                  3: lip, 4: white, 5: yellow}


@cache
def survey():
    sites = [depot(), northland()]
    cut = combine(mask for mask, _ in sites)
    layers = {key: combine(layers[key] for _, layers in sites) for key in (3, 4, 5, 1, 0)}
    # Node the linework once. Independent grid rounding can otherwise put the
    # tips of a parking stripe over the curb or leave a sliver of old asphalt.
    lines = combine(p.boundary for area in [cut, *layers.values()] for p in geo.get_parts(area) if p.area)
    faces = geo.get_parts(geo.polygonize(geo.get_parts(lines)))
    mid = geo.point_on_surface(faces)
    keep = geo.contains(cut, mid)
    unassigned = keep.copy()
    bands = {}
    for key, layer in layers.items():
        owned = unassigned & geo.contains(layer, mid)
        unassigned[owned] = False
        bands[key] = geo.coverage_union_all(faces[owned])
    return geo.coverage_union_all(faces[keep]), bands


def mask():
    return survey()[0]


def surfaces():
    return survey()[1]
