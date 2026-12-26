from pathlib import Path
w=Path(__file__).parent
def page(extra=''):
    r=lambda n:(w/n).read_text(encoding='utf-8')
    return r('app.html').replace('/*CSS*/',r('leaflet.css')).replace('/*LEAFLET*/',r('leaflet.js')).replace('/*APP*/',r('app.js')+extra)
