"""Marsland Drive at Conestoga College. City of Waterloo aerial 44, road
526, concrete sidewalks 2880 and 4569, and bicycle lanes 982 and 983.
"""

import json
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import matched_edges, normal
from king_street import Survey, empty_tile, swath, tile_origin
from street_rails import clip_way


KEYS = ("6_-1", "6_0")

# z and the two kerb lines, in campus metres.
BED = [
    (-137, 2472.67, 2485.74), (-131, 2468.21, 2483.88),
    (-125, 2465.36, 2481.12), (-119, 2462.51, 2478.38),
    (-108, 2457.35, 2473.24), (-96, 2451.77, 2467.70),
    (-84, 2446.17, 2462.02), (-74, 2441.48, 2457.37),
    (-65, 2437.29, 2453.14), (-59, 2434.62, 2450.38),
    (-54, 2432.48, 2448.22), (-49, 2430.49, 2446.14),
    (-44, 2428.72, 2444.23), (-39, 2427.16, 2442.54),
    (-34, 2425.74, 2440.98), (-29, 2424.47, 2439.48),
    (-24, 2423.39, 2438.17), (-19, 2422.45, 2437.08),
    (-14, 2421.69, 2436.22), (-9, 2421.07, 2435.46),
    (-4, 2420.57, 2434.89), (0, 2420.34, 2434.52),
    (5, 2420.11, 2434.19), (10, 2420.01, 2434.02),
    (15, 2420.08, 2434.10), (20, 2420.31, 2434.32),
    (25, 2420.65, 2434.70), (30, 2421.1, 2435.35),
    (35, 2421.65, 2435.83), (40, 2422.23, 2436.42),
    (48, 2423.16, 2437.31), (60, 2424.61, 2438.58),
    (80, 2426.99, 2440.89), (100, 2429.31, 2443.01),
    (120, 2431.69, 2445.1), (130, 2432.87, 2446.17),
    (136, 2433.58, 2446.88),
]
CAMPUS = [
    (2468.04, -137), (2464.95, -131), (2462.04, -125), (2459.28, -119),
    (2454.18, -108), (2448.59, -96), (2443.01, -84), (2438.49, -74),
    (2434.26, -65), (2431.59, -59), (2429.12, -50.9), (2426.08, -43.96),
    (2424.82, -40), (2423.44, -35), (2422.14, -30), (2421, -25),
    (2420.08, -20), (2419.26, -15), (2418.56, -10), (2417.94, -5),
    (2417.56, 0), (2417.28, 5), (2417.2, 10), (2417.24, 15),
    (2417.4, 20), (2417.74, 25), (2418.16, 30), (2418.72, 35),
    (2419.34, 40), (2420.26, 47.54), (2421.7, 59.74),
    (2424.06, 80), (2426.4, 100), (2428.72, 120), (2430.68, 136),
]
SHOPS = [
    (2489.89, -137), (2487.21, -131), (2484.63, -125), (2481.93, -119),
    (2476.87, -108), (2471.32, -96), (2465.76, -84), (2461.15, -74),
    (2457, -65), (2454.23, -59), (2451.91, -54), (2449.67, -49),
    (2447.68, -44), (2445.88, -39), (2444.27, -34), (2442.79, -29),
    (2441.5, -24), (2440.36, -19), (2439.4, -14), (2438.61, -9),
    (2438.08, -4), (2437.71, 0), (2437.5, 5), (2437.48, 10),
    (2437.54, 15), (2437.69, 20), (2438.06, 25), (2438.6, 30),
    (2439.12, 35), (2439.73, 40), (2440.68, 48), (2442.09, 60),
    (2444.46, 80), (2446.79, 100), (2449.24, 120), (2451.2, 136),
]


def approaches(result):
    # University has already retained the north ends of the through ways.
    # Recut these along with the service lanes, preserving their cap normals.
    north = {2242795967: "road", 1241303947: "west", 2390458299: "east"}
    consume = {1655212443, 3338214759, 2009369347, 326524591, 2138505491}
    west = {1842548579: 2445, 1668651995: 2423}
    east = {1196627875: 2491, 3727458807: 2490, 1980153075: 2459,
            375184395: 2448, 2689974651: 2454, 1066173679: 2459}
    caps = {}
    for key in KEYS:
        tile = result.setdefault(key, empty_tile())
        x, z = tile_origin(key, 400)
        for row in json.loads(Path(f"public/city/t/{key}.json").read_text())["r"]:
            code = way_id(row)
            if code in west:
                mask = geo.box(west[code], -145, 2500, 0)
            elif code in east:
                mask = geo.box(2400, -140, east[code], 135)
            elif code in north or code in consume:
                mask = geo.box(2390, -143, 2510, 136)
            else:
                continue
            line = geo.LineString(np.array(row[1:]).reshape(-1, 2) * .1 + (x, z))
            clip_way(tile, code, line, mask, x, z)
            if code in consume:
                continue
            tail = np.array(tile["tails"][code][0]).reshape(-1, 2) * .1 + (x, z)
            a, b = tail[:2] if mask.covers(geo.Point(line.coords[0])) else tail[::-1][:2]
            half = {3: 4, 5: 2.25, 7: 1.1}[row[0]]
            v = normal(b-a) * half / np.linalg.norm(b-a)
            ends = np.float32([a-v, a+v]).astype(float)
            axis = 0 if code in north else 1
            caps[north.get(code, code)] = sorted(ends, key=lambda p: p[axis])
    return caps


def driveways(c):
    return geo.union_all([geo.Polygon(p) for p in [
        [c[1842548579][0], (2451.37, -123.56), (2464.51, -123.62),
         (2459.4, -111.68), (2451.29, -111.74), c[1842548579][1]],
        [c[1668651995][0], (2425, -59.18), (2434.88, -80.68),
         (2444.84, -78.66), (2432.5, -53.1), (2425.77, -54.68), c[1668651995][1]],
        [(2478.24, -124.39), (2486.17, -122.07), *c[1196627875],
         (2486.42, -115.96), (2478.04, -116.27)],
        [(2476.85, -115.42), (2485.17, -114.04), *c[3727458807],
         (2483.12, -105.16), (2474.9, -106.72)],
        [(2461.04, -83.15), (2465.86, -81.18), (2478.17, -111.76),
         (2484.2, -109.47), (2471.01, -74.48), (2469.6, -72.52),
         (2467.32, -71.79), (2459.26, -73.89)],
        [(2446.8, -46.69), (2453.38, -45.51), *c[1980153075],
         (2452.81, -39.32), (2443.31, -38.12)],
        [(2435.82, 15.12), (2441.22, 16), (2444.74, 18.61), *c[375184395],
         (2442.31, 32.26), (2435.84, 32.62)],
        [(2439.78, 57.24), (2448.94, 59.38), *c[2689974651],
         (2449.38, 71.45), (2444.6, 69.28), (2439.48, 69.62)],
        [(2442.43, 79.72), (2453.18, 78.09), (2454.29, 92.19), (2443.21, 93.28)],
        [(2445.05, 104.45), (2451.92, 103.81), (2454.22, 111.03),
         *c[1066173679], (2454.29, 118.82), (2456.17, 136), (2448.21, 136)],
    ]])


def pavement(c):
    west = [c["road"][0], *((a, z) for z, a, _ in BED)]
    east = [c["road"][1], *((b, z) for z, _, b in BED)]
    road = geo.Polygon(west + east[::-1])
    left = geo.Polygon([*c["west"], (2469.8, -137), *west[2:], *CAMPUS[::-1]])
    right = geo.Polygon([c["east"][0], (2487.88, -137), *east[2:], *SHOPS[::-1], c["east"][1]])
    # Leave the narrow grass panels around the utility poles between
    # driveway crossings. Both concrete sidewalks run through the aprons.
    gaps = []
    z, _, x = np.array(BED).T
    ex, ez = np.array(SHOPS).T
    for a, b in [(-135, -125.64), (-101.38, -80.17), (-68.83, -46.57),
                 (-36.27, -26.19), (-11.28, 16.57), (29.87, 57.31),
                 (69.18, 79.85), (92.81, 104.32)]:
        gaps.append(swath([(s, np.interp(s, z, x)+.38, np.interp(s, ez, ex)-1.65)
                           for s in [a, *(t for t in z if a < t < b), b]]))
    walk = left.union(right).difference(road).difference(geo.union_all(gaps))
    curb = []
    for line, cuts in [
        (west, [(-128.8, -110.36), (-78.77, -42.36), (46.82, 60.13)]),
        (east, [(-125.67, -105.72), (-80.42, -69.32), (-46.8, -36.26),
                (-26.06, -11.67), (16.4, 29.89), (57.21, 69.56),
                (79.63, 93.57), (104.58, 135.99)]),
    ]:
        openings = geo.union_all([geo.box(2400, a, 2500, b) for a, b in cuts])
        curb.append(geo.LineString(line).difference(openings))
    edge = geo.union_all(curb).intersection(geo.box(2400, -137, 2500, 135.985))
    return road, walk, edge


# z, centre stripe, southbound buffer, lane divider, northbound buffer.
# The parking lane gives way to the pair of turns at University.
LINES = [
    (-130, 2477.26, 2470.96, 2472.11, 2473.76, 2480.86, 2481.32),
    (-120, 2472.75, 2466.42, 2467.61, 2469.25, 2476.33, 2476.78),
    (-108, 2467.17, 2460.83, 2461.81, 2463.58, 2470.67, 2471.12),
    (-96, 2461.5, 2455.17, 2456.25, 2457.95, 2465.04, 2465.42),
    (-84, 2455.75, 2449.5, 2450.58, 2452.17, 2459.42, 2459.92),
    (-72, 2450.08, 2443.92, 2444.93, 2446.58, 2453.73, 2454.25),
    (-64, 2446.44, 2440, 2441.14, 2442.83, 2450.04, 2450.5),
    (-56, 2442.77, 2436.58, 2437.75, 2439.25, 2446.33, 2446.78),
    (-48, 2439.42, 2433.25, 2434.38, 2435.92, 2442.91, 2443.33),
    (-40, 2436.67, 2430.67, 2431.75, 2433.17, 2440, 2440.42),
    (-32, 2434.25, 2428.42, 2429.42, 2430.92, 2437.56, 2437.98),
    (-24, 2432.25, 2426.5, 2427.58, 2429, 2435.58, 2436),
    (-16, 2430.67, 2425.08, 2426.08, 2427.5, 2434.08, 2434.5),
    (-8, 2429.58, 2423.92, 2425, 2426.42, 2433, 2433.42),
    (0, 2428.92, 2423.25, 2424.25, 2425.75, 2432.25, 2432.67),
    (8, 2428.58, 2422.83, 2423.76, 2425.25, 2431.83, 2432.25),
    (16, 2428.58, 2422.5, 2423.5, 2424.83, 2431.92, 2432.33),
    (24, 2429, 2422.08, 2423.08, 2424.42, 2432.33, 2432.75),
    (31, 2429.72, 2421.76, 2422.69, 2423.89, 2432.97, 2433.42),
    (36, 2430.25, 2422.1, 2422.42, 2423.67, 2433.5, 2434),
    (40, 2430.75, 2423.67, 2424.17, 2430.33, 2433.92, 2434.42),
    (48, 2431.58, 2424.58, 2425.08, 2430.33, 2434.92, 2435.42),
    (56, 2432.5, 2425.58, 2426.08, 2430.33, 2435.83, 2436.33),
    (68, 2433.92, 2427.08, 2427.58, 2430.83, 2437.25, 2437.75),
    (80, 2435.33, 2428.42, 2429, 2432.17, 2438.58, 2439.08),
    (96, 2437.17, 2430.33, 2430.92, 2434.1, 2440.5, 2441),
    (112, 2439, 2432.17, 2432.67, 2436, 2442.33, 2442.83),
    (124, 2440.42, 2433.58, 2434.08, 2437.42, 2443.67, 2444.17),
    (136, 2441.84, 2434.96, 2435.48, 2438.42, 2445.06, 2445.6),
]


def markings():
    p = Survey(0, 0, 0, 1)
    rows = np.array(LINES).T

    def at(i, z):
        return np.interp(z, rows[0], rows[i]), z

    def section(i, a, b):
        return [at(i, a), *((x, z) for z, x in zip(rows[0], rows[i]) if a < z < b), at(i, b)]

    def pair(i, a, b, first):
        for j in (i, i+1):
            p.line(*section(j, a, b), width=.114)
        for z in np.arange(first, b-.96, 4.99):
            p.line(at(i, z), at(i+1, z+.87), width=.122)

    p.divide((2480.33, -142.95), (2479.48, -136), *section(1, -130, 136))
    p.line(*section(4, -130, 36), width=.113)
    for a, b, first in [(-130, -122.52, -129), (-104.76, -73.65, -99.77),
                        (-43.06, 34.81, -33.41), (39.45, 55.97, 43.39),
                        (61.84, 136, 63.46)]:
        pair(2, a, b, first)
    for i in (2, 3):
        for a, b in [(-122.52, -104.76), (-73.65, -43.06), (55.97, 61.84)]:
            p.dash(*section(i, a, b), run=1.13, pitch=2.31)
    pair(5, -130, 126.22, -126.41)
    for i in (5, 6):
        p.dash(*section(i, 126.22, 136), run=1.08, pitch=2.12)
    p.dash((2430.33, 37.48), *section(4, 40, 68.9), run=3.11, pitch=6.23)
    p.line(*section(4, 68.9, 136), width=.13)
    p.turn(2435.88, 125.91, (.117, .993), right=True)
    p.turn(2439.12, 125.4, (.117, .993))
    p.stamp(2483.2, -132, .417, -.909, False)
    for i, j, z, sign in [(3, 4, -95.63, 1), (3, 4, -27.65, 1),
                          (5, 6, -31.14, -1), (2, 3, 65.4, 1)]:
        x = (at(i, z)[0] + at(j, z)[0])/2
        if i == 5:
            x += 1.04
        elif i == 2:
            x -= 1.03
        p.stamp(x, z, sign*(at(j, z+.5)[0]-at(j, z-.5)[0]), sign, False)
    return p


def apply(result, encode):
    caps = approaches(result)
    road, walk, edge = pavement(caps)
    p = markings()
    curb = edge.buffer(.11, cap_style="flat", join_style="mitre")
    gutter = edge.buffer(.43, cap_style="flat", join_style="mitre").intersection(road)
    inside = road.difference(gutter)
    white = geo.union_all(p.white).intersection(inside)
    yellow = geo.union_all(p.yellow).intersection(inside).difference(white.buffer(.04))
    aprons = driveways(caps).difference(geo.Polygon(CAMPUS + SHOPS[::-1]))
    walk = walk.difference(aprons)
    asphalt = road.union(aprons)
    layers = [asphalt, walk, gutter.difference(curb.buffer(.03)), curb, white, yellow]
    clear = asphalt.union(walk).buffer(2.33, quad_segs=3)
    step = np.arange(-1, 135)*3 + 1.5
    for key in KEYS:
        x, z = tile_origin(key, 400)
        tile = result[key]
        cell = geo.box(x, z, x+400, z+400)
        for i, layer in enumerate(layers):
            area = layer.intersection(cell)
            rows = matched_edges(area, x, z) if i < 2 else encode(geo.set_precision(area, .02), x, z)
            tile["surfaces"][i].extend(rows)
        for a, b, dx, dz, raised in p.stamps:
            if x <= a < x+400 and z <= b < z+400:
                tile.setdefault("cycles", []).append([round(100*(a-x)), round(100*(b-z)), dx, dz, raised])
        busy = geo.intersects_xy(clear, x + step[None, :], z + step[:, None]).ravel()
        for a, b in np.array(tile["verge"]).reshape(-1, 2):
            busy[a:b] = True
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
