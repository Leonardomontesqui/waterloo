"""Laurelwood Drive, from Erbsville to Beaver Creek Crescent.
Stations and lateral offsets traced on Waterloo's 2024 air photo (layer 44).
"""

import json
from functools import lru_cache
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import matched_edges, normal
from king_street import empty_tile, tile_origin
from laurel_erbsville import axes, line, origin
from street_rails import clip_way


centre = np.array([
    origin + (132, -1.48) @ axes,
    (-3385.664, -1822.941), (-3351.75, -1830.272), (-3317.541, -1834.972),
    (-3283.23, -1836.554), (-3249.015, -1834.96), (-3215.09, -1830.229),
    (-3181.65, -1822.401), (-3148.914, -1811.553), (-3117.196, -1797.881),
    (-3086.828, -1781.61), (-3058.138, -1762.981), (-3031.316, -1742.103),
    (-3006.426, -1718.255), (-2983.529, -1692.179), (-2962.511, -1664.995),
    (-2942.686, -1637.13), (-2923.305, -1608.866), (-2903.722, -1580.503),
    (-2883.259, -1552.666), (-2861.206, -1526.25), (-2836.851, -1502.16),
    (-2809.737, -1481.162), (-2780.208, -1463.587), (-2748.766, -1449.679),
    (-2715.915, -1439.648), (-2682.158, -1433.114), (-2648, -1429),
])
chain = np.r_[0, np.cumsum(np.linalg.norm(np.diff(centre, axis=0), axis=1))]
end = chain[-1]
directions = np.gradient(centre, chain, axis=0)
directions[0] = axes[0]
directions[-1] = [np.cos(.121), np.sin(.121)]


@lru_cache(None)
def frame(t):
    i = min(max(1, np.searchsorted(chain, t, side="right")), len(chain) - 1)
    d = chain[i] - chain[i-1]
    u = (t - chain[i-1]) / d
    a, b = centre[i-1:i+1]
    c, e = d * directions[i-1:i+1]
    f, h = 3 * (b-a) - 2*c - e, 2 * (a-b) + c + e
    p = a + u*(c + u*(f + u*h))
    v = c + u*(2*f + 3*u*h)
    return p, v / np.linalg.norm(v)


def point(t, r):
    p, v = frame(t)
    q = p + normal(v) * r
    return np.round(q * 50) / 50 if t == end else q


# Station, cut at the retained ribbon, throat width and corner radius.
streets = {
    3312142311: (10.9, -19, 7.78, 3.2),
    3981616187: (85.12, -23, 9.54, 6.58),
    2599750759: (217.43, -23, 9, 7.01),
    88314419: (303.78, -22, 8.92, 7.22),
    1337714071: (298.56, 21, 7.1, 4.06),
    3033478259: (345.24, 20, 9.08, 3.23),
    578850307: (429.74, -22, 9.32, 6.31),
    241500579: (428.88, 20, 9.58, 3.28),
    2092198551: (544.92, -23, 9.86, 7.8),
    3639158787: (544.74, 21, 10.04, 3.45),
    682693199: (736.65, -23, 9.53, 7.4),
    84465339: (739.68, 23, 9.89, 7.58),
    918884807: (864.65, -22, 9.55, 6.83),
}
links = {
    1272436435: (75.7, -21), 1688354815: (93.58, -21),
    2696307083: (169.66, -19), 1994848679: (209.22, -20),
    1131697771: (246.83, 17), 1736701851: (312.15, -20),
    2516510675: (339.56, 19), 752764079: (421.17, 18),
    3353068063: (485.73, -17), 3140161627: (535.26, -21),
    2301158291: (551.22, 19), 1349956183: (588.18, 18),
    3766238011: (629.18, 21), 3475677227: (745.58, -22),
    1011545243: (747.32, 21), 850085543: (782.11, 19),
    4250636995: (854.62, -22),
}
keys = ('-9_-5', '-8_-5', '-8_-4', '-7_-5', '-7_-4')


def approaches(result):
    west = {3306107727: 'n', 3047970739: 's', 461001563: 'nw', 3081802007: 'sw'}
    replace = {
        257488007, 485315551, 4222124459, 1912109799, 2502948215, 1982330999,
        2013535947, 630928231, 1155436099, 1731669719,
        2040278419, 1151057155, 4134838971, 3235546707, 1264400987,
        2612721647, 2851742067, 3127305111, 2011970067, 507974079, 848345675,
        1715569711, 359658199, 398693979, 2114256399, 2929310439, 1547147691,
        3643062439, 1363961559, 3120367799, 2236530963, 3349101879, 101985327,
        1703798179, 2328617955, 1703726231, 3377390587, 471853031, 1739343607,
        1813369387, 4067179551, 351474851, 3582502439,
    }
    widths = {3: 8, 4: 7, 5: 4.5, 7: 2.2}
    caps = {}
    for key in keys:
        x, z = tile_origin(key, 400)
        tile = result.setdefault(key, empty_tile())
        claimed = dict(tile["ways"])
        for row in json.loads(Path(f'public/city/t/{key}.json').read_text())['r']:
            code = way_id(row)
            if code in replace or code in west:
                if code not in claimed:
                    tile['ways'].append([code, round(widths[row[0]] * 100)])
                if code in replace:
                    tile.get('tails', {}).pop(code, None)
                    continue
                tail = tile['tails'].pop(code)[0]
                start = code != 3306107727
                sort = axes[1]
                name = west[code]
            elif code in streets or code in links:
                t, depth = (streets.get(code) or links[code])[:2]
                area = geo.Polygon([point(t+i, r) for i, r in [
                    (-14, depth), (14, depth), (14, -depth/2), (-14, -depth/2),
                ]])
                shape = geo.LineString(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
                clip_way(tile, code, shape, area, x, z)
                tail = tile['tails'][code][0]
                start = area.covers(geo.Point(shape.coords[0]))
                sort = frame(t)[1]
                name = code
            else:
                continue
            p = np.array(tail).reshape(-1, 2) / 10 + (x, z)
            a, b = p[:2] if start else p[::-1][:2]
            r = normal(b - a) * widths[row[0]] / (2 * np.linalg.norm(b-a))
            caps[name] = sorted([a-r, a+r], key=lambda q: q @ sort)
    return caps


# North curb, two edges of the median, south curb.
paving = np.array([
    (0, -8.65, -.65, .59, 8.59), (15, -8.93, -1.88, 2.86, 8.15),
    (38, -9.05, -2.08, 2.63, 8.14), (67, -9.02, -2.36, 2.56, 8.31),
    (101, -8.63, -3.07, 2.67, 8.86), (159, -8.19, -2.89, 3.08, 8.91),
    (205, -8.22, -2.94, 3.02, 8.88), (263, -8.28, -2.9, 2.86, 8.61),
    (304, -8.79, -3.04, 2.81, 8.35), (362, -8.38, -2.85, 3.01, 8.94),
    (413, -8.25, -2.93, 2.97, 8.82), (481, -8.11, -2.69, 3.06, 9.04),
    (539, -7.89, -2.54, 3.57, 9.43), (568, -8.38, -2.82, 2.91, 8.98),
    (625, -8.83, -3.28, 2.44, 8.42), (679, -8.32, -2.79, 3.18, 8.97),
    (714, -8.19, -2.83, 3.11, 9.03), (741, -8.34, -2.97, 2.86, 8.79),
    (816, -8.86, -3.31, 2.49, 8.24), (855, -8.24, -2.79, 2.98, 8.84),
    (890, -8.26, -2.91, 3.04, 8.86), (end, -8.62, -3.17, 2.82, 8.44),
]).T
walks = np.array([
    (0, -13.42, -11.22, 9.75, 11.95), (21, -13.5, -11.82, 10.12, 11.94),
    (70, -13.74, -11.96, 10.16, 11.88), (97, -12.72, -11.16, 10.41, 12.13),
    (154, -12.45, -10.83, 10.73, 12.54), (178, -12.3, -10.68, 10.13, 12.56),
    (206, -12.24, -10.72, 10.08, 12.65), (286, -12.26, -10.68, 9.94, 12.13),
    (317, -12.65, -11.07, 9.91, 12.18), (343, -12.52, -10.91, 10.07, 12.47),
    (389, -12.15, -10.58, 10.09, 12.72), (414, -12.26, -10.7, 10.56, 13.16),
    (446, -12.28, -10.66, 10.47, 13.28), (504, -12.02, -10.4, 10.69, 13.55),
    (540, -11.71, -10.11, 11.07, 14.03), (587, -12.32, -10.72, 10.08, 13.14),
    (624, -12.72, -11.18, 9.68, 12.72), (636, -12.76, -11.12, 9.89, 11.46),
    (674, -12.18, -10.62, 10.28, 12.02), (714, -12.17, -10.53, 10.63, 12.25),
    (746, -11.42, -9.86, 10.5, 12.14), (776, -12.51, -10.93, 10.38, 12.07),
    (811, -12.93, -11.31, 10.12, 11.79), (858, -12.09, -10.5, 10.5, 12.13),
    (891, -12.29, -10.65, 10.35, 12.02), (end, -12.56, -11.04, 10.18, 12.16),
]).T
pads = {
    4082: (155.02, 164.55, -1), 1108: (215.03, 224.83, 1),
    4081: (473.81, 483.24, -1), 1109: (583.36, 593.07, 1),
    4080: (702.34, 712.07, -1), 1110: (878.19, 887.45, 1),
}


def ordinate(profile, index, t):
    return np.interp(t, profile[0], profile[index])


def edge(t, side):
    return ordinate(paving, 1 if side < 0 else 4, t)


def pavement(a, b, r, s):
    return geo.Polygon([point(a, r), point(b, r), point(b, s), point(a, s)])


def trace(profile, index, a=0, b=end):
    steps = np.arange(a + 6, b - .5, 6)
    ts = np.union1d(steps, profile[0][(profile[0] > a + .4) & (profile[0] < b - .4)])
    return [point(t, ordinate(profile, index, t)) for t in np.r_[a, ts, b]]


def divider(caps):
    islands, turf = [], []
    for a, b in [(0, 73.58), (98.14, 206.37), (226.88, 293.71),
                 (313.95, 418.87), (438.19, 532.92), (552.31, 728.14),
                 (748.66, 854.91), (872.61, end)]:
        west, east = a + (2 if a else 0), b - (2 if b < end else 0)
        n = trace(paving, 2, west, east)
        s = trace(paving, 3, west, east)
        if not a:
            n[0], s[0] = caps['n'][1], caps['s'][0]
        for t, sign in [(west, -1), (east, 1)]:
            if t == 0 or t == end:
                continue
            u, v = ordinate(paving, 2, t), ordinate(paving, 3, t)
            r = (u+v)/2
            for dt, f in [(.81, .94), (1.5, .76), (1.89, .46), (2, .13)]:
                for chain, y in ((n, u), (s, v)):
                    q = point(t + sign*dt, r + (y-r)*f)
                    if sign < 0:
                        chain.insert(0, q)
                    else:
                        chain.append(q)
        seam = [point(end, -2.35), point(end, 2.14)] if b == end else []
        islands.append(geo.Polygon(n + seam + s[::-1]))
        lo, hi = (a+5.1 if a else 2.55), (b-5.05 if b < end else end)
        ts = np.r_[lo, np.arange(lo + 5, hi - 1, 6), hi]
        n = [point(t, ordinate(paving, 2, t) + .82) for t in ts]
        s = [point(t, ordinate(paving, 3, t) - .68) for t in ts]
        turf.append(geo.Polygon(n + s[::-1]))
    return geo.union_all(islands), geo.union_all(turf)


def streetscape(caps):
    n, s = trace(paving, 1), trace(paving, 4)
    n[0], s[0] = caps['n'][0], caps['s'][1]
    west = [s[0], caps['s'][0], caps['n'][1], n[0]]
    east = [n[-1], *(point(end, v) for v in (-3.17, -2.35, 2.14, 2.82)), s[-1]]
    beds = [geo.Polygon(n + east[1:-1] + s[::-1] + west[1:3])]
    ends = [geo.LineString(west), geo.LineString(east)]
    for code, (t, depth, width, radius) in streets.items():
        side = np.sign(depth)
        arcs = []
        for sign in (-1, 1):
            arc = []
            for theta in np.linspace(0, np.pi/2, 6):
                u = t + sign*(width/2 + radius*(1 - np.sin(theta)))
                v = edge(u, side) + side * radius*(1-np.cos(theta))
                arc.append(point(u, v))
            arc.insert(0, point(t + sign*(width/2 + radius), side*6))
            arcs.append(arc)
        beds.append(geo.Polygon(arcs[0] + caps[code] + arcs[1][::-1]))
        ends.append(geo.LineString(caps[code]))
    shell = geo.union_all(beds)
    islands, turf = divider(caps)
    lanes = shell.difference(islands)
    paths = []
    for a, b, name in [(1, 2, 'nw'), (3, 4, 'sw')]:
        n, s = trace(walks, a), trace(walks, b)
        n[0], s[0] = caps[name]
        paths.append(geo.Polygon(n + s[::-1]))
    for code, (t, depth) in links.items():
        side = np.sign(depth)
        width = 1.46 if code == 3766238011 else .91
        paths.append(geo.Polygon([point(t-width, 11.36*side), *caps[code],
                                  point(t+width, 11.36*side)]))
    for a, b, side in pads.values():
        paths.append(pavement(a, b, side*7.5, side*11.83))
    for t, side in [(170.12, -1), (169.37, 1), (420.69, -1), (420.58, 1),
                    (629.23, -1), (628.83, 1), (782.06, 1)]:
        paths.append(geo.Polygon([point(t+dt, side*r) for dt, r in [
            (-1.39, 7.47), (1.39, 7.47), (1.39, 9.31), (2.88, 11.57),
            (-2.88, 11.57), (-1.39, 9.31),
        ]]))
    for t in (169.86, 629.11):
        turf = turf.difference(pavement(t-1.42, t+1.42, -5, 5))
    for a, b in [(288.52, 310.34), (335.02, 355.13), (421, 439.74), (535.03, 554.88)]:
        paths.append(pavement(a, b, 7.5, 12.39))
    path = geo.union_all(paths).difference(lanes)
    caps = geo.union_all(ends).buffer(.003, cap_style="square")
    curb = shell.boundary.difference(caps)
    median = islands.boundary.difference(caps)
    return lanes, path, islands.difference(turf), curb, median, shell


def markings():
    white, yellow, stamps = [], [], []
    for side, spans in [
        (-1, [(0, 76.2), (92.43, 206.89), (226.37, 292.14), (312.28, 418.63),
              (437.68, 536.04), (554.91, 726.24), (748.15, 849.63), (875.66, end)]),
        (1, [(0, 418.71), (422.51, 729.78), (749.51, end)]),
    ]:
        def margin(t, index):
            offset = (1.72, 2.43)[index] if side < 0 else (1.65, 2.39)[index]
            if t < 15:
                start = (2.67, 3.61)[index] if side < 0 else (2.32, 2.91)[index]
                offset = start + (offset-start) * t / 15
            return point(t, edge(t, side) - side*offset)

        for a, b in spans:
            steps = np.linspace(a, b, 1 + int(np.ceil((b-a)/5.4)))
            for i in (0, 1):
                white.append(line([margin(t, i) for t in steps], .111))
            for t in np.arange(a+1.18, b-1.06, 4.97):
                white.append(line([margin(t, 0), margin(t-.75, 1)], .112))
        symbols = [67.58, 202.29, 287.78, 408.61, 524.32, 720.11, 842.14] if side < 0 else [
            112.22, 233.74, 319.33, 449.25, 562.07, 756.64, 892.35,
        ]
        for t in symbols:
            x, z = point(t, edge(t, side) - side*.98)
            stamps.append((x, z, frame(t)[1]*side))
            t -= 3.61*side
            r = edge(t, side) - side*.98
            white.append(line([point(t+u, r+v) for u, v in [
                (-.91, 0), (0, -.26), (.91, 0), (0, .26), (-.91, 0),
            ]], .101))

    for code, (t, depth, width, radius) in streets.items():
        if radius < 4.5:
            continue
        side = np.sign(depth)
        r = (ordinate(walks, 1 if side < 0 else 3, t) +
             ordinate(walks, 2 if side < 0 else 4, t))/2
        for v in (r-1.43, r+1.43):
            white.append(line([point(t-9, v), point(t+9, v)], .148))
        white.append(line([point(t, r+side*2.3), point(t+side*width*.48, r+side*2.3)], .63))

    # The south trail has paired rows of white squares at the school drives.
    for a, b in [(292.25, 304.35), (340.11, 350.73), (423.39, 434.77), (539.37, 549.95)]:
        t = (a+b)/2
        for value, gap in [(3, -.48), (4, .48)]:
            r = ordinate(walks, value, t) + gap
            for k in np.arange(a, b, .843):
                white.append(pavement(k, k+.434, r-.231, r+.231))
    for t in (419.23, 422.23):
        white.append(line([point(t, -10.21), point(t, 9.15)], .35))
    for a, b in [(350.73, 423.39), (434.77, 539.37), (549.95, 622.7)]:
        yellow.append(line([point(u, (ordinate(walks, 3, u)+ordinate(walks, 4, u))*.5)
                            for u in np.linspace(a, b, 16)], .102))
    for t in (372.43, 617.12):
        for side in (-1, 1):
            r = (ordinate(walks, 3, t)+ordinate(walks, 4, t))*.5 + side*.72
            stamps.append((*point(t, r), frame(t)[1]*side))
    return geo.union_all(white), geo.union_all(yellow), stamps


def surfaces(caps):
    lanes, paths, concrete, curb, median, shell = streetscape(caps)
    white, trail, stamps = markings()
    slots, ramps = [], []
    for t in [169.86, 420.71, 629.11]:
        slots.append(pavement(t-1.36, t+1.36, -11, 11))
        for side in (-1, 1):
            r = edge(t, side)
            ramps.append(pavement(t-1.13, t+1.13, r+side*.23, r+side*.85))
            if t != 420.71:
                r = ordinate(paving, 2 if side < 0 else 3, t)
                ramps.append(pavement(t-1.14, t+1.14, r-side*.26, r-side*.81))
    for t, depth, _, _ in streets.values():
        i = 1 if depth < 0 else 3
        slots.append(pavement(t-12, t+12, ordinate(walks, i, t)-.42,
                               ordinate(walks, i+1, t)+.42))
    lip = curb.union(median).difference(geo.union_all(slots))
    yellow = median.buffer(.245, cap_style='flat', join_style='mitre').intersection(lanes)
    seam = line([point(end, -9), point(end, 9)], .065)
    cycleway = geo.Polygon(trace(walks, 3, 348, 634) + trace(walks, 4, 348, 634)[::-1])
    cycleway = cycleway.intersection(paths)
    return {
        0: lanes.union(cycleway),
        1: paths.difference(cycleway),
        2: curb.buffer(.365, cap_style='flat', join_style='mitre').intersection(lanes),
        3: lip.buffer(.085, cap_style='flat', join_style='mitre'),
        4: white.intersection(lanes).difference(yellow.buffer(.039)).difference(seam),
        5: yellow.union(trail.intersection(paths)).difference(seam),
        11: geo.union_all(ramps).intersection(concrete.union(paths)),
        12: concrete,
    }, shell.union(paths), stamps


def apply(result, encode):
    layers, ground, stamps = surfaces(approaches(result))
    clear = ground.buffer(2.35, quad_segs=4)
    step = np.arange(-1, 135) * 3 + 1.5
    for key in keys:
        tile = result[key]
        x, z = tile_origin(key, 400)
        cell = geo.box(x, z, x+400, z+400)
        if not cell.intersects(clear):
            continue
        while len(tile['surfaces']) <= max(layers):
            tile['surfaces'].append([])
        for i, shape in layers.items():
            area = shape.intersection(cell)
            if i in (0, 1, 12):
                rows = matched_edges(area, x, z)
            else:
                rows = encode(geo.set_precision(area, .02), x, z)
            tile['surfaces'][i].extend(rows)
        for u, v, (dx, dz) in stamps:
            if x <= u < x+400 and z <= v < z+400:
                tile.setdefault("cycles", []).append([round(100*(u-x)), round(100*(v-z)),
                                                      round(1000*dx), round(1000*dz), 0])
        busy = geo.intersects_xy(clear, x + step[None, :], z + step[:, None]).ravel()
        for a, b in np.array(tile["verge"]).reshape(-1, 2):
            busy[a:b] = True
        tile['verge'] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
