"""Replace Highway 85 and both merge lanes over King with the raised decks."""

import numpy as np
import shapely as geo
from king_street import empty_tile, tile_origin
from street_rails import clip_way

NORTH_LOOP = 1655717503
WAYS = {
    1931129719, 2110736535, 1998565423, 1776914727,  # spans
    498507691, 3570368331, 307688891, 1765961899, 1741844143, 3210370703,
    4154710851, 3832184831, NORTH_LOOP,
}


def apply(scene: dict, result: dict) -> None:
    centre = np.array([2217.95, -1647.15])
    along = np.array([.81649617, .57735085])
    across = np.array([-along[1], along[0]])
    zone = geo.Polygon([centre + i*along + j*across for i, j in
                        [(-185, -150), (185, -150), (185, 150), (-185, 150)]])
    for key in ("4_-5", "5_-5", "5_-4", "6_-4"):
        tile = scene["tiles"].get(key)
        if not tile:
            continue
        x, z = tile_origin(key, scene["tileSize"])
        for way, row in zip(tile["ids"], tile["r"]):
            if way not in WAYS:
                continue
            info = result.setdefault(key, empty_tile())
            if key == "5_-5":
                info["highway"] = True
            if way == NORTH_LOOP:
                # King retains the first fourteen points up to the bend.
                info.setdefault("tails", {})[way] = [row[1:29]]
                continue
            line = geo.LineString(np.array(row[1:]).reshape(-1, 2)*.1 + (x, z))
            clip_way(info, way, line, zone, x, z)
