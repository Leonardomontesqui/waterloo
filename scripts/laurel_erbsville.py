"""Laurelwood Drive and Erbsville Road. Coordinates along the two axes of
the signalized intersection in Waterloo Public Imagery Current, layer 44.
"""

import json
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import matched_edges, normal
from king_street import empty_tile, tile_origin
from street_rails import clip_way


origin = np.array([-3548, -1788])
c, s = np.cos(.206), np.sin(.206)
axes = np.array([[c, -s], [s, c]])


def world(shape):
    return geo.transform(shape, lambda xy: origin + xy @ axes)


def approaches(result):
    # Continue the four exact caps left by laurelwood.apply, including
    # the northern school apron which projects past the road seam.
    seams = {3325250627: 'wn', 977085343: 'ws', 4173636019: 'wnp', 2840789519: 'wsp'}
    full = {888199927, 3908858227, 2346112995, 2553362719, 3130467223,
            2201345675, 780330323, 3593597323, 73503379, 2642811699, 1166979607}
    trim = {
        3670649155: ('ne', -103), 1726454951: ('nw', -103),
        2887669999: ('nep', -103), 2530881143: ('nwp', -103),
        1450578047: ('sep', 114), 947334423: ('swp', 114), 483538339: ('s', 114),
        3306107727: ('en', 132), 3047970739: ('es', 132),
        461001563: ('enp', 132), 3081802007: ('esp', 132),
        2669383671: ('side', 21), 461510411: ('side_w', 19),
        1590134031: ('side_e', 19), 1425070415: ('drive_s', 21),
        3101316695: ('drive_n', -22), 1781699127: ('trail', 16),
    }
    widths = {2: 9, 3: 8, 4: 7, 5: 4.5, 7: 2.2}
    ends = {}
    for key in ('-10_-5', '-9_-5', '-10_-6'):
        x, z = tile_origin(key, 400)
        tile = result.setdefault(key, empty_tile())
        for row in json.loads(Path(f"public/city/t/{key}.json").read_text())["r"]:
            code = way_id(row)
            width = widths.get(row[0])
            if code in trim:
                name, stop = trim[code]
                if name.startswith('e'):
                    box = geo.box(-500, -500, stop, 500)
                elif stop < 0:
                    box = geo.box(-500, stop, 500, 500)
                else:
                    box = geo.box(-500, -500, 500, stop)
                area = world(box)
                line = geo.LineString(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
                clip_way(tile, code, line, area, x, z)
                start = area.covers(geo.Point(line.coords[0]))
            elif code in full or code in seams:
                tile["ways"].append([code, round(width * 100)])
                if code in full:
                    continue
                name = seams[code]
                start = name == 'ws'
            else:
                continue
            tail = np.array(tile["tails"][code][0]).reshape(-1, 2) / 10 + (x, z)
            if code in seams:
                del tile['tails'][code]
            a, b = tail[:2] if start else tail[::-1][:2]
            v = normal(b - a) * width / (2 * np.linalg.norm(b - a))
            pair = (np.array([a - v, a + v]) - origin) @ axes.T
            ends[name] = sorted(pair, key=lambda p: p[np.argmax(abs(pair[1] - pair[0]))])
    return ends


def pavement(p):
    nw = [p['wn'][0], (-58, -10.23), (-47, -9.73), (-24, -9.73),
          (-20.94, -10.03), (-18.03, -10.91), (-15.45, -12.38),
          (-12.95, -14.5), (-10.84, -17.49), (-9.34, -20.37),
          (-8.41, -23.36), (-8.07, -26.19), (-8.41, -78), p['nw'][0]]
    north = [p['nw'][1], (-2.73, -79), (-1.65, -67.5), (-.24, -50.4),
             (.29, -22.01), (.56, -21.52), (1.18, -21.28), (1.8, -21.5),
             (2.07, -22.08), (1.73, -57), (1.13, -78), p['ne'][0]]
    ne = [p['ne'][1], (7.6, -81), (7.77, -43.5), (8.4, -28.45),
          (8.42, -22.31), (8.94, -19.75), (10.12, -17.04), (11.7, -14.7),
          (13.64, -12.78), (16.04, -11.14), (18.69, -9.98), (21.27, -9.26),
          (24.65, -9.18), (49, -9.18), (69.6, -9.18), (77.03, -9.11),
          (79.42, -9.64), (81.53, -10.77), (83.19, -12.65), (83.96, -14.51),
          p['drive_n'][0]]
    shops = [p['drive_n'][1], (91.6, -14.1), (92.23, -12.27), (93.4, -10.85),
             (95.01, -9.54), (97.47, -8.53), (122.1, -8.11), p['en'][0]]
    east = [p['en'][1], (116.56, -2.34), (96.45, -1.75), (95.21, -1.47),
            (94.68, -.85), (94.66, -.02), (95.11, .56), (96.17, .98),
            (110, 1.32), p['es'][0]]
    church = [p['es'][1], (119, 6.53), (98.3, 6.44), (95.78, 6.81),
              (93.52, 7.83), (91.99, 9.61), (91.16, 11.61), (90.69, 14.69), p['drive_s'][1]]
    se = [p['drive_s'][0], (83.34, 13.85), (82.99, 11.69), (82.1, 9.63),
          (80.5, 7.98), (78.35, 6.72), (76.28, 6.22), (73.13, 6.19),
          (45.36, 6.19), (25, 6.44), (22.67, 6.73), (19.82, 7.55),
          (17.53, 8.65), (15.36, 10.23), (13.38, 12.11), (11.83, 14.51),
          (10.88, 17.09), (10.65, 20.06), (10.43, 45), (9.15, 76),
          (7.09, 92), p['s'][1]]
    sw = [p['s'][0], (-8.75, 91.3), (-10.35, 68.2), (-10.12, 26.21),
          (-10.45, 22.14), (-11.39, 18.5), (-13.15, 15.56),
          (-15.45, 13.08), (-18.2, 11.17), (-21.4, 9.98), (-24.3, 9.64),
          (-44, 9.64), (-48, 9.84), (-50.87, 10.42), (-52.81, 11.73),
          (-54.3, 13.6), (-54.98, 16.25), p['side'][1]]
    wsp = p['wsp'][0] * .8 + p['wsp'][1] * .2
    drive = [p['side'][0], (-62.21, 15.71), (-62.83, 13.65), (-63.88, 11.97),
             (-65.45, 10.8), (-67.39, 10.21), wsp, p['ws'][1]]
    west = [p['ws'][0], (-65.33, .54), (-63.82, .44), (-63.19, .1),
            (-63.22, -.62), (-63.84, -.98), (-66.54, -2.29), p['wn'][1]]
    edges = [nw, ne, shops, church, se, sw, drive]
    islands = [west, north, east]
    refuges = [
        [(-49.69, -3.42), (-49.35, -3.99), (-48.47, -4.27), (-22.27, -4.27),
         (-21.35, -4.04), (-20.76, -3.44), (-20.72, -2.61), (-21.23, -2.25),
         (-48.96, -2.25), (-49.58, -2.52)],
        [(19.98, -.06), (20.24, -.38), (41.1, -.38), (43.29, -.57), (58.95, -4.24),
         (60.72, -4.55), (62.45, -4.67), (73.51, -4.67), (74.63, -4.41),
         (75.39, -3.73), (75.65, -3.04), (62.21, -3.04), (60.36, -2.92),
         (42.57, 1.19), (40.89, 1.34), (20.72, 1.34), (20.18, 1.07)],
        [(-3.33, 19.62), (-3.05, 19.17), (-2.41, 18.97), (-1.54, 19.18),
         (-1.22, 19.66), (-1.73, 83.37), (-1.96, 83.92), (-2.71, 84.26),
         (-3.54, 84.08), (-3.88, 83.43)],
    ]
    bed = geo.Polygon(nw + north + ne + shops + east + church + se + sw + drive + west, refuges)
    verge = geo.union_all([geo.Polygon(q) for q in islands + refuges])
    lawns = geo.union_all([
        geo.box(-45.88, -3.84, -26.55, -2.66),
        geo.Polygon([(-.12, -58.27), (-1.16, -69.84), (-2.48, -80.74), (-1.14, -90.4),
                     (-.43, -94.85), (.5, -82.01), (1.02, -58.38)]),
        geo.Polygon([(99.38, -1.33), (118.46, -1.78), (129.63, -1.91),
                     (129.63, -.99), (115.97, .46), (99.38, .4)]),
    ])
    median = verge.difference(lawns)
    school_edge = np.array([-3605, -1787.27])
    walks = [
        geo.Polygon(nw[:11] + [(-13.52, -27.55), p['nwp'][1], p['nwp'][0],
                   (-15.05, -27.6), (-26.04, -25.93), (-41.1, -22.18), (-51.49, -19.29),
                   p['wnp'][0], p['wnp'][1], (school_edge - origin) @ axes.T]),
        geo.Polygon(ne[4:13] + [(31.63, -9.18), (31.63, -12.16), (84.52, -12.38),
                   (84.58, -14.32), (30.38, -14.13), (26.66, -15.11), (23.23, -17.19),
                   (18.74, -20.27), (16.59, -29.77), (14.69, -29.77), p['nep'][1], p['nep'][0],
                   (12.87, -29.77), (8.35, -29.77)]),
        geo.Polygon([(91.03, -14.3), p['enp'][0], p['enp'][1], (91.03, -12.32)]),
        geo.box(55, -12.54, 64.66, -9.18),
        geo.Polygon([(90.53, 9.09), p['esp'][0], p['esp'][1], (90.53, 10.98)]),
        geo.Polygon(se[10:17] + [(12.75, 15.98), p['sep'][0], p['sep'][1],
                   (14.44, 16.1), (16.15, 13.07), (19.23, 11.11), (22.46, 10.91),
                   (84.7, 10.91), (84.7, 8.97), (23.83, 8.99)]),
        geo.Polygon([p['trail'][0], (76.41, 10.71), (78.34, 10.7), p['trail'][1]]),
        geo.box(56.5, 6.19, 65.6, 9.22),
        geo.Polygon([p['swp'][1], (-13.48, 23.19), (-13.91, 18.68)] + sw[6:15] + [
                   (-53.58, 15.1), p['side_e'][0], p['side_e'][1], (-51.61, 14.57),
                   (-49.61, 12.96), (-46.62, 12.17), (-24.06, 12.17), (-21.53, 12.95),
                   (-19.08, 14.74), (-16.63, 17.42), (-15.46, 21.25), p['swp'][0]]),
        geo.Polygon(drive[2:-1] + [p['wsp'][1], (-67.21, 12.32), (-66.58, 13.73),
                   p['side_w'][0], p['side_w'][1], (-65.48, 14.42)]),
    ]
    walk = geo.union_all(walks).difference(bed)
    curb = geo.union_all([geo.LineString(edge) for edge in edges])
    divider = geo.union_all([geo.LineString(edge) for edge in islands] +
                             [geo.Polygon(r).boundary for r in refuges])
    return bed, walk, median, curb, divider


def line(points, width=.117):
    return geo.LineString(points).buffer(width / 2, cap_style='flat', join_style='mitre')


def turn(x, z, dx, dz, side):
    t = np.array([dx, dz])
    r = normal(t) * side
    return geo.Polygon([(x, z) + a*t + b*r for a, b in [
        (-1.44, -.14), (-.43, -.14), (-.09, -.07), (.21, .17),
        (.34, .43), (.88, .04), (.44, 1.22), (-.55, .36),
        (.08, .5), (-.06, .22), (-.4, .14), (-1.44, .14),
    ]])


def markings():
    white = []

    def dash(a, b, count, fraction=.51):
        step = np.subtract(b, a) / count
        for i in range(count):
            white.append(line([a + step*i, a + step*(i + fraction)], .147))

    # Through lanes, bicycle lanes and turn pockets.
    for points in [
        [(-68, -9.31), (-52, -8.02), (-21.41, -8.02)],
        [(-69, 5.22), (-67.25, 5.43)], [(-49.72, 1.03), (-21.24, 1.03)],
        [(-49.4, 4.12), (-21.24, 4.12)], [(-49.4, 5.73), (-21.24, 5.73)],
        [(-68.93, 7.28), (-62.96, 7.51)],
        [(20.4, -7.18), (78.44, -7.18)], [(91, -7.28), (125.76, -6.46)],
        [(22, 4.69), (79.04, 4.41)], [(90.48, 4.43), (129.3, 4.78)],
        [(63.14, .39), (76.81, .39)], [(124.52, -6.56), (131.63, -7.39)],
        [(124.53, -6.55), (131.6, -6.39)],
        [(-6.05, -21.71), (-6.07, -72.97)], [(-3.47, -21.71), (-3.5, -48.1)],
        [(5.52, -19.82), (5.26, -84.1)],
        [(-8.41, 25.95), (-8.52, 73.72), (-7.03, 90.76)],
        [(1.83, 19.8), (1.73, 48.05), (1.06, 85.12)],
        [(5.19, 19.8), (5.14, 45)], [(6.81, 19.8), (6.72, 45), (5.99, 82)],
    ]:
        white.append(line(points))
    for t in (4.12, 5.73):
        dash((-66.65, t-.18), (-49.4, t), 7)
    dash((20.46, -3.61), (55.84, -3.61), 8, .65)
    dash((63.14, .39), (46.86, .39), 5, .54)
    dash((5.14, 45), (4.19, 82.62), 10)
    dash((1.06, 85.12), (.53, 102), 4)
    for x in (127.47, 131):
        white.append(line([(x, -6.54), (x + .78, -6.95)]))
    for x in (27.36, 98.98):
        white.append(line([(x - .92, 5.36), (x, 5.1), (x + .92, 5.36),
                           (x, 5.62), (x - .92, 5.36)]))
    for z in (28.99, 47.68, 81.3):
        white.append(turn(.17 if z < 50 else -.26, z, 0, -1, -1))
    for z in (28.99, 47.68):
        white.append(turn(8.31, z, 0, -1, 1))
    white.extend([turn(-33.29, -.31, 1, 0, -1), turn(-33.29, 7.28, 1, 0, 1),
                  turn(-1.68, -29.81, 0, 1, -1), turn(69.98, -1.27, 1, 0, -1)])
    for a, b in [
        ((-21.54, -2.03), (-21.33, 9.55)), ((20.21, -8.94), (20.21, -.47)),
        ((-7.79, -21.75), (.14, -21.75)), ((-1.08, 19.75), (10.48, 19.75)),
        ((-60.83, 13.47), (-55.02, 13.47)),
    ]:
        white.append(line([a, b], .63))
    return white


def surfaces(ends):
    bed, walk, median, curb, divider = pavement(ends)
    crossings = [
        [(-15.42, -13.94), (15.33, -14.25), (15.33, 10.6), (-15.76, 13.18), (-15.42, -13.94)],
        [(-12.14, -11.08), (12.43, -11.25), (12.43, 8.98), (-12.64, 11.42), (-12.14, -11.08)],
    ]
    bars = markings()
    bars.extend(line(q, .16) for q in crossings)
    gaps = [
        [(-25, -12.6), (25, -12.6)], [(13.81, -22), (13.81, 24)],
        [(-25, 14.12), (25, 9.84)], [(-13.85, -23), (-13.85, 25)],
        [(-70, 12.03), (-49, 12.03)], [(78, -13.31), (100, -13.31)],
        [(78, 9.95), (100, 9.95)],
    ]
    tactile = geo.union_all([line(q, .61) for q in [
        [(-16.23, -12.73), (-14.17, -14.47)], [(12.94, -14.55), (15.24, -12.65)],
        [(-16.11, 13.48), (-14.24, 15.52)], [(14.22, 12.61), (16.14, 10.51)],
        [(-64.63, 10.89), (-63.4, 12.89)], [(-53.38, 14.02), (-51.18, 11.42)],
    ]]).intersection(walk)
    outer = curb.difference(geo.union_all([line(a, 3.64) for a in gaps]))
    gutter = curb.buffer(.39, cap_style='flat', join_style='mitre').intersection(bed)
    lip = outer.union(divider).buffer(.085, cap_style='flat', join_style='mitre')
    yellow = geo.union_all([
        divider.buffer(.22, cap_style='flat', join_style='mitre').intersection(bed),
        line([(-2.8, 84.39), (-.79, 104.7), (-.68, 113.75)], .13),
    ])
    white = geo.union_all(bars).intersection(bed).difference(yellow.buffer(.05))
    return {0: bed, 1: walk, 2: gutter, 3: lip, 4: white, 5: yellow, 11: tactile, 12: median}


def apply(result, encode):
    layers = {i: world(p) for i, p in surfaces(approaches(result)).items()}
    clear = geo.union_all([layers[i] for i in (0, 1, 12)]).buffer(2.33, quad_segs=4)
    step = np.arange(-1, 135) * 3 + 1.5
    for key in ('-10_-5', '-9_-5'):
        x, z = tile_origin(key, 400)
        tile = result[key]
        cell = geo.box(x, z, x + 400, z + 400)
        while len(tile['surfaces']) <= max(layers):
            tile['surfaces'].append([])
        for i, shape in layers.items():
            if i in (0, 1, 12):
                rows = matched_edges(shape.intersection(cell), x, z)
            else:
                rows = encode(geo.set_precision(shape, .02).intersection(cell), x, z)
            tile['surfaces'][i].extend(rows)
        for u, v in [(31.51, 5.41), (103.34, 5.52)]:
            a, b = origin + (u, v) @ axes
            if x <= a < x + 400 and z <= b < z + 400:
                tile.setdefault("cycles", []).append([round(100 * (a - x)), round(100 * (b - z)),
                                                       round(c * 1000), round(-s * 1000), 0])
        busy = geo.intersects_xy(clear, x + step[None, :], z + step[:, None]).ravel()
        for a, b in np.array(tile["verge"]).reshape(-1, 2):
            busy[a:b] = True
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
