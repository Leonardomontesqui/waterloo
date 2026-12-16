"""University Avenue East at Weber Street North, world metres.

Waterloo 2024 orthophoto layer 44, Roads 950/2364/2531/2533, Sidewalks
and CyclingInfrastructure 714. Region project 06759, sheet EX8 (existing
conditions), locates the two refuges and the channelized curb returns.
"""
import json
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import base_ribbons, matched_edges, normal
from king_street import GRID, Encoder, Survey, decode, swath, tile_origin
from street_rails import clip_way
from university_avenue import strip

KEYS = ("4_0", "5_0", "5_1")
ZONE = geo.union_all([
    geo.box(1890, 161.8, 2190, 192.06), geo.box(2036, 187, 2072, 195.38),
    geo.box(2106, 124, 2114, 134), geo.box(2094, 313, 2102, 322),
    swath([(43, 2067, 2096), (84, 2071, 2102), (145, 2079, 2111),
           (165, 2071, 2121), (183, 2072, 2123), (202, 2090, 2119),
           (251, 2095, 2123), (317, 2099, 2129.6), (338, 2103.8, 2131)]),
])


def across(rows: list) -> geo.Polygon:
    return geo.Polygon([(x, a) for x, a, b in rows] + [(x, b) for x, a, b in reversed(rows)])


def junction(p: Survey) -> None:
    nw = [
        (1890,169.98), (1910,170.17), (1940,170.45), (1971,170.77),
        (1993,170.98), (2003,170.47), (2018,169.48), (2035,168.96),
        (2054,169.1), (2067,168.98), (2071.31,168.04), (2075.44,166.27),
        (2078.05,164.56), (2080.46,162.4), (2082.49,159.92), (2084.21,157.07),
        (2085.55,154.14), (2086.57,150.08), (2086.8,147.03), (2085.14,132),
        (2082.67,114), (2080.42,97), (2077.65,77), (2077.09,71),
        (2076.81,61), (2077.24,43.62),
    ]
    ne = [
        (2086.15,42.38), (2088.79,51), (2092.11,61), (2094.17,69),
        (2096.43,87), (2099.38,110), (2102.71,135), (2104.54,144.63),
        (2105.11,149.07), (2105.99,152.25), (2106.94,154.79), (2108.4,157.59),
        (2110.43,160.44), (2113.54,163.37), (2116.53,165.59),
        (2120.27,167.43), (2124.02,168.96), (2127.96,169.88),
        (2141,170.05), (2170,170.28), (2190,170.48),
    ]
    se = [
        (2190,189.2), (2170,189.14), (2137,188.91), (2127,188.8),
        (2124.08,189.03), (2121.53,189.79), (2118.82,191.08),
        (2116.7,192.91), (2115.16,194.77), (2114.46,196.69),
        (2114.44,199.52), (2115.5,212), (2117.85,243),
        (2119.57,275), (2121.33,301), (2122.12,310), (2121.73,318),
        (2120.88,327), (2119.74,337.62),
    ]
    sw = [
        (2110.78,338.38), (2108.81,327), (2106.36,317), (2104.76,309),
        (2103.93,300), (2102.22,281), (2100.36,263), (2098.28,241),
        (2096.03,220), (2094.41,205), (2093.98,202.15), (2093.23,199.6),
        (2091.91,197.16), (2090.05,195.05), (2088.33,193.52),
        (2085.18,191.91), (2082.22,190.94), (2079.42,190.47),
        (2074,190.43), (2066,190.30), (2054,189.09), (2043,188.04),
        (2034,187.06), (2020,185.66), (2012,185.52), (1995,185.38),
        (1970,185.15), (1934,184.86), (1910,184.66), (1890,184.46),
    ]
    p.bed = geo.Polygon(nw + ne + se + sw)
    p.refuge = geo.union_all([
        geo.Polygon([(2081.79,168.81), (2082.55,168.43), (2085.09,165.96),
                     (2088.14,162.15), (2088.65,162.15), (2088.97,162.66),
                     (2089.48,167.67), (2089.22,168.56), (2088.52,169.01),
                     (2082.17,169.26)]),
        geo.Polygon([(2107.07,166.09), (2107.45,165.65), (2107.96,165.59),
                     (2114.37,168.7), (2114.81,169.21), (2114.62,169.97),
                     (2113.92,170.35), (2108.72,170.35), (2107.89,170.16),
                     (2107.51,169.71)]),
    ])


def walks(p: Survey) -> None:
    north = [
        across([(1890,164.32,165.9), (1940,164.79,166.36), (1990,165.17,166.82),
                (2017,165.39,166.99), (2038,165.71,167.31), (2056,165.94,167.54),
                (2068,165.94,167.56), (2073,165.17,167.2)]),
        swath([(42.84,2068.29,2070.5), (54,2069.96,2071.58), (71,2072.16,2073.78),
               (101,2076.12,2077.8), (129,2079.74,2081.42), (151,2082.84,2084.56),
               (155,2083.11,2084.93)]),
        strip(((2065.02,166.82), (2071.9,166.55), (2075.54,165.08), (2080,161.57),
               (2082.41,159.19), (2084.06,156.06), (2083.96,154.16)), 2.52),
        swath([(42.84,2092.48,2094.7), (52,2093.96,2095.6), (76,2097.21,2098.83),
               (102,2100.51,2102.2), (130,2104.16,2105.94), (151.11,2106.71,2108.58)]),
        strip(((2107.62,149.55), (2108.05,152.65), (2109.28,155.61),
               (2112.65,159.66), (2116.27,162.8), (2121.8,165.62),
               (2126.63,167.25), (2131.9,167.42)), 2.33),
        across([(2126,166.32,168.25), (2140,166.51,168.37), (2168,166.73,168.51),
                (2190,166.84,168.8)]),
    ]
    south = [
        across([(1890,186.2,187.86), (1926,186.67,188.31), (1960,187.04,188.58),
                (2004,187.42,189.02), (2034,186.92,189.24), (2054,188.97,191.46),
                (2066,190.16,192.63), (2079,190.34,192.61)]),
        strip(((2077.63,191.44), (2080.2,191.68), (2083.68,192.46), (2087.31,194.05),
               (2090.23,196.8), (2092.17,200.36), (2092.93,203.6), (2093.13,206.06)), 2.38),
        swath([(202,2091.61,2093.98), (210,2092.55,2094.97), (243,2096.45,2098.55),
               (279,2099.68,2101.96), (310,2102.13,2104.3), (338.08,2105.19,2107.4)]),
        swath([(197,2114.45,2116.9), (217,2116.75,2118.44), (240,2118.57,2120.33),
               (276,2121.48,2123.18), (310,2124.17,2125.97), (338.08,2127.04,2129.25)]),
        strip(((2115.71,199.2), (2115.75,196.79), (2116.75,194.58),
               (2118.45,192.68), (2121.2,191.12), (2124,190.17), (2128.5,189.83)), 2.34),
        across([(2125.24,188.79,190.96), (2148,189.01,191.12),
                (2171,189.13,191.22), (2190,189.32,191.32)]),
    ]
    pads = [
        geo.box(2016.8,165.36,2035.4,170.17), geo.box(2022.4,163,2032.36,165.74),
        geo.box(2020.6,185.51,2034.2,189.55), geo.box(2024.9,189.19,2034.14,191.98),
    ]
    links = [
        strip(((1906.39,165.43), (1911.33,157.1), (1913.74,149.04)), 2.41),
        strip(((1922.76,165.26), (1924.27,159.82)), 1.53),
        strip(((1989.03,166.4), (1989.15,155.81)), 1.53),
        strip(((1999.17,166.4), (1998.42,155.46)), 1.32),
        strip(((2014.7,188.26), (2014.7,199.52)), 2.2),
        strip(((2064.27,166.55), (2064.57,156), (2066.44,152.93)), 1.73),
        strip(((2064.4,154.2), (2076.72,163.58)), 2.18),
        strip(((2064.5,155.41), (2067.21,152.48), (2083.87,150.83)), 1.76),
        strip(((2175.73,167.74), (2175.73,161.14)), 3.48),
        strip(((2096.83,66.4), (2100.41,65.32), (2106.38,65.32), (2115.8,66.28)), 3.14),
    ]
    p.entries.extend(pads)
    p.walk = geo.union_all([*north, *south, *pads, *links])


def crossings(p: Survey) -> None:
    for a, b, count in [
        ((2082.02,160.56), (2086.54,164.14), 6),
        ((2089.37,166.39), (2107.21,167.20), 20),
        ((2111.96,167.54), (2114.48,163.98), 5),
        ((2087.07,169.06), (2088.88,194.01), 27),
        ((2091.27,196.44), (2114.82,195.71), 25),
        ((2110.75,170.35), (2117.96,191.82), 23),
    ]:
        start = np.array(a)
        t = np.subtract(b, a)
        v = normal(t) / np.linalg.norm(t)
        stripe = t / count
        for i in range(count):
            q = start + (i + .5) * stripe
            p.line(q - .23*stripe, q + .23*stripe, width=2.46)
        for tip, step in [(a, -stripe), (b, stripe)]:
            c = tip + .62*step
            p.brick.append(strip((c-v*1.09, c+v*1.09), .53))
        apron = geo.LineString([a, b]).buffer(1.61, cap_style="square")
        p.entries.append(apron)
        p.walk = p.walk.union(apron)
    for a, b, count in [
        ((2088.94,163.71), (2097.42,162.79), 6),
        ((2113.28,170.31), (2114.68,174.04), 3),
        ((2119.42,177.32), (2119.47,180.35), 2),
        ((2100.72,198.98), (2114.76,198.44), 9),
        ((2085.04,178.64), (2085.25,189.12), 7),
    ]:
        step = np.subtract(b, a) / count
        for i in range(count):
            c = a + (i+.5)*step
            p.line(c-.31*step, c+.31*step, width=.53)


def paint(p: Survey) -> None:
    p.divide((1890,177.36), (1943,177.87), (1998,178.43), (2011,178.30),
             (2029,177.76), (2051,177.18), (2085.27,177.34))
    p.dash((1890,173.84), (1943,174.34), (2001,174.94),
           (2032,173.98), (2056,173.65), (2084.86,173.71))
    p.dash((1890,180.74), (1938,181.24), (2005,181.87), (2022,182.05),
           (2046,183.45), (2061,183.83), (2084.6,183.99))
    p.dash((2012.7,178.64), (2022,178.8), (2041,180.07), run=2.84, pitch=5.48)
    p.line((2041,180.07), (2066,180.25), (2085.29,180.4))
    p.dash((2045,185.66), (2059,187.20), (2067.74,187.2), run=1.32, pitch=3.06)
    p.line((2067.74,187.2), (2085.11,187.45))
    for x, z in [(2051.37,178.93), (2075.51,178.92)]:
        p.turn(x, z, (1, .006))
    p.turn(2076.16, 188.13, (1, .025), right=True)

    p.divide((2119.52,180.5), (2149,180.7), (2190,180.86))
    p.line((2118.31,177.22), (2150,177.49), (2190,177.78))
    p.dash((2116.69,173.83), (2150,174.08), (2190,174.42))
    p.dash((2120.2,183.88), (2158,184.08), (2190,184.22))
    for x, z in [(2128.83,178.58), (2160.36,178.91)]:
        p.turn(x, z, (-1, -.007))
    p.dash((2176,170.94), (2190,171.05), run=1, pitch=2)
    p.line((2118.91,187.28), (2161.78,187.52), (2190,187.66), width=.13)
    p.stamp(2147.27, 188.28, 1, .005, False)

    p.divide((2081.68,43.55), (2083.63,59.4), (2086.06,76),
             (2089.56,98), (2093.87,124.4), (2097.89,162.67))
    p.dash((2081.02,74), (2085.26,105.68), (2089.43,134.84), (2092.87,162.99))
    p.dash((2089.81,76.23), (2094.17,107.3), (2099.04,144.6), (2101.61,164.39))
    p.line((2087.07,94.63), (2090.85,121.61), (2095.11,162.83))
    for x, z in [(2087.76,90.29), (2091.84,122.02), (2095.26,151.58)]:
        p.turn(x, z, (.136, .991))
    p.divide((2100.47,198.79), (2104.08,233.9), (2107.46,268.54),
             (2110.48,300.91), (2113.85,323.2), (2115.26,337.49))
    p.dash((2097.12,200.32), (2100.72,236.45), (2104.76,281.6), (2107.54,308.69))
    p.line((2103.99,198.75), (2107.63,237.69), (2111.08,273.17))
    p.dash((2111.08,273.17), (2113.3,300.21), (2114.22,311.61), pitch=6.1)
    p.dash((2107.12,198.67), (2110.71,235.49), (2114.79,278.15), (2116.87,309.67))
    p.line((2110.57,198.56), (2112.74,220.06))
    p.dash((2112.74,220.06), (2115.69,252.25), (2119,294.26))
    for x, z in [(2103.51,211.19), (2106.37,243.38), (2109.48,271.74)]:
        p.turn(x, z, (-.103, -.995))
    p.turn(2112.93, 210.74, (-.096, -.995), right=True)


def entrances(p: Survey) -> None:
    # Dropped curbs use a concrete apron between asphalt and sidewalk.
    for x, z, half, back in [
        (1897,184.52,7,186.65), (1907.3,184.66,5.3,186.89), (1988,185.18,7.33,187.71),
        (1935.65,170.41,7.1,165.49), (1968.66,170.75,9.1,166.04),
        (1996.36,170.83,6.14,166.02), (2012.32,169.85,3.97,166.42),
        (2039.6,169.04,5.11,166.16), (2167.55,170.28,8.02,167.53),
        (2159,189.09,5.75,190.47), (2172.83,189.18,4.68,190.48),
    ]:
        depth = 1 if back < z else -1
        mouth = geo.Polygon([(x-half, z+depth), (x+half, z+depth),
                             (x+half*.62, back), (x-half*.62, back)])
        p.entries.append(mouth)
        p.walk = p.walk.union(mouth)
    for x, z, half, back in [
        (2076.81,62.8,3.93,2071.98), (2094.62,72.8,6.65,2098.3),
        (2082.74,114.9,6.89,2078.12), (2102.01,129.4,6.48,2105.03),
        (2096.3,222.4,5.14,2094.54), (2116.8,228.7,5.2,2119.78),
        (2098.51,242.6,4.96,2096.7), (2118.62,256.7,5.24,2120.8),
        (2120.04,282.3,4.67,2122.76), (2120.89,295.1,4.88,2124.18),
        (2106.59,317.6,5.44,2103.28), (2121.79,317.6,6.21,2126.12),
    ]:
        depth = 1 if back < x else -1
        mouth = geo.Polygon([(x+depth, z-half), (x+depth, z+half),
                             (back, z+half*.63), (back, z-half*.63)])
        p.entries.append(mouth)
        p.walk = p.walk.union(mouth)
    p.entries.append(geo.box(2034.18,186.22,2069.38,191.46))


def approaches(result: dict) -> tuple[geo.Geometry, geo.Geometry]:
    drives, parcels = [], []
    for key in KEYS:
        x, z = tile_origin(key, 400)
        raw = json.loads(Path(f"public/city/t/{key}.json").read_text())
        tile = result[key]
        claimed = dict(tile["ways"])
        for row in raw["r"]:
            code = way_id(row)
            if code in claimed:
                continue
            line = geo.LineString(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
            if line.length < .01 or not line.intersects(ZONE):
                continue
            clip_way(tile, code, line, ZONE, x, z)
            if row[0] == 5:
                drives.append(line.intersection(ZONE).buffer(2.25, cap_style="flat", join_style="mitre"))
        for row in raw["b"]:
            lot = geo.Polygon(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
            if lot.distance(ZONE) < 12:
                parcels.append(lot.buffer(0))
    return geo.union_all(drives), geo.union_all(parcels)


def finishes(p: Survey, drives: geo.Geometry, parcels: geo.Geometry) -> list:
    # The two channel islands are flush with each crosswalk at the tactile strip.
    bed = p.bed.difference(p.refuge)
    road = geo.set_precision(bed, GRID)
    walk = geo.set_precision(p.walk.union(p.refuge).difference(parcels), GRID)
    path = walk.difference(road)
    apron = geo.set_precision(drives.difference(parcels), GRID).difference(path)
    openings = geo.union_all([*p.entries, drives])
    bounds = geo.box(1890, 42, 2190, 339)
    end = bounds.difference(geo.box(1890.001, 43.8, 2189.999, 337.5))
    edge = bed.boundary.difference(openings).difference(end)
    curb = edge.buffer(.11, cap_style="flat", join_style="mitre")
    gutter = edge.buffer(.43, cap_style="flat", join_style="mitre").intersection(bed)
    gutter = gutter.difference(curb.buffer(.026))
    inside = bed.difference(curb.union(gutter).buffer(.04))
    white = geo.union_all(p.white).intersection(inside)
    yellow = geo.union_all(p.yellow).intersection(inside).difference(white.buffer(.04))
    red = geo.union_all(p.brick).intersection(path.buffer(-.04)).difference(curb)
    layers = [road.union(apron), path, gutter, curb, white, yellow]
    layers = [geo.set_precision(layer.intersection(bounds), GRID) for layer in
              [*layers, *[geo.Polygon()]*5, red]]
    # Match the same rounded 2 cm cells as the adjoining gutter and curb.
    for i, west, east in [
        (2, (170.14, 170.4, 184.04, 184.32), (170.62, 170.92, 188.76, 189.06)),
        (3, (169.86, 170.1, 184.34, 184.58), (170.38, 170.6, 189.08, 189.3)),
    ]:
        def match(points):
            for x, side in ((1890, west), (2190, east)):
                for z in side:
                    at = (points[:, 0] == x) & (abs(points[:, 1] - z) < .024)
                    points[at, 1] = z
            return points

        layers[i] = geo.transform(layers[i], match)
    return layers


def apply(result: dict, encode: Encoder) -> None:
    p = Survey(0, 0, 0, 1)
    junction(p)
    walks(p)
    entrances(p)
    crossings(p)
    paint(p)
    layers = finishes(p, *approaches(result))
    outside = [geo.union_all(shapes).intersection(geo.box(1891, 40, 2189, 340))
               for shapes in zip(*(base_ribbons(k, result[k]) for k in KEYS))]
    for i in range(2):
        shape = geo.set_precision(layers[i], 0)
        if i:
            shape = geo.snap(shape, layers[0], .022).difference(layers[0])
        layers[i] = geo.snap(shape, outside[i], .035).difference(outside[i])
    reserve = layers[0].union(layers[1]).buffer(2.33, quad_segs=4)
    step = np.arange(-1, 135) * 3 + 1.5
    for key in KEYS[:2]:
        x, z = tile_origin(key, 400)
        bounds = geo.box(x, z, x+400, z+400)
        tile = result[key]
        rows = tile["surfaces"]
        while len(rows) < len(layers):
            rows.append([])
        for i, layer in enumerate(layers):
            keep = []
            for row in rows[i]:
                original = decode([row], x, z)
                if not original.is_empty and original.bounds[2] > 1890 and original.intersects(ZONE):
                    keep.extend(encode(original.difference(ZONE), x, z))
                else:
                    keep.append(row)
            local = layer.intersection(bounds)
            rows[i] = keep + list(matched_edges(local.simplify(.00001), x, z) if i < 2 else encode(local, x, z))
        busy = geo.intersects_xy(reserve, x+step[None, :], z+step[:, None]).ravel()
        for a, b in zip(tile["verge"][::2], tile["verge"][1::2]):
            busy[a:b] = True
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
        for u, v, dx, dz, raised in p.stamps:
            if x <= u < x+400 and z <= v < z+400:
                tile.setdefault("cycles", []).append([round((u-x)*100), round((v-z)*100), dx, dz, raised])
