"""Erb Street West at Erbsville Road and Ira Needles Boulevard.

The City of Waterloo 2024 orthophoto (Public_Imagery_Current, layer 44)
and the EngageWR roundabout pilot aerial supply the curb and marking lines.
The raised crossings follow the Region's September 2025 construction update.
All measurements use the Boardwalk axes, increasing east and south.
"""

from math import cos, hypot, radians, sin

import shapely as geo

from king_street import Encoder, Survey, clearance, swath
from university_avenue import strip


CENTRE = (56.5, -1360.5)
# v, west curb, median edges, east curb
SOUTH = [
    (-1290, 43.5, 50.7, 52.85, 64.45),
    (-1285, 42.7, 50.32, 52.8, 64.25),
    (-1278, 41.90, 50.12, 53.10, 63.20),
    (-1269, 41.32, 49.95, 53.43, 62.41),
    (-1262.2, 41.09, 49.72, 53.82, 62.25),
    (-1247.6, 40.65, 49.24, 54.1, 61.9),
    (-1230, 40.15, 48.95, 54.28, 61.53),
    (-1216, 40.12, 48.91, 54.40, 61.52),
    (-1203, 40.70, 49.42, 54.72, 62.05),
    (-1188, 42.18, 50.89, 56.21, 63.54),
    (-1170, 44.10, 52.86, 58.16, 65.73),
    (-1152, 46.77, 55.73, 60.78, 68.85),
    (-1143, 48.46, 57.58, 62.52, 71.07),
    (-1130, 51.30, 60.5, 65.45, 74.6),
]


def outline() -> geo.Polygon:
    # Curb returns are asymmetric. The north and south entries have
    # separate turn lanes and the other two entries do not.
    northeast = [
        (71.4, -1440), (70.875, -1431.12), (70.125, -1419.62), (71.625, -1408.75), (74.25, -1398.12), (76.625, -1390),
        (79.375, -1382.75), (83.25, -1376), (87.375, -1370.5), (92.125, -1365.12), (96.5, -1361.62), (101, -1359.5),
        (105.75, -1358.25), (112.625, -1357.38), (121, -1356.5), (131, -1353.28),
    ]
    southeast = [
        (131, -1333.25), (120.625, -1333.75), (110.5, -1335.5), (100.5, -1337.25), (92.5, -1339.1), (87, -1338.7),
        (83.4, -1337.6), (79.33, -1334.92), (75.55, -1330.92), (72.3, -1326.5),
        (69, -1319), (66.95, -1311.5), (65.50, -1304), (64.83, -1292.3),
        *((east, v) for v, _, _, _, east in SOUTH),
    ]
    southwest = [
        *((west, v) for v, west, _, _, _ in reversed(SOUTH)),
        (42.375, -1306), (41.625, -1314.75), (39.875, -1323.62), (37.25, -1332.12), (34, -1340.88), (30.25, -1348.12),
        (26.75, -1353.12), (23, -1356.88), (18.375, -1359.75), (14, -1361.5), (8.75, -1363.38), (-2.25, -1365.5), (-20.875, -1369),
        (-37.75, -1372.25), (-48, -1375.46),
    ]
    northwest = [
        (-48, -1393.43), (-37.375, -1391.38), (-20.125, -1387.88), (-4, -1384.25), (9, -1382.5), (17.125, -1382.12),
        (24, -1382.62), (29.375, -1384), (33.75, -1386.38), (37.375, -1389.88), (40.25, -1393.88), (43.5, -1399.5), (46, -1406.25),
        (47.875, -1413.62), (48.5, -1423.62), (48.25, -1433.12), (48, -1440),
    ]
    return geo.Polygon(northeast + southeast + southwest + northwest)


def islands() -> list[geo.Polygon]:
    north = [
        (56.9, -1440), (57.625, -1431.38), (59.5, -1419.38), (61, -1410.25), (61.625, -1403), (61.5, -1399.62),
        (60.375, -1396.25), (58.25, -1392.12), (57, -1389.75), (57.25, -1389), (64.75, -1387.62), (65.75, -1388.38),
        (63.125, -1400), (62.5, -1409.12), (61.875, -1419.12), (60.125, -1431.38), (59.8, -1440),
    ]
    south = [
        (48.875, -1333.5), (55, -1332.75), (55.875, -1332), (53.875, -1327.25), (52.375, -1322), (51.875, -1317.25),
        (52, -1309.12), (52.5, -1301.62), (52.875, -1295),
        *((b, v) for v, _, _, b, _ in SOUTH),
        *((a, v) for v, _, a, _, _ in reversed(SOUTH)),
        (50.25, -1297.5), (50.25, -1307.25), (49.5, -1317.62), (48.5, -1324.38), (47.75, -1329.12), (47.75, -1332.38),
    ]
    west = [
        (-46, -1383.81), (-40, -1382.43), (-30, -1380.08), (-16, -1377.84),
        (0, -1375.09), (10, -1373.48), (18.375, -1372.12),
        (29.25, -1372.75), (30.375, -1372.25), (29.375, -1367.88), (28.625, -1365.12), (27.375, -1365.5), (22.625, -1368.62),
        (18.25, -1370.62), (10, -1371.43), (0, -1373.0), (-16, -1375.4), (-30, -1377.7),
        (-40, -1380.2), (-46, -1383.50),
    ]
    east = [
        (82.125, -1349.5), (84.125, -1355), (85.125, -1355.88), (90.625, -1352.75), (95.625, -1351), (104.5, -1349.75),
        (115.125, -1348.12), (131, -1344.12), (131, -1342.43), (114.75, -1345.12), (102.5, -1347.5),
        (94.625, -1348.5), (83, -1348.25),
    ]
    right_turns = [
        [(43.625, -1388.25), (46.75, -1392.5), (49, -1396.88), (50.75, -1401), (52, -1404.75), (52.75, -1403.88),
         (52.125, -1399.12), (50.75, -1394.38), (48.625, -1390.88), (45.25, -1387.5), (44.25, -1387.25)],
        [(59.4, -1312.95), (60, -1317.3), (61, -1322), (63.5, -1326.8), (65.5, -1330),
         (69, -1334.2), (69.85, -1334.5), (70.5, -1333.6), (67.1, -1327.2),
         (64.45, -1322), (62.8, -1317.6), (61.2, -1312.95), (60.5, -1312)],
    ]
    return [geo.Polygon(a) for a in [north, east, south, west, *right_turns]]


def paving(p: Survey, outside: geo.Polygon) -> None:
    core = geo.Point(*CENTRE)
    apron = core.buffer(18.42, quad_segs=24)
    turf = core.buffer(15.02, quad_segs=22)
    grass = swath([(v, a, b) for v, _, a, b, _ in SOUTH[-3:]])
    p.bed = outside.difference(turf.union(grass))
    p.refuge = geo.union_all([apron, *islands()])
    p.extra_curbs.append(turf.boundary.buffer(.105, join_style="mitre"))


def sidewalks(p: Survey, rim: geo.Polygon) -> None:
    # Taper to the detached walks outside the four corner ramps.
    returns = rim.buffer(3.65, quad_segs=3).difference(rim).intersection(
        geo.box(12, -1406, 100, -1316))
    west = swath([
        (-1440, 42.6, 44.4), (-1433, 42.15, 44.1), (-1416, 41.05, 43.8),
        (-1408, 40.8, 43.5), (-1404, 40.55, 43.85), (-1400, 39.42, 43.6),
    ])
    east = swath([
        (-1440, 73.95, 76.05), (-1432, 73.51, 75.74), (-1426, 72.8, 75.45),
        (-1418, 72.02, 75.35), (-1410, 72.17, 75.73), (-1402, 73.2, 77.35),
    ])
    plaza = swath([
        (-1320, 36.9, 41.5), (-1311, 37.5, 42.5), (-1305, 37.87, 42.9),
        (-1302, 37.86, 40.85), (-1298, 37.42, 39.58), (-1283, 36.47, 38.42),
        (-1268, 35.94, 37.85), (-1256, 35.43, 37.3), (-1244, 34.4, 36.12),
        (-1216, 34.36, 36.11), (-1201, 34.64, 36.38), (-1184, 36.24, 37.93),
        (-1163, 38.84, 40.58), (-1144, 42.04, 43.78), (-1130, 45.2, 46.95),
    ])
    towers = swath([
        (-1319, 67.15, 72.88), (-1311, 66.12, 70.85), (-1302, 65.03, 69.41),
        (-1284, 65.13, 68.94), (-1272, 65.39, 68.61), (-1264, 65.10, 68.1),
        (-1244, 64.87, 68.1), (-1228, 64.94, 68.19), (-1213, 65.12, 68.52),
        (-1198, 65.89, 69.14), (-1180, 68.37, 71.07), (-1160, 71.12, 73.98),
        (-1144, 74.13, 76.84), (-1130, 77.3, 79.8),
    ])
    # Both doors open onto concrete at 3906 (southbound) and 3905.
    pads = [geo.box(34.4, -1256, 42, -1241), geo.box(61, -1269, 68.1, -1244)]
    erb = [
        strip(((-4.02, -1391.47), (-4.91, -1388.29)), 2.15),
        strip(((26.57, -1339.17), (30.17, -1340.66)), 2.15),
        strip(((-49, -1397.58), (-32, -1393.83), (-9, -1389.15), (7, -1385.33), (19, -1383.63)), 2.12),
        strip(((-49, -1369.08), (-26, -1364.25), (-9, -1360.75), (15, -1357.58),
               (20, -1356.08), (24, -1354.51)), 2.18),
        strip(((97, -1362.06), (103, -1360.11), (119, -1358.3), (132, -1357.01)), 2.24),
        strip(((95, -1336.69), (106, -1335.43), (118, -1333.09), (132, -1330.09)), 2.26),
        strip(((30.14, -1340.42), (35.05, -1326.12), (38.3, -1313.08)), 2.16),
        strip(((77.64, -1331.3), (79.8, -1326.13), (79.92, -1318.06)), 2.1),
    ]
    p.walk = geo.union_all([returns, west, east, plaza, towers, *pads, *erb,
                            geo.box(43, -1439.94, 48.5, -1438.4),
                            strip(((35.18, -1160.62), (40, -1161.93)), 1.65),
                            strip(((62, -1221.82), (68, -1227.07)), 1.84)])

    entrances = [
        [(31.85, -1273.41), (37.58, -1273.72), (42.33, -1278.3), (42.1, -1260.9),
         (37, -1265.31), (31.85, -1266.18)],
        [(70, -1427.8), (75.83, -1424.36), (81, -1423.33), (81, -1416.86),
         (75.89, -1417.95), (70, -1416.48)],
        [(63, -1286.5), (68, -1282.68), (75, -1282.41), (75, -1276.53), (68, -1276.74),
         (62, -1273.45)],
    ]
    p.aprons = geo.union_all([geo.Polygon(a) for a in entrances])
    p.entries.append(p.aprons)


def crossings(p: Survey) -> None:
    # The two separate right-turn lanes each have their own crossing.
    axes = [
        ((43.625, -1403), (50.875, -1400.25)), ((50.75, -1400.38), (61, -1396.5)), ((62.875, -1396.25), (73.25, -1398.75)),
        ((97.125, -1360.38), (91.625, -1351.25)), ((91.625, -1349.12), (93.875, -1337.75)),
        ((69.125, -1317.88), (62.375, -1320.5)), ((62.375, -1320.5), (51.125, -1324)), ((49.25, -1324), (39.5, -1322)),
        ((15.875, -1361.25), (20.375, -1371.12)), ((20.25, -1371.38), (19.5, -1382.88)),
    ]
    road = p.bed.difference(p.refuge)
    bars, decks, tactile = [], [], []
    for a, b in axes:
        du, dv = b[0]-a[0], b[1]-a[1]
        line = geo.LineString([(a[0]-.23*du, a[1]-.23*dv), (b[0]+.23*du, b[1]+.23*dv)])
        crossing = max(geo.get_parts(line.intersection(road)), key=lambda g: g.length)
        a, b = crossing.coords[0], crossing.coords[-1]
        u, v = (b[0]-a[0])/crossing.length, (b[1]-a[1])/crossing.length
        decks.append(crossing.buffer(2.13, cap_style="flat").buffer(.21, quad_segs=1))
        p.entries.append(crossing.buffer(2.22, cap_style="square"))
        for side in (-1.31, 1.31):
            bars.append(strip(tuple(crossing.offset_curve(side).coords), .15))
        count = round(crossing.length/.94)
        for i in range(count):
            at = crossing.length*(i+.5)/count
            bars.append(strip((crossing.interpolate(at-.215).coords[0],
                               crossing.interpolate(at+.215).coords[0]), 2.55))
        for (x, z), q in ((a, -1), (b, 1)):
            x, z = x+u*q*.43, z+v*q*.43
            tactile.append(strip(((x-v*1.29, z+u*1.29), (x+v*1.29, z-u*1.29)), .56))
    p.crossings = geo.union_all(decks)
    p.bars = geo.union_all(bars)
    p.tactile = geo.union_all(tactile)
    p.walk = p.walk.union(p.crossings.buffer(.28, quad_segs=1))


def teeth(p: Survey, a: tuple, b: tuple) -> None:
    x, z = a
    d = hypot(b[0]-x, b[1]-z)
    count = max(2, round(d/.91))
    u, v = (b[0]-x)/d, (b[1]-z)/d
    for i in range(count):
        at = (i+.5)*d/count
        h, k = x+at*u, z+at*v
        p.white.append(geo.Polygon([(h-.24*u, k-.24*v), (h+.24*u, k+.24*v),
                                    (h+.67*v, k-.67*u)]))


def arrow(p: Survey, x: float, z: float, direction: tuple, turn: str | None = None, through: bool = True) -> None:
    a, b = direction
    length = hypot(a, b)
    u, v = a/length, b/length
    if turn:
        p.turn(x, z, (u, v), right=turn == "right")
    if through:
        p.line((x-1.57*u, z-1.57*v), (x+1.02*u, z+1.02*v), width=.29)
        p.white.append(geo.Polygon([(x+1.92*u, z+1.92*v), (x+.87*u-.62*v, z+.87*v+.62*u),
                                    (x+.87*u+.62*v, z+.87*v-.62*u)]))


def circulation(p: Survey) -> None:
    def circle(r, angle):
        a = radians(angle)
        return CENTRE[0]+r*cos(a), CENTRE[1]+r*sin(a)

    for angle in range(0, 360, 10):
        p.line(circle(22.86, angle-2.7), circle(22.86, angle+2.7))
    for angle in (-90, 0, 90, 180):
        a = radians(angle)
        arrow(p, *circle(20.55, angle), (sin(a), -cos(a)), "right")
        arrow(p, *circle(25.2, angle+2), (sin(a), -cos(a)))

    # Four broken entry arcs, then separate yield triangles at each
    # lane and on the approaches to the raised pedestrian tables.
    for pts in [
        [(34.5, -1385.62), (42.25, -1387.12), (43.5, -1387.25)], [(46.5, -1387.62), (49.25, -1388), (57, -1388.5)],
        [(81.25, -1374.5), (83.75, -1367.75), (84.75, -1361.88), (83.625, -1355.12)],
        [(82.125, -1337.38), (76.25, -1335.38), (70.25, -1334.25)], [(67.375, -1333.62), (56.875, -1332.62)],
        [(31.375, -1347.5), (29.125, -1353.88), (28.625, -1359.75), (29.125, -1365.25)],
    ]:
        arc = geo.LineString(pts)
        n = round(arc.length/1.52)
        for i in range(n):
            at = arc.length*(i+.5)/n
            p.line(arc.interpolate(at-.45).coords[0], arc.interpolate(at+.45).coords[0], width=.37)
    for a, b in [
        ((40.125, -1391.5), (43.5, -1389.12)), ((49.25, -1390.12), (56.25, -1389.25)),
        ((87.625, -1362.38), (84.625, -1356.88)), ((82.25, -1347.75), (83.5, -1339.12)),
        ((74.625, -1331.12), (71.25, -1333.5)), ((63.875, -1330), (56.125, -1332.12)),
        ((25.625, -1356.12), (28.125, -1360.25)), ((30.25, -1373.62), (29.875, -1382.12)),
        ((46.875, -1407.12), (50.625, -1405.5)), ((53.625, -1406.75), (60.5, -1403.75)), ((73.75, -1391.25), (66, -1389.38)),
        ((102.5, -1356.25), (99.625, -1351)), ((84.5, -1347.5), (86.125, -1339.75)),
        ((66.875, -1313.5), (64.375, -1314.62)), ((59, -1315.62), (52.125, -1317.62)), ((40, -1330.75), (46.75, -1331.88)),
        ((11.875, -1364.62), (14.625, -1370.25)),
    ]:
        teeth(p, a, b)


def markings(p: Survey) -> None:
    circulation(p)
    # Erbsville, including the left-turn pocket at the gas station.
    p.line((49.7, -1440), (50, -1430), (50.5, -1420.38), (49.75, -1415.12))
    p.dash((49.75, -1415.12), (47.75, -1409.5), run=.69, pitch=1.73)
    p.dash((53.3, -1440), (53.625, -1426), (54.875, -1417))
    p.line((54.875, -1417), (54.75, -1412.88), (52.75, -1406.5))
    p.line((56.125, -1417.75), (57.25, -1412.75), (56.875, -1404.38))
    p.dash((63, -1440), (63.875, -1421.88), (64.5, -1414.25))
    p.dash((66.4, -1440), (66.875, -1426.75), (68.25, -1401))
    p.line((69.75, -1440), (68.875, -1426.88), (68.625, -1419.75))
    p.dash((68.625, -1419.75), (69.625, -1412), run=.82, pitch=2.12)
    p.divide((56.24, -1440), (57, -1431.75), (58.75, -1418.62), (60.375, -1410.5), (60.875, -1402.12))
    p.divide((60.45, -1440), (60.875, -1431.5), (62.5, -1419.62), (63.125, -1410), (63.625, -1401.38))
    arrow(p, 50.5, -1410.88, (-.35, 1), "right", False)
    arrow(p, 55, -1411.5, (-.18, 1))
    arrow(p, 58.25, -1409.5, (.05, 1), "left")
    arrow(p, 61.62, -1437.98, (-.01, -1), "left", False)
    arrow(p, 44.5, -1394.62, (-.54, 1), "right", False)
    p.stamp(70.58, -1435, .02, -1, False)

    # Erb West on both sides, including the channel feeding the plaza.
    p.line((-47, -1391.62), (-20, -1386.28), (-1, -1382.04))
    p.dash((-48, -1388.34), (-20, -1382.8), (5, -1378.3))
    p.line((4, -1378.29), (17.55, -1377.03))
    p.line((-48, -1377.38), (-23, -1372.54), (-3, -1368.62), (6.55, -1366.71))
    p.dash((-48, -1380.22), (-25, -1376.34), (-14, -1374.53))
    p.line((-14, -1374.53), (0, -1371.1), (14, -1367.32))
    p.divide((-46, -1384.45), (-31, -1380.91), (-16, -1378.47), (10.86, -1373.91), (17, -1373.03))
    p.divide((-46, -1382.74), (-40, -1379.48), (-30, -1377.0), (-16, -1374.7), (0, -1372.3), (10, -1370.73), (16.5, -1370.0))
    for z, turn in [(-1369.02, "left"), (-1365.58, "right")]:
        arrow(p, 4.9, z, (1, .17), turn)
    arrow(p, -32, -1381.84, (-1, -.2), "left", False)

    p.divide((97.5, -1351.41), (104.3, -1350.45), (115.1, -1348.78), (131, -1344.83))
    p.divide((96, -1347.78), (102.5, -1346.79), (114.75, -1344.42), (131, -1341.73))
    p.line((100, -1354.86), (111, -1352.86), (123, -1350.9))
    p.dash((123, -1350.9), (131, -1349.02))
    p.dash((98, -1342.07), (110, -1340.9), (131, -1337.9))
    p.line((131, -1351.95), (121, -1354.9), (113, -1355.47))
    p.line((108, -1337.55), (120, -1335.7), (131, -1334.92))
    arrow(p, 110, -1355.06, (-1, -.135), "right")
    arrow(p, 110, -1351.55, (-1, -.147), "left")

    # Ira Needles. The cycle shoulders taper at the boarding pads.
    p.dash((46, -1320.62), (46.875, -1308.5), (46.875, -1294), (46.91, -1287))
    p.dash((46.91, -1287), *((a-3.61, v) for v, _, a, _, _ in SOUTH[2:-1]), (56.65, -1130))
    p.dash(*((b+3.65, v) for v, _, _, b, _ in SOUTH[:-1]), (69.25, -1130))
    p.line((57.5, -1317.62), (57.75, -1306.25), (57.375, -1296.62), (56.6, -1290))
    p.line((60.625, -1315.5), (60, -1307.12), (60, -1298.5), (59.56, -1290))
    p.dash((59.56, -1290), (58.71, -1271), (58.3, -1260), run=1.33, pitch=3.1)
    p.divide((47.625, -1320.62), (49, -1311.12), (49.5, -1300.25), *((a-.62, v) for v, _, a, _, _ in SOUTH))
    p.divide((53, -1319), (52.75, -1310.12), (53.375, -1297), *((b+.62, v) for v, _, _, b, _ in SOUTH))
    p.dash(*((w+1.73, v) for v, w, _, _, _ in SOUTH[4:7]), run=1.12, pitch=2.76)
    p.line(*((w+1.73, v) for v, w, _, _, _ in SOUTH[6:]))
    p.line(*((e-1.73, v) for v, _, _, _, e in SOUTH[6:]))
    arrow(p, 55.07, -1299, (-.065, -1), "left", False)
    arrow(p, 58.35, -1299, (.01, -1))
    arrow(p, 61.69, -1299, (.18, -1), "right", False)
    arrow(p, 69.25, -1327.62, (.53, -1), "right", False)
    arrow(p, 55.93, -1232, (-.045, -1), "left")
    arrow(p, 59.22, -1232, (.02, -1), "right")
    p.stamp(41.24, -1216, .02, 1, False)
    p.stamp(61.27, -1199, -.076, -1, False)


class ErbSurvey(Survey):
    def surfaces(self, district, zone, drives, paths) -> list[geo.Geometry]:
        # Stop parking aisles at the surveyed flares.
        aprons = self.world(self.aprons)
        drives = drives.difference(zone).union(aprons)
        layers = super().surfaces(district, zone, drives, paths)
        # The pilot crossings use the raised grey paving and its white
        # markings. Keep the warning tiles off the road and curb face.
        tables = self.world(self.crossings).intersection(clearance(layers[0], .052)).buffer(0)
        layers[7] = tables
        layers[8] = self.world(self.bars).intersection(tables)
        for k in (2, 3, 4, 5):
            layers[k] = layers[k].difference(tables)
        texture = self.world(self.tactile).intersection(clearance(layers[1].union(layers[6]), -.04))
        layers[6] = layers[6].difference(texture).difference(layers[3])
        layers[11] = layers[11].union(texture)
        # Share the new vertices where walks and islands meet the asphalt
        # so tile quantisation leaves neither wedges nor a double surface.
        road = geo.snap(layers[0], layers[1].union(layers[6]), .018)
        layers[0] = road.difference(layers[6])
        layers[1] = layers[1].difference(layers[0])
        return layers


def survey() -> Survey:
    p = ErbSurvey(-2989.35, 2815.75, .194, 1)
    rim = outline()
    paving(p, rim)
    sidewalks(p, rim)
    crossings(p)
    markings(p)
    p.extent = p.world(geo.box(-65, -1440, 131, -1130))
    zone = geo.union_all([rim.buffer(9, quad_segs=4), p.walk, p.aprons])
    p.zone = zone.intersection(geo.box(-48, -1440, 131, -1130))
    # Give adjacent surveys identical curb and sidewalk vertices before
    # the 2 cm tile quantisation rotates each cut into the city frame.
    joins = geo.MultiPoint([
        *((u, -1440) for u in (42.6, 44.4, 48, 56.9, 59.8, 71.4, 73.95, 76.05)),
        *((u, -1130) for u in (45.2, 46.95, 51.3, 60.5, 65.45, 74.6, 77.3, 79.8)),
        *((131, v) for v in (-1358.26, -1355.98, -1353.28, -1344.12, -1342.43, -1333.25, -1331.45, -1329.04)),
    ])
    p.bed = geo.snap(p.bed, joins, .02)
    p.zone = geo.snap(p.zone, joins, .02)
    return p


def apply(scene: dict, district: object, result: dict, encode: Encoder) -> None:
    survey().apply(scene, district, result, encode)
