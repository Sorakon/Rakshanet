# Rakshanet
RakshaNet is an AI-powered, GIS-based disaster management platform featuring real-time hazard monitoring, geospatial risk mapping, emergency facility discovery, intelligent evacuation routing, and decentralized SOS communication for faster, smarter emergency response.
Disaster Response V3 (Sentinel Mesh)

Desktop:  pip install -r requirements.txt, then python main.py   (Windows EXE: build.bat)
Android:  install SentinelMesh.apk (rebuild with android/build.sh)

Mesh: devices must be on the same Wi-Fi router or phone hotspot (no internet needed), app open.
UDP port 45454; allow it in Windows Firewall (Private network). Guest/college Wi-Fi often blocks it.
Messages are stored up to 24 h and re-sent to new peers, so a device can carry them between networks.
Messages are NOT encrypted or authenticated. Not Bluetooth or true radio mesh.
Offline: mesh and safety guide work; alerts, map tiles, places and routes need internet.
Alerts are checked only while the app is open. Not a certified early-warning system.
