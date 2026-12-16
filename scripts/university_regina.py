"""University Avenue East from the King model to the Weber approach.

Spring 2024 Waterloo municipal orthophoto, University Avenue Class EA
existing conditions and Region of Waterloo GRT stops 2671 and 2786.
"""

import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import base_ribbons, matched_edges
from king_street import Encoder, GRID, Survey, decode, swath, tile_origin
from street_rails import clip_way


# University sections: station, north and south curbs, outside edge of south walk.
UNIVERSITY = [
    (1711, 169.07, 185.65, 189.61),
    (1719, 168.85, 186.06, 189.32),
    (1727, 168.70, 186.51, 189.17),
    (1743, 168.64, 186.83, 189.41),
    (1759, 168.78, 187.07, 189.51),
    (1771, 168.93, 187.31, 189.62),
    (1786, 169.08, 187.41, 189.62),
    (1799, 169.24, 187.08, 189.22),
    (1810, 169.38, 186.62, 189.04),
    (1821, 169.47, 186.11, 188.61),
    (1836, 169.55, 185.22, 188.09),
    (1847, 169.62, 184.90, 187.91),
    (1865, 169.76, 184.30, 187.72),
    (1890, 169.98, 184.46, 187.86),
]

# Regina is oblique and changes bearing across the intersection.
REGINA_NORTH = [
    (98, 1763.02, 1770.84),
    (109, 1758.42, 1768.33),
    (125, 1752.54, 1763.79),
    (140, 1747.54, 1758.88),
    (155, 1742.61, 1754.12),
]
REGINA_SOUTH = [
    (207, 1730.21, 1741.69),
    (221, 1727.68, 1739.05),
    (231, 1726.12, 1736.46),
    (241, 1726.24, 1733.86),
]


def along(rows: list) -> geo.Polygon:
    return geo.Polygon([(x, a) for x, a, b in rows] + [(x, b) for x, a, b in rows[::-1]])


def intersection(p: Survey) -> None:
    # The King GLB ends on an oblique cut shared by the two slabs and road.
    west = [(1707.82, 165.02), (1707.82, 169.2), (1707.74, 185.4), (1707.7, 189.48)]
    nw = [
        west[1], *((x, n) for x, n, s, w in UNIVERSITY[:3]),
        (1730.55, 168.57), (1733.11, 168.04), (1735.17, 167.16), (1736.87, 165.68),
        (1738.47, 163.93), (1740.61, 161), *((l, z) for z, l, r in reversed(REGINA_NORTH)),
    ]
    ne = [
        *((r, z) for z, l, r in REGINA_NORTH), (1752.67, 159.57), (1752.18, 162.53),
        (1752.21, 164.51), (1753.06, 166.33), (1754.51, 167.69), (1756.06, 168.4),
        *((x, n) for x, n, s, w in UNIVERSITY[4:]),
    ]
    se = [
        *((x, s) for x, n, s, w in UNIVERSITY[:3:-1]), (1751.43, 186.96),
        (1749.42, 187.25), (1747.77, 188.03), (1746.24, 189.44), (1744.95, 191.23),
        (1743.76, 195.04), *((r, z) for z, l, r in REGINA_SOUTH),
    ]
    sw = [
        *((l, z) for z, l, r in reversed(REGINA_SOUTH)), (1732.47, 194.38),
        (1732.73, 191.19), (1732.43, 189.75), (1731.64, 188.27), (1730.38, 187.26),
        (1728.66, 186.65), *((x, s) for x, n, s, w in UNIVERSITY[2::-1]), west[2],
    ]
    p.bed = geo.Polygon(nw + ne + se + sw)

    north = along([
        (1707.82, 161.94, 165.02), (1715, 162.06, 164.36), (1732, 162.28, 164.18),
        (1754, 162.63, 164.44), (1778, 162.98, 164.77), (1811, 163.48, 165.16),
        (1843, 163.81, 165.39), (1890, 164.32, 165.90),
    ])
    south = geo.Polygon([west[2], *((x, s) for x, n, s, w in UNIVERSITY[:10]),
                         (1836, 185.22), (1848, 186.15), (1865, 186.13), (1890, 186.20),
                         *((x, w) for x, n, s, w in UNIVERSITY[::-1]), west[3]])
    p.walk = geo.union_all([
        north, south,
        geo.Polygon([west[0], (1707.82, 164.15), (1713.23, 164.12), (1712.39, 166.29),
                     (1710.51, 169.36), west[1]]),
        swath([(99, 1756.34, 1758.66), (116, 1750.77, 1752.71), (139, 1743.12, 1745.24),
               (162.87, 1735.18, 1737.37)]),
        swath([(98, 1773.54, 1775.15), (99, 1773.28, 1775.97), (112, 1768.91, 1771.34), (141, 1759.81, 1761.59),
               (164.22, 1752.39, 1754.19)]),
        swath([(186.47, 1730.01, 1732.84), (194, 1729.24, 1730.91), (215, 1725.42, 1727.06),
               (228, 1723.08, 1724.68), (240, 1720.61, 1722.85)]),
        swath([(186.7, 1746.09, 1748.83), (203, 1744.68, 1746.27), (224, 1740.87, 1742.44),
               (240, 1737.96, 1740.21)]),
        geo.Polygon([(1733, 162.32), (1735.48, 161.43), (1736.76, 159.19),
                     (1745.42, 159.75), (1741.52, 171.72), (1729.17, 171.56),
                     (1728.47, 167.53), (1729.94, 164.06)]),
        geo.Polygon([(1749.42, 159.21), (1754.77, 159.65), (1755.71, 161.6),
                     (1758.18, 162.74), (1761.13, 164.27), (1761.22, 170.54), (1747.46, 171.14)]),
        geo.Polygon([(1728.02, 186.52), (1737.56, 185.19), (1735.57, 192.74), (1732.82, 194.64),
                     (1731.85, 191.96), (1729.71, 190.46), (1727.73, 189.18)]),
        geo.Polygon([(1743.45, 184.52), (1754.22, 185.06), (1754.14, 189.36), (1750.06, 189.75),
                     (1748.41, 191.02), (1747.55, 193.45), (1743.66, 194.25)]),
        geo.box(1784.46, 164.25, 1799.57, 169.66),
        geo.box(1777.94, 189.28, 1779.18, 190.98),
        geo.box(1783.63, 189.12, 1785.27, 192),
        geo.box(1771.61, 189.13, 1773.16, 192),
    ])
    p.zone = geo.Polygon([
        (1707.82, 158), (1726, 158), (1749, 98), (1782, 98), (1763, 158), (1890, 158),
        (1890, 192), (1753, 192), (1746, 241), (1716, 241), (1725, 192), (1707.7, 192),
        *west[::-1],
    ])


def driveways(p: Survey) -> None:
    aprons = []
    for x0, x1, outer, curb in [
        (1764.31, 1772.82, 163.39, 168.87), (1807.17, 1816.55, 164.31, 169.38),
        (1844.71, 1860.53, 164.38, 169.65), (1750.94, 1758.33, 189.19, 187.07),
        (1801.21, 1808.54, 189.18, 186.88), (1817.45, 1824.75, 188.45, 186.12),
        (1835.88, 1845.97, 187.61, 185.08),
    ]:
        z = curb + (1 if curb > outer else -1)
        aprons.append(geo.Polygon([(x0, outer), (x1, outer), (x1+1.32, z), (x0-1.32, z)]))
        p.entries.append(geo.box(x0-1.23, curb-1, x1+1.23, curb+1))
    for corners in [
        [(1729.21, 204.81), (1731.65, 204.48), (1729.66, 217.86), (1727.47, 216.14)],
        [(1724.11, 229.96), (1727.21, 228.54), (1727.16, 237.92), (1722.71, 236.86)],
        [(1740.75, 207.53), (1744.89, 208.78), (1742.91, 219.06), (1738.63, 220.53)],
    ]:
        apron = geo.Polygon(corners)
        aprons.append(apron)
        p.entries.append(apron)
    p.walk = geo.union_all([p.walk, *aprons])


def paint(p: Survey) -> None:
    for a, b in [
        ((1739.37, 164.26), (1752.26, 163.91)),
        ((1731.38, 188.86), (1746.04, 189.34)),
        ((1734.99, 168.15), (1730.72, 186.98)),
        ((1753.42, 166.54), (1748.84, 187.65)),
    ]:
        p.cross(a, b)
    for a, b in [
        ((1729.46, 175.98), (1727.46, 186.13)), ((1755.49, 168.93), (1753.94, 178.32)),
        ((1740.26, 160.53), (1749.42, 160.69)), ((1738.75, 192.18), (1743.83, 192.44)),
    ]:
        p.line(a, b, width=.43)

    p.divide((1707.84, 177.31), (1715.93, 176.18), (1722.54, 175.81), (1729.64, 175.93))
    p.line((1707.84, 180.47), (1718, 179.07), (1728.87, 179.18))
    p.dash((1707.84, 183.62), (1728.11, 182.78))
    p.dash((1707.84, 174.17), (1732.47, 172.47))
    p.turn(1719.51, 177.5, (1, .012))

    p.divide((1753.92, 179.17), (1799.13, 179.61), (1817.34, 178.91), (1835.18, 177.96),
             (1848.26, 177.27), (1864.71, 177.18), (1890, 177.36))
    p.line((1754.51, 176.13), (1802.38, 176.73), (1812.71, 176.96))
    p.dash((1756.02, 172.73), (1806.22, 173.24), (1854.84, 173.55), (1890, 173.84))
    p.dash((1750.93, 183.04), (1799.07, 183.25), (1823.42, 182.22), (1850.32, 180.94), (1890, 180.74))
    p.turn(1763.74, 177.72, (-1, -.012))
    p.turn(1781.91, 177.97, (-1, -.012))

    p.divide((1766.92, 98), (1764.18, 109.71), (1758.72, 128.44), (1748.12, 160.63))
    p.line((1744.43, 160.62), (1751.49, 139.06))
    p.dash((1751.49, 139.06), (1759.83, 113.82))
    p.divide((1737.56, 192.14), (1732.36, 220.23), (1730.08, 241))
    p.line((1740.83, 192.31), (1737.39, 211.42))
    p.dash((1737.39, 211.42), (1733.18, 232.86))
    p.turn(1738.68, 195.31, (.178, -.984))
    p.turn(1736.28, 208.65, (.178, -.984))


def approaches(result: dict, zone: geo.Geometry) -> tuple[geo.Geometry, geo.Geometry]:
    drives, paths = [], []
    collar = geo.union_all([geo.box(1715, 96, 1780, 99.3), geo.box(1715, 239.7, 1745, 242)])
    for key in ("4_-1", "4_0"):
        x, z = tile_origin(key, 400)
        tile = result[key]
        covered = dict(tile["ways"])
        for row in json.loads(Path(f"public/city/t/{key}.json").read_text())["r"]:
            way = way_id(row)
            if row[0] not in (5, 7) or way in covered:
                continue
            line = geo.LineString(np.array(row[1:]).reshape(-1, 2)*.1 + (x, z))
            if not line.intersects(zone):
                continue
            clip_way(tile, way, line, zone, x, z)
            inside = line.intersection(zone)
            if row[0] == 5:
                drives.append(inside.buffer(2.25, cap_style="flat", join_style="mitre"))
            else:
                path = inside.buffer(1.1, cap_style="flat", join_style="mitre")
                paths.append(path if way == 333759671 else path.intersection(collar))
    return geo.union_all(drives, grid_size=GRID), geo.union_all(paths, grid_size=GRID)


def survey() -> Survey:
    p = Survey(0, 0, 0, 1)
    intersection(p)
    driveways(p)
    paint(p)
    return p


def through_edges(points: np.ndarray) -> np.ndarray:
    # The standard survey sets curb strips back 10 cm at exposed ends.
    # These three join other strips, so carry each edge up to the cut.
    x, z = points.T
    x[x > 1889.85] = 1890
    north = z < 98.3
    x[north] += (z[north]-98)*.32
    z[north] = 98
    south = z > 240.7
    x[south] += (z[south]-241)*.18
    z[south] = 241
    return points


def apply(result: dict, encode: Encoder) -> None:
    p = survey()
    zone = p.world(p.zone)
    layers = p.surfaces(SimpleNamespace(ground=geo.Polygon()), zone, *approaches(result, zone))
    joins = geo.extract_unique_points(geo.GeometryCollection(layers[:2]))
    # Leave the King mesh and the straight cut at Weber out of the OSM collar.
    limits = geo.box(1710, 95, 1888, 244)
    raw = [base_ribbons(k, result[k]) for k in ("4_-1", "4_0")]
    outside = [geo.union_all(rows).intersection(limits) for rows in zip(*raw)]
    for i in (0, 1):
        shape = geo.set_precision(geo.snap(layers[i], joins, GRID*.8), 0)
        layers[i] = geo.snap(shape, outside[i], .035).difference(outside[i])
    for i in (2, 3):
        layers[i] = geo.set_precision(geo.transform(layers[i], through_edges), GRID)
    tile = result["4_0"]
    rows = tile["surfaces"]
    for i, layer in enumerate(layers[:6]):
        keep = []
        for row in rows[i]:
            existing = decode([row], 1600, 0)
            if existing.intersects(zone):
                rest = existing.difference(zone)
                if i == 1:
                    rest = geo.set_precision(rest, 0).difference(layer).difference(outside[1])
                    keep.extend(matched_edges(rest, 1600, 0))
                else:
                    keep.extend(encode(rest, 1600, 0))
            else:
                keep.append(row)
        write = matched_edges if i < 2 else encode
        rows[i] = keep + list(write(layer, 1600, 0))
    reserve = layers[0].union(layers[1]).buffer(2.33, quad_segs=4)
    step = np.arange(-1, 135) * 3 + 1.5
    busy = geo.intersects_xy(reserve, 1600+step[None, :], step[:, None]).ravel()
    for a, b in zip(tile["verge"][::2], tile["verge"][1::2]):
        busy[a:b] = True
    tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
