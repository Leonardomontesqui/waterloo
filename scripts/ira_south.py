"""Ira Needles between Thorndale and the terminal approach, in the Boardwalk
frame. Curbs and turning pockets from Waterloo 2024 spring orthophoto, layer 44.
"""

import shapely as geo
from boardwalk_north import Boardwalk
from ira_needles import FRAME, arrow
from king_central import side_street
from king_street import GRID, Encoder, Survey, swath
from university_avenue import strip

# Distance, west curb, median limits, east curb. On the northbound side
# the inside lane opens up into a left turn at the shopping entrance.
SECTIONS = [
    (-564, 125.07, 134.21, 139.08, 148.22),
    (-552, 126.78, 135.38, 141.63, 150.68),
    (-543, 127.96, 136.43, 143.05, 152.04),
    (-534, 128.94, 137.38, 144.04, 152.93),
    (-524, 129.73, 138.13, 144.58, 153.44),
    (-512, 130.29, 138.86, 144.91, 153.72),
    (-497, 130.69, 139.67, 145.12, 153.91),
    (-478, 131.03, 140.04, 145.36, 154.02),
    (-441, 131.42, 140.46, 145.75, 154.41),
    (-402, 131.84, 140.89, 146.03, 154.77),
    (-377, 132.03, 141.08, 146.14, 154.98),
    (-362.2, 132.18, 141.18, 146.19, 155.09),
    (-348.55, 132.31, 141.27, 141.67, 155.27),
    (-316.34, 132.4, 141.21, 143.11, 155.38),
    (-286, 132.49, 141.24, 143.21, 155.44),
    (-251, 132.58, 141.36, 143.34, 155.52),
    (-226, 132.75, 141.59, 143.65, 155.58),
    (-203, 133.11, 141.98, 144.11, 155.64),
    (-184, 133.6, 142.55, 144.59, 155.71),
    (-164, 134.24, 143.14, 145.18, 155.83),
    (-144, 134.88, 143.61, 145.82, 155.9),
    (-122, 135.32, 144.1, 146.31, 155.99),
    (-103, 135.6, 144.53, 146.66, 156.06),
    (-86.88, 135.83, 144.82, 146.91, 156.12),
]


def shopping_entrance(p: Survey) -> None:
    # Rejoin the four-way circle at u=43. The delivery entrances on
    # either side meet their existing aisles beyond the public walk.
    shop = side_street([
        (43, -336.52, -328.37), (50, -338.51, -325.84), (69, -340.02, -325.22),
        (86, -340.73, -323.92), (111, -340.91, -321.71), (119, -341.24, -320.64),
        (123.5, -342.31, -319.43), (127.5, -344.06, -317.34),
        (130.01, -346.31, -314.31), (131.5, -349.42, -311.28), (134, -354.68, -308.35),
    ])
    medical = side_street([
        (118, -490.82, -486.32), (122, -491.72, -484.1), (125, -492.46, -483.79),
        (127.84, -493.98, -482.47), (129.68, -496.02, -480.33), (131.7, -500, -477.21),
    ])
    south = side_street([
        (119, -174.56, -170.06), (123, -175.32, -167.13), (129.21, -175.26, -166.37),
        (133.62, -179.36, -162.98), (135.06, -179.54, -162.05),
    ])
    p.bed = geo.union_all([p.bed, shop, medical, south])
    p.refuge = p.refuge.union(side_street([
        (85.14, -332.46, -331.63), (89.01, -333.08, -331.24),
        (108.5, -332.76, -329.75), (123.35, -332.23, -329.04),
        (124.96, -332.51, -329.26), (126.26, -331.54, -330.07),
    ]))
    p.refuge = p.refuge.union(side_street([
        (47.72, -332.06, -331.56), (58.16, -332.52, -331.69),
        (68.77, -332.85, -331.79), (70.6, -332.68, -331.99),
    ]))
    p.cross((128.78, -349.5), (128.78, -314.64), "parallel")
    for u, a, b in [(126.67, -329.15, -318.08), (125.18, -488.1, -483.95),
                    (125.11, -170.98, -167.27)]:
        p.line((u, a), (u, b), width=.53)
    p.entries.extend([geo.box(127.16, -500, 129.48, -479), geo.box(127.45, -179.8, 129.94, -161)])
    p.divide((118.36, -171.02), (125.14, -171.02))
    p.line((83.2, -327.58), (107.3, -325.89), (126.68, -324.18))
    p.dash((45.2, -335.26), (68.1, -336.22), (103, -336.49), run=2.74, pitch=6.13)
    arrow(p, 75.14, -338.1, 151)
    arrow(p, 98.72, -338.1, 137)
    for x, z in [(65.21, -328.52), (83.18, -328.04), (98.7, -326.77), (112.34, -325.85)]:
        p.turn(x, z, (1, .062))
    for x, z in [(98.66, -323.88), (112.21, -322.96)]:
        p.turn(x, z, (1, .065), right=True)


def boulevard() -> Survey:
    p = Boardwalk(*FRAME)
    p.zone = geo.union_all([
        swath([(-564, 118, 163), (-504, 125, 163), (-86.88, 125, 163)]),
        geo.box(118, -499, 131, -477), geo.box(119, -181, 129, -161),
        geo.box(43, -345, 132, -316),
    ])
    p.extent = p.world(geo.Polygon([
        (43, -564), (211, -564), (211, -86.88), (72, -86.88), (43, -86.88),
    ]))
    p.bed = swath([(v, west, east) for v, west, _, _, east in SECTIONS])
    median = [(v, a, b) for v, _, a, b, _ in SECTIONS]
    refuge = swath([row for row in median if row[0] <= -348.55])
    # Two unpainted halves of the staggered crossing meet through a
    # flush, angled strip in the otherwise raised concrete median.
    crossing = strip(((128.18, -378.74), (141.65, -378.74),
                      (145.42, -374.56), (159.78, -374.56)), 2.82)
    p.bed = p.bed.difference(refuge.intersection(crossing))
    p.refuge = refuge.difference(crossing).union(swath([row for row in median if row[0] >= -316.34]))
    p.entries.append(crossing.buffer(.19))
    p.walk = geo.union_all([
        swath([(-564, 121.58, 123.8), (-552, 123.29, 125.12), (-537, 125.08, 126.8),
               (-519, 126.49, 128.19), (-498, 127.31, 129.12), (-462, 127.69, 129.36),
               (-347, 127.74, 129.41), (-263, 127.91, 129.46), (-178, 127.91, 129.51),
               (-86.88, 128.02, 129.6)]),
        swath([(-564, 157.08, 159.28), (-529, 157.12, 159.67), (-493, 157.81, 160.44),
               (-345, 158.11, 160.72), (-199, 158.42, 161.02), (-86.88, 158.14, 161.08)]),
        crossing,
        strip(((118.2, -496.11), (128.51, -495.86)), 2.37),
        strip(((118.1, -479.52), (128.19, -479.52)), 2.26),
        strip(((125.11, -378.74), (128.58, -378.74)), 2.81),
        strip(((125.12, -351.21), (128.73, -348.32)), 2.42),
        strip(((125.05, -313.47), (128.59, -315.44)), 3.32),
        strip(((119.07, -179.54), (128.42, -179.54)), 2.36),
        strip(((124.45, -106.57), (128.77, -102.54)), 2.18),
    ])
    shopping_entrance(p)
    p.dash(*[(w+5.33, v) for v, w, _, _, _ in SECTIONS], run=3.14, pitch=9.18)
    p.dash((142.73, -564), *[(e-5.68, v) for v, _, _, _, e in SECTIONS[1:-1]],
           (150.58, -86.88), run=3.14, pitch=9.18)
    gaps = geo.union_all([
        *p.entries, geo.box(129, -496.21, 135, -480.34),
        geo.box(130, -348.71, 136, -316.44), geo.box(132, -179.31, 138, -163),
    ])
    for edge, sign in [(1, 1), (4, -1)]:
        stripe = strip([(row[edge] + sign*1.69, row[0]) for row in SECTIONS], .126)
        p.white.append(stripe.difference(gaps))
    p.line((146.28, -319.73), (146.31, -270.64))
    p.dash((146.31, -270.64), (146.56, -212.31), (146.67, -189.95), run=3.18, pitch=6.43)
    for v in (-306.38, -269.04, -232.11):
        p.turn(144.66, v, (0, -1))
    arrow(p, 144.56, -544.37, -97, -1)
    arrow(p, 148.25, -544.49, -97, 1)
    # Share the terminal approach's end vertices before world-grid rounding.
    ends = geo.MultiPoint([(u, -86.88) for u in (
        128.02, 129.60, 135.83, 144.82, 146.91, 156.12, 158.14, 161.08,
    )])
    p.zone = geo.snap(p.zone, ends, GRID)
    p.bed = geo.snap(p.bed, ends, GRID)
    return p


def apply(scene: dict, district: object, result: dict, encode: Encoder) -> None:
    boulevard().apply(scene, district, result, encode)
