import requests
from config import OSRM,TIMEOUT
def route(a,b,c,d):
 r=requests.get(f'{OSRM}/{b},{a};{d},{c}',params={'overview':'full','geometries':'geojson'},timeout=TIMEOUT);r.raise_for_status();x=r.json()['routes'][0]
 return {'distance_km':x['distance']/1000,'duration_min':x['duration']/60,'geometry':x['geometry']}
