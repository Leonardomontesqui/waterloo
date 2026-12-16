"""The Boardwalk from the terminal's north cut to the Ira Needles approach.
Waterloo 2024 orthophoto (layer 44), in the station's atBoardwalk frame.
"""

from math import cos, hypot, radians, sin

import shapely as geo
from king_central import side_street
from king_street import Encoder, Survey, empty_tile, pair_of_walks, swath, tile_origin
from street_rails import clip_way
from university_avenue import strip


def rounded(shape: geo.Geometry, radius: float = .44) -> geo.Geometry:
    return shape.buffer(-radius, join_style="mitre").buffer(radius, quad_segs=3)


def zebra(p: Survey, a: tuple, b: tuple, count: int, red: bool = True) -> None:
    run = geo.LineString([a, b])
    pitch = run.length / count
    if red:
        p.brick.append(strip((a, b), 3.19))
    for i in range(count):
        s = (i + .5) * pitch
        p.line(run.interpolate(s - pitch*.24).coords[0],
               run.interpolate(s + pitch*.24).coords[0], width=2.52 if red else 3.06)
    p.entries.append(run.buffer(1.72, cap_style="square"))


def yield_marks(p: Survey, a: tuple, b: tuple, count: int) -> None:
    dx, dz = b[0] - a[0], b[1] - a[1]
    length = hypot(dx, dz)
    u, v = dx / length, dz / length
    for i in range(count):
        t = (i + .5) / count
        x, z = a[0] + t * dx, a[1] + t * dz
        p.white.append(geo.Polygon([(x - .25*u, z - .25*v),
                                    (x + .25*u, z + .25*v), (x - .75*v, z + .75*u)]))


def north_gate(p: Survey) -> None:
    # Flared terminal stub and two circulating exits. The neutral concrete
    # truck apron surrounds a planted island, open down to the ground.
    centre = geo.Point(-.44, -692.85)
    stub = swath([
        (-727.32, -5.37, 4.27), (-726.48, -6.66, 5.37), (-724.3, -7.04, 5.62),
        (-716.77, -7.22, 6.36), (-714, -7.9, 7.04), (-711.6, -9.29, 8.2),
        (-707.4, -12.6, 11.2), (-702.6, -16.15, 17.69),
        (-685.43, -17.29, 13.17), (-682.1, -15.43, 9.82),
        (-678.2, -11.84, 7.88), (-675.63, -9.52, 6.84),
        (-673.06, -8.28, 6.07), (-669.17, -7.59, 5.64),
        (-665.67, -7.23, 5.55), (-660.54, -7.04, 5.64), (-655.12, -7.03, 5.68),
    ])
    east = side_street([
        (2, -718, -665.22), (5.69, -717.8, -665.5), (6.56, -714.23, -669.4),
        (7.52, -711.73, -672.26), (9.85, -708.4, -675.83), (12.71, -705.11, -678.63),
        (16.52, -701.98, -680.64), (20.65, -699.73, -682.29),
        (24.79, -698.13, -683.02), (28.41, -697.21, -683.02),
        (33.7, -696.36, -682.33), (52.7, -693.88, -679.35),
        (72, -691.51, -676.44),
    ])
    outline = geo.union_all([stub, east, centre.buffer(18.73, quad_segs=19)])
    garden = centre.buffer(7.64, quad_segs=15)
    p.bed = p.bed.union(outline.difference(garden))
    p.extra_curbs.append(garden.boundary.buffer(.12, join_style="mitre"))
    p.refuge = geo.union_all([
        centre.buffer(12.58, quad_segs=18).difference(garden),
        rounded(swath([(-722.94, -1.54, .35), (-718.26, -1.75, .54),
                       (-715.05, -2.23, .96), (-710.95, -3.37, 2.29)]), .58),
        rounded(swath([(-674.98, -3.2, 2.06), (-670.52, -2.23, 1.07),
                       (-666.55, -1.7, .59), (-662.89, -1.54, .39)]), .56),
        rounded(geo.box(-1.46, -659.54, .10, -655.73), .65),
        rounded(side_street([(17.21, -694.58, -688.32), (21.48, -693.1, -688.79),
                             (25.74, -691.91, -688.95), (29.55, -691.07, -688.77)]), .62),
        side_street([(32.82, -690.7, -688.31), (45.4, -688.86, -686.77),
                     (58.7, -687.16, -685.46), (72, -685.58, -684.04)]),
    ])
    # Unlike the loop at the shops the outside walks here follow the curbs.
    path = outline.buffer(3.52, quad_segs=4).difference(outline.buffer(1.74, quad_segs=4))
    path = path.intersection(geo.box(-26, -724.92, 31, -658.98))
    p.walk = geo.union_all([
        p.walk, path, geo.box(-10.72, -724.95, 9.11, -723.07),
        geo.box(-10.81, -662.37, 9.73, -660.49),
        strip(((31.81, -700), (29.58, -680.04)), 1.84),
        side_street([(29, -700.64, -698.8), (34.7, -699.75, -697.91),
                     (52.7, -697.45, -695.61), (72, -695.31, -693.47)]),
        side_street([(28.7, -681.18, -679.34), (34.28, -680.44, -678.6),
                     (52.7, -677.51, -675.67), (72, -674.56, -672.72)]),
    ])
    p.entries.extend([geo.box(-12, -725, 10, -722.9), geo.box(71.67, -693, 73, -674)])
    for a, b in [((-6.37, -661.27), (-1.93, -661.27)), ((.69, -661.27), (5.07, -661.27)),
                 ((31.8, -695.99), (31.13, -691.34)), ((30.68, -688), (30, -683.54))]:
        zebra(p, a, b, 5, False)
    for start in (-32, 55):
        arc = [radians(start + i*5.1) for i in range(6)]
        p.dash(*[(centre.x+18.13*cos(a), centre.y+18.13*sin(a)) for a in arc],
               run=.88, pitch=1.92)
    yield_marks(p, (18.43, -694.64), (20.27, -699.05), 7)
    yield_marks(p, (2, -674.34), (6.91, -672.71), 7)


def shops(p: Survey) -> None:
    # The four pedestrian landings are linked diagonally around the circle.
    arms = geo.union_all([
        swath([(-369.4, -6.57, 5.68), (-359.92, -6.39, 5.74),
               (-307, -6.26, 5.91), (-296, -6.47, 6.04)]),
        side_street([(-40, -338.57, -327.64), (-26.8, -338.64, -327.79),
                     (26.63, -337.87, -326.78), (33.68, -337.83, -326.65),
                     (38.51, -337.55, -327.38), (43, -336.52, -328.37)]),
    ])
    circle = arms.union(arms.buffer(20.45, quad_segs=11).buffer(-20.45, quad_segs=11))
    garden = geo.Point(-.31, -333.25).buffer(6.11, quad_segs=15)
    apron = geo.Point(-.31, -333.25).buffer(9.54, quad_segs=16)
    p.bed = p.bed.union(circle.difference(garden))
    p.brick.append(apron.difference(garden))
    p.walk = geo.union_all([
        p.walk,
        strip(((-10.47, -363), (-10.47, -359.76), (-26.99, -343.06),
               (-26.91, -318.9), (-21.44, -318.9), (-10.61, -311.42), (-10.61, -304)), 2.81),
        strip(((9.86, -363), (9.86, -359.78), (26.51, -341.72),
               (26.62, -324.44), (10.03, -306.57), (10.03, -303)), 2.8),
        strip(((-37.86, -343.43), (-26.91, -343.06)), 2.39),
        strip(((-37.96, -318.9), (-26.53, -318.9)), 2.37),
        strip(((26.51, -341.72), (28.6, -342.54), (34.41, -342.81)), 1.58),
        strip(((26.62, -324.44), (34.62, -320.55)), 2.62),
        geo.box(-11, -361.43, 10.7, -358.26), geo.box(-11, -308.2, 10.8, -305.04),
        strip(((-25.21, -346.18), (-26.11, -349.84), (-25.55, -353.6), (-23.17, -356.69),
               (-20.45, -358.49), (-17.33, -359.03), (-13.3, -358.33)), 1.56),
    ])
    splitters = [
        swath([(-373.46, -1.12, .79), (-369.91, -1.27, .89), (-361.34, -1.55, 1.01)]),
        swath([(-357.62, -1.68, 1.08), (-354.2, -2.05, 1.12), (-351.15, -2.97, 1.07)]),
        swath([(-315.12, -1.48, 2.34), (-311.7, -1.53, 1.78), (-308.68, -1.54, 1.45)]),
        swath([(-304.63, -1.55, 1.32), (-292, -1.71, 1.39), (-284, -.26, 1.42)]),
        side_street([(-40, -334.12, -332.25), (-28.8, -334.11, -332.25)]),
        side_street([(-25.01, -333.98, -332.03), (-18.19, -334.01, -330.93)]),
        side_street([(17.87, -334.29, -330.18), (24.68, -333.01, -330.82)]),
        side_street([(28.53, -333.01, -331.23), (37.36, -333.07, -331.31)]),
    ]
    for shape in [apron, *(rounded(island, .52) for island in splitters)]:
        p.extra_curbs.append(shape.boundary.buffer(.122, join_style="mitre"))
        if shape is not apron:
            p.brick.append(shape)
    for a, b in [((-6.15, -359.62), (5.46, -359.17)), ((-6.03, -306.44), (5.65, -306.67)),
                ((-26.94, -338.21), (-26.84, -328.21)), ((26.55, -337.48), (26.61, -327.14))]:
        zebra(p, a, b, 9)


# Side, position at the walk, throat width, slope, tie to the mapped aisle,
# and which entrances carry the red pedestrian paving.
DRIVES = [
    (-1, -633.54, 8.16, .02358, -634.32, False), (1, -633.54, 8.16, -.04579, -634.64, False),
    (-1, -581.18, 7.98, .06010, -581.62, False), (1, -576.82, 8.39, .22102, -575.81, False),
    (-1, -509.12, 8.16, -.00214, -509.79, False), (1, -502.98, 9.57, .22786, -502.05, True),
    (-1, -435.16, 8.86, -.01397, -435.69, True), (1, -384.45, 9.42, -.01067, -384.40, True),
    (-1, -251.09, 7.91, .00694, -252.57, True), (1, -251.11, 10.86, .00694, -252.33, True),
    (-1, -170.68, 8.16, -.01093, -171.51, True), (1, -169.21, 10.92, -.01957, -169.95, True),
    (-1, -110.24, 12.34, .02619, -109.98, True),
]
PADS = [
    (-11.93, -558.8, -6.74, -546), (5.64, -542.3, 11, -532.4),
    (-11.90, -196.7, -6.65, -186.6), (6.16, -211.26, 11.46, -202.17),
]


def street(p: Survey) -> None:
    pieces = [
        swath([
            (-655.32, -7.03, 5.68), (-641, -6.94, 5.71), (-624, -6.78, 5.63),
            (-592, -6.75, 5.64), (-570, -6.74, 5.64), (-524, -6.74, 5.64),
            (-491, -6.63, 5.8), (-438, -6.55, 5.95), (-390, -6.52, 5.81),
            (-369.28, -6.57, 5.68),
        ]),
        swath([
            (-296.1, -6.47, 6.04), (-275, -6.64, 6.14), (-228, -6.65, 6.16),
            (-180, -6.65, 6.16), (-116, -6.71, 6.18), (-105.48, -6.7, 6.14),
            (-99, -6.18, 5.94), (-90, -3.95, 5.2), (-86.98, -3.07, 4.94),
        ]),
    ]
    for side, v, width, slope, end, red in DRIVES:
        half = width / 2
        z = 2.25 / hypot(1, slope)
        lip = 17 * side
        pieces.append(geo.Polygon([
            (0, v-half-10*side*slope), (12*side, v-half+2*side*slope),
            (lip+z*slope, end-z), (lip-z*slope, end+z),
            (12*side, v+half+2*side*slope), (0, v+half-10*side*slope),
        ]))
        p.entries.append(geo.box(lip-.63, end-2.47, lip+.63, end+2.47))
        u = (9.78 if v < -320 else 10.23) if side > 0 else -10.64
        if red:
            p.brick.append(geo.box(u-1.26, v-8.6, u+1.26, v+8.6))
        for x in (u-1.28, u+1.28):
            p.line((x, v-half-1.41), (x, v+half+1.41), width=.117)
        bar = u+side*2.55
        p.line((bar, v+.13*side), (bar, v-side*(half-.34)), width=.46)
        p.entries.append(geo.box(u-1.42, v-half-2.25, u+1.42, v+half+2.25))
    road = geo.union_all(pieces)
    p.bed = road.union(road.buffer(4.19, quad_segs=5).buffer(-4.19, quad_segs=5))
    p.entries.append(geo.box(-5, -87.27, 6, -86.61))

    p.walk = geo.union_all([
        pair_of_walks([
            (-660.94, -11.03, 9.65), (-651.47, -11.93, 9.66), (-645.46, -11.93, 9.66),
            (-637.72, -11.93, 10.74), (-582, -11.93, 11), (-539, -11.93, 11),
            (-520, -11.93, 11),
        ], 2.57),
        swath([(-522, -11.93, -9.36), (-504, -11.86, -9.29), (-440, -11.71, -9.14),
               (-363, -11.82, -9.18)]),
        # West edge of 430. The walk follows the west wall to the portal
        # that turns onto the southern frontage beside the driveway.
        geo.Polygon([(8.43, -520.1), (11, -520.1), (10.98, -517.82),
                     (14.51, -517.09), (13.54, -512.44), (11.02, -509.14),
                     (11.02, -496.8), (8.45, -496.8), (8.45, -510.68), (6.56, -512.94)]),
        swath([(-496.8, 8.45, 11.02), (-421, 8.56, 11.13), (-363, 8.57, 11.14)]),
        pair_of_walks([
            (-304, -11.9, 11.34), (-245, -11.90, 11.46),
            (-180, -11.90, 11.46), (-115, -11.84, 11.51), (-86.88, -11.58, 12.62),
        ], 2.57),
        *(geo.box(*pad) for pad in PADS),
        geo.box(-17.15, -577.38, -10.53, -574.99),
        geo.box(-12, -549.05, 11, -545.96),
        strip(((-11.36, -517.41), (9.41, -512.73)), 2.84),
        geo.box(-11.1, -411.01, 10.56, -407.79),
        strip(((9.77, -377.93), (14.67, -379.91), (17.29, -379.89)), 2.2),
        geo.box(-17.21, -222.11, 12.47, -218.9),
        geo.box(-11.1, -126.94, 11.16, -124.85),
        geo.Polygon([(4.65, -88.31), (6.51, -86.21), (8.25, -87.56), (5.99, -91.29), (4.65, -91.29)]),
    ])
    p.entries.extend(geo.box(x-.32, a-.12, y+.32, b+.12) for x, a, y, b in PADS)


def hatch(p: Survey, points: list) -> None:
    shape = geo.Polygon(points)
    p.yellow.append(shape.boundary.buffer(.064, join_style="mitre"))
    x, z, u, v = shape.bounds
    for t in range(int(z)-1, int(v)+5, 2):
        stripe = strip(((x, t+.61*(u-x)), (u, t)), .135).intersection(shape)
        if stripe.area > .042:
            p.yellow.append(stripe)


def turn_lanes(p: Survey) -> None:
    for v in [-642.6, -587.34, -523.7, -395.78, -386.37, -272.12, -262.31, -190.54, -180.64]:
        p.turn(-.58, v, (0, 1))
    for v in [-623.51, -565.47, -483.6, -473.93, -427.27, -415.64, -240.47, -158.11, -148.03, -100.02]:
        p.turn(.04, v, (0, -1))
    for u, a, b in [
        (-2.21, -654.86, -638.67), (1.17, -628.88, -604.24),
        (-2.23, -616.74, -585.33), (1.21, -569.54, -549.16),
        (-2.2, -545.74, -517.98), (1.38, -490.97, -472.39),
        (1.41, -459.25, -440.58), (1.41, -430.33, -410.91),
        (-2.04, -407.63, -389.19), (-1.91, -286.29, -255.44),
        (1.57, -245.43, -222.3), (-1.83, -208.47, -175.14),
        (1.58, -162.93, -129.38), (1.61, -103.64, -93.2),
    ]:
        p.dash((u, a), (u, b), run=3.02, pitch=6.08)
    for u, a, b in [(-2.21, -647.04, -638.67), (1.16, -629.37, -620.31),
                  (-2.23, -594, -585.34), (1.21, -569.62, -560.76),
                  (-2.2, -526.78, -517.98), (1.38, -491.35, -482.26),
                  (1.4, -430.38, -422.83), (-2.04, -398.06, -389.14),
                  (-1.91, -264.27, -255.44), (1.57, -245.81, -236.62),
                  (-1.83, -184.23, -175.14), (1.58, -163.18, -154.54)]:
        p.line((u, a), (u, b), width=.147)
    for u, a, b in [(1.19, -642.53, -638.88), (-2.29, -629.27, -617.07),
                  (1.2, -596, -582.68), (-2.23, -569.68, -560.68),
                  (1.28, -528.15, -517.91), (-2.21, -491.31, -475.46),
                  (-2.2, -433, -416.06), (1.42, -402.94, -389.73),
                  (1.47, -284.71, -255.18), (-1.92, -244.96, -227.31),
                  (1.57, -208.3, -174.97), (-1.88, -163.5, -132.11)]:
        p.divide((u, a), (u, b))
    p.divide((-2.29, -617.07), (1.2, -596))
    for points in [
        [(-1.55, -655.32), (.28, -655.32), (1.19, -642.53)],
        [(-2.23, -560.68), (-2.23, -549.05), (1.22, -549.05)],
        [(-2.2, -545.86), (1.28, -545.86), (1.28, -528.15)],
        [(-2.21, -475.46), (1.42, -457.9), (1.42, -443.52), (.56, -441.3), (-2.21, -441.3)],
        [(-2.2, -416.06), (-2.2, -410.93), (1.38, -410.93)],
        [(-2.12, -407.65), (1.42, -407.65), (1.42, -402.94)],
        [(-1.88, -132.11), (-1.88, -124.98), (.13, -127.31)],
    ]:
        hatch(p, points)
    p.line((-6.77, -518.31), (1.27, -517.72), width=.58)
    p.line((-2.21, -491.35), (5.96, -491.42), width=.47)
    p.cross((-7.4, -516.54), (6.59, -513.5), "parallel")
    for v in (-547.53, -409.29):
        p.entries.append(geo.box(-10, v-1.73, 9, v+1.73))
        for z in (v-1.48, v+1.48):
            p.dash((-6.7, z), (5.94, z), run=1.04, pitch=1.87)
    p.entries.append(geo.box(-9, -126.97, 9, -124.79))
    for shape in [
        swath([(-227.53, -.47, .04), (-225.38, -1.14, .66), (-222.82, -1.26, 1.31)]),
        swath([(-218.37, -1.38, 1.39), (-212.83, -1.26, 1.31), (-207.17, -.18, .93)]),
    ]:
        island = rounded(shape, .39)
        p.extra_curbs.append(island.boundary.buffer(.111, join_style="mitre"))
        p.brick.append(island)
    zebra(p, (-6.2, -220.36), (5.89, -220.36), 8)
    yield_marks(p, (-1.97, -222.34), (-5.81, -222.34), 3)
    yield_marks(p, (2.69, -218.35), (5.72, -218.35), 2)


class Boardwalk(Survey):
    def surfaces(self, district, zone, drives, paths):
        layers = super().surfaces(district, zone, drives, paths)
        # Keep the angled curb cuts on the same 2 cm grid as the paths.
        layers[0] = geo.snap(layers[0], layers[1], .018)
        return layers


def boulevard() -> Survey:
    p = Boardwalk(-2989.35, 2815.75, .194, 1)
    p.zone = geo.union_all([
        geo.box(-23, -731, 72, -657), geo.box(-13.24, -660, 12.74, -86.88),
        geo.box(10, -521, 14.55, -511), geo.box(-41, -355, 43, -318),
        geo.box(-30, -363, 29, -305), geo.box(-17.21, -223, 12.53, -218),
        geo.box(5, -90, 9, -86.15),
        *(geo.box(min(0, 17.67*side), v-w/2-2.1, max(0, 17.67*side), v+w/2+2.1)
          for side, v, w, _, _, _ in DRIVES),
    ])
    p.extent = p.world(geo.Polygon([(-65, -731), (72, -731), (72, -535), (72, -86.88), (-65, -86.88)]))
    street(p)
    north_gate(p)
    shops(p)
    turn_lanes(p)
    return p


def apply(scene: dict, district: object, result: dict, encode: Encoder) -> None:
    p = boulevard()
    # End the short parking-lot throats on the original 4.5 m ribbons.
    # The automatic road collar would reach the first row of parked cars.
    cut = p.world(geo.box(-17, -649, 17, -89))
    tiles = {}
    for key in ("-8_5", "-8_6"):
        if key not in scene["tiles"]:
            continue
        tile = scene["tiles"][key]
        x, z = tile_origin(key, scene["tileSize"])
        tiles[key] = {"ids": [], "r": []}
        for way, row in zip(tile["ids"], tile["r"]):
            if row[0] != 5 or way == 4292261883:  # West leg of the shops circle
                tiles[key]["ids"].append(way)
                tiles[key]["r"].append(row)
                continue
            line = geo.LineString([(x+u/10, z+v/10) for u, v in zip(row[1::2], row[2::2])])
            if line.intersects(cut):
                clip_way(result.setdefault(key, empty_tile()), way, line, cut, x, z)
    p.apply({**scene, "tiles": tiles}, district, result, encode)
