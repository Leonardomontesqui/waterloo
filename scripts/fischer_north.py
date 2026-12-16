"""Fischer-Hallman Road North from Laurelwood Drive to Columbia Street.

City of Waterloo orthophoto Public_Imagery_Current/44, Region of Waterloo
Fischer-Hallman/Bearinger widening and GRT route 13. Coordinates in metres.
"""

from math import cos, sin

import numpy as np
import shapely as geo

from king_street import GRID, Encoder, Survey, clearance
from university_avenue import Point, strip


LAURELWOOD = Survey(-1848.30, -1412.10, -sin(.29), cos(.29))
PLAZA = Survey(-1873, -626, sin(.086), cos(.086))


def north(u: float) -> Point:
    return LAURELWOOD.point(u, 154)


# z, west trail centre, west curb, two median edges or painted guides,
# east curb and east trail centre. The northern join is oblique.
SECTIONS = np.array([
    (-1254, -1907.16, -1903.34, -1895.9, -1892.48, -1884.15, -1880.42),
    (-1243, -1907.65, -1904.2, -1896.74, -1892.43, -1884.63, -1880.92),
    (-1234, -1907.64, -1904.35, -1896.93, -1892.35, -1884.74, -1880.89),
    (-1226, -1907.39, -1904.22, -1896.8, -1891.94, -1884.44, -1880.61),
    (-1210, -1906.21, -1903.09, -1895.59, -1890.8, -1883.26, -1879.48),
    (-1194, -1904.07, -1901.02, -1893.54, -1888.67, -1881.1, -1877.16),
    (-1181, -1901.77, -1898.62, -1891.03, -1886.17, -1878.59, -1874.58),
    (-1166, -1898.81, -1895.54, -1887.89, -1883.01, -1875.28, -1871.26),
    (-1146, -1894.31, -1891.13, -1883.45, -1878.58, -1870.81, -1866.79),
    (-1116, -1887.6, -1884.57, -1876.99, -1872.14, -1864.33, -1860.24),
    (-1080, -1879.58, -1876.75, -1869.17, -1864.29, -1856.49, -1852.4),
    (-1028, -1868.6, -1865.55, -1857.96, -1853, -1845.15, -1841.15),
    (-982, -1858.86, -1855.53, -1848.09, -1843.01, -1835.09, -1831.12),
    (-942, -1850.31, -1847, -1839.53, -1834.39, -1826.41, -1822.06),
    (-918, -1845.33, -1841.75, -1834.39, -1829.31, -1821.31, -1816.68),
    (-897, -1840.69, -1837.39, -1829.94, -1825.34, -1817.31, -1814.03),
    (-883, -1838.1, -1834.78, -1827.22, -1822.97, -1815.36, -1812.24),
    (-870, -1835.66, -1832.32, -1824.92, -1820.74, -1813.52, -1810.46),
    (-854, -1833.04, -1829.71, -1822.07, -1818.18, -1811.11, -1808.07),
    (-838, -1830.38, -1827.32, -1819.39, -1816.02, -1808.86, -1805.87),
    (-834, -1829.76, -1826.73, -1818.75, -1815.68, -1808.39, -1805.36),
    (-817, -1827.72, -1824.06, -1816.12, -1815.55, -1806.33, -1803.19),
    (-801, -1826.44, -1822.06, -1814.69, -1814.23, -1804.36, -1801.38),
    (-777, -1824.4, -1819.54, -1812.19, -1811.69, -1801.6, -1798.6),
    (-758, -1821.93, -1817.54, -1810.38, -1809.93, -1799.3, -1796.28),
    (-735, -1819.42, -1815.25, -1807.97, -1807.41, -1796.54, -1793.36),
    (-717, -1817.74, -1813.45, -1806.13, -1803.74, -1794.29, -1791.31),
    (-706, -1816.49, -1812.14, -1804.91, -1801.01, -1792.82, -1790.02),
    (-685, -1814.29, -1809.87, -1802.71, -1797.18, -1790.37, -1787.49),
    (-661, -1811.83, -1807.43, -1800.14, -1794.4, -1787.31, -1784.55),
    (-648, -1810.44, -1806.13, -1798.64, -1794.32, -1785.7, -1782.89),
    (-639, -1809.47, -1805.17, -1797.74, -1797.46, -1784.66, -1781.77),
    (-630, -1808.49, -1804.13, -1796.82, -1796.44, -1783.66, -1780.73),
    (-619, -1807.35, -1802.89, -1794.71, -1792.72, -1782.24, -1779.41),
    (-611, -1806.48, -1802.21, -1793.46, -1791.56, -1781.32, -1778.47),
    (-595, -1804.78, -1800.97, -1790.9, -1788.74, -1779.41, -1776.56),
    (-580, -1803.22, -1799.93, -1788.2, -1786.05, -1777.67, -1774.93),
    (-565, -1801.82, -1798.94, -1785.73, -1783.16, -1775.94, -1773.135),
])


def x_at(col: int, z: float) -> float:
    return float(np.interp(z, SECTIONS[:, 0], SECTIONS[:, col]))


def trace(col: int, start: float, end: float, offset: float = 0) -> list[Point]:
    return [(x_at(col, z) + offset, z)
            for z in [start, *(v for v in SECTIONS[:, 0] if start < v < end), end]]


class FischerNorth(Survey):
    def __init__(self) -> None:
        super().__init__(0, 0, 0, 1)
        # Extend just the OSM cut by two grid units to absorb rounding at Laurelwood.
        self.extent = geo.set_precision(geo.Polygon([
            LAURELWOOD.point(-48, 153.96), LAURELWOOD.point(48, 153.96),
            (-1300, -565), (-2500, -565),
        ]), GRID)
        self.zone = geo.Polygon([
            north(-27), (-1916.1, -1234), (-1912, -1192), (-1900, -1133),
            (-1891.4, -1090), (-1860, -942), (-1839, -845),
            (-1848, -833), (-1848, -794), (-1832, -792), (-1823, -742),
            PLAZA.point(61.34, -104), PLAZA.point(61.34, -83),
            PLAZA.point(62.34, -32.22), PLAZA.point(63.09, -11),
            PLAZA.point(63.09, 14), (-1803.37, -565), (-1767, -565),
            (-1773, -646), (-1786, -752), (-1786, -785), (-1792, -788),
            (-1792, -816), (-1797, -843), (-1809, -912),
            (-1848, -1091), (-1867, -1180), (-1874, -1232), north(28),
        ])
        self.trails = geo.Polygon()
        self.dividers: list[geo.Geometry] = []
        self.warnings: list[geo.Geometry] = []

    def ribbons(self, scene: dict, result: dict, zone: geo.Geometry) -> tuple[geo.Geometry, geo.Geometry]:
        drives, paths = super().ribbons(scene, result, zone)
        edge = self.extent.boundary
        return drives.difference(zone).difference(edge.buffer(.1)), paths.difference(edge.buffer(4))

    def surfaces(self, district: object, zone: geo.Geometry,
                 drives: geo.Geometry, paths: geo.Geometry) -> list[geo.Geometry]:
        layers = super().surfaces(district, zone, drives, paths)
        trail = self.world(self.trails).intersection(zone).difference(district.ground)
        trail = trail.difference(layers[0]).difference(layers[1])
        layers[0] = layers[0].union(trail)
        yellow = self.world(geo.union_all(self.dividers)).intersection(trail)
        layers[5] = layers[5].union(yellow)
        warnings = self.world(geo.union_all(self.warnings))
        layers[11] = warnings.intersection(layers[1]).difference(clearance(layers[3], .025))
        return layers


def pavement(p: FischerNorth) -> None:
    west = [north(-9.78), *trace(2, -1254, -565)]
    east = [north(9.33), *trace(5, -1254, -565)]
    turf = geo.Polygon([
        north(-2.32), *trace(3, -1254, -834),
        (-1818.4, -833.31), (-1817.78, -832.89), (-1817.09, -832.78),
        (-1816.33, -832.94), (-1815.89, -833.33),
        *trace(4, -1254, -834)[::-1], north(.49),
        LAURELWOOD.point(.49, 150), LAURELWOOD.point(-2.32, 150),
    ])
    p.refuge = geo.Polygon([
        (-1793.51, -618.12), (-1793.98, -617.85), (-1794.25, -617.42), (-1794.32, -616.94),
        *trace(3, -611, -565), *trace(4, -611, -565)[::-1],
        (-1792.39, -617.31), (-1792.71, -617.86), (-1793.11, -618.1),
    ])
    gatestone = geo.Polygon([
        (-1849, -816.78), (-1845.72, -817.92), (-1839.15, -820.51),
        (-1831.21, -822.98), (-1828.11, -825.13), (-1826.57, -827.87),
        (-1826.03, -831.02), (-1826.75, -834.56), (-1823.31, -835),
        (-1818.26, -802.39), (-1822.17, -803.12), (-1824.08, -806.55),
        (-1826.83, -808.96), (-1831.27, -811.07), (-1834.94, -811.29),
        (-1840.4, -810.42), (-1849, -809.29),
    ])
    entrances = [
        geo.Polygon([(-1805.42, -803.31), (-1799.76, -803.62), (-1795.83, -800.25),
                     (-1791, -800.42), (-1791, -795.06), (-1798.21, -792.43), (-1804.95, -791.03)]),
        geo.Polygon([(-1802.65, -777.51), (-1796.83, -778.17), (-1785, -777.39),
                     (-1785, -772.48), (-1790.32, -769.97), (-1794.66, -765.93), (-1800.9, -760.88)]),
        geo.Polygon([PLAZA.point(61.34, -98.22), (-1814.42, -729.13), (-1810, -732.55),
                     (-1810, -715.02), (-1813.39, -715.67), PLAZA.point(61.34, -86.85)]),
        geo.Polygon([PLAZA.point(63.09, -7.6), (-1805.32, -642.47), (-1801.08, -643.46),
                     (-1799.52, -618.26), (-1802.89, -618.59), PLAZA.point(63.09, 9.65)]),
    ]
    p.bed = geo.union_all([geo.Polygon(west + east[::-1]).difference(turf), gatestone, *entrances])
    p.entries.extend(entrance.buffer(.34, quad_segs=2) for entrance in entrances)
    cuts = geo.MultiPoint([
        *(north(u) for u in (-15.70, -12.12, -9.78, -2.32, .49, 9.33, 11.3, 14.93)),
        *((x, -565) for x in (-1803.37, -1800.27, -1798.94, -1785.73, -1783.16, -1775.94, -1774.85, -1771.42)),
    ])
    p.zone = geo.snap(p.zone, cuts, GRID)
    p.bed = geo.snap(p.bed, cuts, GRID)


def trails(p: FischerNorth) -> None:
    west_edge = [
        north(-15.70), *trace(1, -1254, -745, -1.68),
        PLAZA.point(61.34, -104), PLAZA.point(61.34, -83),
        PLAZA.point(62.34, -32.22), PLAZA.point(63.09, -11),
        PLAZA.point(63.09, 14), (-1803.37, -565),
    ]
    west_inside = [north(-12.12), *trace(1, -1254, -580, 1.68), (-1800.27, -565)]
    east_edge = [north(14.93), *trace(6, -1254, -580, 1.72), (-1771.42, -565)]
    east_inside = [north(11.30), *trace(6, -1254, -580, -1.72), (-1774.85, -565)]
    p.trails = geo.union_all([
        geo.Polygon(west_edge + west_inside[::-1]), geo.Polygon(east_edge + east_inside[::-1]),
    ])
    p.dividers.extend([
        strip((north(-13.92), *trace(1, -1254, -830.57)), .107),
        strip((north(13.08), *trace(6, -1254, -804.17)), .107),
    ])
    for col, a, b in [
        (1, -802.36, -729.57), (1, -716.48, -640.54), (1, -620.14, -565),
        (6, -791.56, -778.44), (6, -761.04, -565),
    ]:
        p.dividers.append(strip(tuple(trace(col, a, b)), .107))
    for col, z in [(1, -1180.11), (6, -1114.25), (6, -878.52),
                   (1, -855.22), (1, -777.55), (6, -782.5), (1, -659.69)]:
        slope = (x_at(col, z+1) - x_at(col, z-1)) / 2
        for direction in [-1, 1]:
            p.stamp(x_at(col, z) - direction*.82, z, slope*direction, direction, False)


def platforms(p: FischerNorth) -> None:
    pads = []
    for col, side, a, b in [
        (2, -1, -1176.32, -1167.14), (5, 1, -1117.44, -1108.34),
        (5, 1, -883.51, -874.5), (2, -1, -857.33, -848.37),
        (2, -1, -664.11, -654.63),
    ]:
        pads.append(geo.Polygon(
            trace(col, a, b, -.25*side) + trace(col+side, a, b, -1.53*side)[::-1]
        ))
    pads.extend([
        geo.Polygon([(-1858.25, -1113.65), (-1856.04, -1114.05),
                     (-1855.19, -1109.38), (-1857.4, -1108.98)]),
        geo.Polygon([(-1809.7, -874.98), (-1807.17, -875.43),
                     (-1806.34, -870.79), (-1808.87, -870.34)]),
        geo.Polygon([(-1835.26, -849.83), (-1833.71, -850.11),
                     (-1833.26, -847.57), (-1834.81, -847.3)]),
    ])
    shoulders = [
        geo.Polygon(trace(5, -896.8, -565, -.16) + trace(6, -896.8, -565, -1.64)[::-1]),
        strip(((-1897.2, -1111.98), (-1892.26, -1111.98), (-1888.09, -1112.06)), 2.14),
        strip(((-1892.26, -1111.98), (-1891.4, -1105.12), (-1891.48, -1103.8),
               (-1892.56, -1101.43)), 1.96),
        strip(((-1848.7, -824.61), (-1843.62, -825.57), (-1839.07, -825.86),
               (-1834.24, -825.98), (-1830.45, -825.49)), 1.87),
        strip(((-1848.9, -806.02), (-1843.67, -807.65), (-1837.05, -808.57),
               (-1832.95, -808.43), (-1829.36, -807.79)), 1.82),
        geo.Polygon([(-1832.95, -826.14), (-1830.84, -827.31), (-1830.74, -829.32),
                     (-1825.88, -830.02), (-1825.16, -821.76), (-1832.69, -821.83)]),
        geo.Polygon([(-1832.57, -812.46), (-1826.11, -811.79), (-1821.86, -804.49),
                     (-1827.95, -804.1), (-1829.05, -806.9), (-1832.88, -808.54)]),
    ]
    p.walk = geo.union_all([*pads, *shoulders])
    p.warnings.extend([
        strip(((-1830.71, -824.12), (-1829.12, -825.13), (-1827.97, -826.61)), .52),
        strip(((-1829.89, -809.54), (-1828.27, -808.59), (-1826.86, -807.17)), .52),
    ])


def crossings(p: FischerNorth) -> None:
    crossing = geo.LineString([(-1830.66, -823.06), (-1828.84, -810.78)])
    p.entries.append(crossing.buffer(2.22, cap_style="square"))
    for side in [-1.53, 1.53]:
        p.line(*crossing.offset_curve(side).coords, width=.12)
    for z in np.arange(.68, crossing.length, 1.25):
        p.line(crossing.interpolate(z-.09).coords[0], crossing.interpolate(z+.09).coords[0], width=2.93)
    p.line((-1832.41, -816.19), (-1831.92, -811.57), width=.4)
    for x, y, z in [(61.34, -98.22, -86.85), (63.09, -7.6, 9.65)]:
        for u in [x+.26, x+2.96]:
            p.dash(PLAZA.point(u, y), PLAZA.point(u, z), run=.39, pitch=.87)
    for y, z in [(-802.8, -791.55), (-777.15, -762.13)]:
        for d in [-1.4, 1.4]:
            p.dash((x_at(6, y)+d, y), (x_at(6, z)+d, z), run=.39, pitch=.87)


def markings(p: FischerNorth) -> None:
    crossings(p)
    for a, b, u in [(2, 3, -6.05), (4, 5, 4.88)]:
        split = [((row[a] + row[b]) / 2, row[0]) for row in SECTIONS if row[0] <= -834]
        p.dash(north(u), *split)
    p.dash(*trace(2, -802, -630, 3.66))
    p.dash(*trace(5, -830, -580, -3.53), (-1779.76, -565))
    p.line(*trace(5, -802.96, -754, -6.94))
    p.dash(*trace(5, -754, -715, -6.94), run=2.47, pitch=6.85)
    p.divide(*trace(3, -803.1, -639))
    p.divide((-1807.91, -734.7), (-1805.58, -729.31), (-1803.79, -717.5),
             (-1801.02, -706), (-1797.18, -685), (-1794.94, -669),
             (-1794.37, -660.25), (-1794.19, -655.48), (-1794.5, -650.99),
             (-1795.15, -646.52), (-1796.29, -642.61), (-1797.74, -639))
    p.divide((-1794.32, -617.3), (-1796.34, -625.24), (-1794.12, -622.16),
             (-1792.39, -617.31))
    p.line((-1789.12, -618.43), (-1788.36, -610.78))
    p.dash((-1788.36, -610.78), (-1786.21, -589.33), (-1784.69, -571.95), run=2.26, pitch=6.66)
    p.dash((-1800.47, -625.45), (-1799.41, -614.96), (-1796.07, -591.28),
           (-1792.45, -565))
    p.line((-1792.98, -590.84), (-1789, -565))
    p.dash((-1801.02, -599.42), (-1798.59, -588.21), (-1795.7, -565), run=2.35, pitch=6.8)
    for x, z in [(-1811.25, -785.3), (-1808.19, -756.85), (-1789.91, -610.68)]:
        p.turn(x, z, (-.106, -.994))
    p.turn(-1790.92, -585.32, (.159, .987))


def apply(scene: dict, district: object, result: dict, encode: Encoder) -> None:
    street = FischerNorth()
    pavement(street)
    trails(street)
    platforms(street)
    markings(street)
    street.apply(scene, district, result, encode)
