"""The Bridgeport Plaza apron, street connections and marked parking.

Coordinates follow the main storefront, measured on Waterloo's 2024
orthophoto. The driving game, street compiler and shop walls share one frame.
"""

from math import cos, sin
import numpy as np
import shapely as geo
from shapely.affinity import affine_transform

CONTROLS = {
    "controlled": [
        [2195.8, 1075.1, 1], [2199.8, 1094.3, 1], [2208.4, 1083.1, 1],
        [2224.5, 1209.3, 0], [2229, 1230.6, 0], [2215.1, 1221.3, 0],
        [2238.3, 1220.1, 0], [1967, 1234, 0], [1955, 1244.5, 0],
    ],
}


TILES = ("4_2", "4_3", "5_2", "5_3")


def stripe(points, width):
    return geo.LineString(points).buffer(width / 2, cap_style="flat", join_style="mitre")


def merged(polys):
    return geo.union_all(polys, grid_size=.02)


def parking(layout):
    paint = []
    depth = layout["stallDepth"]
    for u, v, a, count, side in layout["parkingRows"]:
        c, s = cos(a), sin(a)

        def point(x, y):
            return (u + c * x + s * y, v - s * x + c * y)

        left, right = (-1 if side <= 0 else 0), (1 if side >= 0 else 0)
        for y in np.arange(count + 1) * layout["stallWidth"]:
            paint.append(stripe([point(depth * left, y), point(depth * right, y)], .107))
        if not side:
            paint.append(stripe([point(0, 0), point(0, count * layout["stallWidth"])], .11))
    return merged(paint)


def crossing(start, end, width, step=1.2, bar=.23):
    a, b = np.array(start), np.array(end)
    d = b - a
    length = np.linalg.norm(d)
    across = np.array([-d[1], d[0]]) * (.5 * width / length)
    for t in np.arange(step * .5, length, step):
        p = a + d * (t / length)
        yield stripe([p - across, p + across], bar)


def hatch(left, top, right, bottom):
    box = geo.box(left, top, right, bottom)
    d = bottom - top
    yield box.boundary.buffer(.14, join_style="mitre")
    for u in np.arange(left - d, right, .98):
        yield stripe([(u, bottom), (u + d, top)], .23).intersection(box)


def surface(layout, street_layers):
    # Keep the full 5 m overlap used for the verge pass. Applying the
    # parking cuts globally would reorder polygons on unrelated tiles.
    bounds = geo.box(1594, 794, 2406, 1606)
    layers = [p.intersection(bounds) for p in street_layers]
    c, s = cos(layout["angle"]), sin(layout["angle"])
    transform = [c, s, -s, c, *layout["origin"]]

    def place(shape):
        return geo.set_precision(affine_transform(shape, transform), .02)

    parcel = geo.Polygon([
        (-54.5, 67.1), (-19.2, -105.4), (-14.4, -106.2), (-14.1, -112.5),
        (103.7, -110.1), (103.7, -107.7), (160.1, -107.1), (160.1, -104.8),
        (250.1, -104.8), (250.8, -98.8), (258.7, -98.8), (258.4, -49.6),
        (262.7, -49.6), (263.3, -10.8), (259.1, -10.8), (260.1, -3.5),
        (265.3, -3.5), (265.7, 57.2), (258.3, 61.2), (241.6, 57.3),
        (230.6, 57.1), (227.2, 64.6), (221.1, 69.6), (220.6, 84.1),
        (215.7, 84.1), (215.6, 97.7), (198.9, 96.9), (116.9, 85.8),
        (116.6, 78.7), (24.9, 66.3), (23.8, 72.9), (7.2, 70.1),
        (7.8, 64.6), (-42.3, 57.9), (-43.2, 64.6),
    ])
    corner = geo.Polygon([(227, 83), (235.3, 67.2), (258.2, 68.2),
                          (270.4, 70.1), (270.1, 100.4), (228.2, 103.8)])
    mouths = [
        [(-50.4, 56.2), (-47, 78.6)], [(16.5, 59), (14.8, 87.8)],
        [(99.2, 67), (99.7, 99)], [(224, 53.5), (223.2, 113.7)],
        [(238.4, 94.7), (237.7, 116)], [(261.3, 96.8), (278.6, 96.8)],
        [(261.4, 74.9), (278.4, 74.1)], [(247.2, -15.8), (278.4, -17.9)],
        [(254.7, -94.4), (275.6, -95.7)],
    ]
    drives = merged([stripe(p, width) for p, width in zip(
        mouths, (7.4, 14.7, 10, 7.5, 7.7, 6.75, 6.8, 12.8, 7.6),
    )])
    lot = merged([parcel, corner, drives])
    lot = lot.buffer(3.6, quad_segs=4).buffer(-3.6, quad_segs=4)
    lot = lot.buffer(-.98, quad_segs=3).buffer(.98, quad_segs=3)
    medians = [geo.box(93.6, 12.2, 94.45, 70.3), geo.box(103, 12.2, 103.7, 70.4), geo.box(86.2, 11.8, 92.6, 13.9),
               geo.box(86.4, 67.9, 92.7, 70.5), geo.box(178.8, 81.5, 204.7, 83.3),
               geo.box(185.2, -22.3, 196, -20.3), geo.box(204, -22.5, 215, -20.2),
               geo.box(222.8, -22.6, 232.1, -20.4), geo.box(240.7, -22.4, 250.6, -20)]
    medians.extend(geo.Polygon(p) for p in [
        [(150.2, -2.7), (162.8, -2.8), (160.1, -10.2)],
        [(170, -20.5), (178.8, -30.4), (178.5, -20.6)],
        [(220, 45), (228.8, 43.2), (228, 50.1)], [(211.6, 55.9), (218.8, 51), (218.3, 58.7)],
    ])
    islands = merged(medians).buffer(-.29, quad_segs=3).buffer(.45, quad_segs=3)
    lot = lot.difference(islands)
    pads = [geo.Polygon(p) for p in layout["pads"]]
    blocks = merged([geo.Polygon(layout["centre"]), *pads])
    apron = geo.Polygon(layout["apron"])
    walks = merged([apron, *(p.buffer(1.84, join_style="mitre") for p in pads),
                    stripe([(94.4, 3.5), (93.7, 11), (93.7, 68.9), (91.2, 86.9)], 2.05),
                    stripe([(-2.8, 49.2), (-4.1, 74.6)], 1.68),
                    stripe([(249, -62.2), (266.9, -60)], 1.88),
                    stripe([(159.5, -9.2), (164, -11.6), (270, -11.3)], 1.85)])
    stalls = parking(layout)
    yellow = [
        stalls, stripe([(1.6, 3.95), (94.5, 3.95)], .19),
        stripe([(103.2, -1.7), (111, -1.7)], .14),
        stripe([(154.3, -2.5), (158, -6.2), (163, -10.9)], .16),
        stripe([(94, 69.7), (103.5, 69.7)], .15),
        stripe([(99, 71), (99.2, 85.8)], .15), stripe([(14.9, 70), (14, 78.6)], .16),
        stripe([(183.2, -15.1), (267, -16.8)], .13),
        *hatch(48.6, 4, 69.4, 11.6),
        *crossing((154.3, -15.3), (161.15, -8.5), 3.47, 1.19, .22),
        *crossing((93.8, 4.4), (93.8, 11.5), 2),
        *crossing((93.3, 70), (92.3, 79.2), 2.05),
        *crossing((186, -60.9), (186, -52.1), 3.1),
    ]
    white = [stripe([(8.8, 73.8), (14.3, 74.5)], .39), stripe([(95, 84), (98.9, 84.6)], .38),
             stripe([(266, -16.6), (266.5, -12.85)], .39),
             *crossing((268.25, -24.8), (268.86, -11), 2.58, 1.14, .43)]
    # Keep gaps in the gutter at the nine public access points. Hide the
    # approaching walks only across the driveway, never across a street.
    occupied = place(lot)
    paved = place(walks.difference(blocks))
    entrances = place(drives)
    asphalt = occupied.difference(place(blocks).union(paved))
    road = layers[0]
    layers[0] = road.union(asphalt)
    layers[1] = layers[1].difference(occupied).union(paved).difference(layers[0])
    layers[2] = layers[2].difference(entrances)
    curbs = merged([stripe(apron.exterior, .16).difference(blocks.buffer(.12)),
                    islands.boundary.buffer(.09)])
    layers[3] = layers[3].difference(entrances).union(place(curbs))
    area = asphalt.difference(road).difference(layers[3].buffer(.04))
    lines = place(merged(white)).intersection(area)
    layers[4] = layers[4].union(lines)
    layers[5] = layers[5].union(place(merged(yellow)).intersection(area).difference(lines.buffer(.04)))
    return layers
