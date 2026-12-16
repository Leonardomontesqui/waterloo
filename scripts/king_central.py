"""King Street between the Kitchener boundary and Columbia. Curbs, turns and
white-bar crossings traced from City of Waterloo Public Imagery, layer 44.
"""

from math import dist

import shapely as geo
from king_hickory import columbia
from king_street import Encoder, Survey, decode, pair_of_walks, swath
from king_uptown import laurier
from street_rails import rail_layers
from university_avenue import strip


def side_street(rows: list[tuple[float,float,float]], slope: float = 0) -> geo.Polygon:
    return geo.Polygon([(u,a+slope*u) for u,a,b in rows] +
                       [(u,b+slope*u) for u,a,b in reversed(rows)])


def king_south() -> Survey:
    p = Survey(1267.6, 1966.6, 113.4, 241.5)
    # The island and the running rails continue out of AllenApproach. The
    # offset at the far end follows the King South / King West city line.
    p.zone = geo.union_all([
        swath([(19,-15,16), (232,-17,16), (260,-17,16), (276,-14,18),
               (360,6,39), (398,15,49), (421,20,54)]),
        geo.box(-36, 149, 36, 173),
        side_street([(-50,351,376),(59.6,351,376)], -.246),
    ]).intersection(side_street([(-60,12,415.8),(75,12,415.8)], -.25).union(geo.box(-25,18,25,35)))
    main = swath([
        (18,-8.84,10.11), (20.8,-8.84,10.11), (29,-8.55,9.74), (65,-8.68,9.38),
        (90,-9.68,9.15), (108,-10.34,9.38), (124,-10.38,10.21), (145,-10.54,11.9),
        (162,-10.65,11.75), (177,-10.48,11.5), (195,-10.12,10.2),
        (213,-10.06,8.36), (230,-10.65,7.81), (245,-10.9,7.6), (255,-10.78,7.81),
        (263,-10.31,8.61), (272,-9.2,10.38), (285,-6.75,13.52), (294,-4.59,15.78),
        (315,.6,20.85), (339,6.34,26.8), (359,11.18,31.95), (374,14.82,35.43),
        (393,19.46,40.42), (402,22.38,44.2), (410,23.49,46.5), (418,25.6,48.6),
    ])
    john = side_street([
        (-42,157.07,164.55), (-33,157.07,164.55), (-24,155.47,165.76),
        (-13,155.47,166.02), (15,155.9,166.03), (24,156.05,165.27),
        (35,157.43,164.91), (43,157.44,164.92),
    ])
    union = side_street([
        (-56,359.38,367.68),(-48,359.38,367.62),(-40,357.87,369.32),
        (-26,356.95,370.29), (4,356.94,370.41), (40,355.3,369.7),
        (50,355.4,369.07), (57,357.18,365.50), (67,356.77,365.09),
    ], -.246)
    avenues = geo.union_all([main, john, union])
    returns = avenues.buffer(6.45, quad_segs=5).buffer(-6.45, quad_segs=5)
    corners = geo.union_all([geo.box(-26,143,26,179), geo.box(-9,331,51,384)])
    p.bed = avenues.union(returns.intersection(corners))
    p.walk = geo.union_all([
        pair_of_walks([
            (19,-11.38,12.94), (31,-11.22,12.82), (70,-11.92,12.09), (91,-12.55,11.71),
            (108,-13.26,12.28), (145,-13.66,14.27), (158,-14.5,15.58),
            (175,-13.55,13.92), (204,-13.25,12.29), (217,-13.23,11.14),
            (247,-13.44,10.62), (256,-13.25,10.77), (264,-12.72,11.72),
            (275,-11.62,13.82), (285,-9.1,16.61), (314,-1.96,23.61),
            (351,7.16,32.61), (374,12.65,38.72), (398,18.6,44.76), (416,22.99,49.07),
        ],2.18),
        p.bed.buffer(2.16, quad_segs=2).intersection(corners),
        p.bed.buffer(1.6, quad_segs=2).intersection(geo.box(-15,18,16,94)),
        strip(((-37,152.92),(-17.6,152.82),(-13.12,151.09)),2.11),
        strip(((-37,167.67),(-18.1,167.71),(-13.19,170.53)),2.08),
        strip(((37,153.69),(18.68,153.38),(14.18,152.09)),2.24),
        strip(((37,167.01),(15.61,166.99)),2.21),
        strip(((-53,366.98),(-26.1,360.49),(5.02,352.57)),2.11),
        strip(((-53,385.5),(-.78,372.93),(5.97,369.14),(9.2,369.78)),2.07),
        strip(((31.47,338.58),(34.43,338.64),(39.25,339.91),(71,331.6)),2.05),
        strip(((37.88,364.46),(40.12,361.09),(70,352.48)),2.19),
    ])

    axes = [
        (18,-2.70,3.52), (20.7,-2.70,3.52), (25,-2.62,3.71), (31,-2.63,3.94),
        (40,-2.76,4.02), (46,-2.83,3.95), (108,-3.39,3.39), (114,-3.45,3.33),
        (129,-3.61,3.18), (138,-3.69,2.8), (146,-3.67,2.52), (156,-3.66,2.31),
        (171,-3.57,2.15), (191,-3.33,1.94), (217,-3.14,1.91),
        (239,-3.15,1.92), (249,-3.02,2.11), (256,-2.74,2.36),
        (264,-2.08,2.96), (272,-.81,4.28), (281,1.09,6.27),
        (291,3.6,8.71), (316,9.65,14.97), (357,19.69,25.13), (380,25.28,30.11),
        (395,28.96,33.86), (413,33.28,38.37), (418,34.48,39.64),
    ]
    guide = swath([(s, west-1.64, east+1.65) for s,west,east in axes])
    lines = [geo.LineString([(row[side],row[0]) for row in axes]) for side in (1,2)]
    p.guide,p.slots,p.steel,p.ties = rail_layers(lines,guide)
    # Shallow transverse joints in the track slab are interrupted by the
    # steel rail heads. The outside curbs end before the crosswalks.
    seams = []
    for line, side in zip(lines, (1,-1)):
        for at in range(5,395,5):
            a,b = line.interpolate(at),line.interpolate(at+.5)
            u,v = 2*(b.y-a.y), 2*(a.x-b.x)
            seams.append(strip(((a.x+side*u*1.59, a.y+side*v*1.59),
                                (a.x-side*u*1.59,a.y-side*v*1.59)),.042))
        edge = line.offset_curve(side*1.59,join_style="mitre")
        spans = geo.union_all([geo.box(-20,23.5,18,144.92),geo.box(-20,175,6,341),
                               geo.box(6,175,30,337),geo.box(6,375,48,416)])
        p.extra_curbs.append(edge.intersection(spans).buffer(.117,cap_style="flat"))
    p.ties = geo.union_all(seams)

    for a,b in [((-12,148.3),(-1.75,148.3)), ((1.36,148.3),(12.5,148.3)),
                ((-12,171.18),(12.35,171.18)), ((-14.59,154.86),(-14.59,166.7)),
                ((14.49,155.48),(14.49,166.44))]:
        p.cross(a,b)
        p.brick.append(strip((a,b),3.07))
    for a,b in [((-10.64,145.44),(-5.42,145.44)), ((4.03,174.36),(11.42,174.36)),
                ((-18.96,160.93),(-18.96,165.73)), ((17.34,156.06),(17.34,161.07))]:
        p.line(a,b,width=.41)
    p.turn(6.07,181.04,(0,-1))
    p.line((-8.37,91),(-8.59,144.64))
    p.line((-8.52,174.87),(-8.18,200),(-8.38,236.3))
    p.dash((7.49,178),(7.17,197),(5.94,218),run=2.33,pitch=7.45)
    p.line((7.44,174.62),(7.49,180))
    p.dash((7.72,235),(8.18,256),(10.58,273),(14.57,289),run=2.64)
    for a,b in [((6.57,344.66),(28.58,339.23)),((14.23,374.26),(36.32,368.03)),
                ((3.06,356.7),(6.13,369.27)),((34.71,347.12),(38.31,360.94))]:
        p.cross(a,b,"parallel")
    for a,b in [((7.18,343.94),(13.71,342.36)),((29.85,371.89),(36.24,370.32)),
                ((-.77,365.12),(-.03,368.15)),((4.01,368),(4.71,370.83)),
                ((38.01,347.07),(39.52,353.46)),((47.23,352.41),(48.27,355.36))]:
        p.line(a,b,width=.43)
    p.line((-.01,299.55),(10.58,342.82))
    p.dash((-5.23,276.56),(-.01,299.55),run=3.04)
    p.line((32.34,371.67),(34.6,381.03))
    p.dash((34.6,381.03),(41.11,406.55))
    p.turn(-.17,306.13,(.238,.971),True)
    p.turn(7.39,336.17,(.238,.971),True)
    p.turn(40.09,395.21,(-.24,-.971),True)
    p.turn(-6.76,365.12,(.971,-.239))
    p.turn(47.24,342.61,(-.96,.279))
    p.turn(55.35,347.33,(-.96,.279))
    p.line((-26.2,373.21),(3.61,365.98))
    p.divide((-46,374.68),(-32.11,371.19),(-22,367.03),(-1.24,362.06))
    p.line((41.21,350.78),(58.1,346.23))
    p.divide((47.53,352.08),(59.03,349.11),(69,343.44))
    return p


def allen_joint(survey: Survey, tile: dict) -> None:
    # The reserve follows a simplified five-centimetre survey. Use the
    # actual end vertices of AllenApproach at the joint, including the
    # separate rubber boots and steel heads. Keep the outer walks fixed.
    west = (-8.840334, 20.666986)
    east = (10.115133, 20.749807)
    left = (-4.344219, 20.674249)
    right = (5.165406, 20.730045)
    cuts = {
        0: [[west, left], [right, east]],
        1: [
            [(-11.359869, 20.804388), (-11.3598, 20.79895), (-9.163902, 20.666463), west],
            [east, (10.443032, 20.751117), (12.867, 20.827920), (12.913780, 20.823436)],
        ],
        12: [[
            left, (-3.727023, 20.681535), (-3.516545, 20.684484), (-3.332593, 20.690216),
            (-2.682753, 20.692602), (-2.078239, 20.683818), (-2.592880, 20.694480),
            (-2.190300, 20.696740), (-1.019622, 20.696497), (.643653, 20.710710),
            (1.612035, 20.711360), (2.080040, 20.714130), (1.881630, 20.706736),
            (2.347663, 20.713707), (2.506806, 20.707654), (2.717394, 20.710655),
            (2.893059, 20.712496), (3.522434, 20.715390), (4.153977, 20.724284),
            (4.286705, 20.721068), (4.329642, 20.726125), (4.540230, 20.729126),
            (5.149029, 20.732469), right,
        ]],
        13: [
            [(-3.516545, 20.684484), (-3.332593, 20.690216)],
            [(-2.078239, 20.683818), (-1.900603, 20.681460)],
            [(2.717394, 20.710655), (2.893059, 20.712496)],
            [(4.153977, 20.724284), (4.286705, 20.721068), (4.329642, 20.726125)],
        ],
        14: [
            [(-3.454806, 20.703495), (-3.391600, 20.697842)],
            [(-2.023124, 20.684480), (-1.951630, 20.682718)],
            [(2.772510, 20.711317), (2.840112, 20.717842)],
            [(4.206924, 20.718938), (4.274526, 20.725463)],
        ],
    }

    def encode(point: tuple[float, float]) -> tuple[float, float]:
        x, z = survey.point(*point)
        return round((x - 1200)*50, 4), round((z - 1600)*50, 4)

    tolerance = .09 * 50
    for layer, joins in cuts.items():
        for join in joins:
            end = [encode(p) for p in reversed(join)]
            collar = geo.LineString(end).buffer(tolerance)
            for row in tile["surfaces"][layer]:
                ring = row[0] if isinstance(row[0], list) else row
                near = geo.intersects_xy(collar, ring[::2], ring[1::2])
                if near.sum() < 2 or near.all():
                    continue
                # The first stored point can lie halfway along the short edge.
                if near[0] and near[-1]:
                    first = next(i for i, inside in enumerate(near) if not inside)
                    ring[:] = ring[2*first:] + ring[:2*first]
                    near = geo.intersects_xy(collar, ring[::2], ring[1::2])
                start, *_, stop = near.nonzero()[0]
                edge = ring[2*start:2*stop+2]
                if dist(edge[:2], end[0]) > tolerance or dist(edge[-2:], end[-1]) > tolerance:
                    continue
                ring[2*start:2*stop+2] = [v for point in end for v in point]

    # The west return leaves a narrow notch inside the old curb.
    notch = [(-9.16429, 20.66019), (-8.89678, 20.64557), (-8.839695, 20.642035),
             (-8.83550, 20.64401), (-9.163902, 20.666463)]
    pavement = tile["surfaces"][0]
    patch = [v for p in notch for v in encode(p)]
    if patch not in pavement:
        pavement.append(patch)


def ezra_drive(scene: dict, tile: dict, encode: Encoder) -> None:
    # The service drive ends at the centre of Ezra Avenue. Merge the
    # asphalt at its mouth so both surfaces share the long curb edge.
    source = scene["tiles"]["3_1"]
    for way, row in zip(source["ids"], source["r"]):
        if row != [5, 2315, 1340, 2325, 1926]:
            continue
        width = scene["roadWidths"][5]
        points = [(1200 + x / 10, 400 + z / 10) for x, z in zip(row[1::2], row[2::2])]
        drive = geo.LineString(points).buffer(width / 2, cap_style="flat")
        tile["ways"].append([way, round(width * 100)])
        bed = decode(tile["surfaces"][0], 1200, 400)
        tile["surfaces"][0] = encode(bed.union(drive), 1200, 400)


def apply(scene: dict, district: object, result: dict, encode: Encoder) -> None:
    south = king_south()
    south.apply(scene, district, result, encode)
    allen_joint(south, result["3_4"])
    result["3_5"]["allen"] = True
    columbia().apply(scene, district, result, encode)
    laurier().apply(scene, district, result, encode)
    ezra_drive(scene, result["3_1"], encode)
