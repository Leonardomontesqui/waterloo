"""Surveyed cross-sections of King Street. Coordinates are metres east of
the reference line, then metres along it, increasing towards Kitchener.
"""

from collections.abc import Callable, Sequence
from math import ceil, hypot

import numpy as np
import shapely as geo
from shapely.affinity import affine_transform
from street_rails import clip_way
from university_avenue import Markings, Point

Profile = Sequence[tuple[float, float, float]]
Encoder = Callable[[geo.Geometry, int, int], list]
GRID = .02


def swath(rows: Profile) -> geo.Polygon:
    return geo.Polygon([(a, t) for t, a, b in rows] + [(b, t) for t, a, b in reversed(rows)])


def pair_of_walks(rows: Profile, width: float) -> geo.Geometry:
    return geo.union_all([
        swath([(t, a, a + width) for t, a, b in rows]),
        swath([(t, b - width, b) for t, a, b in rows]),
    ])


def clearance(shape: geo.Geometry, width: float) -> geo.Geometry:
    # Buffer before re-quantising. GEOS can otherwise collapse entire groups
    # of parallel bars at clearances of one to two grid units.
    return geo.set_precision(geo.set_precision(shape, 0).buffer(width, quad_segs=2, join_style="mitre"), GRID)


def empty_tile() -> dict:
    return {"ways": [], "surfaces": [[] for _ in range(10)], "verge": []}


def tile_origin(key: str, size: int) -> tuple[int, int]:
    i, j = key.split("_")
    return int(i) * size, int(j) * size


def decode(rows: list, x: int, z: int) -> geo.Geometry:
    def ring(coords: list[int]) -> np.ndarray:
        return np.array(coords).reshape(-1, 2) * GRID + (x, z)
    polys = [geo.Polygon(ring(p[0]), [ring(h) for h in p[1:]])
             if isinstance(p[0], list) else geo.Polygon(ring(p)) for p in rows]
    return geo.set_precision(geo.union_all(polys, grid_size=GRID), GRID)


class Survey(Markings):
    def __init__(self, x: float, z: float, dx: float, dz: float) -> None:
        super().__init__()
        length = hypot(dx, dz)
        self.x, self.z = x, z
        self.u, self.v = dz / length, dx / length
        self.zone = geo.Polygon()
        self.extent: geo.Polygon | None = None
        self.bed = geo.Polygon()
        self.walk = geo.Polygon()
        self.refuge = geo.Polygon()
        self.guide = geo.Polygon()
        self.slots = geo.Polygon()
        self.steel = geo.Polygon()
        self.ties = geo.Polygon()
        self.tracks = geo.Polygon()
        self.margins = geo.Polygon()
        self.conflicts = geo.Polygon()
        self.extra_curbs: list[geo.Geometry] = []
        self.pavers: list[geo.Geometry] = []
        self.bollards: list[Point] = []

    def point(self, u: float, s: float) -> Point:
        return self.x + self.u*u + self.v*s, self.z - self.v*u + self.u*s

    def world(self, shape: geo.Geometry) -> geo.Geometry:
        matrix = [self.u, self.v, -self.v, self.u, self.x, self.z]
        return geo.set_precision(affine_transform(shape, matrix), GRID)

    def stamp(self, x: float, s: float, dx: float, ds: float, raised: bool) -> None:
        m = 1000 / hypot(dx, ds)
        self.stamps.append((*self.point(x, s), round((self.u*dx+self.v*ds)*m),
                            round((self.u*ds-self.v*dx)*m), int(raised)))

    def ribbons(self, scene: dict, result: dict, zone: geo.Geometry) -> tuple[geo.Geometry, geo.Geometry]:
        # Cut beyond the limit by more than a full ribbon width. The collar
        # inside this cut keeps the original mitres at oblique approaches.
        size = scene["tileSize"]
        limits = zone.buffer(10, quad_segs=2)
        geo.prepare(limits)
        masks: dict[int, geo.Geometry] = {}
        pieces: tuple[list, list] = ([], [])
        for key, tile in scene["tiles"].items():
            x, z = tile_origin(key, size)
            claimed = dict(result.get(key, {}).get("ways", []))
            for way, row in zip(tile["ids"], tile["r"]):
                kind = row[0]
                if kind < 5 and way in claimed:
                    continue
                line = geo.LineString(np.array(row[1:]).reshape(-1, 2)*.1 + (x,z))
                if not limits.intersects(line):
                    continue
                if kind == 9:
                    if line.intersects(zone):
                        clip_way(result.setdefault(key, empty_tile()), way, line, zone, x, z)
                    continue
                width = scene["roadWidths"][kind]
                if not geo.dwithin(line, zone, width/2):
                    continue
                if kind not in masks:
                    mask = zone.buffer(width+2.75,quad_segs=3).buffer(-2.4,quad_segs=3)
                    masks[kind] = mask if self.extent is None else mask.intersection(self.extent)
                cut = masks[kind]
                end = line.intersection(cut)
                panel = end.buffer(width/2, cap_style="flat", join_style="mitre")
                if self.extent is not None:
                    panel = panel.intersection(self.extent)
                if not panel.intersects(zone):
                    continue
                if way not in claimed:
                    clip_way(result.setdefault(key, empty_tile()), way, line, cut, x, z)
                if kind < 5:
                    panel = panel.difference(zone)
                elif kind >= 6:
                    # Keep the last few metres of paths to front doors but
                    # remove map footways running lengthwise under the walk.
                    if self.extent is not None:
                        panel = panel.difference(self.extent.boundary.buffer(width + 1.2))
                    attachment = end.intersection(zone.boundary)
                    panel = panel.difference(zone.difference(attachment.buffer(3.8, quad_segs=3)))
                pieces[int(kind >= 6)].append(panel)
        return tuple(geo.set_precision(geo.union_all(p, grid_size=GRID), GRID) for p in pieces)

    def surfaces(self, district: object, zone: geo.Geometry,
                 drives: geo.Geometry, paths: geo.Geometry) -> list[geo.Geometry]:
        ground = district.ground.intersection(zone.envelope)
        render = zone.difference(ground)
        bed = self.world(self.bed).intersection(render)
        if bed.geom_type == "GeometryCollection":
            bed = bed.buffer(0)
        refuge = self.world(self.refuge).intersection(bed)
        if not refuge.is_empty:
            bed = bed.difference(refuge)
        guide = self.world(self.guide).intersection(bed)
        tracks = self.world(self.tracks).intersection(render).difference(bed)
        side = self.world(self.walk).intersection(render).union(tracks)
        road = bed.union(drives.difference(side.union(ground)))
        walk = side.union(paths).difference(road).difference(tracks).difference(ground)
        if not refuge.is_empty:
            walk = walk.difference(refuge)
            road = road.difference(refuge)
        openings = self.world(geo.union_all(self.entries)).union(drives)
        joints = clearance(zone.boundary,.1).union(clearance(ground,.05))
        edge = bed.boundary.difference(joints).difference(openings)
        curb = edge.buffer(.115, cap_style="flat", join_style="mitre")
        lips = self.world(geo.union_all(self.extra_curbs))
        curb = curb.union(lips).intersection(render)
        if not tracks.is_empty:
            curb = curb.difference(tracks)
        gutter = edge.buffer(.43, cap_style="flat", join_style="mitre").intersection(bed)
        gutter = gutter.difference(clearance(curb,.03))
        inside = bed.difference(clearance(gutter.union(curb),.032))
        slots = self.world(self.slots).intersection(guide)
        if not slots.is_empty:
            inside = inside.difference(clearance(slots,.025))
        paint = self.world(geo.union_all(self.white))
        white = paint.intersection(inside)
        yellow = self.world(geo.union_all(self.yellow)).intersection(inside).difference(clearance(white,.03))
        green = self.world(geo.union_all(self.green)).intersection(inside).difference(clearance(white.union(yellow),.03))
        brick = self.world(geo.union_all(self.brick)).intersection(inside).difference(clearance(white.union(green).union(yellow),.03))
        margins = self.world(self.margins).intersection(tracks)
        conflicts = self.world(self.conflicts).intersection(tracks)
        if not tracks.is_empty:
            margins = margins.union(paint.intersection(tracks))
            conflicts = conflicts.difference(clearance(margins,.025))
        layers = [
            road.difference(guide), walk, gutter, curb, white, yellow, refuge,
            tracks, margins, conflicts, green, brick,
        ]
        if not guide.is_empty or self.pavers:
            layers.extend([guide, slots, self.world(self.steel).intersection(guide),
                           self.world(self.ties).intersection(guide)])
        if self.pavers:
            accent = self.world(geo.MultiPolygon(self.pavers)).intersection(walk)
            layers.append(accent.difference(curb))
        return [geo.set_precision(poly, GRID) for poly in layers]

    def apply(self, scene: dict, district: object, result: dict, encode: Encoder) -> None:
        size = scene["tileSize"]
        zone = self.world(self.zone)
        drives, paths = self.ribbons(scene, result, zone)
        layers = self.surfaces(district, zone, drives, paths)
        limits = zone.union(drives).union(paths)
        geo.prepare(limits)
        reserve = geo.union_all([layers[k] for k in [0,1,7,12] if k < len(layers)]).buffer(2.33)
        step = np.arange(-1, ceil(size/3)+1) * 3 + 1.5
        for key in scene["tiles"]:
            x, z = tile_origin(key, size)
            cell = geo.box(x, z, x+size, z+size)
            if not limits.intersects(cell) or not limits.intersection(cell).area:
                continue
            info = result.setdefault(key, empty_tile())
            rows = info["surfaces"]
            while len(rows) < len(layers):
                rows.append([])
            for i, original in enumerate(rows):
                new = layers[i] if i < len(layers) else geo.Polygon()
                local = new.intersection(cell)
                if not original and local.is_empty:
                    continue
                existing = decode(original, x, z)
                replace = zone
                if i == 1:
                    replace = zone.union(drives)
                merged = existing.difference(replace).union(local)
                if not existing.equals(merged):
                    rows[i] = encode(merged, x, z)
            if not self.tracks.is_empty:
                # Trim the old path collars to the final encoded edge of
                # the new bed, including the angled side-street returns.
                path = decode(rows[1], x,z)
                corridor = zone.buffer(4)
                path = path.difference(district.ground.intersection(corridor))
                for i in (6, 7, 0):
                    path = path.difference(decode(rows[i], x, z).intersection(corridor))
                rows[1] = encode(path, x, z)
            occupied = geo.intersects_xy(reserve, x + step[None, :], z + step[:, None]).ravel()
            for a, b in zip(info["verge"][::2], info["verge"][1::2]):
                occupied[a:b] = True
            info["verge"] = np.flatnonzero(np.diff(np.r_[False, occupied, False])).tolist()
            stamps = [row for row in info.get("cycles", [])
                      if not geo.intersects_xy(zone, x+row[0]/100, z+row[1]/100)]
            stamps.extend([round((a-x)*100), round((b-z)*100), dx, dz, raised]
                          for a,b,dx,dz,raised in self.stamps if x <= a < x+size and z <= b < z+size)
            if stamps:
                info["cycles"] = stamps
            else:
                info.pop("cycles", None)
            blocks = info.get("separators", [])
            for a,b in self.separators():
                p,q = self.point(*a), self.point(*b)
                if x <= (p[0]+q[0])/2 < x+size and z <= (p[1]+q[1])/2 < z+size:
                    blocks.append([round(v/GRID) for v in (p[0]-x, p[1]-z, q[0]-x, q[1]-z)] + [1])
            if blocks:
                info["separators"] = blocks
            bollards = [[round((a-x)/GRID),round((b-z)/GRID)] for a,b in self.bollards
                        if x<=a<x+size and z<=b<z+size and geo.intersects_xy(layers[1],a,b)]
            if bollards:
                info["bollards"] = bollards
