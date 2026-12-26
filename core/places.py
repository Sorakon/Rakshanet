import requests
from config import *
from core.geo import distance_km
def nearby_places(lat,lon):
 q=f'[out:json];node(around:{RADIUS_KM*1000},{lat},{lon})[amenity~"hospital|police|fire_station|shelter|clinic"];out;'
 r=requests.post(OVERPASS,data=q,headers={'User-Agent':USER_AGENT},timeout=TIMEOUT);out=[]
 for e in r.json().get('elements',[]):
  if 'lat' not in e or 'lon' not in e: continue
  d=distance_km(lat,lon,e['lat'],e['lon']);t=e.get('tags',{})
  out.append({'name':t.get('name','Unnamed facility'),'type':t.get('amenity','facility'),'lat':e['lat'],'lon':e['lon'],'distance':d})
 return sorted(out,key=lambda x:x['distance'])[:30]
