"""University Avenue East from the Forwell Trail to east of Glenridge.

Waterloo 2024 orthophoto layer 44, Roads 2576/2824/2617/2737 and
CyclingInfrastructure 385/386/389/577/628/699/715/717. World metres.
"""
import json
from pathlib import Path

import numpy as np
import shapely as geo

from grt_lanes import way_id
from grt_market_pads import base_ribbons, matched_edges, normal
from king_street import Survey, empty_tile, tile_origin
from street_rails import clip_way
from university_avenue import strip

KEYS = ("6_0", "7_0")
# The three OSM tails in 6_0 start at the end of tibbits_avenue.
REPLACED = {
    75120967, 3716835135, 1637072239, 1589947507, 1580811271, 566122047,
    1350948447, 1374457799, 1933151435, 997254523, 2275139419, 789992875,
    1961692063, 3611099635, 3117763055, 2470757719, 1816728719, 3840502947,
}
CUTS = {
    496252439: ("carter", "S", 196), 4024289091: ("cw", "S", 196),
    618994351: ("ce", "S", 196), 2537408915: ("trail_n", "N", 126),
    766397999: ("trail_s", "S", 180), 4198363291: ("park", "N", 119),
    224342391: ("pair_w", "S", 163), 39803963: ("pair_e", "S", 163),
    3406155367: ("court", "S", 157), 401750035: ("garage", "W", 2797),
    4265376147: ("mayfield", "S", 178), 1291333103: ("mw", "S", 178),
    4216139663: ("me", "S", 178), 1709691435: ("glenridge", "N", 66),
    2119575295: ("gw", "N", 67.32), 2435863399: ("ge", "N", 66),
    1184505831: ("fire", "E", 2885), 2997430235: ("link", "N", 86),
    3419674519: ("road", "E", 2988), 633559135: ("south", "E", 2988),
    36548875: ("north", "E", 2988),
}


def approaches(result):
    ends = {}
    lots = []
    bounds = geo.box(2537, 62, 2990, 201)
    for key in KEYS:
        x, z = tile_origin(key, 400)
        tile = result.setdefault(key, empty_tile())
        data = json.loads(Path(f"public/city/t/{key}.json").read_text())
        tails = tile.setdefault("tails", {})
        for row in data["r"]:
            code = way_id(row)
            if code in REPLACED:
                tails[code] = []
            if code not in CUTS:
                continue
            name, side, limit = CUTS[code]
            limits = {
                "N": (2300, limit, 3400, 400), "S": (2300, 0, 3400, limit),
                "W": (limit, 0, 3400, 400), "E": (2300, 0, limit, 400),
            }
            zone = geo.box(*limits[side])
            axis = geo.LineString(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
            clip_way(tile, code, axis, zone, x, z)
            tail = np.array(tails[code][0]).reshape(-1, 2) / 10 + (x, z)
            if not zone.covers(geo.Point(axis.coords[0])):
                tail = tail[::-1]
            a, b = tail[:2]
            width = {2: 9, 4: 7, 5: 4.5, 7: 2.2}[row[0]]
            v = normal(b-a) * (.5 * width / np.linalg.norm(b-a))
            cap = np.array([a-v, a+v], dtype=np.float32).astype(float)
            ends[name] = sorted(cap, key=lambda p: p[int(side in "EW")])
        for row in data["b"]:
            footprint = geo.Polygon(np.array(row[1:]).reshape(-1, 2) / 10 + (x, z))
            if footprint.intersects(bounds):
                lots.append(footprint.buffer(0))
    return ends, geo.union_all(lots)


def pavement(c):
    north = [
        (2537,149.862), (2546,148.88), (2557,147.27), (2577,143.65),
        (2585,142.41), (2595,141.22), (2640,136.16), (2660,135.12),
        (2681,134.17), (2690,133.54), (2775,123.48), (2790,121.58),
        (2800,119.92), (2810,117.99), (2821,115.58), (2837,111.97),
        (2852.92,108.61), (2855.26,107.98), (2857.36,107.02),
        (2858.83,105.97), (2859.87,104.08), (2860.32,102.25), (2860.16,99.51),
        (2858.42,85.38), (2856.86,76), (2855.26,69.26), *c["glenridge"],
        (2865.87,70), (2868.8,81.18), (2870.23,86.34), (2872.62,97.82),
        (2873.26,99.62), (2874.38,101.31), (2876.06,102.56), (2877.45,103.25),
        (2879.23,103.53), (2881.33,103.35), (2896,101.34), (2920,98.64),
        (2948,94.11), (2955,93.31), (2963,92.76), (2974,91.96), c["road"][0],
    ]
    south = [
        (2537,168.857142), (2545,167.34), (2555,165.12), (2564,164.06), (2580,162.67),
        (2598,160.85), (2601.28,160.64), (2603.37,160.89), (2605.38,161.61),
        (2607.25,162.72), (2608.8,164.34), (2609.72,166.2), (2610.02,168.61),
        (2609.87,172.39), (2608.99,178.24), (2607.49,184.07), (2605.46,189.46),
        *c["carter"], (2613.73,191.43), (2615.12,187.63), (2616.99,181.04),
        (2618.44,174.14), (2619.1,168.12), (2619.37,164.42), (2620.04,162.27),
        (2621.18,160.37), (2622.59,158.99), (2624.35,157.92), (2626.13,157.31),
        (2635,156.22), (2660,153.25), (2700,148.77), (2740,144.1),
        (2788.86,138.42), (2793.18,138.11), (2795.42,138.25),
        (2797.22,138.84), (2798.98,139.89), (2800.7,141.48), (2801.85,143.54),
        (2802.62,146.16), (2805.83,161.27), (2808.45,171.65), *c["mayfield"],
        (2816.28,166.86), (2814.05,154.5), (2812.69,145.04), (2812.38,141.72),
        (2812.83,139.63), (2813.81,137.75), (2815.07,136.44), (2816.61,135.54),
        (2818.63,134.93), (2852,129.45), (2879,124.16), (2895,121.09),
        (2911,117.43), (2935,112.16), (2948,110.09), (2955,108.43),
        (2964,105.47), (2975,101.94), c["road"][1],
    ]
    return geo.Polygon(north + south[::-1])


def paths(c):
    north = geo.Polygon([
        (2537,145.72909), (2546,144.87), (2556,143.15), (2578,139.39),
        (2590,137.72), (2630,133.05), (2648,131.36), (2664,130.82),
        (2687,129.62), (2728,124.79), (2780,118.64), (2800,113.88),
        (2820,110.89), (2842,106.68), (2855.71,103.77), (2857.82,102.88),
        (2857.02,99.47), (2854.64,83.65), (2853.19,74.06), *c["gw"],
        (2854.83,74.07), (2856.77,86.29), (2859.73,101.36),
        (2861.37,103.68), (2855.91,107.84), (2854,105.98), (2841,108.58),
        (2820,112.69), (2800,115.73), (2780,120.44), (2728,126.62),
        (2687,131.37), (2664,132.56), (2648,133.17), (2630,134.78),
        (2590,139.55), (2578,141.18), (2556,144.96), (2546,146.73),
        (2537,147.63091),
    ])
    northeast = geo.Polygon([
        *c["ge"], (2870.7,71.52), (2873.58,81.43), (2874.91,89.75),
        (2876.35,98.84), (2877.26,100.66), (2879.17,101.49), (2882,101.13),
        (2900,98.23), (2943.94,90.99), *c["north"], (2944.23,92.77),
        (2900,99.91), (2886.16,102.34), (2882.13,103.55), (2879.76,104.89),
        (2870.76,102.54), (2874.12,98.69), (2872.92,89.82), (2871.63,81.96),
        (2868.66,72.21),
    ])
    west = geo.Polygon([
        (2537,169.21091), (2545,167.02), (2560,162.92), (2600,159.2),
        (2608.68,161), (2609,164.21), (2608.05,166.19), (2607.13,173.29),
        (2605.41,180.22), (2602.46,189.9), *c["cw"][::-1],
        (2600.94,189.14), (2603.92,179.5), (2605.23,172.82),
        (2606.19,166.61), (2605.95,165.15), (2604.66,163.88),
        (2602.48,163.03), (2600.59,162.78), (2580,165.07),
        (2574.28,165.53), (2573.88,167.59), (2565.55,168.15),
        (2565.17,166.21), (2557.5,166.94), (2547,169.14), (2537,171.51429),
    ])
    central = geo.Polygon([
        *c["ce"], (2620.49,187.32), (2622.35,180.32), (2623.18,173.61),
        (2623.24,164.39), (2623.01,161.84), (2624.38,160.51), (2626.41,159.91),
        (2652,156.61), (2700,151.22), (2740,146.55), (2789,140.75),
        (2793.21,140.36), (2795.16,140.76), (2796.96,142.04), (2798.33,148.94),
        (2801.21,162.46), (2803.18,171.76), *c["mw"],
        (2804.82,171.32), (2802.89,162.06), (2799.92,148.58), (2798.45,141.88),
        (2800.69,139.6), (2799.83,135.15), (2762,139.72), (2700,146.59),
        (2652,152.28), (2622.09,156.46), (2619.96,160.19), (2621.55,164.52),
        (2621.47,173.6), (2620.61,180.14), (2618.9,187.06),
    ])
    east = geo.Polygon([
        *c["me"], (2818.29,155.11), (2816.35,138.49), (2817.39,137.75),
        (2819.25,137.14), (2852,131.76), (2879,126.63), (2895,123.96),
        (2919,119.3), (2945,114.23), *c["south"][::-1],
        (2945,112.49), (2920,117.24), (2912,117.9), (2895,120.7),
        (2879,123.25), (2850,128.47), (2813.53,133.86), (2811.32,137.67),
        (2814.44,139.54), (2816.49,155.3),
    ])
    # Spur links at the Forwell Trail and the walk through the offices.
    return geo.union_all([
        north, northeast, west, central, east,
        geo.Polygon([*c["trail_n"], (2588.35,130.95), (2590.56,138.03),
                     (2591.91,142.84), (2588.62,143.15), (2587.7,138.71), (2585.52,131.9)]),
        geo.Polygon([*c["trail_s"], (2590.05,173.37), (2591.52,170.46),
                     (2592.15,167.88), (2592.36,160.25), (2589.15,160.64),
                     (2589.08,167.82), (2588.28,170.48), (2587.19,172.19)]),
        geo.Polygon([*c["park"], (2712.44,128.12), (2710.23,128.27)]),
        geo.Polygon([*c["link"], (2953.75,91.2), (2951.68,91.51)]),
        strip([(2589.73,137.74), (2590.23,141.54)], 4.58),
        strip([(2854.21,105.04), (2855.81,109.84)], 4.21),
        strip([(2880.75,104.44), (2880.32,101.99)], 4.5),
        strip([(2678.86,153.17), (2679.48,158.32)], 1.25),
        strip([(2699.84,150.71), (2700.5,155.34)], 1.38),
        strip([(2733.78,146.26), (2734.66,152.21)], 1.37),
        strip([(2798.98,147.83), (2789.64,148.96)], 1.32),
        strip([(2816.11,143.45), (2828.18,141.39)], 1.34),
        strip([(2863.51,128.32), (2864.15,130.11)], 2.18),
    ])


def entries(p, c):
    drives = [
        [(2658.19,153.19), (2667.86,151.84), (2667.72,155.38),
         *c["pair_e"][::-1], c["pair_w"][0], (2660.31,155.98)],
        [(2712.16,146.75), (2719.52,145.83), *c["court"][::-1], (2713.72,150.81)],
        [(2798.71,160.37), (2808.15,158.29), (2810.24,163.09),
         (2799.07,165.13), *c["garage"][::-1]],
        [(2864.99,69.31), (2870.62,69.04), *c["fire"], (2874.83,80.31),
         (2868.04,81.82)],
    ]
    p.entries.extend(geo.Polygon(q) for q in drives)
    for x, z, dx, dz, width in [
        (2626.62, 156.79, .89, 6.56, 6.37), (2751.54, 142.49, 1.33, 8.31, 5.32),
        (2617.64, 174.36, 5.48, .49, 3.24), (2612.39, 193.38, 3.85, 1.44, 3.49),
        (2813.18, 153.87, 7.04, -1.1, 4.15), (2816.52, 165.68, 6.18, -1.17, 3.28),
        (2860.24, 87.94, -6.14, 1.07, 5.88),
    ]:
        p.entries.append(strip([(x, z), (x+dx, z+dz)], width))
    return geo.union_all(p.entries)


def through(p):
    # Westbound lane, Carter left pocket and its taper.
    p.dash((2535.95,155.14), (2552,153.34), (2579,148.43), (2590,146.85),
           (2644,140.93), (2666,139.85), (2684,139.01), (2706,136.74),
           (2779,128.01), (2805,124.03), (2821,121.11), (2853.36,113.22))
    p.line((2619.15,146.88), (2643.91,144.21))
    p.dash((2643.91,144.21), (2685.46,142.31))
    p.divide((2621.03,150.02), (2660,145.36), (2685.46,142.31),
             (2760,133.63), (2810,126.48), (2813.54,126.04))
    p.turn(2632.98, 146.67, (-.994, .11))
    # Eastbound left pocket and the channel beyond Glenridge.
    p.dash((2533.84,165.04), (2553,160.29), (2579,156.21), (2603.67,153.63))
    p.dash((2623.45,151.5), (2660,148.83), (2700,144.08), (2774,135.53),
           (2812,130.91), (2857.11,123.39))
    p.divide((2813.54,126.04), (2825.21,123.04), (2844,119.08), (2855.98,116.75))
    p.dash((2813.54,126.04), (2831.58,124.06))
    p.line((2831.58,124.06), (2856.81,120.03))
    p.turn(2847.94, 120.16, (.984, -.18))
    p.dash((2883.72,108.57), (2911,104.64), (2948,99.32))
    p.dash((2886.55,118.21), (2913,112.71), (2948,105.98))
    p.divide((2882.91,112.06), (2893.62,110.51), (2906,108.54), (2920,106.88),
             (2946,102.85), (2956,101.13), (2975,96.62), (2987.68,94.25))
    p.divide((2882.91,112.06), (2887.08,113.5), (2890.09,113.77), (2893.47,113.42),
             (2902,111.6), (2915.29,108.41), (2920,106.88))
    for a, b in [
        ((2889.9,111.22), (2893.62,113.39)), ((2895.46,110.3), (2898.72,112.17)),
        ((2901.34,109.47), (2904.78,111.01)), ((2907.54,108.42), (2910.07,109.64)),
        ((2913.5,107.64), (2915.15,108.39)),
    ]:
        p.yellow.append(strip([a, b], .54))


def cycling(p):
    p.line((2536.98,151.42), (2546,150.41), (2558,148.62), (2578,145.18),
           (2594,142.96), (2638,138.0), (2653,137.02), (2682,135.62),
           (2691,134.88), (2778,124.58), (2802,121.02), (2821,117.16),
           (2836,113.62), (2853.41,110.01))
    p.line((2535,167.94), (2544,166.03), (2555,163.93), (2578,161.61), (2597,159.84))
    p.dash((2597,159.84), (2605.5,158.96), run=1.25, pitch=2.04)
    p.dash((2621.94,156.71), (2633.86,154.96), run=1.14, pitch=2.12)
    p.line((2633.86,154.96), (2680,149.49), (2742,142.21), (2776,138.26))
    p.dash((2776,138.26), (2793.7,136.11), run=1.04, pitch=2.02)
    p.line((2817.39,133.36), (2857.78,126.66))
    p.dash((2883.96,105.06), (2909.51,101.31), run=1.09, pitch=2.01)
    p.line((2909.51,101.31), (2927,99.09), (2949,95.49))
    p.line((2885,121.64), (2910,116.42), (2934,111.84), (2949,109.02))
    for x, z, u, v in [
        (2639.61, 137.24, -1, .1), (2644.21, 154.39, 1, -.12),
        (2826.23, 115.16, -1, .24), (2820.43, 133.67, 1, -.18),
    ]:
        p.stamp(x, z, u, v, False)
    p.green.append(strip([(2609.06,186.53), (2607.84,189.63)], 1.12))
    p.stamp(2608.63, 187.58, -.36, .933, False)


def forwell(walk):
    # The two-way trail has a yellow split and small opposing direction arrows.
    axes = [
        [(2584.4,126.17), (2586.89,131.43), (2589.37,137.92)],
        [(2590.73,164.41), (2590.5,167.89), (2589.51,170.64), (2588.62,172.59), (2583.9,179.78)],
    ]
    arrows = []
    for x, z, u, v in [(2588.16, 132.46, -.36, -.93), (2589.87, 166.76, -.04, 1)]:
        arrows.append(geo.Polygon([
            (x + a*u - b*v, z + a*v + b*u)
            for a, b in [(-.68,-.085), (.14,-.085), (.14,-.23), (.74,0),
                         (.14,.23), (.14,.085), (-.68,.085)]
        ]))
    split = geo.union_all([strip(axis, .09) for axis in axes])
    return geo.union_all(arrows).intersection(walk), split.intersection(walk)


def crossings(p):
    # The Forwell Trail crossing has a concrete refuge between the two yellow lines.
    p.divide((2536.95,158.33), (2551.49,156.63), (2563,154.69), (2581.52,151.16),
             (2594.48,149.62), (2599.22,149.39), (2601.75,149.49),
             (2604.05,150.19), (2606.87,151.52), (2593.66,153.18),
             (2581.52,154.46), (2551.49,156.63))
    p.refuge = geo.Polygon([
        (2584.45,151.38), (2584.68,151.04), (2595.85,149.78), (2596.11,150.06),
        (2595.62,152.46), (2595.38,152.62), (2584.61,153.82), (2584.29,153.49),
    ])
    p.entries.extend([geo.box(2587.53, 138, 2592.46, 144), geo.box(2587.47, 159, 2593.64, 164)])
    for a, b in [
        ((2590.16,141.91), (2590.13,140.98)), ((2589.75,150.55), (2589.69,151.26)),
        ((2589.68,153.42), (2589.65,152.69)), ((2590.53,161.5), (2590.6,162.56)),
    ]:
        p.brick.append(strip([a, b], 1.28))
    for a, b in [
        ((2606.02,162.48), (2622.19,160.36)), ((2799.37,139.71), (2813.74,137.8)),
        ((2855.78,107.69), (2862.15,127.44)), ((2878.8,103.36), (2883.39,122.97)),
        ((2859.74,102.91), (2875.79,100.91)),
    ]:
        p.cross(a, b, "plain")
        along = np.subtract(b, a) / np.linalg.norm(np.subtract(b, a))
        p.brick.extend([strip([a-.16*along, a-.85*along], 1.26), strip([b+.16*along, b+.85*along], 1.26)])
    p.line((2614.45,164.03), (2619.15,163.45), width=.58)
    p.divide((2614.45,164.03), (2614.46,169.69), (2614.1,174.46), (2613.17,179.33))
    p.line((2807.34,141.57), (2812.27,140.89), width=.56)
    p.line((2855.82,116.66), (2858.28,127.66), width=.60)
    p.line((2882.03,104.13), (2883.43,112.06), width=.64)
    p.line((2861,100.06), (2865.05,99.58), width=.54)
    p.line((2864.41,96.65), (2867.71,96.28), width=.51)
    p.divide((2859.46,66.44), (2863.93,79.74), (2866.26,89.36), (2867.71,96.28))
    p.dash((2859.31,66.69), (2861.74,81.09), run=3, pitch=6)
    p.line((2861.74,81.09), (2865.05,99.58))
    p.turn(2861.5, 90.51, (.16, .987), right=True)
    p.turn(2864.86, 90.11, (.16, .987))


def surfaces(p, c, lots, outside):
    bed = pavement(c).difference(p.refuge)
    ramps = entries(p, c)
    walk = geo.union_all([paths(c), ramps, p.refuge]).difference(lots).difference(bed)
    # End the kerb flush with the four flat caps, never across a side street.
    caps = [strip(c[key], .06) for key in ("carter", "mayfield", "glenridge", "road")]
    openings = [geo.box(2536, 149, 2537, 169), geo.box(2588.12, 149, 2591.85, 155)]
    edge = bed.boundary.difference(geo.union_all(caps + openings + p.entries))
    edge = geo.line_merge(geo.union_all([
        edge, geo.LineString([(2536,149.97), (2537,149.862)]),
        geo.LineString([(2536,169.05), (2537,168.857142)]),
    ]))
    curb = edge.buffer(.11, cap_style="flat", join_style="mitre")
    gutter = edge.buffer(.43, cap_style="flat", join_style="mitre").intersection(bed)
    gutter = gutter.difference(curb.buffer(.03)).difference(p.refuge.buffer(.65))
    inside = bed.difference(curb.union(gutter).buffer(.04))
    # The eastbound bike stripe ends two metres before the asphalt seam.
    white = geo.union_all(p.white).intersection(inside.union(geo.box(2534, 167, 2537, 169)))
    yellow = geo.union_all(p.yellow).intersection(inside).difference(white.buffer(.045))
    green = geo.union_all(p.green).intersection(inside).difference(white.buffer(.045))
    walk = walk.difference(outside)
    curb = curb.intersection(geo.box(2537, 0, 3200, 400))
    pads = geo.union_all(p.brick).intersection(walk.buffer(-.03)).difference(curb)
    arrows, split = forwell(walk)
    return {
        0: geo.snap(bed, walk, .0001), 1: walk, 2: gutter, 3: curb,
        4: white.union(arrows), 5: yellow.union(split), 10: green, 11: pads,
    }


def trim_taper(tile):
    # Preserve every fractional edge at the plaza and its Forwell path fork.
    cut = geo.box(2537, 140, 2565, 173)
    joins = {}

    def points(flat):
        return np.array(flat).reshape(-1, 2) * .02 + (2400,0)

    for i, rows in enumerate(tile["surfaces"]):
        keep = []
        for row in rows:
            ring, *holes = row if isinstance(row[0], list) else [row]
            if max(ring[::2]) >= (2537-2400)*50:
                shape = geo.Polygon(points(ring), [points(hole) for hole in holes])
                if shape.intersects(cut):
                    keep.extend(matched_edges(shape.difference(cut), 2400, 0))
                    for a, b in geo.get_coordinates(shape.intersection(cut.boundary)):
                        if a == 2537:
                            joins.setdefault(i, []).append(b)
                    continue
            keep.append(row)
        tile["surfaces"][i] = keep
    return joins


def join_layer(shape, heights):
    # Match the old diagonal cuts after grid snapping.
    def align(points):
        for height in heights:
            points[(points[:, 0] == 2537) & (abs(points[:, 1]-height) < .04), 1] = height
        return points

    return geo.transform(shape, align)


def apply(result, encode):
    c, lots = approaches(result)
    joins = trim_taper(result["6_0"])
    p = Survey(0, 0, 0, 1)
    through(p)
    cycling(p)
    crossings(p)
    outside = geo.union_all([s for k in KEYS for s in base_ribbons(k, result[k])])
    layers = surfaces(p, c, lots, outside)
    clear = layers[0].union(layers[1]).buffer(2.33, quad_segs=4)
    step = np.arange(-1, 135)*3 + 1.5
    for key in KEYS:
        x, z = tile_origin(key, 400)
        tile = result[key]
        cell = geo.box(x, z, x+400, z+400)
        while len(tile["surfaces"]) <= max(layers):
            tile["surfaces"].append([])
        for i, layer in layers.items():
            local = layer.intersection(cell)
            if i >= 2:
                local = geo.set_precision(local, .02)
            if key == "6_0" and i in joins:
                local = join_layer(local, joins[i])
            if i < 2 or (key == "6_0" and i in joins):
                rows = matched_edges(local, x, z)
            else:
                rows = encode(local, x, z)
            tile["surfaces"][i].extend(rows)
        for a, b, dx, dz, raised in p.stamps:
            if x <= a < x+400 and z <= b < z+400:
                tile.setdefault("cycles", []).append([round(100*(a-x)), round(100*(b-z)), dx, dz, raised])
        busy = geo.intersects_xy(clear, x+step[None, :], z+step[:, None]).ravel()
        for a, b in zip(tile["verge"][::2], tile["verge"][1::2]):
            busy[a:b] = True
        tile["verge"] = np.flatnonzero(np.diff(np.r_[False, busy, False])).tolist()
