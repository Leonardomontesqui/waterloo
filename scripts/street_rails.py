"""Embedded ION rails and continuations of city ways outside a survey."""

from collections.abc import Sequence
from math import hypot

import shapely as geo


def rail_layers(
    lines: Sequence[geo.LineString],
    bed: geo.Geometry | None = None,
    sleepers: bool = False,
) -> tuple[geo.Geometry, geo.Geometry, geo.Geometry, geo.Geometry]:
    """Return street finishes 12–15, in the same coordinates as the axes."""
    if bed is None:
        bed = geo.union_all([line.buffer(1.6, cap_style="flat") for line in lines])
    slots, steel, ties = [], [], []
    for line in lines:
        # 1.435 m between the inner faces of the two 70 mm rail heads.
        for side in (-0.7525, 0.7525):
            rail = line.offset_curve(side, join_style="mitre")
            slots.append(rail.buffer(0.092, cap_style="flat", join_style="mitre"))
            steel.append(rail.buffer(0.035, cap_style="flat", join_style="mitre"))
        if sleepers:
            for i in range(int(line.length / 0.66)):
                at = (i + 0.5) * 0.66
                p = line.interpolate(at)
                a, b = line.interpolate(at - 0.24), line.interpolate(at + 0.24)
                dx, dz = b.x - a.x, b.y - a.y
                length = hypot(dx, dz)
                if length < 0.01:
                    continue
                u, v = -1.23 * dz / length, 1.23 * dx / length
                tie = geo.LineString([(p.x - u, p.y - v), (p.x + u, p.y + v)])
                ties.append(tie.buffer(0.094, cap_style="flat"))
    groups = (geo.union_all(group).intersection(bed) for group in (slots, steel, ties))
    return bed, *groups


def clip_way(
    tile: dict, way_id: int, line: geo.LineString, zone: geo.Geometry, x: float, z: float
) -> None:
    """Retain the portions of a base ribbon outside the detailed street."""
    if not line.intersects(zone):
        return
    tails = tile.setdefault("tails", {})
    if way_id in tails:
        lines = [
            geo.LineString([(x + u / 10, z + v / 10) for u, v in zip(row[::2], row[1::2])])
            for row in tails[way_id]
        ]
    else:
        lines = [line]
    tails[way_id] = [
        [round(value, 2) for u, v in part.coords for value in ((u - x) * 10, (v - z) * 10)]
        for route in lines
        for part in geo.get_parts(route.difference(zone))
        if part.length > 0.01
    ]
