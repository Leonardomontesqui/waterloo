"""Fit GRT shapes to the same road ribbons used by the streamed city tiles."""
import csv
import io
import json
import math
from collections import defaultdict
from pathlib import Path
from zipfile import ZipFile

import numpy as np
import shapely as sh


def projected(row, prefix):
    x = (float(row[prefix + "lon"]) + 80.544) * 80930
    z = (43.471 - float(row[prefix + "lat"])) * 111120
    return 0.894427 * x - 0.447214 * z, 0.447214 * x + 0.894427 * z


def length(v):
    return np.hypot(v[..., 0], v[..., 1])


def unit(v):
    return v / np.maximum(length(v), .0001)[..., None]


def normal(v):
    return np.stack([-v[:, 1], v[:, 0]], axis=1)


def along(p):
    return np.r_[0, np.cumsum(length(np.diff(p, axis=0)))]


def sample(p, d, u):
    return np.stack([np.interp(u, d, a) for a in p.T], axis=-1)


class Feed:
    def __init__(self, file, shapes):
        def rows(table):
            with feed.open(table + ".txt") as raw:
                yield from csv.DictReader(io.TextIOWrapper(raw, "utf-8-sig"))

        self.tracks = defaultdict(list)
        self.stops = defaultdict(list)
        with ZipFile(file) as feed:
            self.sites = {int(r["stop_id"]): (r["stop_name"], *projected(r, "stop_"))
                          for r in rows("stops") if r["stop_id"].isdigit()}
            for r in rows("shapes"):
                key = int(r["shape_id"])
                if key in shapes:
                    self.tracks[key].append(projected(r, "shape_pt_"))
            # Both southbound shapes repeat Albert from Weber to Longwood,
            # adding a diagonal across the adjacent block between the copies.
            for key in shapes.intersection({190041, 190042}):
                path = self.tracks[key]
                junction = [i for i, (x, z) in enumerate(path)
                            if math.hypot(x - 1522.83, z + 1833.01) < 1]
                if len(junction) == 2:
                    del path[junction[0]:junction[1]]
            trips = {}
            for r in rows("trips"):
                key = int(r["shape_id"])
                if key in shapes:
                    trips.setdefault(key, r["trip_id"])
            if missing := shapes.difference(trips):
                raise ValueError(f"GRT has changed shapes {missing}. Check the route and junctions before rebuilding.")
            by_trip = {v: k for k, v in trips.items()}
            for r in rows("stop_times"):
                key = by_trip.get(r["trip_id"])
                if key is not None:
                    self.stops[key].append(int(r["stop_id"]))


def way_id(row):
    h = 0x811c9dc5
    for v in row:
        h = ((h ^ round(v * 100)) * 0x01000193) & 0xffffffff
    return h


class Streets:
    def __init__(self):
        coordinates, widths = [], []
        for path in sorted(Path("public/city/t").glob("*.json")):
            origin = np.array([int(a) * 400 for a in path.stem.split("_")])
            info = Path("public/city/streets") / path.name
            mapped = dict(json.loads(info.read_text())["ways"]) if info.exists() else {}
            for row in json.loads(path.read_text())["r"]:
                cls = row[0]
                if cls > 5:
                    continue
                w = (mapped.get(way_id(row), 0) / 100 if mapped else 0) or [14, 11, 9, 8, 7, 4.5][cls]
                p = np.reshape(row[1:], (-1, 2)) * .1 + origin
                for a, b in zip(p, p[1:]):
                    if math.dist(a, b) > .02:
                        coordinates.append([a, b])
                        widths.append(w)
        self.segments = np.array(coordinates)
        self.width = np.array(widths)
        self.lines = sh.linestrings(self.segments)
        self.tree = sh.STRtree(self.lines)
        cars = []
        data = json.loads(Path("src/city-population.json").read_text())
        for tile, (_, _, parking) in data.items():
            x, z = [int(t) * 400 for t in tile.split("_")]
            for i in range(0, len(parking), 3):
                cars.append([x + parking[i]/8, z + parking[i+1]/8])
        self.cars = np.array(cars)
        self.parked = sh.STRtree(sh.points(self.cars))

    def pass_parked(self, lane, t, stops, step):
        # On local roads, pull outside the parallel parking strip before
        # reaching a parked vehicle. Keep boarding positions on the kerb.
        i, j = self.parked.query(sh.points(lane), predicate="dwithin", distance=5)
        if not len(i):
            return lane
        pull = np.zeros(len(lane))
        normal_t = normal(t)
        for k in np.unique(j):
            ds = length(lane - self.cars[k])
            m = np.argmin(ds)
            cross = (self.cars[k] - lane[m]) @ normal_t[m]
            if abs(cross) >= 2.85:
                continue
            d = (np.arange(len(lane)) - m) * step
            w = np.clip((27 - np.abs(d)) / 18, 0, 1)
            pull = np.minimum(pull, (cross - 2.92) * w**2 * (3 - 2*w))
            for u in list(stops):
                if abs(d[u]) > 21:
                    continue
                v = m + round(math.copysign(28 / step, d[u] or -1))
                if 0 < v < len(lane)-1 and v not in stops:
                    stops[v] = stops.pop(u)[0], 0
        return lane + normal_t * pull[:, None]

    def fit(self, p, t):
        # At a crossing prefer the road parallel to the direction of travel.
        i, j = self.tree.query(sh.points(p), predicate="dwithin", distance=13)
        a, b = self.segments[j].transpose(1, 0, 2)
        v = b - a
        u = np.sum((p[i] - a) * v, axis=1) / np.sum(v * v, axis=1)
        centre = a + np.clip(u, 0, 1)[:, None] * v
        alignment = np.sum(unit(v) * t[i], axis=1)
        score = length(centre - p[i]) + (1 - np.abs(alignment)) * 21 + np.maximum(7 - self.width[j], 0) * .63
        best = np.full(len(p), 12.)
        np.minimum.at(best, i, score)
        pick = score == best[i]
        # Preserve progress through intersections, including where tile rows end.
        right = normal(t)
        shift = np.zeros(len(p))
        width = np.full(len(p), 7.5)
        shift[i[pick]] = np.sum((centre[pick] - p[i[pick]]) * right[i[pick]], axis=1)
        width[i[pick]] = self.width[j[pick]]
        return shift, width


def smooth(p, kernel):
    return sum(np.roll(p, i - len(kernel) // 2, axis=0) * v for i, v in enumerate(kernel)) / sum(kernel)


def round_corners(p, stops):
    # Close GTFS vertices at a right turn can ask the front axle to turn
    # inside its own wheelbase. Round only the bends tighter than a bus.
    d = along(p)
    u = np.linspace(0, d[-1], max(4, round(d[-1] / 3.2) + 1))
    targets = [j + offset for j, (_, offset) in stops.items()]
    positions = np.interp(targets, np.arange(len(p)), d) / u[1]
    indices = np.arange(len(u))
    p = sample(p, d, u)
    for _ in range(32):
        chords = np.diff(p, axis=0)
        ds = length(chords)
        k = np.diff(unit(chords), axis=0) / ((ds[:-1] + ds[1:]) / 2)[:, None]
        high = length(k)
        if high.max() < .081:
            break
        weight = np.clip((high - .064) * 24, 0, 1)
        weight = np.convolve(weight, [.14, .44, .14], mode="same")
        p[1:-1] += weight[:, None] * ((p[2:] + p[:-2]) / 2 - p[1:-1])
        d = along(p)
        u = np.linspace(0, d[-1], len(p))
        # Track each stop along its local segment as tight bends shorten.
        positions = np.interp(positions, indices, d) / u[1]
        p = sample(p, d, u)
    steps = np.rint(positions).astype(int)
    moved = {j: sid for j, (sid, _) in zip(steps, stops.values())}
    if len(moved) != len(stops):
        raise ValueError("Coincident stops on GRT shape")
    p[steps] = sample(p, indices, positions)
    return p, moved



def simplify(p, stops):
    # Numbered knots are the exact centre of a stationary bus.
    out = []
    for i, j in zip(sorted({0, *stops}), sorted({*stops, len(p)-1})):
        pts = sh.simplify(sh.LineString(p[i:j+1]), .12).coords
        if not out:
            out.append(list(pts[0]))
        out.extend(list(x) for x in pts[1:])
        if j in stops:
            out[-1].append(stops[j])
    return out


class Lanes:
    def __init__(self, feed):
        self.feed = feed
        self.streets = Streets()

    def section(self, key, start=None, end=None):
        coords = np.array(self.feed.tracks[key])
        shape = sh.LineString(coords)
        d = along(coords)
        a = 0 if start is None else shape.project(sh.Point(start[:2]))
        b = d[-1] if end is None else shape.project(sh.Point(end[:2]))
        if b <= a + 4:
            raise ValueError(f"Check seams for shape {key}, {a:.1f} to {b:.1f}")
        # Include shoulders at either end to keep the filter symmetric.
        n = math.ceil((b - a) / 3)
        step = (b - a) / n
        u = a + np.arange(-7, n + 8) * step
        p = sample(coords, d, u)
        t = unit(sample(coords, d, u + 6) - sample(coords, d, u - 6))
        shift, width = self.streets.fit(p, t)
        stops = {}
        sids = self.feed.stops[key]
        last = -1
        for i, sid in enumerate(sids):
            site = sh.Point(self.feed.sites[sid][1:])
            s = shape.project(site)
            if i == 0:
                s = 0
            elif i == len(sids) - 1:
                s = d[-1]
            elif s < last:
                local = np.flatnonzero((d >= last - 5) & (d < last + 2000))
                if len(local) > 1:
                    s = d[local[0]] + sh.LineString(coords[local]).project(site)
            last = s
            if not (a + 3 < s < b - 3):
                continue
            target = (s - a - 4.897) / step
            j = round(target)
            if j > 0 and j < n:
                stops[j] = sid, target - j

        margin = np.clip(width * .5 - 1.75, .04, 4.95)
        for j in stops:
            idx = 7 + j
            margin[idx-5:idx+6] = np.maximum(margin[idx-5:idx+6], width[idx-5:idx+6] * .5 - 1.54)
        offset = shift + margin
        lane = p + normal(t) * offset[:, None]
        lane = smooth(smooth(lane, [1, 2, 3, 2, 1]), [1, 2, 3, 2, 1])[7:-7]
        lane = self.streets.pass_parked(lane, t[7:-7], stops, step)
        for seam, view in ((start, lane), (end, lane[::-1])):
            if seam is None:
                continue
            weight = np.maximum(1 - np.arange(len(view)) * step / 23, 0)
            view += (seam[:2] - view[0]) * (weight * weight * (3 - 2 * weight))[:, None]
        return simplify(*round_corners(lane, stops))
