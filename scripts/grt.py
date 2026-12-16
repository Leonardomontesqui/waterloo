"""Build Waterloo bus paths from the Region of Waterloo static GRT feed."""
import json
import math
import sys
import subprocess
import grt_erbsville as erbsville
from grt_boardwalk import boardwalk
from grt_central import central, city_hall
from grt_columbia import columbia
from grt_frederick import frederick
from grt_laurel import columbia_east, columbia_west, express_north, express_south, laurelwood
from grt_market import market
from grt_midtown import king_west, mount_hope
from grt_northfield import northfield
from grt_sundew import from_sundew, to_sundew
from grt_west import west
from grt_king import king, union_east
from grt_university import university
from grt_conestoga import conestoga
from grt_waterloo import interline, waterloo
from pathlib import Path

from grt_lanes import Feed, Lanes
from grt_erb import caroline_south, caroline_north


def join(*sections):
    out = []
    for section in sections:
        for row in section:
            point = list(row)
            if out and math.dist(out[-1][:2], point[:2]) < .22:
                if len(point) == 3:
                    out[-1] = point
                continue
            out.append(point)
    return out


class Network:
    def __init__(self, feed, shapes):
        self.feed = Feed(feed, shapes)
        self.lanes = Lanes(self.feed)
        self.lines = []
        self.names = {}

    def block(self, path, changes, timetable):
        """The first arrival and each leg's running time in game seconds.
        Repeat every two ION headways so shared bays stay staggered."""

        offset, *runs = timetable
        interval = 212
        if len(changes) != len(runs) or sum(runs) % interval:
            raise ValueError("Invalid terminal times")
        if math.dist(path[0][:2], path[-1][:2]) < .22:
            path.pop()
        start = next(i for i, row in enumerate(path)
                     if len(row) == 3 and row[2] == changes[0][0])
        rows = path[start:] + path[:start]
        calls, knots = [], []
        change = 0
        for i, row in enumerate(rows):
            knots.extend(round(v * 100) for v in row[:2])
            if len(row) < 3:
                continue
            sid = row[2]
            self.names[sid] = self.feed.sites[sid][0].replace("University Of", "University of")
            call = [i, sid]
            if change < len(changes) and sid == changes[change][0]:
                call.extend(changes[change][1:])
                call.append(runs[change])
                change += 1
            calls.append(call)
        if change != len(changes):
            raise ValueError(f"Unreached route change {changes[change]}")
        self.lines.append(dict(interval=interval, offset=offset, calls=calls, points=knots))

    def through(self, inbound, outbound, sid):
        a, b = inbound[-1], outbound[0]
        if math.dist(a[:2], b[:2]) > 12:
            raise ValueError(f"Unconnected terminal {sid}")
        p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, sid]
        inbound[-1] = outbound[0] = p

    def erb(self):
        terminal = boardwalk(5)
        section = self.lanes.section
        north, south = king(7, 0), king(7, 1)
        nb = [p for p in north if 1380 < p[1] < 1740]
        sb = [p[:2] if p[2:] == [4048] else p for p in south if 1110 < p[1] < 1736]
        sb = [p for p in sb if p[1] < 1460] + [
            [1244.99, 1464.22], [1239.30, 1474.95], [1236.68, 1482.51],
            [1234.65, 1490.28, 4015], [1232.76, 1498.08], [1230.82, 1509.05],
        ] + [p for p in sb if p[1] > 1510]
        east = join(section(50024, terminal[-1], caroline_south[0]), caroline_south,
                    [[1160.5, 1755.22], [1166.18, 1751.11], [1170.84, 1745.64],
                     [1174.41, 1739.23]], nb, section(50024, start=nb[-1]))
        west = join(section(50021, end=sb[0]), sb,
                    [[1164.51, 1741.3], [1161.95, 1745.14], [1156.55, 1749.91]],
                    caroline_north, section(50021, caroline_north[-1], terminal[0]))
        self.through(east, west, 2434)
        self.block(join(terminal, east, west), [
            (4003, 5, "Daniel / Bloomingdale"),
            (2434, 5, "The Boardwalk"),
        ], [92, 2160, 2080])

    def bathurst(self):
        terminal = conestoga(14)
        out = self.lanes.section(140012, start=terminal[-1])
        back = self.lanes.section(140014, end=terminal[0])
        self.through(out, back, 1219)
        self.block(join(terminal, out, back), [
            (3800, 14, "Northland / Rupert"),
            (1219, 14, "Conestoga Station"),
        ], [207, 478, 582])

    def columbia(self):
        terminal = conestoga(31)
        a, b = columbia(31, 0)
        c, d = columbia(31, 1)
        east = join(from_sundew, columbia_east, a, waterloo(31, 0), b,
                    self.lanes.section(310046, b[-1], terminal[0]))
        west = join(self.lanes.section(310060, terminal[-1], c[0]), c, waterloo(31, 1), d,
                    columbia_west, to_sundew)
        self.block(join(terminal, west, east), [
            (4005, 31, "Columbia / Sundew"),
            (4023, 31, "Conestoga Station"),
        ], [39, 2584, 2504])

    def university(self, route, east, west, mall, board):
        c, b = conestoga(route), boardwalk(route)
        if route == 29:
            b = join(erbsville.keats_west, b, erbsville.keats_east)
        i, j = university(route, 0), university(route, 1)
        section = self.lanes.section
        self.block(join(c, section(west, c[-1], j[0]), j, section(west, j[-1], b[0]),
                        b, section(east, b[-1], i[0]), i, section(east, i[-1], c[0])), [
            (mall, route, "The Boardwalk"),
            (board, route, "Conestoga Station"),
        ], [66, 2398, 2266] if route == 202 else [108, 2572, 2516])

    def campus(self):
        # Four pairs in the weekday GRT block data serve a common boarding
        # pole at UW. The west and east terminal throats are not turnarounds.
        section = self.lanes.section
        c9, b13 = conestoga(9), boardwalk(13)
        toward, away = laurelwood()
        _, nine = columbia(9, 0)
        back, _ = columbia(9, 1)
        _, thirteen = columbia(13, 1)
        lake, _ = columbia(13, 0)
        up, down = university(19, 0), university(19, 1)
        east, westbound = northfield(9, 0), northfield(9, 1)
        campus = join(interline(30, 9), nine, section(90020, nine[-1], east[0]), east,
                      section(90020, east[-1], c9[0]), c9, section(90004, c9[-1], westbound[0]),
                      westbound, section(90004, westbound[-1], back[0]), back,
                      interline(9, 13), thirteen,
                      toward, erbsville.south, b13, erbsville.north, away,
                      lake, interline(13, 19), up)
        ring = json.loads(subprocess.check_output(["node", "scripts/grt-ring.mjs"]))
        for outward, inward, code, label, terminus in [
                (190039, 190041, "19A", "St. Jacobs Market", 3833),
                (190040, 190042, "19B", "Northfield", 3323)]:
            # The published diagonal through Parkside clips the corporate
            # campus. Follow the right-angle bend and both marked crossings.
            north, south = northfield(code, 0), northfield(code, 1)
            market_loop = market(19) if code == "19A" else []
            end = market_loop[0] if market_loop else south[0]
            a = join(section(outward, up[-1], north[0]), north,
                     [[1156.9, -2879], [1156.2, -2888.1], [1154.5, -2892.56],
                      [1150.8, -2897.12], [1145.1, -2900.12], [1138.1, -2901.45],
                      [1074.7, -2903.05], [993, -2904.05], [966.4, -2903.91, 3325],
                      [916.1, -2902.92], [868.4, -2902.28], [861.0, -2903.01],
                      [855.85, -2905.34], [852.13, -2909.37], [850.45, -2914.69]],
                     section(outward, [849.8, -2923], end))
            if code == "19A":
                b = join(market_loop, section(inward, market_loop[-1], [844.45, -2931.65]),
                         [[844.74, -2912.68], [846.03, -2907.41],
                          [849.13, -2902.91], [853.85, -2899.83], [860.45, -2898.04],
                          [869.8, -2897.85], [921.4, -2898.5, 2364], [992.7, -2899.51],
                          [1074.7, -2898.49], [1136.45, -2896.99], [1142.27, -2895.75],
                          [1147.37, -2892.48], [1150.75, -2887.21], [1152.12, -2880.4]],
                         south)
            else:
                b = south
            rows = join(campus, a, b, section(inward, south[-1], down[0]),
                        down, interline(19, 30), ring)
            timetable = ([117, 1608, 1640, 1700, 1684, 1139, 1158, 399]
                         if code == "19A" else [14, 1651, 1556, 1688, 1702, 1266, 835, 418])
            self.block(rows, [
                (1078, 9, "Conestoga Station"),
                (1128, 9, "University of Waterloo"),
                (1262, 13, "The Boardwalk"),
                (4002, 13, "University of Waterloo"),
                (1223, code, label),
                (terminus, code, "University of Waterloo"),
                (1264, 30, "Ring Road"),
            ], timetable)

    def downtown(self):
        section = self.lanes.section
        k, f = conestoga(7), city_hall(frederick(7))
        south, north = king(7, 1), king(7, 0)
        to_frederick = king_west(section(70116, south[-1], f[0]), 1)
        to_conestoga = king_west(section(70114, f[-1], north[0]), 0)
        self.block(join(k, south, to_frederick, f, to_conestoga, north), [
            (1130, 7, "Frederick Station"),
            (1088, 7, "Conestoga Station"),
        ], [131, 1223, 1109])
        b, d = boardwalk(4), frederick(4)
        east = union_east(section(40038, b[-1], d[0]), 1902)
        west = union_east(section(40014, d[-1], b[0]), 2538)
        self.block(join(b, east, d, west), [
            (4003, 4, "Frederick Station"),
            (1088, 4, "The Boardwalk"),
        ], [174, 1558, 1622])
        c, v = conestoga(6), central(6)
        self.block(join(c, section(60126, c[-1], v[0]), v,
                        section(60127, v[-1], c[0])), [
            (1126, 6, "Central Station"),
            (3226, 6, "Conestoga Station"),
        ], [34, 1701, 1691])

    def westmount(self):
        section = self.lanes.section
        w, d = west(12), central(8)
        a, b = university(8, 0), university(12, 1)
        c, e = university(12, 0), university(8, 1)
        self.block(join(d, section(80055, d[-1], a[0]), a, b,
                        section(120045, b[-1], w[0]), w, section(120044, w[-1], c[0]),
                        c, e, section(80065, e[-1], d[0])), [
            (1375, 8, "University / King"),
            (3621, 12, "Westmount / Ottawa"),
            (3183, 12, "University / King"),
            (2785, 8, "Frederick Station"),
        ], [71, 829, 1244, 1421, 958])

    def express(self):
        section = self.lanes.section
        mall, turn = conestoga(201), west(201)
        a, b = columbia(201, 1)
        c, d = columbia(201, 0)
        self.block(join(mall, king(201, 1), a, waterloo(201, 1), b,
                        express_south, section(2010062, express_south[-1], turn[0]), turn,
                        section(2010006, turn[-1], express_north[0]), express_north, c,
                        waterloo(201, 0), d, king(201, 0)), [
            (1127, 201, "Ottawa / Fischer-Hallman"),
            (4095, 201, "Conestoga Station"),
        ], [75, 1793, 1599])

    def public_square(self):
        section = self.lanes.section
        turn = west(16)
        north = [p for p in king(7, 0) if 1115 < p[1] < 2240]
        south = [p for p in king(7, 1) if p[1] > 1762]
        bridgeport = [
            [1348.78, 1102.10], [1349.14, 1096.96], [1347.48, 1092.92],
            [1344.43, 1089.97], [1338.93, 1087.40],
        ]
        william = [
            [1147.24, 1761.64], [1154.90, 1758.0], [1159.56, 1757.38],
            [1163.97, 1758.23], [1167.48, 1760.12], [1170.22, 1763.27],
        ]
        self.block(join(north, bridgeport, section(160040, bridgeport[-1], caroline_south[7]),
                        caroline_south[7:], william, south,
                        mount_hope(section(160040, south[-1], turn[0])), turn,
                        section(160032, turn[-1], north[0])), [
            (1907, 16, "Block Line / Kingswood"),
            (1028, 16, "Waterloo Public Square"),
        ], [173, 1641, 1539])

    def market(self):
        self.block(join(conestoga(21), market(21)), [
            (3798, 21, "St. Jacobs Market"),
            (3833, 21, "Conestoga Station"),
        ], [118, 616, 444])

    def save(self, file):
        payload = dict(names=self.names, lines=self.lines)
        Path(file).write_text(json.dumps(payload, separators=(",", ":")) + "\n")
        print(f"{len(self.lines)} blocks, {len(self.names)} platforms, {sum(len(b['calls']) for b in self.lines)} calls")


if __name__ == "__main__":
    net = Network(sys.argv[1], {50024, 50021, 90020, 90004, 130025, 130029,
        140012, 140014, 190039, 190041, 190040, 190042, 290039, 290040,
        310046, 310060, 2020021, 2020023, 70116, 70114, 40038, 40014, 60126, 60127,
        80055, 80065, 120045, 120044, 2010062, 2010006, 160040, 160032})
    net.erb()
    net.bathurst()
    net.columbia()
    net.university(29, 290039, 290040, 1129, 4003)
    net.university(202, 2020021, 2020023, 3799, 4001)
    net.campus()
    net.downtown()
    net.westmount()
    net.express()
    net.public_square()
    net.market()
    net.save("public/grt.json")
