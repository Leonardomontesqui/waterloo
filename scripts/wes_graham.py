"""Wes Graham Way, Hagey to Research & Technology station.
Waterloo 2024 orthophoto layer 44, GRT stop and station surveys.
"""

from math import cos, radians, sin

import shapely as geo
from boardwalk_north import Boardwalk
from king_street import Encoder, Survey, empty_tile
from street_rails import clip_way
from university_avenue import strip

# Metres across and along the north leg, positive towards the bend.
WES = Survey(398.56, -1153.11, -sin(.28278), cos(.28278))
point = WES.point
EDGES = (-9.38, -7.2, -5.48, -3.52, 0, 3.52, 5.48, 7.16, 9.87)


def profile(x, z):
    return [(x, z+s) for s in EDGES]


def arc(angle, shift):
    a = radians(angle)
    return [(360.84 + (34.6+shift+s)*sin(a), -1139.7 + (34.6+shift+s)*cos(a))
            for s in EDGES]


def trace(rows, i):
    return [row[i] for row in rows]


def band(rows, i, j):
    return geo.Polygon(trace(rows, i) + trace(rows[::-1], j))


def strip_at(width, *points):
    return strip([point(*a) for a in points], width)


def patch(*points):
    return geo.Polygon([point(*a) for a in points])


class WesGraham(Boardwalk):
    def surfaces(self, district, zone, drives, paths):
        layers = super().surfaces(district, zone, drives, paths)
        # Flush warning plates beyond the bike stripes, at the two drop curbs.
        layers[11] = self.world(geo.union_all([
            strip_at(.65, (-5.89, 28.13), (-6.45, 31.07)),
            strip_at(.65, (5.94, 28.21), (6.34, 31.09)),
        ]))
        return layers


def bend(p: Survey):
    straight = [
        [(110, z) for z in (-1116.12, -1113.92, -1112.04, -1110.18, -1106.64,
                            -1103.22, -1101.48, -1099.68, -1097.04)],
        profile(146, -1106.29), profile(221, -1105.99), profile(291, -1105.39),
        profile(333, -1105.2), profile(360.84, -1104.99),
    ]
    rows = straight + [arc(*a) for a in [
        (6, .23), (12, .35), (18, .42), (24, .41), (30, .29), (36, .08),
        (42, -.21), (48, -.55), (54, -.93), (60, -1.31),
    ]]
    # The station model includes both boarding slabs and the Laurel Trail
    # forks. The curbs below follow the edges of the existing concrete.
    north = [
        [point(u, s) for u in across]
        for s, *across in [
            (28.39, -5.32, -3.34, .16, 3.62, 4.98),
            (23.04, -5.22, -3.18, .34, 3.86, 5.78),
            (19.15, -4.83, -3.21, .33, 3.85, 5.78),
            (15.52, -3.86, -3.24, .28, 3.80, 5.74),
            (12.8, -3.78, -3.29, .22, 3.74, 5.68),
            (6, -3.79, -3.37, .14, 3.66, 5.45),
            (1.93, -3.79, -3.42, .09, 3.61, 4.77),
            (-1.53, -4.50, -3.45, .06, 3.58, 4.22),
            (-6.8, -5.51, -3.5, .01, 3.53, 4.22),
            (-13.41, -5.64, -3.61, -.09, 3.43, 4.21),
            (-19.3, -5.7, -3.7, -.18, 3.34, 5.09),
            (-24, -5.75, -3.75, -.23, 3.29, 5.29),
            (-40, -5.81, -3.82, -.3, 3.22, 5.21),
            (-53, -5.55, -3.64, -.1, 3.44, 5.36),
            (-63, -5.35, -3.47, .1, 3.66, 5.55),
        ]
    ]
    lane = [row[2:7] for row in rows] + north + [
        [(x, -1220) for x in (412.50, 414.47, 418.17, 421.88, 423.86)]
    ]
    p.bed = band(lane, 0, 4)
    p.divide(*trace(lane, 2), (418.22, -1220.2))
    p.line(*trace(lane[:len(rows)+1], 1), width=.11)
    p.line(*trace(lane[len(rows)+8:], 1), (414.53, -1220.2), width=.13)
    p.line(*trace(lane[:len(rows)+5], 3), width=.11)
    p.line(*trace(lane[len(rows)+10:], 3), (421.94, -1220.2), width=.13)
    p.entries += [
        strip_at(1.5, (-3.97, 1.68), (-3.96, 15.77)),
        strip_at(1.5, (4.17, -13.68), (4.24, -1.26)),
        strip_at(4.18, (-8.51, 29.7), (8.89, 30.51)),
    ]
    # Keep the existing 2.2 m walk between the two halves of the west
    # boarding pad. Its vertices also anchor the north and south returns.
    p.walk = geo.union_all([
        band(rows[:-1], 0, 1),
        geo.Polygon([rows[-2][0], point(-9.62, 29.67), point(-7.39, 29.69), rows[-2][1]]),
        geo.Polygon([(391.74, -1163.02), (393.86, -1162.4), point(-7.26, -21),
                     point(-7.67, -53), (409.92, -1220), (407.38, -1220),
                     point(-9.83, -53), point(-9.44, -21)]),
        patch((-7.39, 27.92), (-5.02, 27.94), (-5.04, 31.38), (-7.84, 31.35), (-7.39, 29.69)),
    ])
    south = band(rows, 7, 8)
    trail = geo.union_all([
        south,
        geo.Polygon([rows[-1][7], point(7.18, 30.52), point(7.49, 28.66),
                     point(7.48, 27.38), point(7.41, 16.37), point(7.27, 4.65),
                     point(9.48, 4.63), point(9.49, 7.82), point(10.69, 9.02),
                     point(10.73, 17.06), point(9.7, 26.43), point(9.71, 28.74),
                     point(9.71, 28.93), point(9.61, 29.47), rows[-1][8]]),
        patch((4.8, 28.64), (5.5, 28.64), (5.49, 29.75), (6.05, 31.04),
              (7.24, 30.48), (7.05, 31.38), (5.02, 31.66)),
        strip_at(.08, (-9.31, -7.61), (-7.11, -7.60)),
        strip_at(.08, (-9.62, 29.66), (-7.4, 29.68), (-7.37, 27.92)),
        geo.Polygon([point(7.15, -18.43), point(10.17, -18.37), point(10.04, -28),
                     point(9.79, -57), (427.14, -1220), (424.84, -1220),
                     point(6.12, -57), point(6.32, -28)]),
    ])
    p.divide(*[point(u, v) for u, v in [(7.98, -64), (8.05, -53), (8.18, -35), (8.38, -18.53)]])
    p.stamp(*point(9.21, -20.38), -WES.v, -WES.u, False)
    return trail


def evolv(p: Survey, trail):
    # North entrance to the evolv1 parking aisle. The public path
    # continues across the apron and joins the building's west terrace.
    mouth = geo.Polygon([
        (212.63, -1101.21), (214.38, -1100.44), (218.28, -1099.64),
        (221.4, -1098.21), (223.10, -1096.03), (223.75, -1093.66),
        (223.46, -1087.56), (226.04, -1086.54), (230.58, -1086.54),
        (232.51, -1087.56), (233.07, -1093.71), (233.84, -1096.31),
        (235.41, -1098.26), (238.22, -1099.64), (242.68, -1100.23),
        (243.51, -1101.65),
    ])
    p.bed = geo.union_all([p.bed, trail, mouth])
    p.entries.append(trail.buffer(.12, quad_segs=2))
    for x, direction in [(225.66, 1), (230.08, -1)]:
        for z in (-1091, -1088.46):
            p.white.append(geo.Polygon([(x+u, z+direction*v) for u, v in [
                (-.074, -.38), (.074, -.38), (.074, .04), (.18, .04),
                (0, .38), (-.18, .04), (-.074, .04),
            ]]))
    p.walk = geo.union_all([
        p.walk,
        geo.Polygon([(238.19, -1096.89), (240.68, -1096.89), (240.65, -1093.18),
                     (248.74, -1093.12), (248.74, -1090.66), (238.15, -1090.74)]),
        geo.Polygon([(248.72, -1096.91), (353.36, -1096.12), (353.36, -1094.54),
                     (322.92, -1094.69), (316.12, -1094.69), (248.72, -1094.94)]),
        strip([(360.08, -1095.31), (360.29, -1091.36), (361.58, -1087.62),
               (363.22, -1083.87)], 3.46),
        geo.Polygon([(371.76, -1096.96), (372.32, -1094.65), (373.31, -1093.12),
                     (374.46, -1092.05), (375.99, -1091.48), (378.20, -1091.22),
                     (380.15, -1091.65), (381.48, -1092.65), (382.46, -1094.34),
                     (383.8, -1096.12), (385.69, -1097.91), (387.65, -1098.74),
                     (388.42, -1099.69), (389.13, -1101.46), (389.06, -1102.76),
                     (387.78, -1104.88), (384.72, -1102.89), (378.78, -1099.16)]),
    ])


def apply(scene: dict, district: object, result: dict, encode: Encoder) -> None:
    p = WesGraham(0, 0, 0, 1)
    trail = bend(p)
    evolv(p, trail)
    p.zone = geo.union_all([p.bed, p.walk, geo.box(110, -1120, 360, -1092),
                            strip_at(21, (0, -33), (0, 31)),
                            geo.box(219, -1099, 236, -1086.55)]).buffer(2.27, quad_segs=3)
    p.extent = geo.box(110, -1240, 446, -1050)
    p.zone = p.zone.intersection(geo.box(110, -1220, 446, -1080))
    tiles = {}
    for k in ("0_-3", "1_-3", "1_-4"):
        if k not in scene["tiles"]:
            continue
        tile = scene["tiles"][k]
        tiles[k] = {"r": [], "ids": []}
        for row, way in zip(tile["r"], tile["ids"]):
            if way == 187698475:
                continue
            if way == 2892079395:
                line = geo.LineString([(x/10, z/10-1200) for x, z in zip(row[1::2], row[2::2])])
                clip_way(result.setdefault(k, empty_tile()), way, line, geo.box(213, -1110, 243, -1086.55), 0, -1200)
                continue
            tiles[k]["r"].append(row)
            tiles[k]["ids"].append(way)
    p.apply({**scene, "tiles": tiles}, district, result, encode)
