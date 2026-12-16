"""Build outer neighbourhood walks, Lime stops and drivable bays from the city tiles.

Run with Shapely 2 from the project root, then run node scripts/parking-bays.mjs.
Each feature has a single owner tile, even if it crosses the tile boundary.
"""
import argparse
from collections import Counter, defaultdict
import json
from math import atan2, ceil, floor, hypot
from pathlib import Path
from random import Random
import subprocess

import shapely as geo

CITY = Path("public/city")
OUTPUT = Path("src/city-population.json")
SIZE, WIDTHS = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    'import {tileSize,roadWidths} from "./src/city-plan.js";console.log(JSON.stringify([tileSize,roadWidths]))',
]))
SCALE = 8  # Exactly representable in the GPU instance and contact shadow matrices.


def tile(x, z):
    return f"{floor(x / SIZE)}_{floor(z / SIZE)}"


def origin(key):
    i, j = map(int, key.split("_"))
    return i * SIZE, j * SIZE


def snap(x, z):
    return round(x * SCALE) / SCALE, round(z * SCALE) / SCALE


def city():
    index = json.loads((CITY / "index.json").read_text())
    # Hand-dressed streets and their special grades have their own circulation.
    solids = [geo.box(-1050, -1030, 1050, 1050)]
    for key in json.loads(Path("src/street-tiles.json").read_text()):
        x, z = origin(key)
        solids.append(geo.box(x-8, z-8, x+SIZE+8, z+SIZE+8))
    ways, lots, buildings, traffic, foot = [], [], [], [], []
    for key in sorted(index["tiles"]):
        x, z = origin(key)

        def points(row):
            return [(x+a/10, z+b/10) for a, b in zip(row[1::2], row[2::2])]

        raw = json.loads((CITY / "t" / f"{key}.json").read_text())
        for row in raw["b"]:
            buildings.append(geo.Polygon(points(row)))
        for row in raw["a"]:
            if row[0] in (3, 4):
                poly = geo.Polygon(points(row))
                if row[0] == 4:
                    solids.append(poly)
                elif poly.is_valid and poly.area >= 100:
                    lots.append(poly)
        for row in raw["r"]:
            kind = row[0]
            way = geo.LineString(points(row))
            if way.length < .1:
                continue
            surface = way.buffer(WIDTHS[kind]/2, quad_segs=3)
            if kind in (6, 7):
                foot.append(surface)
            else:
                traffic.append(surface)
            if kind in (2, 3, 4, 6, 7):
                ways.append((kind, way, surface))
    return index, solids + buildings, buildings, traffic, foot, ways, lots


class Spacing:
    """Small incremental exclusion grid shared across tile boundaries."""
    def __init__(self, gap):
        self.gap = gap
        self.cells = defaultdict(list)

    def accept(self, x, z):
        i, j = floor(x / self.gap), floor(z / self.gap)
        for a in range(i-1, i+2):
            for b in range(j-1, j+2):
                for u, v in self.cells.get((a, b), ()):
                    if (u-x)**2 + (v-z)**2 < self.gap**2:
                        return False
        self.cells[i, j].append((x, z))
        return True


def blocked(tree, shape, margin):
    return tree.query(shape, predicate="dwithin", distance=margin).size != 0


def generate():
    index, solids, buildings, traffic, foot, ways, lots = city()
    keys = set(index["tiles"])
    obstacles = geo.STRtree(solids)
    roads = geo.STRtree(traffic)
    walks = geo.STRtree(foot)
    developed = geo.STRtree(buildings)
    rng = Random(210)
    counts = Counter()
    result = defaultdict(lambda: [[], [], []])

    def add(group, x, z, a, b=None):
        key = tile(x, z)
        assert key in keys
        ox, oz = origin(key)
        values = [round((x-ox)*SCALE), round((z-oz)*SCALE)]
        if b is None:
            values.append(round(a*1000))
        else:
            values.extend([round((a-ox)*SCALE), round((b-oz)*SCALE)])
        result[key][group].extend(values)

    # Leave room on both sides for opening a door, and ahead to pull out.
    parked = Spacing(9.5)
    exits = []

    def park(x, z, dx, dz, lot=None, street=None):
        x, z = snap(x, z)
        key = tile(x, z)
        if key not in keys or len(result[key][2]) >= (6 if lot is not None else 2)*3:
            return False
        strip = geo.LineString([(x-2.65*dx, z-2.65*dz), (x+6.4*dx, z+6.4*dz)])
        room = strip.buffer(2, cap_style="flat")
        if lot is not None and not lot.contains(room):
            return False
        if blocked(obstacles, room, .3) or blocked(walks, room, .2):
            return False
        # Parallel parking is allowed on the outer strip of its own local
        # street only. Reject junctions, railways and driveways.
        if any(traffic[i] is not street for i in roads.query(room, predicate="intersects")):
            return False
        if not parked.accept(x, z):
            return False
        exits.append(room)
        add(2, x, z, atan2(dx, dz))
        counts["lot" if lot is not None else "curb"] += 1
        return True

    rng.shuffle(lots)
    for lot in lots:
        corners = list(lot.minimum_rotated_rectangle.exterior.coords)
        for i in rng.sample(range(4), 4):
            x, z = corners[i]
            u, v = corners[i+1]
            l = hypot(u-x, v-z)
            if l < 5:
                continue
            tx, tz = (u-x)/l, (v-z)/l
            nx, nz = -tz, tx
            if (lot.centroid.x-x)*nx + (lot.centroid.y-z)*nz < 0:
                nx, nz = -nx, -nz
            found = 0
            spaces = range(3, int(l-2), 5)
            for d in rng.sample(spaces, len(spaces)):
                if park(x+tx*d+nx*3.3, z+tz*d+nz*3.3, nx, nz, lot=lot):
                    found += 1
                    if found == 3:
                        break
            if found:
                break

    # Prefer mapped paths. Where none are close, follow the verge of a
    # developed street. Inset at bends and break long blocks into local trips.
    rng.shuffle(ways)
    ways.sort(key=lambda w: w[0] < 6)
    segments = []
    for kind, way, street in ways:
        coords = list(way.simplify(.36).coords)
        for (x, z), (u, v) in zip(coords, coords[1:]):
            length = hypot(u-x, v-z)
            if length < 14:
                continue
            dx, dz = (u-x)/length, (v-z)/length
            n = ceil(length/51)
            for i in range(n):
                mid = (i+.5)*length/n
                cx, cz = x+dx*mid, z+dz*mid
                if kind < 6 and not blocked(developed, geo.Point(cx, cz), 72):
                    continue
                side = rng.choice((-1, 1))
                if kind == 4 and length/n >= 29:
                    # Scene +Z points south. Face with traffic on the right.
                    park(cx+2.25*side*dz, cz-2.25*side*dx, -side*dx, -side*dz, street=street)
                for sign in ([side] if kind >= 6 else [side, -side]):
                    offset = 0 if kind >= 6 else WIDTHS[kind]/2+1.27
                    segments.append((kind, cx+sign*dz*offset, cz-sign*dx*offset,
                                     dx, dz, length/(2*n)-1.5, sign))

    bays = geo.STRtree(exits)
    trips, stops = Spacing(38), Spacing(154)
    routes = []
    for kind, x, z, dx, dz, half, sign in segments:
        if tile(x, z) not in keys:
            continue
        # A driveway crossing one end should shorten the walk, never leave
        # a commuter pacing across moving traffic.
        for h in (half, half-5, half-11):
            if h < 5.5:
                break
            a, b = snap(x-h*dx, z-h*dz)
            c, d = snap(x+h*dx, z+h*dz)
            path = geo.LineString([(a, b), (c, d)])
            if tile(a, b) not in keys or tile(c, d) not in keys:
                continue
            if blocked(obstacles, path, 1.1) or blocked(roads, path, .68) or blocked(bays, path, .55):
                continue
            if trips.accept(x, z):
                add(0, a, b, c, d)
                routes.append(path)
                counts["path" if kind >= 6 else "verge"] += 1
            break

    # A Lime stands alongside the route facing along it. Check the entire
    # deck and dismount space against the snapped, final walk segments.
    paths = geo.STRtree(routes)
    for kind, x, z, dx, dz, half, sign in segments:
        off = (WIDTHS[kind]/2+.32 if kind >= 6 else 1.25)*sign
        a, b = snap(x+off*dz, z-off*dx)
        stop = geo.Point(a, b)
        if tile(a, b) not in keys or not blocked(developed, stop, 110):
            continue
        if blocked(obstacles, stop, 1.65) or blocked(roads, stop, 1.1) or blocked(bays, stop, 1):
            continue
        if blocked(paths, stop, 1.17) or not stops.accept(a, b):
            continue
        add(1, a, b, atan2(-sign*dx, -sign*dz))
        counts["Lime"] += 1

    # The two Hazel Street bays obstruct buses meeting at stop 1174.
    # Keep the same vehicle IDs at the two curb spaces on Blythwood.
    if "3_-4" in result and result["3_-4"][2] == [94, 3150, 244, 40, 2785, -2897]:
        result["3_-4"][2] = [496, 2839, -1331, 700, 2827, 1810]

    print(dict(counts), "tiles", len(result),
          "walk/Lime/car coverage", [sum(bool(v[i]) for v in result.values()) for i in range(3)])
    rows = [json.dumps(k)+":"+json.dumps(result[k], separators=(",", ":")) for k in sorted(result)]
    return "{\n" + ",\n".join(rows) + "\n}\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = generate()
    if args.check:
        if output != OUTPUT.read_text():
            raise SystemExit("Stale city population. Regenerate population and parking bays.")
    else:
        OUTPUT.write_text(output)
