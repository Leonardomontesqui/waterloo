"""Laurelwood Drive at Laurel Heights. Curb lines, refuges and crossings
on the route 13 turnaround traced from Waterloo Public Imagery Current.
"""

import json
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import matched_edges, normal
from king_street import empty_tile, tile_origin
from street_rails import clip_way


def approaches(result):
    limit = geo.Polygon([
        (-3811, -1772.8), (-3733, -1772.8), (-3616, -1794), (-3616, -1749),
        (-3740, -1727), (-3740, -1680), (-3772, -1680), (-3772, -1735), (-3811, -1735),
    ])
    widths = {3: 8, 4: 7, 5: 4.5, 7: 2.2}
    caps = {}
    for key in ("-10_-5", "-9_-5"):
        x, z = tile_origin(key, 400)
        tile = result.setdefault(key, empty_tile())
        for row in json.loads(Path(f"public/city/t/{key}.json").read_text())["r"]:
            axis = geo.LineString(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
            code = way_id(row)
            area = limit
            if code == 4173636019:
                area = geo.box(-3740, -1800, -3601, -1750)
            elif code == 2840789519:
                area = geo.box(-3750, -1770, -3613.8, -1720)
            # School parking and frontage walk are replaced by the forecourt.
            if code in (2414491759, 3623664999) or area.covers(axis):
                tile["ways"].append([code, round(widths[row[0]] * 100)])
            elif area.intersects(axis):
                clip_way(tile, code, axis, area, x, z)
                tail = np.array(tile["tails"][code][0]).reshape(-1, 2) / 10 + (x, z)
                a, b = tail[:2] if area.covers(geo.Point(axis.coords[0])) else tail[::-1][:2]
                v = normal(b - a) * (widths[row[0]] / 2) / np.linalg.norm(b - a)
                caps[code] = sorted([a - v, a + v], key=lambda p: p[np.argmax(abs(v))])
    return caps


def frontage(x, t):
    return x, t - .205 * (x + 3740)


def strip(points, width):
    return geo.LineString(points).buffer(width / 2, cap_style="flat", join_style="mitre")


def surfaces(cap):
    nw, ne = cap[3635926167], cap[3325250627]
    sw, se = cap[3201602675], cap[977085343]
    south = cap[4170606439]
    north = [
        nw[0], (-3796, -1759.05), (-3784.51, -1758.56), (-3781.35, -1758.42), (-3777.12, -1758.19),
        (-3773.88, -1758.81), (-3771.73, -1760.04), (-3768.81, -1763.5),
        (-3764.88, -1766.73), (-3759.88, -1768.65), (-3754.81, -1769.27),
        (-3749.73, -1768.65), (-3744.96, -1766.73), (-3741.42, -1763.88),
        (-3738.65, -1761.04), (-3736.73, -1759.96), (-3734.58, -1759.42),
        (-3732.65, -1759.27), frontage(-3729, -1757.72), frontage(-3712, -1757.88),
        frontage(-3708, -1757.84), frontage(-3705, -1757.72), frontage(-3640, -1757.72), ne[0],
    ]
    west = [
        sw[1], (-3796, -1744.15), (-3785.74, -1743.64), (-3781.5, -1743.42), (-3777.81, -1743.19),
        (-3775.65, -1742.73), (-3774.04, -1741.96), (-3772.65, -1740.73),
        (-3770.65, -1737.88), (-3767.81, -1735.19), (-3763.73, -1732.42),
        (-3761.81, -1731.04), (-3760.73, -1729.35), (-3760.5, -1727.65),
        (-3760.73, -1722.88), (-3761.04, -1719.96), (-3762.38, -1694), south[0],
    ]
    east = [
        south[1], (-3753.14, -1694), (-3751.88, -1719.81), (-3751.65, -1722.96),
        (-3751.35, -1725.42), (-3750.5, -1727.96), (-3749.5, -1729.5),
        (-3747.42, -1731.42), (-3743.65, -1734.12), (-3739.19, -1738.96),
        (-3736.73, -1740.5), (-3734.73, -1741.12), (-3730.19, -1741.96),
        frontage(-3725, -1740.14), frontage(-3640, -1740.14), se[1],
    ]
    school_median = [
        ne[1], frontage(-3635, -1753.08), frontage(-3709, -1753.08),
        frontage(-3728, -1752.54), (-3734.42, -1753.72),
        (-3735.12, -1753.31), (-3735.5, -1752.73), (-3735.27, -1750.27),
        (-3734.9, -1749.63), (-3734.19, -1749.42), frontage(-3729, -1748.35),
        frontage(-3635, -1748.35), se[0],
    ]
    west_median = [
        sw[0], (-3806, -1750.79), (-3786.35, -1749.73), (-3775.27, -1749.12),
        (-3774.81, -1749.58), (-3774.58, -1751.73), (-3774.88, -1752.04),
        (-3783.88, -1752.35), (-3806, -1753.31), nw[1],
    ]
    centre = geo.Point(-3754.73, -1749.54)
    apron = centre.buffer(10.7, quad_segs=13)
    lawn = centre.buffer(7.45, quad_segs=12)
    bed = geo.Polygon(north + school_median + east[::-1] + west[::-1] + west_median, [apron.exterior])

    nw_path, ne_path = cap[1595628311], cap[4173636019]
    sw_path, se_path = cap[2310591023], cap[2840789519]
    park_n, park_s = cap[2093293643], cap[1753869047]
    south_w, south_e = cap[3440376771], cap[2637207579]
    # Keep the back of the walk coincident with the school's two aprons.
    school = geo.Polygon(north[2:] + [
        (-3605, -1787.27), ne_path[1], ne_path[0],
        (-3605, -1789.53), (-3733, -1763.29), (-3734.28, -1763.21),
        (-3735.42, -1763.42), (-3737.12, -1764.58), (-3739.27, -1767.12),
        (-3741.88, -1769.12), (-3745.73, -1770.96), (-3749.58, -1772.65),
        (-3754.58, -1773.04), (-3758.88, -1772.65), (-3761.81, -1771.88),
        (-3767.19, -1769.58), (-3771.65, -1765.88), (-3775.88, -1761.19),
        (-3779.96, -1761.42), park_n[1], park_n[0], (-3782.98, -1761.57),
        nw_path[0], nw_path[1], (-3794, -1760.64), (-3784.45, -1759.99),
    ])
    square = geo.Polygon(west[2:] + [
        (-3764.21, -1693), south_w[1], south_w[0], (-3766.87, -1694),
        (-3766.4, -1706.45), (-3767.65, -1714.88), (-3770.56, -1715.61),
        (-3779.83, -1720.52), (-3782.8, -1725.4), (-3783.21, -1729.18),
        park_s[1], park_s[0], (-3785.96, -1739.65),
        (-3786.78, -1740.56), sw_path[1], sw_path[0], (-3795, -1742.56),
        (-3785.77, -1742.12),
    ])
    houses = geo.Polygon(east + [
        se_path[0] * .8 + se_path[1] * .2, se_path[1], frontage(-3640, -1737.12),
        frontage(-3730, -1737.12), (-3735.12, -1737.96), (-3738.35, -1736.35),
        (-3740.42, -1733.5), (-3743.58, -1730.65), (-3746.42, -1728.42),
        (-3747.96, -1727.04), (-3748.65, -1725.27), (-3748.88, -1720.96),
        (-3750.1, -1694), south_e[1], south_e[0], (-3751.33, -1694),
    ])
    planters = geo.union_all([
        strip([(-3781.38, -1730.72), (-3776.72, -1724.91)], 2.38),
        strip([(-3774.52, -1720.75), (-3768.32, -1717.74)], 2.46),
    ])
    walk = geo.union_all([school, square.difference(planters), houses])
    gardens = geo.union_all([
        geo.Polygon([frontage(-3726.9, -1752.36), frontage(-3709, -1752.88),
                     frontage(-3636.55, -1752.88),
                     frontage(-3635.66, -1748.55), frontage(-3726.01, -1748.55)]),
        geo.Polygon([(-3805.61, -1753.1), (-3785.55, -1752.22),
                     (-3785.74, -1749.89), (-3805.74, -1750.97)]),
    ])
    refuge = geo.union_all([geo.Polygon(school_median), geo.Polygon(west_median)]).difference(gardens)
    white, tactile, yellow = [], [], []
    crossings = [
        [(-3781.27, -1760.4), (-3782.2, -1741.75)],
        [(-3733.34, -1761.16), (-3729.07, -1740.33)],
        [(-3762.33, -1721.88), (-3750.11, -1721.25)],
    ]
    for line in crossings:
        for span in geo.get_parts(geo.LineString(line).intersection(bed)):
            zebra(span, white, tactile)

    cuts = [strip(line, 3.63) for line in crossings]
    for a, b in [(-3722.965, -3716.509), (-3650.577, -3641.309)]:
        cuts.append(geo.Polygon([
            frontage(a, -1761.86), frontage(b, -1761.86),
            frontage(b + 1.8, -1757.08), frontage(a - 1, -1757.08),
        ]))
    curb = geo.union_all([geo.LineString(edge) for edge in (north, east, west)])
    centreline = geo.union_all([geo.LineString(edge) for edge in (school_median, west_median)])
    openings = geo.union_all(cuts)
    lip = geo.union_all([curb, centreline, apron.boundary, lawn.boundary, planters.boundary])
    lip = lip.difference(openings)
    gutter = curb.buffer(.4, cap_style="flat", join_style="mitre").intersection(bed)
    yellow.append(centreline.buffer(.27, cap_style="flat", join_style="mitre").intersection(bed))

    road_paint(white, yellow)
    warning = geo.union_all(tactile).intersection(walk.union(refuge))
    divider = geo.union_all(yellow).intersection(bed)
    lines = geo.union_all(white).intersection(bed).difference(divider.buffer(.04))
    return {
        0: bed, 1: walk, 2: gutter, 3: lip.buffer(.088, cap_style="flat", join_style="mitre"),
        4: lines, 5: divider, 11: warning, 12: refuge.union(apron.difference(lawn)), 13: planters,
    }


def zebra(span, white, tactile):
    a, b = np.array(span.coords)
    t = (b - a) / span.length
    n = normal(t)

    def bar(centre, width, length):
        return strip([centre - n * length / 2, centre + n * length / 2], width)

    count = round((span.length - .5) / 1.18)
    spacing = (span.length - .5) / count
    for i in range(count):
        white.append(bar(a + t * (.25 + (i + .5) * spacing), .56, 2.68))
    tactile.extend([bar(a - t * .58, .56, 2.62), bar(b + t * .58, .56, 2.62)])


def road_paint(white, yellow):
    def teeth(a, b, count, side):
        t = np.subtract(b, a) / count
        arrow = normal(t) / np.linalg.norm(t) * side * .83
        for i in range(count):
            p = a + (i + .5) * t
            white.append(geo.Polygon([p - t * .3, p + t * .3, p + arrow]))

    teeth((-3775.11, -1757.91), (-3775.4, -1752.44), 5, -1)
    teeth((-3788.91, -1749.39), (-3789.22, -1743.86), 5, 1)
    teeth((-3725.67, -1760.39), (-3724.71, -1755.76), 4, -1)
    teeth((-3734.66, -1749.08), (-3735.12, -1741.79), 7, 1)
    teeth((-3756.12, -1714.53), (-3751.92, -1714.32), 4, 1)
    teeth((-3760.69, -1729.02), (-3757.87, -1729.86), 3, -1)
    for a, b, count in [
        ((-3774.45, -1748.84), (-3773.01, -1741.95), 4),
        ((-3739.08, -1760.63), (-3735.77, -1753.86), 4),
        ((-3752.89, -1730.48), (-3746.84, -1731.94), 3),
    ]:
        t = np.subtract(b, a) / count
        for i in range(count):
            white.append(strip([a + (i + .17) * t, a + (i + .7) * t], .2))

    splitter = geo.Polygon([
        (-3757.76, -1730.34), (-3753.41, -1730.42), (-3755.18, -1726.78),
        (-3755.92, -1724.11), (-3756.51, -1727.19),
    ])
    yellow.append(splitter.boundary.buffer(.075, join_style="mitre"))
    for x in np.arange(-3760.6, -3753.5, 1.05):
        yellow.append(strip([(x, -1724), (x + 4.5, -1730.5)], .14).intersection(splitter))
    yellow.append(strip([(-3756.3, -1714.46), (-3757.08, -1698.42)], .117))

    # Buffered cycling lanes taper out before each pedestrian crossing.
    white.append(strip([frontage(-3727, -1756.51), frontage(-3640, -1756.51),
                        (-3618.8, -1782.92)], .107))
    for a, b, c, d, count in [
        (frontage(-3726, -1743.19), frontage(-3630, -1743.19),
         frontage(-3726, -1742.42), frontage(-3630, -1742.42), 20),
        ((-3809.1, -1758.17), (-3784.33, -1757.02), (-3809.1, -1757.42), (-3784.33, -1756.27), 5),
        ((-3809.1, -1747.56), (-3789.31, -1746.42), (-3809.1, -1746.85), (-3789.31, -1745.71), 4),
    ]:
        white.extend([strip([a, b], .107), strip([c, d], .107)])
        t, h = np.subtract(b, a) / count, np.subtract(d, c) / count
        for i in range(count):
            white.append(strip([a + (i + .31) * t, c + (i + .11) * h], .117))


def apply(result, encode):
    layers = surfaces(approaches(result))
    x, z = tile_origin("-10_-5", 400)
    tile = result["-10_-5"]
    trees = [
        (-3756.76, -1749.32, .88), (-3752.95, -1750.42, .79),
        (-3779.05, -1727.82, .78), (-3771.42, -1719.25, .73),
        (-3639.5707, -1797.9872, .58), (-3638.0075, -1790.9486, .63),
        (*frontage(-3717.65, -1750.41), .57), (*frontage(-3709.41, -1750.85), .64),
        (*frontage(-3691.62, -1750.67), .59), (*frontage(-3670.94, -1750.94), .68),
        (*frontage(-3651.85, -1750.76), .61), (*frontage(-3644.12, -1750.85), .54),
    ]
    tile["mallTrees"] = [n for u, v, size in trees
                         for n in (round(50 * (u - x)), round(50 * (v - z)), round(100 * size))]
    while len(tile["surfaces"]) <= max(layers):
        tile["surfaces"].append([])
    for i, shape in layers.items():
        if i in (0, 1, 12):
            rows = matched_edges(shape, x, z)
        else:
            rows = encode(geo.set_precision(shape, .02), x, z)
        tile["surfaces"][i].extend(rows)
    clear = geo.union_all([layers[i] for i in (0, 1, 12)]).buffer(2.33, quad_segs=4)
    step = np.arange(-1, 135) * 3 + 1.5
    busy = geo.intersects_xy(clear, x + step[None, :], z + step[:, None]).ravel()
    tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
