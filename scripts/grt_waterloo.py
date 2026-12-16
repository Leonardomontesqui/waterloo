"""Bus centre lines between Ring Road and Phillip Street at UW Station."""

# The ends continue the public traffic lanes. The western throat crosses
# both ION tracks on the shared deck before the first concrete bus pad.
_RING_IN = [
    (275.34, -240.0), (275.53, -230.184), (274.6, -221.5),
    (273.73, -212.0), (274.116, -200.007), (274.223, -193.669),
    (274.833, -189.439), (276.46, -185.374), (279.074, -181.949),
    (282.583, -179.386), (286.576, -177.902), (290.816, -177.43),
    (297.231, -177.631), (307.997, -177.68), (320.001, -177.793),
    (337.0, -178.58), (355.0, -179.14),
]
_RING_NORTH = [
    (293.24, -181.49), (289.84, -182.0), (286.73, -183.18),
    (284.0, -185.1), (281.82, -187.73), (280.4, -190.9),
    (279.84, -194.33), (279.91, -200.7), (279.48, -212.24),
    (279.229, -230.184), (279.04, -240.0),
]
_RING_SOUTH = [
    (292.237, -180.648), (288.396, -179.859), (284.892, -178.2),
    (281.903, -175.694), (279.698, -172.549), (278.333, -168.891),
    (277.875, -165.026), (278.201, -160.884), (279.29, -153.76),
    (280.394, -142.12),
]
_PHILLIP_IN_NORTH = [
    (593.9, -242.16), (594.65, -219.31), (595.03, -207.4),
    (595.22, -201.0), (594.67, -197.68), (593.32, -194.69),
    (591.3, -192.22), (588.69, -190.32), (585.69, -189.1),
    (582.51, -188.55),
]
_PHILLIP_IN_SOUTH = [
    (606.12, -125.16), (605.65, -139.48), (604.568, -146.2),
    (602.384, -154.391), (600.732, -161.821), (600.148, -168.134),
    (599.812, -171.639), (598.84, -175.861), (597.058, -179.792),
    (594.379, -183.205), (590.88, -185.842), (586.838, -187.482),
    (582.561, -188.101),
]
_PHILLIP_OUT_NORTH = [
    (586.142, -183.881), (590.559, -184.688), (594.654, -186.515),
    (598.126, -189.336), (600.75, -193.035), (602.335, -197.241),
    (602.951, -201.689), (602.894, -209.043), (602.49, -219.31),
    (601.76, -242.16),
]
_PHILLIP_OUT_SOUTH = [
    (584.13, -183.196), (587.012, -182.519), (589.59, -181.334),
    (591.832, -179.639), (593.643, -177.495), (594.953, -174.979),
    (595.717, -172.174), (596.398, -166.1), (597.03, -155.62),
    (597.68, -139.48), (598.15, -125.16),
]


def _bay(stop, x, start, end):
    # The two kerb endpoints are from terminal-road.js. The doors land
    # 40 cm onto the platform. Allow for rear swing on the short tapers.
    a, b = start
    slope = (end[1] - b) / (end[0] - a)
    side = 1 if stop in (1223, 1078) else -1
    pad = []
    approach = (1.735, 2.22, 3.24, 4.68, 5.36)
    leave = approach
    if stop in (1260, 1264):
        leave = (1.735, 2.23, 3.37, 4.94, 6.26 if stop == 1260 else 5.55)
    for i, depth in enumerate((*reversed(approach), 1.55, *leave), -len(approach)):
        u = x + side * 5.5 * i
        v = round(b + slope * (u - a) - side * depth, 3)
        pad.append((u, v, stop) if i == 0 else (u, v))
    return pad


def _east(stop, exit_lane):
    path = _RING_IN.copy()
    if stop == 1223:
        path += _bay(stop, 399.25, (350.47, -173.63), (412.98, -175.16))
    else:
        path += [(378, -179.72), (407, -180.27), (423, -180.54)]
    path += [(434, -180.68), (446, -180.9)]
    if stop == 1078:
        path += _bay(stop, 488, (456.711, -175.871), (558.797, -178.23))
    else:
        path += [(467, -181.82), (500, -182.61)]
    path += [(536, -183.31), (555, -183.71), (574, -183.72)]
    return [list(p) for p in path + exit_lane]


def _west(approach, stop, exit_lane):
    path = approach + [(569, -187.69), (541, -187.51)]
    if stop == 1264:
        path += _bay(stop, 472.5, (456.39, -190.927), (541.143, -192.974))
    else:
        path += [(512, -186.92), (479, -186.1), (447, -184.88)]
    path += [(434, -184.64), (422, -184.25)]
    if stop == 1264:
        path += [(402, -184.18), (369, -183.31)]
    else:
        x = 347 if stop == 1260 else 378
        path += _bay(stop, x, (329.563, -188.227), (411.96, -190.03))
    if stop != 1260:
        path.append((335, -182.13))
    path += [(308, -181.27), (300, -181.07)]
    return [list(p) for p in path + exit_lane]


def waterloo(route, direction):
    if route in (31, 201):
        if direction == 0:
            return _east(1223, _PHILLIP_OUT_NORTH)
        if direction == 1:
            return _west(_PHILLIP_IN_NORTH, 1260, _RING_NORTH)
    raise ValueError((route, direction))


def interline(inbound, outbound):
    # These GRT block changes share a stop for arrivals and departures.
    # The bus lays over at that flag, then continues in the same direction.
    if (inbound, outbound) == (9, 13):
        return _west(_PHILLIP_IN_NORTH, 1262, _RING_NORTH)
    if (inbound, outbound) == (13, 19):
        return _east(1223, _PHILLIP_OUT_SOUTH)
    if (inbound, outbound) == (19, 30):
        return _west(_PHILLIP_IN_SOUTH, 1264, _RING_SOUTH)
    if (inbound, outbound) == (30, 9):
        return _east(1078, _PHILLIP_OUT_NORTH)
    raise ValueError((inbound, outbound))
