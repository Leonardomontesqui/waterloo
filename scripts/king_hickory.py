"""The two-lane section from Columbia to Hickory, and its centre turn lane
towards University. The frame ends at the north cap of KingUniversity.
"""

from collections.abc import Sequence

import numpy as np
import shapely as geo
from king_street import Survey, swath
from shapely.ops import substring
from university_avenue import Point


def lane(
    p: Survey,
    rows: Sequence[tuple[float,float]],
    way: int,
    islands: Sequence[tuple[float,float]],
    symbols: Sequence[float],
) -> None:
    s,u = np.array(rows).T
    axis = geo.LineString([(x,t) for t,x in rows][::way])
    def at(t: float) -> float:
        return axis.project(geo.Point(np.interp(t,s,u),t))
    def section(a: float,b: float) -> geo.LineString:
        return substring(axis,*sorted([at(a),at(b)]))
    last=s[0]
    for start,end in islands:
        if start>last+.1:
            p.dash(*section(last,start).coords,run=.76,pitch=1.88)
        line = section(start,end)
        body = substring(line,1.54,line.length-1.54).offset_curve(-.92)
        p.line(*line.coords)
        p.line(line.coords[0],*body.coords,line.coords[-1])
        p.protected.append(substring(line,1.65,line.length-1.65).offset_curve(-.46))
        last=end
    if last<s[-1]-.1:
        p.dash(*section(last,s[-1]).coords,run=.76,pitch=1.88)
    for t in symbols:
        d = at(t)
        a,b = axis.interpolate(d-.5),axis.interpolate(d+.5)
        p.stamp(float(np.interp(t,s,u))-.95*way,t,b.x-a.x,b.y-a.y,False)


def columbia() -> Survey:
    p = Survey(1823.5,-400,-168.8,517.4)
    def join(x: float) -> Point:
        return (x-1823.5)*p.u,(x-1823.5)*p.v

    def paint(x: float,end: Point) -> Point:
        u,t = join(x)
        return u+.08*(u-end[0]),t+.08*(t-end[1])

    p.extent = geo.box(1500,-400,2000,160)
    p.zone = geo.union_all([
        geo.Polygon([join(1807),join(1840),(15.65,546),(-16.0,546)]),
        geo.box(-41,375.8,41,400.2),
    ])
    king = [
        (4,-8.19,8.05), (18,-7.64,7.56), (38,-7.46,7.48), (53,-7.51,6.79),
        (71,-7.56,5.85),(108,-7.49,5.65),(159,-7.44,5.77),(205,-7.33,5.91),
        (250,-7.27,6.09),(290,-7.19,6.33),(312,-7.14,6.43),
        (324,-7.52,6.51),(344,-8.96,6.6),(374,-10.08,6.84),
        (390,-10.08,6.95),(407,-10.05,7.13),(472,-9.86,7.29),
        (500,-9.62,7.34),(521,-9.33,7.44),(534,-8.9,7.66),(544.24,-8.11,8.11),
        (545,-8.11,8.11),
    ]
    start = geo.Polygon([join(1814.86),(-8.19,4),(8.05,4),join(1832.14)])
    hickory = geo.Polygon([
        (-43,384.48),(-38,384.53),(-26,383.31),(-14,383.4),
        (0,383.27),(18,383.69),(35,383.59),(44,383.35),
        (44,390.83),(29,391.14),(14,391.83),(-12,394.05),(-23,394.02),(-38,392.03),(-43,391.97),
    ])
    streets = geo.union_all([start,swath(king),hickory])
    rounded = streets.buffer(5.41,quad_segs=5).buffer(-5.41,quad_segs=5)
    p.bed = streets.union(rounded.intersection(geo.box(-20,374,19,404)))
    outer = [
        (4,-9.6,11.76), (38,-9.65,10.6), (88,-9.9,8.15), (106,-9.9,8.0),
        (117,-12.45,8.0),(200,-12.4,8.4),(287,-11.8,8.9),(324,-10.2,9.1),
        (363,-11.5,9.2),(379,-12.6,9.3),(411,-12.5,9.4),(500,-12.5,9.6),
        (533,-12.2,9.8),(544.24,-12.2,12.14),(545,-12.2,12.14),
    ]
    walks = geo.union_all([
        geo.Polygon([join(1813.54),(-9.6,4),(11.76,4),(11.9,0),join(1833.58)]),
        swath(outer),
        geo.Polygon([(-43,379.42),(-24,379.07),(35,379),(43,379.19),
                     (43,394.52),(20,394.91),(6,397.4),(-11,398.86),(-20,396.41),(-43,396.22)]),
    ])
    lawns = swath([(112,-9.06,-8.5),(117,-10.19,-7.84),(195,-10.12,-7.73),
                   (285,-9.52,-7.64),(310,-8.42,-7.64),(318,-7.81,-7.68)])
    entries = geo.union_all([geo.box(-12.8,t-4.9,-7,t+4.9) for t in (120,169.6,249.4,299.6)])
    p.walk = walks.difference(lawns.difference(entries))

    for x,y in [(1823.38,-.19),(1823.62,.05)]:
        p.divide(paint(x,(y,7)),(y,7),(y-.34,24))
    p.divide((-.42,24),(-.8,55),(-.94,120),(-.63,210),(-.42,280),(-.24,321))
    p.divide((-.24,321),(.03,338),(.58,352),(.64,375.37))
    p.dash((-2.48,333),(-3.16,355.8),run=2.37,pitch=6.92)
    p.line((-3.16,355.8),(-3.29,375.23))
    p.turn(-1.35,369.22,(0,1))
    p.line(paint(1820.2,(-3.15,7.51)),(-3.15,7.51))
    p.line(paint(1826.8,(3.15,7.51)),(3.15,7.51))
    p.turn(1.67,6.85,(0,-1))
    for x,y in [(1816.50,-5.26),(1816.88,-4.24),(1830.12,4.75),(1830.50,5.68)]:
        p.line(paint(x,(y,6.5)),(y,6.5))
    lane(p,[(6.5,-5.26),(41,-5.49),(135,-5.64),(239,-5.23),(315,-5.01),
            (332,-5.91),(351,-7.1),(374,-7.92),(377,-7.98)],1,
         [(6.5,12.4),(21,41),(47,65),(71,112),(126,164),(177,244),
          (256,293),(307,315),(331,345)],
         [13.83,56,108,130,179,238,263,284,337,370])
    lane(p,[(6.5,5.68),(31,5.5),(50,4.64),(69,3.97),(132,3.72),
            (192,3.81),(265,4.14),(314,4.39),(370,4.6),(377.5,4.64)],-1,
         [(6.5,30),(43,62),(70,92),(111,133),(148,158),(166,190),(198,205),
          (219,226),(234,248),(260,278),(294,311),(322,328),(337,342)],
         [18,46,84,124,181,225,245,268,301,345,366])
    p.cross((-10.89,379.14),(7.26,379.29))
    p.cross((-10.68,402.06),(7.67,399.5))
    p.cross((12.9,382.89),(12.16,393.93))
    p.line((-10.05,375.38),(.46,375.38),width=.48)
    p.line((-.9,404.37),(6.82,403.46),width=.4)
    p.line((16.11,383.09),(15.82,387.76),width=.38)
    p.line((-18.87,388.45),(-18.87,393.79),width=.4)
    p.turn(-24.7,389.32,(1,0))
    p.divide((-40.9,388.19),(-29.8,387.98),(-18.92,387.31))
    p.divide((16,387.8),(40.45,387.2))
    for x,a,b in [(-8.94,381,400.14),(5.83,381.02,398)]:
        p.green.append(geo.box(x-.88,a,x+.88,b))
        for d in (-1.06,1.06):
            p.dash((x+d,a),(x+d,b),run=.56,pitch=1.52)
    lane(p,[(404.62,-7.96),(450,-7.92),(498,-7.63),(521,-7.67),(540,-6.66)],1,
         [(406,422),(431,450),(461,474),(486,516),(530,540)],[411,444,501,535])
    lane(p,[(402.6,5.02),(435,5.23),(499,5.47),(525,5.71),(540,6.3)],-1,
         [(405,416),(428,448),(462,473),(487,531)],[410,442,470,507,527])
    p.line((-6.66,540),(-6.53,544.44))
    p.line((6.3,540),(6.53,544.44))
    p.divide((-3.22,404.58),(-3.29,459),(-3.15,516),(-2.13,544.25))
    p.divide((.43,404.51),(.47,450),(.46,510),(1.29,544.25))
    for x,t,d in [(-1.57,412,-1),(-1.56,458.68,1),(-1.32,462.03,-1),
                  (-1.19,531.84,1),(-.98,535.66,-1)]:
        p.turn(x,t,(0,d))
    return p
