from math import radians,sin,cos,sqrt,atan2
def distance_km(a,b,c,d):
 r=6371.;p=radians(a);q=radians(c);dp=radians(c-a);dl=radians(d-b)
 x=sin(dp/2)**2+cos(p)*cos(q)*sin(dl/2)**2
 return r*2*atan2(sqrt(x),sqrt(1-x))
