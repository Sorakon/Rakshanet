import json,os,threading,urllib.request
from PySide6.QtCore import QObject,Signal,Slot,QUrl,QFile,QIODevice
from PySide6.QtWidgets import QMainWindow,QApplication
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWebChannel import QWebChannel
from core.mesh import Mesh
from web.build import page
from config import USER_AGENT,IP_LOCATION
class Bridge(QObject):
    rx=Signal(str);got=Signal(str,str);gps=Signal(float,float)
    def __init__(self): super().__init__();self.mesh=Mesh(self.rx.emit)
    @Slot(str)
    def send(self,s): self.mesh.send(s)
    @Slot(str,str)
    def get(self,i,url):
        def run():
            try: t=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':USER_AGENT}),timeout=15).read().decode()
            except Exception: t=''
            self.got.emit(i,t)
        threading.Thread(target=run,daemon=True).start()
    @Slot()
    def ready(self):
        def run():
            try:
                d=json.load(urllib.request.urlopen(urllib.request.Request(IP_LOCATION,headers={'User-Agent':USER_AGENT}),timeout=15))
                self.gps.emit(float(d['latitude']),float(d['longitude']))
            except Exception: pass
        threading.Thread(target=run,daemon=True).start()
    @Slot()
    def alarm(self): QApplication.beep()
    @Slot()
    def wifi(self):
        if os.name=='nt': os.startfile('ms-settings:network-wifi')
GLUE='''
new QWebChannel(qt.webChannelTransport,c=>{const n=c.objects.N;n.rx.connect(s=>rx(s));n.got.connect((i,t)=>got(i,t));n.gps.connect((a,b)=>gps(a,b));start(n)});'''
class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__();self.setWindowTitle('Disaster Response V3');self.resize(520,800)
        self.view=QWebEngineView();self.setCentralWidget(self.view)
        self.bridge=Bridge();ch=QWebChannel(self);ch.registerObject('N',self.bridge);p=self.view.page();p.setWebChannel(ch)
        p.profile().setHttpUserAgent(USER_AGENT)
        f=QFile(':/qtwebchannel/qwebchannel.js');f.open(QIODevice.ReadOnly);q=bytes(f.readAll()).decode()
        html=page(GLUE).replace('<script>','<script>'+q+'</script><script>',1)
        # setHtml is limited to 2 MB; this page is about 200 KB
        self.view.setHtml(html,QUrl('https://sentinel.local/'))
    def closeEvent(self,e): self.bridge.mesh.close();e.accept()
