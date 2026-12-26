import socket,threading
from config import MESH_PORT
class Mesh:
    def __init__(self,cb):
        self.cb=cb;self.peers=set()
        s=self.s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM)
        s.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1);s.setsockopt(socket.SOL_SOCKET,socket.SO_BROADCAST,1);s.bind(('',MESH_PORT))
        threading.Thread(target=self.listen,daemon=True).start()
    def listen(self):
        while True:
            try: raw,a=self.s.recvfrom(8192)
            except ConnectionResetError: continue
            except OSError: return
            self.peers.add(a[0]);self.cb(raw.decode('utf-8','ignore'))
    def targets(self):
        t={'255.255.255.255'}|set(self.peers)
        try:
            for ip in socket.gethostbyname_ex(socket.gethostname())[2]:
                t.add(ip.rsplit('.',1)[0]+'.255')  # assumes /24
        except OSError: pass
        return t
    def send(self,text):
        for ip in self.targets():
            try: self.s.sendto(text.encode(),(ip,MESH_PORT))
            except OSError: pass
    def close(self): self.s.close()
