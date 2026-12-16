"""Connect surveyed boarding areas to existing streamed sidewalk batches."""

from math import ceil

import numpy as np
import shapely as geo

from king_street import GRID, decode, tile_origin


def add_pads(result, encode, pads, size=400):
    area = geo.set_precision(geo.union_all([geo.Polygon(p) for p in pads]), GRID)
    clear = area.buffer(2.33, quad_segs=4)
    step = np.arange(-1, ceil(size/3)+1) * 3 + 1.5
    for key, tile in result.items():
        x, z = tile_origin(key, size)
        cell = geo.box(x, z, x+size, z+size)
        if not clear.intersects(cell):
            continue
        patch = area.intersection(cell)
        layers = tile["surfaces"]
        for layer in (0, 1, 7, 12):
            if layer < len(layers) and layers[layer] and not patch.is_empty:
                patch = patch.difference(decode(layers[layer], x, z))
        layers[1].extend(encode(patch, x, z))
        busy = geo.intersects_xy(clear, x + step[None, :], z + step[:, None]).ravel()
        for a, b in zip(tile["verge"][::2], tile["verge"][1::2]):
            busy[a:b] = True
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
