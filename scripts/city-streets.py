"""Build the street layer around surveyed sites. Run from the repository root.

Requires Python 3.10+, Shapely 2.1+ and numpy. Distances are in metres.
City of Waterloo Open Data supplies lane counts and facilities. Geometry
follows the OpenStreetMap tile centrelines used by the rest of the game.
"""

from collections import Counter, defaultdict
from dataclasses import dataclass
import json
from math import ceil, floor, hypot
from pathlib import Path
import subprocess
from urllib.parse import urlencode
from urllib.request import urlopen

import numpy as np
import shapely as geo
from shapely.ops import substring
import boardwalk_north
import bridgeport_streets
import columbia_chancery
import columbia_salzburg
import columbia_sundew
import erb_circle
import erb_court
import erbsville
import erbsville_columbia
import erbsville_north
import erbsville_south
import fischer_columbia
import fischer_north
import grt_columbia_pads
import grt_daniel
import grt_market_pads
import grt_northfield_pads
import grt_pads
import grt_university_pads
import university_keats
import university_glenridge
import hagey_circles
import hagey_tompa
import wes_graham
import ira_needles
import ira_south
import ira_station
import king_central
import king_hospital
import king_north
import laurel_erbsville
import laurel_fischer
import laurelwood
import laurelwood_east
from king_street import decode as decode_surface
import marsland_drive
import tibbits_avenue
import tibbits_court
import university_avenue as university
import university_regina
import university_weber

CACHE = Path(".refs/street-data")
OUT = Path("public/city/streets")
SERVICE = "https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/"
# Include whole ways passing within this distance of a surveyed site.
REACH = 270
GRID = .02


def city_inventory(name):
    cache = CACHE / (name + ".json")
    if not cache.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        query = dict(f="geojson", where="1=1", geometryType="esriGeometryEnvelope",
                     geometry="-80.572,43.449,-80.51,43.489", inSR=4326, outSR=4326,
                     returnZ="false", returnM="false", outFields="*", geometryPrecision=7,
                     orderByFields="OBJECTID", resultRecordCount=1000)
        rows = []
        while True:
            query["resultOffset"] = len(rows)
            url = SERVICE + name + "/FeatureServer/0/query?" + urlencode(query)
            with urlopen(url, timeout=40) as res:
                page = json.load(res)["features"]
            rows.extend(page)
            if len(page) < query["resultRecordCount"]:
                break
        cache.write_text(json.dumps(rows))
    rows = json.loads(cache.read_text())
    for feature in rows:
        for line in geo.get_parts(geo.geometry.shape(feature["geometry"])):
            lon, lat = np.array(line.coords).T
            x, z = (lon + 80.544) * 80930, (43.471 - lat) * 111120
            yield feature["properties"], geo.LineString(np.column_stack((
                .894427 * x - .447214 * z, .447214 * x + .894427 * z)))


def tangent(line, at):
    a = np.array(line.interpolate(max(0, at - .83)).coords[0])
    b = np.array(line.interpolate(min(line.length, at + .83)).coords[0])
    return (b - a) / max(np.linalg.norm(b - a), 1e-7)


class Inventory:
    def __init__(self, name):
        self.items = list(city_inventory(name))
        self.index = geo.STRtree([line for _, line in self.items])

    def parallel(self, line, fraction, limit=13):
        point = line.interpolate(fraction, normalized=True)
        direction = tangent(line, fraction * line.length)
        for i in sorted(self.index.query(point, predicate="dwithin", distance=limit)):
            info, road = self.items[i]
            dot = direction @ tangent(road, road.project(point))
            if abs(dot) > .88:
                yield info, road.distance(point), dot

    def closest(self, line):
        # Several sampled tangents keep turn lanes and cross streets from
        # changing the lane count on the through road at the junction.
        votes = Counter()
        for f in [.08, .29, .5, .71, .92]:
            choices = list(self.parallel(line, f))
            if choices:
                row, _, dot = min(choices, key=lambda q: q[1] + 46 * (1 - abs(q[2])))
                direction = row["FLOW_DIRECTION"]
                sign = 0 if direction == "TwoWay" else (1 if (direction == "FromTo") == (dot > 0) else -1)
                key = (row["STREET_NAME"], row["NUMBER_LANES"], sign)
                votes[key] += 1
        return votes.most_common(1)[0][0] if votes else ("", 2, 0)


def parts(shape, kind):
    if shape.is_empty:
        return
    if shape.geom_type == kind:
        yield shape
    elif hasattr(shape, "geoms"):
        for part in shape.geoms:
            yield from parts(part, kind)


def clean(area):
    return geo.set_precision(area, GRID)


def combine(areas):
    return geo.union_all(list(areas), grid_size=GRID)


def extend(line, first, last):
    coords = list(line.coords)
    coords[0] = coords[0] - tangent(line, 0) * first
    coords[-1] = coords[-1] + tangent(line, line.length) * last
    return geo.LineString(coords)


def band(line, width):
    return line.buffer(width / 2, cap_style="flat", join_style="mitre", mitre_limit=1.7)


@dataclass
class Street:
    kind: int
    axis: geo.LineString
    tile: str
    row: int
    name: str = ""
    direction: int = 0
    lanes: int = 2
    cycle: str = ""
    width: float = 7
    motor: float = 7
    median: bool = False

    def measure(self, roads, cycling):
        line = self.axis
        x, z = line.interpolate(.5, normalized=True).coords[0]
        self.name, count, self.direction = roads.closest(line)
        count = count or 2
        # These divided roads have one inventory record across the median
        # but two separately directed map ways. Keep the planted islands.
        self.median = (self.name == "COLUMBIA ST W" and x < 0 or
                       self.name == "WESTMOUNT RD N" and x < -800 or
                       self.name in ("UNIVERSITY AVE W", "WESTMOUNT RD N") and x < 0 and z > 650 or
                       self.name == "KING ST S" and z > 1930)
        if self.median:
            count = max(1, count // 2)
            self.direction = 1
        self.lanes = max(1, min(4, count))
        cycle = Counter()
        for t in [.16, .5, .84]:
            for feature, _, _ in cycling.parallel(line, t):
                typ = feature["ASSET_TYPE"]
                if feature["STREET"] == self.name and "Signed" not in typ:
                    cycle[typ] += 1
        if cycle:
            self.cycle = cycle.most_common(1)[0][0]
        self.motor = max(3.5, self.lanes * (3.11 if self.lanes > 2 else 3.38))
        if self.kind == 4:
            self.motor = 7.1 if not self.direction else 5.8
        if self.kind <= 3 and not self.direction:
            self.motor = max(7.12, self.motor)
        # The raised tracks run outside the kerb. Through lanes and a
        # protected track share asphalt on University and King north of it.
        extra = 0 if not self.cycle or "Raised" in self.cycle else 1.71
        self.width = self.motor + extra * (1 if self.direction else 2) + .36
        if "Raised" in self.cycle and self.lanes >= 4:
            self.motor = 11.88
            self.width = 12.24


def decode(scene):
    tile_size = scene["tileSize"]
    roads, service, walks, buildings, replaced = [], [], [], [], []
    for key, data in scene["tiles"].items():
        offset = np.array([int(n) * tile_size for n in key.split("_")])

        def unpack(row):
            return np.array(row[1:]).reshape(-1, 2) * .1 + offset

        for group, target in [("b", buildings), ("old", replaced)]:
            for row in data[group]:
                target.append(geo.Polygon(unpack(row)).buffer(0))
        for i, row in enumerate(data["r"]):
            line = geo.remove_repeated_points(geo.LineString(unpack(row)), .002)
            if line.length < .03:
                continue
            kind = row[0]
            if kind < 5:
                roads.append(Street(kind, line, key, i))
            elif kind == 5:
                service.append(line)
            elif kind < 9:
                walks.append(line)
    boundary = geo.MultiPoint(list(scene["models"].values())).buffer(REACH)
    boundary = boundary.union(combine(replaced).buffer(160))
    main, outside = [], []
    for road in roads:
        (main if boundary.intersects(road.axis) else outside).append(road)
    return main, outside, service, walks, buildings, replaced


def network(scene):
    main, outside, service, walks, buildings, replaced = decode(scene)
    roads = Inventory("Roads")
    # Complete King between Columbia and the Uptown model. Several short
    # blocks near Marshall fall between the radii of two surveyed sites.
    for r in outside.copy():
        if r.kind == 2 and -439 < r.axis.centroid.y < 1327 and roads.closest(r.axis)[0] == "KING ST N":
            main.append(r)
            outside.remove(r)
    cycling = Inventory("CyclingInfrastructure")
    for road in main:
        road.measure(roads, cycling)
    print(f"{len(main)} ways, {sum(r.axis.length for r in main) / 1000:.1f} km of streets")
    return main, outside, service, walks, buildings, replaced


def source():
    return json.loads(subprocess.check_output(["node", "scripts/street-source.mjs"]))


# Road ends meet the end caps on existing surveyed street models.
# The opposing paint and the tapered edge follow the same transition.
THROATS = [(1654.7, 117.4, 16.22), (1500, 174.2, 16.22),
           (1707.8, 177.3, 16.22), (1555.9, 418.9, 12.24),
           (860.7, -445, 15.11), (826.5, 219.8, 7), (913.72, 177.37, 17.14)]


def tie_width(point, fallback):
    for x, z, width in THROATS:
        if point.distance(geo.Point(x, z)) < 1:
            return width
    return fallback


def width_at(road, node):
    # Narrow the two shorter segments gradually where King sheds a lane.
    if road.name == "KING ST N":
        if node.distance(geo.Point(1349.8, 1092.1)) < 1:
            return 12.24
        if node.distance(geo.Point(1299.2, 1269.4)) < 1:
            return 9.69
    return road.width


def roadbed(road, outside, hand, cuts, original):
    line = road.axis
    h = road.width / 2
    panel = band(extend(line, .20, .20), road.width)
    for d in [0, 1]:
        at = line.length * d
        node = line.interpolate(at)
        forward = tangent(line, at) * (1 - 2 * d)
        normal = np.array([-forward[1], forward[0]])
        gate = hand.distance(node) < 2.1
        width = width_at(road, node)
        for i in outside.query(node, predicate="dwithin", distance=.24):
            other = outside.geometries[i]
            if abs(tangent(other, other.project(node)) @ forward) > .89:
                width = original[road.kind]
        width = tie_width(node, width)
        if gate or width != road.width:
            # Open the curb at the join even if the existing apron is shorter.
            cuts.append(node.buffer(6.7))
        if width == road.width:
            continue
        run = min(19.5, line.length * .78)
        ref = np.array(node.coords[0])
        def box(a, b, left, right):
            return geo.Polygon([ref + forward * t + normal * u for t, u in
                                [(a, -left), (a, left), (b, right), (b, -right)]])
        panel = panel.difference(box(-.36, run, h + 1.1, h + 1.1))
        panel = panel.union(box(-.18, run + .18, width / 2, h))
    return panel


def nearby(features, region):
    return [q for q in features if q.intersects(region)]


class District:
    def __init__(self, scene):
        self.roads, outside, service, paths, buildings, former = network(scene)
        axes = [r.axis for r in self.roads]
        self.index = geo.STRtree(axes)
        region = combine(line.buffer(21, quad_segs=3) for line in axes)
        geo.prepare(region)
        self.hand = combine(geo.Polygon(r).buffer(0) for r in scene["reserves"])
        # The King West survey continues beyond Waterloo's road inventory.
        block_region = region.union(king_hospital.CORRIDOR)
        geo.prepare(block_region)
        self.blocks = combine(nearby(buildings + former, block_region))
        self.ground = self.hand.union(self.blocks)
        external = geo.STRtree([r.axis for r in outside])
        cuts = []
        surfaces = [roadbed(r, external, self.hand, cuts, scene["roadWidths"]) for r in self.roads]
        self.ties = combine(cuts)
        # Round the inside corners where a side street joins the through
        # street. Never fill a median just because two roads are parallel.
        surface = combine(surfaces)
        corners = []
        self.junctions = []
        for i, line in enumerate(axes):
            for j in sorted(self.index.query(line, predicate="dwithin", distance=1.0)):
                if i >= j:
                    continue
                other = axes[j]
                point, p2 = map(geo.Point, geo.shortest_line(line, other).coords)
                if abs(tangent(line, line.project(point)) @ tangent(other, other.project(p2))) > .89:
                    continue
                size = max(self.roads[i].width, self.roads[j].width)
                self.junctions.append((point, i, j))
                # The two perpendicular strips may normally meet only at a
                # shared endpoint. Include the full corner before rounding.
                corners.append(point.buffer(size * .85 + 4, quad_segs=4))
        near = combine(corners)
        rounded = surface.buffer(3.05, quad_segs=4).buffer(-3.05, quad_segs=4)
        added = rounded.difference(surface).intersection(near)
        # Small raised islands between the two halves of divided highways.
        medians = combine(band(r.axis, r.width + .22) for r in self.roads if r.median)
        islands = medians.buffer(2).buffer(-2).difference(medians)
        # The four signal nodes in a divided intersection describe one
        # paved centre. Bring the medians up to it without a grass hole.
        nodes = [point for point, a, b in self.junctions
                 if self.roads[a].median and self.roads[b].median]
        self.cores = combine(geo.MultiPoint([p for p in nodes if p.distance(q) < 24])
                             .convex_hull.buffer(4.9, quad_segs=3) for q in nodes)
        asphalt = surface.union(added.difference(islands)).union(self.cores)
        self.bed = clean(asphalt.difference(self.ground)).simplify(.052)
        drives = nearby(service, region)
        self.drives = combine(band(extend(p, 1.42, 1.42), 5.58) for p in drives)
        existing = nearby(paths, region)
        self.paths = combine(band(extend(p, .38, .38), 2.2) for p in existing)
        # Fill short missing sidewalk links along public streets only.
        # Leave private porches, plaza paving and pre-existing walks intact.
        infill = []
        for info, path in Inventory("Sidewalks").items:
            if (info["STATUS"] != "Active" or info["PATH_TYPE"] != "Sidewalk"
                    or not region.intersects(path)):
                continue
            infill.append(band(path.simplify(.23), 1.78))
        strip = self.bed.buffer(5.65).difference(self.bed.buffer(.42))
        self.walk = clean(combine(infill).intersection(strip).difference(
            self.ground.union(self.paths).union(self.drives))).simplify(.071)
        self.walk = combine(poly for poly in parts(self.walk, "Polygon") if poly.area > 2.45)
        # Crossing paths in the map are routing features. Rebuild their
        # visible ends outside the road so they cannot cover the paint,
        # even on a shallow view of the King and University model.
        junction = combine(geo.Polygon(r) for r in scene["junction"])
        district = self.bed.union(junction)
        geo.prepare(district)
        geo.prepare(junction)
        self.entrances = [p for tile in scene["tiles"].values() for p in tile["entrances"]
                          if geo.intersects_xy(region, p[0], p[1])]
        self.links = defaultdict(list)
        footways, drives = [], []
        for key, tile in scene["tiles"].items():
            origin = np.array([int(k) * scene["tileSize"] for k in key.split("_")])
            for way, row in zip(tile["ids"], tile["r"]):
                kind = row[0]
                if not 5 <= kind < 9:
                    continue
                line = geo.LineString(np.array(row[1:]).reshape(-1, 2) * .1 + origin)
                if not (junction if kind == 5 else district).intersects(line):
                    continue
                width = scene["roadWidths"][kind]
                self.links[key].append([way, round(width * 100)])
                (drives if kind == 5 else footways).append(band(line, width))
        self.driveways = combine(drives).difference(district)
        self.walk = self.walk.union(combine(footways).difference(district))


def offset(line, shift):
    return line.offset_curve(shift, join_style="mitre", mitre_limit=1.65) if shift else line


def passes(line, cadence=9.3, length=3.18):
    # Centre the cadence on the whole approach so a tile seam never
    # leaves two adjoining short dashes or a stripe through a crossing.
    count = floor((line.length + cadence - length) / cadence)
    if not count:
        return
    start = .5 * (line.length - length - (count - 1) * cadence)
    for i in range(count):
        a = start + i * cadence
        yield substring(line, max(0, a), min(line.length, a + length))


def crossings(district):
    # Each point is a surveyed crossing or stop on the centre line.
    # Project onto the simplified map way so the bars align with its curbs.
    controls = json.loads(Path("scripts/street-controls.json").read_text())
    nodes = [q for q, _, _ in district.junctions]
    crossings = []
    bars, gaps, entries = [], [], []
    for group in ("controlled", "crossings", "stops"):
        for x, z, flag in controls[group] + bridgeport_streets.CONTROLS.get(group, []):
            point = geo.Point(x, z)
            candidates = sorted(district.index.query(point, predicate="dwithin", distance=1.4))
            if not candidates or district.hand.distance(point) < 2.5:
                continue
            road = min((district.roads[i] for i in candidates), key=lambda r: (
                round(r.axis.distance(point), 1), r.kind, -r.axis.length))
            if group != "stops":
                if any(point.distance(q) < 3.55 for q in crossings):
                    continue
                crossings.append(point)
            line = road.axis
            station = line.project(point)
            centre = np.array(line.interpolate(station).coords[0])
            forward = tangent(line, station)
            side = np.array([-forward[1], forward[0]])
            h = road.width / 2
            near = min(nodes, key=point.distance)
            # A signal-controlled midblock crossing has two inbound lanes.
            # Junctions have one stop bar on the far side of the walk.
            distance = point.distance(near)
            towards = 1 if (near.coords[0] - centre) @ forward > 0 else -1

            def bar(shift, a, b, thickness):
                c = centre + shift * forward
                return band(geo.LineString([c + side * a, c + side * b]), thickness)

            if group != "stops":
                for t in [-1.38, 1.38]:
                    bars.append(bar(t, .28 - h, h - .28, .17))
                if flag:
                    for u in np.arange(.96 - h, h - .61, 1.15):
                        bars.append(bar(0, u - .234, u + .234, 2.552))
                entries.append(bar(0, -h - 1.79, h + 1.79, 3.27))
                gaps.append(bar(0, -h - .1, h + .1, 3.31))
            if group == "crossings":
                if distance < 16:
                    gaps.append(bar(towards * distance / 2, -h, h, distance))
                continue
            if group == "stops":
                directions = [flag] if flag else [-1, 1]
            elif distance <= 23:
                directions = [towards]
                # Let lines meet the back of the stop bar, never continue
                # between two crossings on opposite sides of a junction.
                gaps.append(bar(towards * (distance - 3.24) / 2,
                                -h, h, distance + 3.24))
            else:
                directions = [-1, 1]
            for sign in directions:
                if road.direction and road.direction != sign:
                    continue
                pos = 0 if group == "stops" else -2.76 * sign
                if not flag and group == "stops" and distance < 4:
                    pos = -6.7 * sign
                lo = -road.motor / 2 + .18
                hi = road.motor / 2 - .18 if road.direction else -.162
                # With +z to the south, right of travel has positive offset.
                bars.append(bar(pos, -hi * sign, -lo * sign, .38))
                gaps.append(bar(pos, -h, h, .95))
    return combine(bars), combine(gaps), combine(entries)


def lane_paint(district, gaps):
    yellow, white, buffers = [], [], []
    gaps = gaps.union(district.cores)
    for i, road in enumerate(district.roads):
        line = road.axis
        if (road.kind == 4 and not road.cycle) or line.length < 1.02:
            continue
        # An unrelated T or a short branch can terminate in the middle
        # of this way even when neither endpoint has a network node.
        cuts = []
        for j in sorted(district.index.query(line, predicate="dwithin", distance=1.5)):
            if i == j:
                continue
            other = district.roads[j]
            p, q = map(geo.Point, geo.shortest_line(line, other.axis).coords)
            dot = tangent(line, line.project(p)) @ tangent(other.axis, other.axis.project(q))
            if abs(dot) < .89:
                cuts.append(p.buffer(other.width * .5 + 1.6))
        road_cuts = gaps.union(combine(cuts)) if cuts else gaps
        if not road.direction and road.kind != 4:
            if road.lanes >= 4:
                for side in [-1, 1]:
                    yellow.append(band(offset(line, .115 * side).difference(road_cuts), .103))
            elif road.lanes == 3:
                # Two-way left-turn pocket, broken stripe inside the pair.
                for side in [-1, 1]:
                    turn = road.motor / 6
                    solid = offset(line, side * turn).difference(road_cuts)
                    yellow.append(band(solid, .112))
                    inner = offset(line, side * (turn - .213)).difference(road_cuts)
                    for part in parts(inner, "LineString"):
                        yellow.extend(band(q, .11) for q in passes(part, 7.1, 2.4))
            else:
                yellow.append(band(line.difference(road_cuts), .127))
        h = road.motor * .5
        for k in range(1, road.lanes):
            if not road.direction and (road.lanes == 3 or k * 2 == road.lanes):
                continue
            shift = (k / road.lanes - .5) * road.motor
            for run in parts(offset(line, shift).difference(road_cuts), "LineString"):
                white.extend(band(q, .124) for q in passes(run))
        if road.width - road.motor > 1:
            for side in [road.direction] if road.direction else [-1, 1]:
                rail = offset(line, side * h).difference(road_cuts)
                white.append(band(rail, .133))
                if "Separated" in road.cycle or "Buffered" in road.cycle:
                    buffer = offset(line, side * (h + .352)).difference(road_cuts)
                    white.append(band(buffer, .11))
                    if "Separated" in road.cycle:
                        div = offset(line, side * (h + .178)).difference(road_cuts)
                        for part in parts(div, "LineString"):
                            buffers.extend(band(q, .19) for q in passes(part, 6.1, 4.43))
    return combine(yellow), combine(white), combine(buffers)


def raised_axis(road, side):
    line = road.axis
    start, end = (line.interpolate(t, normalized=True) for t in (0, 1))
    taper = min(19.5, line.length * .78)
    run = offset(line, side * (road.width / 2 + 1.09))
    if width_at(road, start) == width_at(road, end) == road.width:
        return extend(run, .14, .14)
    pts = []
    for x, z in geo.segmentize(run, 2.4).coords:
        at = line.project(geo.Point(x, z))
        extra = sum((width_at(road, node) - road.width) * .5 * max(0, 1 - d / taper)
                    for d, node in [(at, start), (line.length-at, end)])
        dx, dz = tangent(line, at)
        pts.append([x - side * dz * extra, z + side * dx * extra])
    return extend(geo.LineString(pts).simplify(.035), .14, .14)


def cycleways(district, gaps):
    concrete, joints, candidates = [], [], []
    setbacks = gaps.union(district.ties).union(district.drives)
    for road in district.roads:
        if not road.cycle:
            continue
        raised = "Raised" in road.cycle
        for side in [road.direction] if road.direction else [-1, 1]:
            if raised:
                path = raised_axis(road, side)
                track = band(path, 1.59)
                concrete.append(track)
                joints.append(band(offset(path, side * .732), .103))
            else:
                path = offset(road.axis, side * (road.motor / 2 + 1.034))
            # A full directional decal must fit in a clear stretch of lane.
            for run in parts(path.difference(setbacks), "LineString"):
                if run.length < 13:
                    continue
                count = ceil(run.length / 57)
                for i in range(count):
                    at = run.length * (i + .5) / count
                    p = run.interpolate(at)
                    d = tangent(run, at) * side
                    candidates.append((p, d, raised))
    base = combine(concrete).difference(district.ground)
    # Only colour the parts that cross side roads or driveway aprons.
    green = base.intersection(district.bed).union(base.intersection(district.drives))
    tracks = base.difference(district.bed)
    edges = combine(joints).intersection(tracks).difference(green)
    geo.prepare(tracks)
    geo.prepare(district.bed)
    district.stamps = []
    for p, d, raised in candidates:
        area = tracks if raised else district.bed
        if not area.contains(p.buffer(.638, quad_segs=4)):
            continue
        ahead = geo.Point(p.coords[0] + 2.58 * d)
        if not area.contains(ahead.buffer(.36, quad_segs=4)):
            continue
        district.stamps.append((p.x, p.y, round(d[0]*1000), round(d[1]*1000), int(raised)))
    return tracks, edges, green


def approaches(district, walks, tracks):
    # Use only short, clear routes in front of a mapped or inferred door.
    # Join an existing walk without crossing a driveway, another building,
    # a cycle track or the reserved area of a hand-built model.
    index = geo.STRtree(list(parts(walks, "Polygon")))
    blocked = combine([district.ground, district.drives, district.driveways, district.bed, tracks])
    geo.prepare(blocked)
    links = []
    for x, z, nx, nz in district.entrances:
        start = geo.Point(x, z)
        nearest = index.nearest(start)
        if nearest is None:
            continue
        segment = geo.shortest_line(start, index.geometries[nearest])
        if not .48 < segment.length < 12:
            continue
        dx, dz = (np.array(segment.coords[-1]) - [x,z]) / segment.length
        if dx * nx + dz * nz < .85:
            continue
        tip = np.array(segment.coords[-1]) + .22 * np.array([dx,dz])
        end = np.array([x, z]) + .08 * np.array([nx,nz])
        aside = .59 * np.array([-nz, nx])
        side = .59 * np.array([-dz, dx])
        strip = geo.Polygon([end+aside, end-aside, tip-side, tip+side])
        if not strip.is_valid or blocked.intersects(strip):
            continue
        links.append(geo.Polygon([[x,z]+aside, [x,z]-aside, tip-side, tip+side]))
    print(len(links), "door approaches")
    return combine(links).difference(blocked)


def surfacing(district):
    bars, gaps, entries = crossings(district)
    yellow, white, dividers = lane_paint(district, gaps)
    bed = district.bed
    tracks, margin, green = cycleways(district, gaps)
    # Keep barriers out of driveways, curb cuts, rail connections and
    # the ends where the hand model supplies its own corner returns.
    ends = []
    for r in district.roads:
        for at in [0, r.axis.length]:
            p = r.axis.interpolate(at)
            if len(district.index.query(p, predicate="dwithin", distance=.46)) > 1:
                continue
            v = tangent(r.axis, at)
            n = np.array([-v[1], v[0]]) * (r.width * .5 + .82)
            u = p.coords[0]
            ends.append(band(geo.LineString([u-n, u+n]), 1.5))
    edge = bed.boundary.difference(combine([
        district.ground.buffer(.22), district.drives, district.ties, combine(ends)
    ]))
    lips = edge.difference(combine([
        entries, district.paths.buffer(.16), district.walk.buffer(.14), green.buffer(.32)
    ]))
    curb = band(lips.simplify(.044), .227)
    gutter = band(edge, .86).intersection(bed).difference(curb)
    # Keep the paint out of tapering shoulders and off adjacent paving.
    inside = bed.buffer(-.25).difference(gutter)
    white = combine([white, bars]).intersection(inside)
    yellow = yellow.intersection(inside).difference(white.buffer(.046))
    dividers = dividers.intersection(inside).difference(district.drives).difference(white)
    links = entries.difference(combine([bed, district.ground, district.drives]))
    walks = district.walk.union(links).difference(district.driveways)
    # Keep all cycle paving separate from the sidewalk, including
    # across returns and short cut-throughs at property entrances.
    walks = walks.difference(tracks)
    walks = walks.union(approaches(district, walks, tracks))
    green = green.difference(white.buffer(.09)).difference(yellow)
    return [clean(p) for p in [bed.union(district.driveways), walks, gutter, curb,
                               white, yellow, dividers, tracks, margin, green]]


def encode(shape, ox, oz):
    # Flat integer pairs, local to a 400 m cell. A polygon with holes
    # adds one level of nesting. Keep holes for medians and islands.
    def ring(points):
        coords = np.array(points.coords[:-1])
        return np.rint((coords - [ox, oz]) / GRID).astype(int).ravel().tolist()

    polys = []
    for poly in parts(shape, "Polygon"):
        if poly.area < .009:
            continue
        exterior = ring(poly.exterior)
        holes = [ring(q) for q in poly.interiors]
        polys.append([exterior, *holes] if holes else exterior)
    return polys


def university_layers(scene: dict, district: District, layers: list[geo.Geometry]) -> tuple[geo.Geometry, list[geo.Geometry]]:
    zone = clean(university.ZONE)
    bed = clean(university.BED).difference(district.ground)
    markings = university.markings()
    entries = combine(markings.entries)
    # Claim entire ways, including those whose other end is on the next tile.
    # Otherwise the fallback ribbon still runs across the surveyed road.
    drives, walks = [], []
    geo.prepare(zone)
    for key, tile in scene["tiles"].items():
        origin = np.array([int(k) * scene["tileSize"] for k in key.split("_")])
        claimed = dict(district.links[key])
        for way, row in zip(tile["ids"], tile["r"]):
            kind = row[0]
            if not 5 <= kind < 9 or way in claimed:
                continue
            line = geo.LineString(np.array(row[1:]).reshape(-1, 2) * .1 + origin)
            width = scene["roadWidths"][kind]
            if not geo.dwithin(zone, line, width / 2):
                continue
            panel = band(line, width)
            if not zone.intersects(panel):
                continue
            district.links[key].append([way, round(width * 100)])
            (drives if kind == 5 else walks).append(panel)
    drives = combine(drives)
    walks = combine(walks)
    affected = combine([zone, drives, walks])
    size = scene["tileSize"]
    x, z, u, v = affected.bounds
    bounds = geo.box(floor(x/size)*size - 5, floor(z/size)*size - 5,
                     ceil(u/size)*size + 5, ceil(v/size)*size + 5)
    layers = [part.intersection(bounds) for part in layers]
    road = combine([layers[0].difference(zone), bed, drives])
    returns = combine([entries, university.sidewalks()]).difference(district.ground)
    paths = combine([layers[1].difference(zone), walks, returns]).difference(road)
    road = geo.snap(road, paths.intersection(zone), .018)
    joins = combine([zone.boundary.buffer(.08), geo.box(912, 168, 914, 186),
                     geo.box(1499.9, 166, 1501, 182.4)])
    edge = bed.boundary.difference(combine([joins, district.drives, district.ground.buffer(.04)]))
    lips = edge.difference(combine([entries, district.paths.buffer(.16), paths.buffer(.14)]))
    curb = band(lips, .227)
    gutter = band(edge, .86).intersection(bed).difference(curb.buffer(.024))
    inside = bed.difference(gutter.buffer(.032)).difference(curb.buffer(.032))
    white = combine(markings.white).intersection(inside)
    yellow = combine(markings.yellow).intersection(inside).difference(white.buffer(.026))
    green = combine(markings.green).intersection(inside).difference(white.buffer(.03)).difference(yellow.buffer(.03))
    brick = combine(markings.brick).intersection(inside).difference(white.buffer(.03)).difference(green)
    district.stamps = [s for s in district.stamps if not geo.intersects_xy(zone, s[0], s[1])]
    district.stamps.extend(markings.stamps)
    district.separators = markings.separators()
    replacement = [clean(original.difference(zone).union(new))
                   for original, new in zip(layers[2:6], [gutter, curb, white, yellow])]
    return affected, [road, paths, *replacement, layers[6].difference(zone),
                      *layers[7:], clean(green), clean(brick)]


def generate(scene, district, original):
    affected, surveyed = university_layers(scene, district, original)
    result = {}
    size = scene["tileSize"]
    plaza = bridgeport_streets.surface(scene["plaza"], original)
    for key, tile in scene["tiles"].items():
        x, z = [int(k) * size for k in key.split("_")]
        box = geo.box(x, z, x + size, z + size)
        layers = surveyed if affected.intersects(box) else original
        indices = [[tile["ids"][r.row], round(r.width * 100)] for r in district.roads if r.tile == key]
        indices.extend(district.links[key])
        if not indices and not any(p.intersects(box) for p in [*layers[:2], layers[7]]):
            continue
        ground = plaza if key in bridgeport_streets.TILES else layers
        surfaces = [encode(p.intersection(box), x, z) for p in ground]
        # Keep a tree trunk clear even at the far corner of the grid cell.
        # Mark cells using the same 3 m grid as the game's foliage pass.
        free = combine(layer.intersection(box.buffer(5)) for layer in [*ground[:2], ground[7]]).buffer(2.33)
        step = np.arange(-1, ceil(size / 3) + 1) * 3 + 1.5
        busy = geo.intersects_xy(free, x + step[None, :], z + step[:, None])
        changes = np.flatnonzero(np.diff(np.r_[False, busy.ravel(), False]))
        result[key] = dict(ways=indices, surfaces=surfaces, verge=changes.tolist())
        stamps = [[round((u-x)*100), round((v-z)*100), dx, dz, raised]
                  for u, v, dx, dz, raised in district.stamps if x <= u < x+size and z <= v < z+size]
        if stamps:
            result[key]["cycles"] = stamps
        separators = [[round((x1-x)/GRID), round((z1-z)/GRID), round((x2-x)/GRID), round((z2-z)/GRID)]
                      for (x1, z1), (x2, z2) in district.separators
                      if x <= (x1+x2)/2 < x+size and z <= (z1+z2)/2 < z+size]
        if separators:
            result[key]["separators"] = separators
    return result


def conestoga_drives(tile):
    # The bus driveways at both roundabouts are on the separate mall tile.
    entrances = geo.union_all([
        geo.box(2501.3, -2312.5, 2521.8, -2306),
        geo.box(2526.4, -2336.4, 2533.5, -2317),
        geo.box(2737.8, -2182.5, 2744.6, -2164.4),
    ])
    for layer in (2, 3):
        surface = decode_surface(tile["surfaces"][layer], 2400, -2400)
        tile["surfaces"][layer] = encode(surface.difference(entrances), 2400, -2400)


def main():
    scene = source()
    district = District(scene)
    layers = surfacing(district)
    result = generate(scene, district, layers)
    hagey_circles.apply(scene, district, result, encode)
    hagey_tompa.apply(scene, district, result, encode)
    wes_graham.apply(scene, district, result, encode)
    king_central.apply(scene, district, result, encode)
    king_hospital.apply(scene, district, result, encode)
    # Boardwalk buildings have their own surveyed streets. Feeding those
    # replacements into District would also pave the old terminal loop.
    west = {**scene, "tiles": scene["west"]}
    boardwalk_north.apply(west, district, result, encode)
    ira_needles.apply(west, district, result, encode)
    ira_south.apply(west, district, result, encode)
    ira_station.apply(west, district, result, encode)
    erb_circle.apply(west, district, result, encode)
    erb_court.apply(west, district, result, encode)
    erbsville.apply(west, district, result, encode)
    king_north.apply(district, result, encode)
    conestoga_drives(result["6_-6"])
    grt_pads.add_pads(result, encode, grt_columbia_pads.pads)
    grt_university_pads.apply(result, encode)
    university_keats.apply(scene, district, result, encode)
    university_regina.apply(result, encode)
    university_weber.apply(result, encode)
    tibbits_avenue.apply(result, encode)
    university_glenridge.apply(result, encode)
    marsland_drive.apply(result, encode)
    tibbits_court.apply(result)
    grt_market_pads.apply(result, encode)
    grt_northfield_pads.apply(result, encode)
    grt_daniel.apply(result, encode)
    laurelwood.apply(result, encode)
    laurel_erbsville.apply(result, encode)
    erbsville_north.apply(west, district, result, encode)
    erbsville_south.apply(west, district, result, encode)
    erbsville_columbia.apply(west, district, result, encode)
    north = {**scene, "tiles": scene["tiles"] | scene["west"]}
    laurel_fischer.apply(north, district, result, encode)
    laurelwood_east.apply(result, encode)
    fischer_north.apply(north, district, result, encode)
    fischer_columbia.apply(north, district, result, encode)
    columbia_chancery.apply(north, district, result, encode)
    columbia_salzburg.apply(west, district, result, encode)
    columbia_sundew.apply(west, district, result, encode)
    OUT.mkdir(parents=True, exist_ok=True)
    for key, value in result.items():
        (OUT / (key + ".json")).write_text(json.dumps(value, separators=(",", ":")) + "\n")
    for old in OUT.glob("*.json"):
        if old.stem not in result:
            old.unlink()
    Path("src/street-tiles.json").write_text(json.dumps(sorted(result)) + "\n")
    print(len(result), "street tiles")


if __name__ == "__main__":
    main()
