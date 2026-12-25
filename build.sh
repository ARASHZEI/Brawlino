#!/bin/bash
set -eu
python3 pack.py
S=$ANDROID_HOME
B=$S/build-tools/35.0.0
J=$S/platforms/android-35/android.jar
mkdir -p out/classes
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -classpath "$J" -d out/classes Main.java Tools.java
"$B/d8" --min-api 26 --lib "$J" --output out out/classes/ir/arzyndev/teamyar/*.class
"$B/aapt" package -f -M AndroidManifest.xml -I "$J" -S res -A assets -F out/raw.apk
(cd out && zip -q raw.apk classes.dex)
"$B/zipalign" -f 4 out/raw.apk out/aligned.apk
if [ ! -f test.jks ]; then keytool -genkeypair -keystore test.jks -storepass android -alias test -keyalg RSA -keysize 2048 -validity 10000 -dname CN=TeamyarTest; fi
"$B/apksigner" sign --ks test.jks --ks-pass pass:android --out out/Brawlino-1.4.1.apk out/aligned.apk
"$B/apksigner" verify --verbose out/Brawlino-1.4.1.apk
