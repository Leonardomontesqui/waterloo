"""University Avenue East past the Waterloo campus at Marsland Drive.
Road, bicycle lanes, crossings and stops traced on Waterloo aerial layer 44.
"""

import json
from pathlib import Path

import numpy as np
import shapely as geo
from grt_lanes import way_id
from grt_market_pads import matched_edges, normal
from king_street import Survey, empty_tile, tile_origin
from street_rails import clip_way
from university_avenue import strip

keys = ("5_0", "6_0")


def approaches(result):
    # Keep the original flat end caps where the new aprons meet the
    # streamed ribbons. The commercial loop at 2232 has two mouths.
    east = geo.box(2190, 136, 2563, 198)
    shared = {398141303, 1776713847, 1273909019, 1655212443, 3338214759, 2009369347}
    inside = {4117400563, 1978437859, 4126579335, 2899737367, 2234249815,
              117792235, 1819154299, 3506073387, 1415820967}
    cuts = {
        75120967: ("road",), 3716835135: ("north",), 1637072239: ("south",),
        3121466759: (2203,), 1458514707: (2232, 2324), 1542068091: (2341,),
        478667151: (2380,), 3386272135: ("drive",), 1038765955: ("drive_walk",),
        4292866943: (2481,), 1066173679: (2527,), 4158964375: ("shop",),
        2252377779: ("trail",),
    }
    caps = {}
    for key in keys:
        x, z = tile_origin(key, 400)
        tile = result.setdefault(key, empty_tile())
        for row in json.loads(Path(f"public/city/t/{key}.json").read_text())["r"]:
            code = way_id(row)
            if code not in shared and code not in inside and code not in cuts:
                continue
            area = east
            if code in cuts:
                name = cuts[code][0]
                if name == 2203:
                    area = geo.box(2190, 136, 2210, 196)
                elif name in (2481, 2527, "shop"):
                    area = geo.box(2460, {2481: 148, 2527: 144, "shop": 151}[name], 2550, 180)
                elif name == "trail":
                    area = geo.box(2520, 155, 2550, 176)
            axis = geo.LineString(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
            clip_way(tile, code, axis, area, x, z)
            if code not in cuts:
                continue
            width = {2: 9, 5: 4.5, 7: 2.2}[row[0]]
            tail = np.array(tile["tails"][code][0]).reshape(-1, 2) / 10 + (x, z)
            if not area.covers(geo.Point(axis.coords[0])):
                tail = tail[::-1]
            for name in cuts[code]:
                a, b = tail[:2]
                v = normal(b - a) * (width / 2) / np.linalg.norm(b - a)
                i = int(name in ("road", "north", "south"))
                ends = np.array([a - v, a + v], dtype=np.float32).astype(float)
                caps[name] = sorted(ends, key=lambda p: p[i])
                tail = tail[::-1]
    return caps


def roadway(c):
    north = [
        (2190, 170.48), (2233, 170.80), (2289, 171.22), (2324, 171.46),
        (2335, 171.46), (2342, 171.22), (2349, 170.88), (2361, 169.56),
        (2428.72, 161.76), (2430.96, 161.32), (2432.64, 160.58),
        (2434.12, 159.52), (2435.28, 158.04), (2435.92, 156.48),
        (2436.04, 154.72), (2433.58, 136), (2446.88, 136),
        (2448.42, 146.84), (2448.98, 149.00), (2449.98, 151.24),
        (2451.42, 153.64), (2453.36, 155.74), (2455.48, 157.02),
        (2457.88, 157.86), (2460.82, 157.84), (2487, 155.36),
        (2528, 150.78), (2538, 149.76), (2546, 149.44), (2554, 149.92), c["road"][0],
    ]
    south = [
        (2190, 189.20), (2228, 188.54), (2261, 187.98), (2320, 188.40),
        (2348, 188.62), (2359, 188.46), (2371, 187.84), (2387, 186.50),
        (2412, 183.78), (2427, 182.06), (2430.62, 181.68),
        (2433.13, 182.04), (2435.25, 183.02), (2437.04, 184.42),
        (2438.30, 186.08), (2439.12, 188.42), (2439.46, 191.42),
        (2439.24, 195.56), *c["drive"], (2446.42, 194.36), (2446.76, 188.36),
        (2447.52, 185.38), (2448.90, 182.96), (2450.90, 181.10),
        (2453.12, 179.86), (2455.46, 179.34), (2480, 176.54),
        (2528, 170.84), (2535, 169.52), (2542, 167.20), (2554, 161.92), c["road"][1],
    ]
    return geo.Polygon(north + south[::-1])


def sidewalks(c):
    campus = geo.Polygon([
        (2190, 166.84), (2232.80, 167.20), (2289.40, 167.64),
        (2323.96, 168.10), (2323.96, 165.36), (2335.94, 165.36),
        (2335.94, 168.18), (2342, 168.10), (2345, 167.94), (2349, 167.72),
        (2373, 164.86), (2372.76, 162.80), (2379.76, 162.00), (2380, 164.06),
        (2426, 158.48), (2429.36, 157.96), (2430.84, 157.36), (2432.18, 156.16),
        (2432.82, 154.84), (2432.90, 153.54), (2430.68, 136), (2435, 136),
        (2438, 158), (2431, 164), (2424.72, 163.26), (2424.58, 160.38),
        (2380.24, 165.82), (2380.40, 168.50), (2372.98, 169.34), (2372.76, 166.62),
        (2349, 169.40), (2342, 169.96), (2338.74, 170.04), (2337.96, 170.54),
        (2337.34, 172.02), (2323.88, 172.04), (2323.88, 170.02),
        (2289.40, 169.56), (2232.80, 169.12), (2190, 168.80),
    ])
    shops = geo.Polygon([
        (2446.4, 136), (2451.20, 136), (2452.38, 145.44), (2452.96, 147.72),
        (2454.22, 150.10), (2455.98, 152.14), (2458.20, 153.72),
        (2460.60, 154.42), (2463.56, 154.32), (2506, 149.32), (2536, 145.82),
        (2547, 144.82), *c["north"], (2547, 146.74), (2536, 147.72),
        (2506, 151.16), (2463.62, 156.16), (2461.20, 156.36), (2461.36, 158.62),
        (2457.18, 159.22), (2447.04, 151.18),
    ])
    frontage = geo.Polygon([
        (2190, 189.32), (2197.24, 189.20), (2197.24, 188.20), (2228, 188.02),
        (2238.58, 188.14), (2238.62, 189.68),
        (2349, 190.32), (2364.82, 189.80), (2364.62, 187.52),
        (2432, 179.90), (2436.36, 183.06), (2434, 184.42), (2432, 183.92),
        (2428.04, 184.32), (2427.78, 184.86), (2424.94, 185.10), (2424.84, 184.78),
        (2390, 188.86), (2370, 191.04), (2354, 191.92),
        (2313, 191.86), (2239, 191.30), (2190, 191.32),
    ])
    trail = geo.Polygon([
        (2446.80, 183.90), (2448.44, 181.12), (2451.08, 179.28), (2528, 169.80),
        (2539, 169.08), (2548, 166.30), *c["south"],
        (2548, 168.34), (2534, 172.38), (2527.72, 173.42),
        (2480.36, 179.12), (2456.40, 181.70), (2452.08, 182.60), (2448.70, 185.82),
    ])
    paths = [
        campus, shops, frontage, trail,
        geo.Polygon([(2433.18, 183.06), (2435.96, 182.46), (2438.64, 184.84),
                     (2439.68, 187.34), (2437.86, 187.62), (2436.44, 188.06),
                     (2435.44, 189.16), *c["drive_walk"][::-1],
                     (2433.86, 186.48), (2433.62, 185.36)]),
        geo.Polygon([(2527.68, 172.28), (2531.28, 171.54), *c["trail"][::-1]]),
        geo.Polygon([*c["shop"], (2471.88, 154.04), (2469.70, 154.40)]),
        strip([(2278.20, 190.44), (2278.30, 198.08)], 1.22),
    ]
    for x, a, b, z in [
        (2203, 2197.24, 2209.52, 188.20), (2232, 2226.24, 2238.54, 187.72),
        (2324, 2319.02, 2330.34, 187.88), (2341, 2334.50, 2345.98, 187.84),
        (2380, 2377.84, 2380.62, 186.72),
    ]:
        u = min(1.54, (b - a) / 5)
        paths.append(geo.Polygon([(a, z), (b, z), (b-u, z+3), *c[x][::-1], (a+u, z+3)]))
    for x, a, b, z in [(2481, 2477.24, 2486.26, 156.94), (2527, 2520.97, 2536.44, 152.40)]:
        paths.append(geo.Polygon([*c[x], (b-2, z-3.5), (b, z-1), (a, z), (a+2, z-3)]))
    return geo.union_all(paths)


def markings(p):
    p.dash((2190, 174.42), (2206, 174.60), (2244, 176.10), (2280, 176.66),
           (2334, 176.84), (2347, 176.42), (2378, 173.14), (2426, 167.66))
    p.dash((2190, 184.22), (2232, 183.52), (2261, 183.12), (2349, 183.76),
           (2364, 183.52), (2378, 182.66), (2427.68, 177.08))
    p.line((2190, 177.78), (2194, 177.86))
    p.dash((2194, 177.86), (2218, 178.26), (2254, 179.76))
    p.divide((2190, 180.86), (2222, 180.20), (2260, 179.42), (2331, 179.98),
             (2347, 179.70), (2360, 178.18), (2425, 170.96))
    p.turn(2191.8, 179.38, (-1, 0))
    p.dash((2337, 180.16), (2354, 180.20), (2369, 179.88), (2386, 178.46))
    p.line((2386, 178.46), (2428, 173.74))
    for x, z in [(2381.42, 177.58), (2417.46, 173.82)]:
        p.turn(x, z, (.994, -.11))
    p.line((2424.84, 170.98), (2425.38, 173.92), width=.64)
    p.line((2428.02, 173.78), (2429.04, 181.86), width=.64)
    p.dash((2462.18, 162.74), (2490, 160.12), (2535, 155.12))
    p.dash((2460.04, 171.96), (2490, 170.02), (2532, 165.36))
    p.line((2460.76, 156.94), (2461.30, 166.76), width=.64)
    p.line((2461.30, 166.68), (2486.22, 164.22), (2508, 161.64))
    p.line((2464.30, 166.42), (2464.56, 169.46), width=.64)
    p.turn(2468.26, 167.88, (-.994, .11))
    p.divide((2464.72, 169.44), (2483.56, 166.34), (2508, 161.64),
             (2532, 158.98), (2547, 157.02), (2558, 155.68))

    # Bicycle lane deflections at the two loading pads.
    p.dash((2190, 171.05), (2214.16, 172.16), run=1, pitch=2)
    p.line((2214.16, 172.16), (2280, 172.56), (2325, 173.10), (2336, 173.10),
           (2347, 172.52), (2426.54, 163.58))
    p.line((2190, 187.66), (2255, 186.42), (2353, 187.10), (2370, 186.38),
           (2385, 185.22), (2395, 184.06))
    p.dash((2395, 184.06), (2429, 180.30), run=1.12, pitch=2.18)
    p.dash((2461, 159.50), (2479, 157.58), run=1.04, pitch=2)
    p.line((2479, 157.58), (2526, 152.34), (2537, 151.42))
    p.line((2455, 177.92), (2526, 169.48), (2535, 167.94))
    p.stamp(2343.06, 172.05, -1, .06, False)
    p.stamp(2216.46, 187.92, 1, -.02, False)


def marsland(p):
    # Green two-lane waiting box and buffered lanes on Marsland.
    p.line((2438.42, 136), (2439.24, 142.74))
    p.divide((2441.84, 136), (2442.66, 142.46))
    for x in (2434.96, 2435.48):
        p.line((x, 136), (x+.80, 142.86))
    for x in (2445.06, 2445.60):
        p.dash((x, 136), (x+.58, 140.98), run=1.02, pitch=2.08)
    p.line((2435.22, 137.70), (2435.78, 138.02))
    p.line((2434.42, 143.20), (2442.64, 142.32), width=.54)
    p.green.extend([
        geo.Polygon([(2434.38, 143.36), (2442.66, 142.52), (2443.16, 146.60),
                     (2434.88, 147.52)]),
        geo.Polygon([(2433.60, 136), (2434.96, 136), (2435.78, 142.86), (2434.34, 143.12)]),
    ])
    p.line((2434.88, 147.50), (2443.16, 146.60), width=.18)
    for x, z in [(2437.84, 144.98), (2441.34, 144.58), (2434.66, 139.84)]:
        p.stamp(x, z, .116, .993, False)
    for a, b in [
        ((2427.44, 161.90), (2432.18, 181.90)),
        ((2457.04, 157.56), (2459.42, 178.90)),
        ((2436.02, 155.02), (2450.34, 151.84)),
        ((2438.02, 185.70), (2449.52, 182.40)),
    ]:
        p.cross(a, b, "plain")
        for point in (a, b):
            direction = np.subtract(a, b) if point == a else np.subtract(b, a)
            direction /= np.linalg.norm(direction)
            p.brick.append(strip([point + direction*.24, point + direction*.86], 1.26))
    p.line((2443.28, 186.94), (2446.84, 186.14), width=.50)
    p.divide((2441.88, 187.14), (2442.58, 190.24), (2442.72, 193.46))


def surfaces(caps):
    p = Survey(0, 0, 0, 1)
    markings(p)
    marsland(p)
    bed = roadway(caps)
    walk = sidewalks(caps).difference(bed)
    bed = geo.snap(bed, walk, .0001)
    # Leave the boarding kerbs continuous, opening only pedestrian ramps
    # and driveways, including both ends of the shared commercial aisle.
    splits = [
        geo.box(2189, 170, 2190, 190), geo.box(2430, 135, 2450, 136),
        strip(caps["road"], .12), strip(caps["drive"], .12),
        geo.box(2197.24, 186, 2209.52, 190), geo.box(2226.24, 186, 2238.54, 190),
        geo.box(2319.02, 188, 2330.34, 190), geo.box(2334.50, 188, 2345.98, 190),
        geo.box(2477.24, 154, 2486.26, 157), geo.box(2520.97, 149, 2536.44, 154),
    ]
    edge = bed.boundary.difference(geo.union_all(splits + p.entries))
    curb = edge.buffer(.11, cap_style="flat", join_style="mitre").intersection(geo.box(2190, 136, 2565, 200))
    gutter = edge.buffer(.43, cap_style="flat", join_style="mitre").intersection(bed)
    inside = bed.difference(gutter).difference(curb)
    white = geo.union_all(p.white).intersection(inside)
    yellow = geo.union_all(p.yellow).intersection(inside).difference(white.buffer(.042))
    green = geo.union_all(p.green).intersection(inside).difference(white.buffer(.042))
    tactile = geo.union_all(p.brick).intersection(walk).difference(curb)
    return {
        0: bed, 1: walk, 2: gutter.difference(curb.buffer(.03)), 3: curb,
        4: white, 5: yellow, 10: green, 11: tactile,
    }, p.stamps


def apply(result, encode):
    layers, stamps = surfaces(approaches(result))
    clear = layers[0].union(layers[1]).buffer(2.33, quad_segs=4)
    step = np.arange(-1, 135) * 3 + 1.5
    for key in keys:
        tile = result[key]
        x, z = tile_origin(key, 400)
        cell = geo.box(x, z, x + 400, z + 400)
        while len(tile["surfaces"]) <= max(layers):
            tile["surfaces"].append([])
        for i, shape in layers.items():
            area = shape.intersection(cell)
            rows = matched_edges(area, x, z) if i in (0, 1) else encode(geo.set_precision(area, .02), x, z)
            tile["surfaces"][i].extend(rows)
        for a, b, dx, dz, raised in stamps:
            if x <= a < x + 400 and z <= b < z + 400:
                tile.setdefault("cycles", []).append([round(100*(a-x)), round(100*(b-z)), dx, dz, raised])
        busy = geo.intersects_xy(clear, x + step[None, :], z + step[:, None]).ravel()
        for a, b in np.array(tile["verge"]).reshape(-1, 2):
            busy[a:b] = True
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
