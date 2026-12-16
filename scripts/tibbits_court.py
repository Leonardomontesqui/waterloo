"""Campus approaches between Weber, University and Marsland, Waterloo 2024 aerial layer 44."""

from math import cos, sin

import numpy as np
import shapely as geo

from grt_market_pads import matched_edges
from king_street import empty_tile, tile_origin


# Keep the roads and footprints in the navigation map, replace the 3D ribbons only.
LANES = {
    "5_0": [884162083, 3119887447, 1348171751, 1712082535, 342166263, 2378011027,
            3809516695, 460507263, 2034187647, 3844435855, 3696275667, 4096178407,
            89590827, 4062855863, 3975184271, 3654064203, 3763668371],
    "5_-1": [1046019959, 3399253579, 2809662975],
    "6_0": [197072059, 2297378015, 3745202687],
    "6_-1": [645588079],
}


def building(u, v):
    c, s = cos(.016), sin(.016)
    return 2174 + c * u - s * v, 160.3 + s * u + c * v


def slab(*points):
    return geo.Polygon([building(u, v) for u, v in points])


def driveway():
    return geo.Polygon([
        (2429.12, -50.90), (2426.08, -43.96), (2383, -43.61), (2370.9, -43.52),
        (2347.2, -42.97), (2320.92, -42.93), (2319.18, -42.12), (2317.14, -39.06),
        (2316.41, -35.24), (2316.03, 9.39), (2316.46, 11.98), (2318.03, 13.48),
        (2373, 13.26), (2409.57, 13.12), (2409.92, 16.61), (2410.58, 18.57),
        (2413.48, 19.43), (2416.46, 46.92), (2416.85, 47.65), (2418.07, 47.81),
        (2420.26, 47.54), (2421.7, 59.74), (2418.91, 60.11), (2418.04, 60.6),
        (2417.89, 61.55), (2423.61, 108.03), (2418.76, 108.61), (2417.32, 109.1),
        (2416.31, 110.31), (2415.93, 111.76), (2415.74, 116.51), (2415.15, 119.76),
        (2413.72, 123.43), (2411.08, 126.74), (2407.42, 128.91), (2403.54, 129.99),
        (2400.53, 130.19), (2372.32, 129.88), (2369.95, 129.6), (2367.8, 128.57),
        (2366.42, 127.26), (2365.53, 125.59), (2365.38, 123), (2365.8, 71.78),
        (2365.29, 70.02), (2363.67, 69.52), (2360.71, 69.51), (2360.68, 65.21),
        (2359.08, 65.18), (2358.91, 69.09), (2299.28, 68.47), (2299.26, 58.02),
        (2294.02, 57.43), (2294.32, 37.78), (2298.93, 37.84), (2299.27, 20.51),
        (2302.94, 20.53), (2303.88, 13.78), (2310.04, 13.65), (2309.64, -32.62),
        (2310.36, -38.15), (2312.41, -42.96), (2315.1, -46.42), (2318.18, -48.44),
        (2321.81, -49.51), (2326, -49.76), (2371.13, -50.05), (2372.17, -50.74),
        (2372.19, -52.41), (2392.16, -52.84), (2392.82, -50.11),
    ])


def west():
    # Carry the Weber and University cuts through the service court.
    return geo.Polygon([
        (2100.302978, 70.3572), (2130.74, 69.73), (2169.79, 69.91), (2171.34, 70.57),
        (2173.01, 72.04), (2173.23, 73.81), (2183.52, 125.04), (2174.14, 132.29),
        (2171.37, 133.37), (2169.95, 135.63), (2169.14, 139.68), (2169.435302, 161.626586),
        (2164.94873, 161.973404), (2160.61, 144.03), (2154.96, 143.03), (2152.31, 121.63),
        (2142.3, 118.67), (2113.31, 120.31), (2108.7, 88.65), (2137.47, 82.03),
        (2140.51, 80.73), (2142.35, 79.35), (2142.26, 77.67), (2139.85, 76.24),
        (2137.93, 75.92), (2138.05, 81.46), (2105.62, 81.23), (2105.47, 75.41),
        (2104.08, 74.98), (2100.363038, 74.856804),
    ])


def paths():
    circle = geo.Point(2388.83, -4.75)
    trades = circle.buffer(12.91, quad_segs=10).intersection(geo.box(2375, -6.3, 2404, 10))
    forecourt = geo.Polygon([building(59.9, .65), (2232.80, 167.20),
                             (2289.4, 167.64), building(116.1, .65)])
    east = geo.Polygon([building(148.62, -23.62), building(180.72, -32.24),
                        (2358.7, 70.18), (2361.62, 70.17), (2361.38, 118.77),
                        (2362.46, 124.33), (2365.4, 128.12), (2372, 130.06),
                        (2406.83, 130.1), (2405.4, 131.62), (2401.8, 132.53),
                        (2386.57, 132.43), (2386.38, 134.21), (2385.84, 134.86),
                        (2385.06, 137.36), (2370.13, 137.06), (2370.08, 135.36),
                        (2362.9, 135.09), (2362.71, 141.31), (2349.36, 141.09),
                        (2349.31, 147.81), (2322.17, 147.54)])
    path = geo.union_all([
        trades, geo.box(2386.43, 4.62, 2390.16, 13.47),
        geo.box(2367.34, 9.87, 2388.35, 11.94), geo.box(2370.16, -4.74, 2384.29, -3.21),
        geo.box(2398.55, -11.07, 2405.17, -1.33), geo.box(2329.46, 6.47, 2334.25, 13.65),
        geo.box(2318, 11.97, 2373.65, 13.7), geo.box(2365.95, 10.75, 2371.38, 13.12),
        geo.box(2320.72, 6.08, 2346.37, 8.62), forecourt, east,
        geo.Polygon([(2363.46, 112.21), (2361.8, 126.91), (2368.14, 131.79),
                     (2402.31, 132.14), (2411.08, 126.74), (2363.46, 112.21)]),
        geo.Polygon([(2174, 161.14), (2177.46, 161.14), (2177.72, 145.78),
                     (2185.04, 131.39), (2183.86, 123.17), (2172.01, 128.12),
                     (2168.03, 135.15), (2168.11, 140.65), (2173.72, 140.61)]),
        slab((39.4, -64.5), (43.17, -64.5), (41.72, -60.08), (41.83, -30.26),
             (51.75, -30.26), (51.75, -27.1), (39.4, -27.1)),
        slab((13.7, -64.5), (13.7, -32), (12.07, -32), (4.64, -86.33)),
    ])
    trail = geo.LineString([(2324.54, 166.40), (2327.39, 162.62), (2335.02, 156.02),
                            (2343.06, 148.82), (2345.16, 146.52)]).buffer(.75, cap_style="flat")
    return path, trail.intersection(geo.box(2323.96, 145, 2347, 165.36))


def courtyard():
    site = slab((72.5, -65.25), (102.3, -65.25), (102.3, -35.4), (72.5, -35.4))
    centre = geo.Point(2261.7, 111.95)
    circle = centre.buffer(4.46, quad_segs=8)
    planting = geo.union_all([
        geo.Polygon([(2261.7, 90), (2281, 90), (2281, 131), (2261.7, 111.95)]),
        centre.buffer(9.46, quad_segs=9).intersection(geo.box(2250, 101, 2262, 111.89)),
    ])
    return site.difference(planting.union(circle)), circle


def stripe(a, b, width=.085):
    return geo.LineString([a, b]).buffer(width / 2, cap_style="flat")


def striping(bed):
    paint = []
    for x, z, slope, count, front, back in [
        (2320.27, 13.61, -.004, 32, 0, 5.46),
        (2310.67, 30.29, .001, 34, -5.26, 5.39),
        (2312.12, 47.68, -.005, 32, -5.37, 5.27),
        (2372.26, 65.27, .002, 12, -5.62, 5.34),
        (2372.26, 82.10, .001, 13, -5.37, 5.4),
        (2372.26, 98.88, .002, 13, -5.28, 5.42),
        (2372.26, 115.56, .007, 13, -5.49, 5.39),
    ]:
        # Separate the centre stripe from the stall ends. Joining a whole row
        # creates near-collinear triangles as the GPU rounds to float32.
        for i in range(count + 1):
            u, v = x + 2.74 * i, z + slope * 2.74 * i
            if front:
                paint.append(stripe((u, v + front), (u - .02, v - .055)))
            paint.append(stripe((u - .02, v + (.055 if front else 0)), (u - .04, v + back)))
        if front:
            paint.append(stripe((x, z), (u, v)))
    for first, rows in [(38.46, 3), (61.22, 17)]:
        for i in range(rows + 1):
            z = first + i * 2.74
            x = 2416.52 + .116 * (z - 46.95)
            paint.append(stripe((x - .4, z), (x - 5.71, z + .616)))
    for i in range(50):
        x = 2366.68 + .99 * i
        paint.append(stripe((x, 126.32), (x + 1.96, 130.18)))
    for i in range(7):
        x = 2312.82 + .91 * i
        paint.append(stripe((x, 13.58), (x + 4.98, 18.95)))
    paint = geo.unary_union(paint)
    return paint.intersection(bed.buffer(-.23, quad_segs=2))


def apply(result):
    road = geo.union_all([west(), driveway()])
    walk, trail = paths()
    garden, circle = courtyard()
    walk = walk.difference(road).union(garden)
    edge = geo.LineString([(2373.51, 130.06), (2401.24, 130.32)]).buffer(.075, cap_style="flat")
    layers = {
        0: road, 1: walk, 5: striping(road).union(edge),
        12: trail.difference(walk), 15: geo.box(2344.42, -41.77, 2373.58, -6.12).union(circle)
    }
    clear = road.union(walk).buffer(1.71, quad_segs=3)
    step = np.arange(-1, 135) * 3 + 1.5
    for key, ids in LANES.items():
        tile = result.setdefault(key, empty_tile())
        tile.setdefault("tails", {}).update((way, []) for way in ids)
        a, b = tile_origin(key, 400)
        cell = geo.box(a, b, a + 400, b + 400)
        while len(tile["surfaces"]) <= max(layers):
            tile["surfaces"].append([])
        for i, shape in layers.items():
            tile["surfaces"][i].extend(matched_edges(shape.intersection(cell), a, b))
        busy = geo.intersects_xy(clear, a + step[None, :], b + step[:, None]).ravel()
        for u, v in np.array(tile["verge"]).reshape(-1, 2):
            busy[u:v] = True
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
