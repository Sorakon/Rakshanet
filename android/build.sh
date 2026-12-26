#!/bin/sh
# Ubuntu: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
set -e
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf out; mkdir -p out/assets out/classes
(cd .. && python3 -c "from web.build import page;open('android/out/assets/index.html','w',encoding='utf-8').write(page())")
javac -nowarn -source 8 -target 8 -bootclasspath $JAR -d out/classes java/in/sentinel/mesh/*.java
dalvik-exchange --dex --output=out/classes.dex out/classes
aapt package -f -M AndroidManifest.xml -I $JAR -A out/assets -F out/u.apk
(cd out && aapt add u.apk classes.dex >/dev/null)
zipalign -f 4 out/u.apk out/a.apk
[ -f debug.keystore ] || keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias d -keyalg RSA -validity 10000 -dname CN=Sentinel
apksigner sign --ks debug.keystore --ks-pass pass:android --out SentinelMesh.apk out/a.apk
rm -rf out SentinelMesh.apk.idsig
