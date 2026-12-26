import requests
from config import *
from core.geo import distance_km
def fetch_disasters(lat,lon):
 out=[]
 try:
  data=requests.get(USGS_DAY,timeout=TIMEOUT).json()
  for f in data.get('features',[]):
   c=f.get('geometry',{}).get('coordinates',[])
   if len(c)>=2:
    d=distance_km(lat,lon,float(c[1]),float(c[0]))
    if d<=RADIUS_KM:
     p=f.get('properties',{});out.append({'id':f.get('id',''),'type':'Earthquake','title':p.get('title','Earthquake'),'lat':float(c[1]),'lon':float(c[0]),'distance':d,'magnitude':p.get('mag',''),'source':'USGS'})
 except Exception: pass
 return sorted(out,key=lambda x:x['distance'])
