import requests
from config import *
def auto_location():
 d=requests.get(IP_LOCATION,timeout=TIMEOUT).json();return float(d['latitude']),float(d['longitude'])
def search_place(q):
 d=requests.get(NOMINATIM,params={'q':q,'format':'jsonv2','limit':1},headers={'User-Agent':USER_AGENT},timeout=TIMEOUT).json()
 if not d: raise ValueError('Location not found')
 return float(d[0]['lat']),float(d[0]['lon'])
